'use strict';
const path   = require('path');
const fs     = require('fs');
const jwt    = require('jsonwebtoken');
const { spawn } = require('child_process');
const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorize    = require('../middleware/authorize');
const { Jal, BackupLog, LocalAgent } = require('../models');
const crypto = require('crypto');
const audit = require('../services/auditService');
const { hashToken } = require('./backupAgent');
const drive = require('../services/driveBackupService');
const documentStorage = require('../services/documentStorageService');
const logger = require('../config/logger');
const { encryptJSON } = require('../utils/crypto');
const validate = require('../middleware/validate');
const { backupConfig } = require('../validations/backup');

const router = Router();

const STATE_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const STATE_TYPE    = 'drive_oauth_state';

// Firma un `state` de un solo uso que ata el callback de OAuth al admin/JAL que lo
// inició (Google llama al callback sin ningún header de auth nuestro, así que no hay
// otra forma de saber qué JAL originó la solicitud) y sirve además como protección
// CSRF: sin este token firmado, nadie puede completar el flujo de conexión en nombre
// de otra JAL ni disparar el callback de forma independiente.
// `origin` viaja dentro del state para que el callback sepa a dónde volver. En modo
// túnel local, backend y frontend comparten origen y una ruta relativa basta — pero en
// modo híbrido (frontend en Vercel, backend en Render) son orígenes distintos, y
// `res.redirect('/admin/...')` en el callback resolvería contra el propio backend (que
// no sirve el frontend), no contra Vercel. Se valida contra ALLOWED_ORIGINS antes de
// firmarlo para no abrir un open-redirect si algún día ese origin llega manipulado.
function signOAuthState(jalId, userId, origin) {
  const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim());
  const safeOrigin = allowed.includes(origin) ? origin : null;
  return jwt.sign({ type: STATE_TYPE, jal_id: jalId, sub: userId, origin: safeOrigin }, STATE_SECRET, {
    algorithm: 'HS256', expiresIn: '10m',
  });
}

function verifyOAuthState(state) {
  const payload = jwt.verify(state, STATE_SECRET, { algorithms: ['HS256'] });
  if (payload.type !== STATE_TYPE) throw new Error('state inválido');
  return payload;
}

// Callback OAuth — Google lo llama por redirect de navegador, SIN ningún header de
// autenticación nuestro, así que debe quedar público (montado antes de
// authenticate/authorize, que de otro modo lo bloquearían con 401 y romperían todo
// el flujo de conexión con Drive). El `state` firmado es lo que lo protege.
router.get('/callback', async (req, res) => {
  const { code, error, state } = req.query;

  // Intenta recuperar el origin del state incluso en las ramas de error — sigue siendo
  // mejor volver al dominio correcto con un ?error=... que aterrizar en el JSON crudo
  // del backend.
  let origin = null;
  let jalId;
  try {
    ({ jal_id: jalId, origin } = verifyOAuthState(state));
  } catch {
    // state ausente/inválido: origin queda null, se usa ruta relativa como último recurso
  }
  const goto = (qs) => res.redirect(`${origin || ''}/admin/configuracion/backup${qs}`);

  if (error || !code) return goto('?error=auth_denied');
  if (!jalId) return goto('?error=invalid_state');

  try {
    const redirectUri = `${req.protocol}://${req.get('host')}/v1/backup/drive/callback`;
    const tokens = await drive.exchangeCode(code, redirectUri);

    const jal = await Jal.findByPk(jalId);
    if (!jal) return goto('?error=no_jal');
    await Jal.update({
      // Las carpetas guardadas pueden ser de otra cuenta o de una autorización anterior que
      // ya no las ve (scope drive.file): se vuelven a buscar o crear con la nueva.
      config: { ...jal.config, drive_backup: { ...(jal.config?.drive_backup || {}), tokens: encryptJSON(tokens), folder_id: undefined, docs_folder_id: undefined } },
    }, { where: { id: jal.id } });
    // Las copias detenidas por falta de autorización vuelven a la cola
    await documentStorage.retryStopped(jal.id, 'drive');
    documentStorage.runOnce();

    goto('?connected=1');
  } catch (err) {
    // El mensaje crudo de Google/BD no va en la URL (queda en historial y logs de proxies).
    logger.error('backup.callback: fallo conectando Google Drive', { jalId, error: err.message });
    goto('?error=exchange_failed');
  }
});

router.use(authenticate);
router.use(authorize('administrador'));

// ── Estado y configuración ─────────────────────────────────

router.get('/config', async (req, res, next) => {
  try {
    const jal = await Jal.findByPk(req.user.jal_id);
    const cfg = jal.config?.drive_backup || {};
    const tokens = drive.decryptTokens(cfg.tokens);
    const email = tokens ? await drive.getUserEmail(tokens) : null;
    res.json({
      connected:        !!cfg.tokens,
      email,
      folder_id:        cfg.folder_id || null,
      auto_enabled:     cfg.auto_enabled || false,
      schedule:         cfg.schedule || 'daily',
      schedule_hour:    cfg.schedule_hour ?? 2,
      schedule_day:     cfg.schedule_day ?? 1,
      retention_count:  cfg.retention_count || 10,
      last_backup_at:   cfg.last_backup_at || null,
      next_backup_at:   cfg.next_backup_at || null,
      configured:       !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    });
  } catch (err) { next(err); }
});

router.put('/config', validate(backupConfig), async (req, res, next) => {
  try {
    const { auto_enabled, schedule, schedule_hour, schedule_day, retention_count } = req.body;
    const jal = await Jal.findByPk(req.user.jal_id);
    const cfg = jal.config?.drive_backup || {};

    const next_backup_at = auto_enabled
      ? drive.calcNextBackup(schedule || cfg.schedule || 'daily', schedule_hour ?? cfg.schedule_hour ?? 2, schedule_day ?? cfg.schedule_day ?? 1).toISOString()
      : null;

    await Jal.update({
      config: {
        ...jal.config,
        drive_backup: {
          ...cfg,
          auto_enabled:    !!auto_enabled,
          schedule:        schedule        || cfg.schedule        || 'daily',
          schedule_hour:   schedule_hour   ?? cfg.schedule_hour   ?? 2,
          schedule_day:    schedule_day    ?? cfg.schedule_day    ?? 1,
          retention_count: retention_count ?? cfg.retention_count ?? 10,
          next_backup_at,
        },
      },
    }, { where: { id: req.user.jal_id } });

    res.json({ ok: true, next_backup_at });
  } catch (err) { next(err); }
});

// ── OAuth Google ───────────────────────────────────────────

router.get('/auth-url', (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(503).json({ error: true, message: 'Configura GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET en backend/.env' });
  }
  const redirectUri = `${req.protocol}://${req.get('host')}/v1/backup/drive/callback`;
  // Un GET del mismo origen (vía el proxy /v1 de Pages) no manda Origin: se toma del Referer
  let origin = req.get('origin');
  try { origin = origin || new URL(req.get('referer')).origin; } catch { /* sin Referer */ }
  const state = signOAuthState(req.user.jal_id, req.user.sub, origin);
  res.json({ url: drive.getAuthUrl(redirectUri, state) });
});

router.delete('/disconnect', async (req, res, next) => {
  try {
    const jal = await Jal.findByPk(req.user.jal_id);
    const cfg = { ...(jal.config?.drive_backup || {}) };
    delete cfg.tokens;
    delete cfg.folder_id;
    delete cfg.docs_folder_id;
    cfg.auto_enabled  = false;
    cfg.next_backup_at = null;
    await Jal.update({ config: { ...jal.config, drive_backup: cfg } }, { where: { id: req.user.jal_id } });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// ── Backup manual ──────────────────────────────────────────

router.post('/run', async (req, res, next) => {
  try {
    const log = await drive.runBackup(req.user.jal_id, req.user.sub, 'manual');
    res.json(log);
  } catch (err) { next(err); }
});

// ── Historial ──────────────────────────────────────────────

router.get('/logs', async (req, res, next) => {
  try {
    const logs = await BackupLog.findAll({
      where: { jal_id: req.user.jal_id },
      order: [['created_at', 'DESC']],
      limit: 50,
    });
    res.json(logs);
  } catch (err) { next(err); }
});

// ── Copias de documentos (Drive, equipo local, Storage temporal) ──

router.get('/copies', async (req, res, next) => {
  try {
    const jalId = req.user.jal_id;
    const jal = await Jal.findByPk(jalId);
    const agent = await LocalAgent.findOne({ where: { jal_id: jalId, revoked_at: null }, order: [['created_at', 'DESC']] });
    // Capacidad de Drive: solo si se puede consultar ahora (no bloquea el panel)
    let drive_capacidad = null; let drive_error = null;
    try {
      drive_capacidad = await Promise.race([drive.getQuota(jalId), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))]);
    } catch (err) { drive_error = err.kind || (/invalid_grant/.test(err.message) ? 'revocado' : 'no_disponible'); }
    const plan = await documentStorage.planDriveArchive(jalId, { limit: 50 });
    delete plan._todos;
    res.json({
      ...(await documentStorage.adminStatus(jalId)),
      agente: agent ? { nombre: agent.name, creado: agent.created_at, visto: agent.last_seen_at, reporte: agent.last_report } : null,
      drive_capacidad, drive_error,
      respaldo_bd: jal.config?.db_backup || null,
      archivo_drive: plan,
    });
  } catch (err) { next(err); }
});

// Copias de un documento por radicado o id
router.get('/copies/document/:ref', async (req, res, next) => {
  try {
    const out = await documentStorage.copiesOfDocument(req.user.jal_id, String(req.params.ref).slice(0, 60));
    if (!out) return res.status(404).json({ error: true, message: 'Documento no encontrado' });
    res.json(out);
  } catch (err) { next(err); }
});

// Credencial del equipo de respaldo: se crea una nueva (revocando la anterior) y se
// muestra UNA sola vez. Solo se guarda su sha256.
router.post('/agent-token', async (req, res, next) => {
  try {
    const name = String(req.body?.name || 'Equipo de la JAL').slice(0, 100);
    const token = crypto.randomBytes(32).toString('base64url');
    await LocalAgent.update({ revoked_at: new Date() }, { where: { jal_id: req.user.jal_id, revoked_at: null } });
    await LocalAgent.create({ jal_id: req.user.jal_id, name, token_hash: hashToken(token), created_by: req.user.sub });
    await audit.log({ userId: req.user.sub, action: 'backup.agent_token.create', resource: `jals/${req.user.jal_id}`, result: 'success', metadata: { name } });
    res.status(201).json({ token, nombre: name });
  } catch (err) { next(err); }
});

router.delete('/agent-token', async (req, res, next) => {
  try {
    const [n] = await LocalAgent.update({ revoked_at: new Date() }, { where: { jal_id: req.user.jal_id, revoked_at: null } });
    await audit.log({ userId: req.user.sub, action: 'backup.agent_token.revoke', resource: `jals/${req.user.jal_id}`, result: 'success', metadata: { revocadas: n } });
    res.json({ ok: true, revocadas: n });
  } catch (err) { next(err); }
});

router.post('/copies/retry', async (req, res, next) => {
  try {
    const destination = ['drive', 'local', 'storage'].includes(req.body?.destination) ? req.body.destination : undefined;
    const reintentadas = await documentStorage.retryStopped(req.user.jal_id, destination);
    documentStorage.runOnce();
    res.json({ ok: true, reintentadas });
  } catch (err) { next(err); }
});

// ── Backups locales ────────────────────────────────────────

// Listar archivos locales
router.get('/local-files', (req, res, next) => {
  try {
    res.json(drive.listLocalBackups(req.user.jal_id));
  } catch (err) { next(err); }
});

// Descargar un archivo local
router.get('/local-files/:filename', (req, res, next) => {
  try {
    const filename = path.basename(req.params.filename); // evitar path traversal
    if (!drive.isLocalBackupOf(filename, req.user.jal_id)) return res.status(400).json({ error: true, message: 'Archivo no válido' });
    const filePath = path.join(drive.getLocalBackupsPath(), filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: true, message: 'Archivo no encontrado' });
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'application/zip');
    res.sendFile(filePath);
  } catch (err) { next(err); }
});

// Abrir carpeta en el explorador de Windows
router.post('/open-folder', (req, res, next) => {
  // explorer.exe solo existe en Windows; en Linux (Render) el spawn emitía 'error' sin
  // manejar y tumbaba el proceso.
  if (process.platform !== 'win32') {
    return res.status(501).json({ error: true, message: 'Solo disponible en el servidor Windows' });
  }
  try {
    const folderPath = drive.getLocalBackupsPath();
    // Validar que la ruta es absoluta y no contiene caracteres peligrosos
    // antes de pasarla a spawn (defensa en profundidad)
    if (!path.isAbsolute(folderPath) || /[;&|`$<>]/.test(folderPath)) {
      return res.status(400).json({ error: true, message: 'Ruta de carpeta no válida' });
    }
    spawn('explorer.exe', [folderPath], { detached: true, stdio: 'ignore' })
      .on('error', (err) => logger.warn('backup.open-folder: no se pudo abrir el explorador', { error: err.message }))
      .unref();
    res.json({ ok: true, path: folderPath });
  } catch (err) { next(err); }
});

module.exports = router;
