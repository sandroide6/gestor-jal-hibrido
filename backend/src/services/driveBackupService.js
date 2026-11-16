'use strict';
const { Readable } = require('stream');
const fs = require('fs');
const path = require('path');
const { Document, DocType, Jal, BackupLog } = require('../models');
const { decryptJSON } = require('../utils/crypto');
const logger = require('../config/logger');

// googleapis y pizzip son pesados de cargar (googleapis en particular, por su enorme
// discovery doc embebido) y este servicio se importa siempre al arrancar (via las rutas
// de backup). Cargarlos perezosamente — solo cuando de verdad se usan, no en cada
// arranque del proceso — recorta el tiempo hasta el primer app.listen(). require() ya
// cachea el módulo tras la primera llamada, así que esto no repite trabajo.
function getGoogle() {
  return require('googleapis').google;
}
function getPizZip() {
  return require('pizzip');
}

// Los tokens se guardan cifrados (ver routes/backup.js, /callback). Si el valor
// almacenado no descifra como JSON válido, se asume que es un registro previo a la
// migración a cifrado (texto plano) y se usa tal cual — evita romper conexiones ya
// existentes al desplegar este cambio.
function decryptTokens(stored) {
  if (!stored) return null;
  if (typeof stored === 'object') return stored; // ya era un objeto (legado sin cifrar)
  try {
    return decryptJSON(stored);
  } catch {
    try { return JSON.parse(stored); } catch { return null; }
  }
}

const SCOPES = ['https://www.googleapis.com/auth/drive.file', 'https://www.googleapis.com/auth/userinfo.email'];
const FOLDER_NAME = 'Gestor JAL Backups';

function getClient() {
  const { OAuth2 } = getGoogle().auth;
  return new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/v1/backup/drive/callback'
  );
}

function getAuthUrl(redirectUri, state) {
  const { OAuth2 } = getGoogle().auth;
  const client = new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );
  return client.generateAuthUrl({ access_type: 'offline', scope: SCOPES, prompt: 'consent', state });
}

async function exchangeCode(code, redirectUri) {
  const { OAuth2 } = getGoogle().auth;
  const client = new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );
  const { tokens } = await client.getToken(code);
  return tokens;
}

async function getAuthedClient(tokens) {
  const client = getClient();
  client.setCredentials(tokens);
  // Auto-refresh
  client.on('tokens', (newTokens) => {
    if (newTokens.refresh_token) tokens.refresh_token = newTokens.refresh_token;
    tokens.access_token  = newTokens.access_token;
    tokens.expiry_date   = newTokens.expiry_date;
  });
  return client;
}

async function getUserEmail(tokens) {
  try {
    const client = await getAuthedClient(tokens);
    const oauth2 = getGoogle().oauth2({ version: 'v2', auth: client });
    const { data } = await oauth2.userinfo.get();
    return data.email;
  } catch { return null; }
}

async function getOrCreateFolder(drive) {
  const res = await drive.files.list({
    q: `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    fields: 'files(id, name)',
  });
  if (res.data.files.length) return res.data.files[0].id;
  const folder = await drive.files.create({
    requestBody: { name: FOLDER_NAME, mimeType: 'application/vnd.google-apps.folder' },
    fields: 'id',
  });
  return folder.data.id;
}

const DOCS_FOLDER_NAME = 'Documentos generados';

async function getOrCreateSubfolder(drive, parentId, name) {
  const res = await drive.files.list({
    q: `name='${name}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`,
    fields: 'files(id, name)',
  });
  if (res.data.files.length) return res.data.files[0].id;
  const folder = await drive.files.create({
    requestBody: { name, mimeType: 'application/vnd.google-apps.folder', parents: [parentId] },
    fields: 'id',
  });
  return folder.data.id;
}

// Crea (o reutiliza) una cadena de subcarpetas anidadas, una llamada por nivel.
async function getOrCreateNestedFolder(drive, rootId, segments) {
  let parentId = rootId;
  for (const segment of segments) {
    parentId = await getOrCreateSubfolder(drive, parentId, segment);
  }
  return parentId;
}

function safeSegment(value, fallback) {
  const s = String(value ?? fallback);
  return s.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 80) || fallback;
}

// ── Archivos de documentos (almacenamiento principal) ────
// Los usa documentStorageService, que lleva la cola, los reintentos y los estados.
// Estas funciones lanzan los errores de Google tal cual (con `kind` cuando Drive no está
// conectado) para que la cola los clasifique; nunca los silencian.

async function getDriveForJal(jalId) {
  const jal = await Jal.findByPk(jalId);
  const cfg = jal?.config?.drive_backup || {};
  const tokens = decryptTokens(cfg.tokens);
  if (!tokens) throw Object.assign(new Error('Google Drive no está conectado'), { kind: 'no_conectado' });
  const client = await getAuthedClient(tokens);
  return { drive: getGoogle().drive({ version: 'v3', auth: client }), cfg };
}

const FILE_FIELDS = 'id, size, sha256Checksum, md5Checksum, trashed';

function matches(file, bytes, sha256) {
  if (!file || file.trashed || Number(file.size) !== bytes.length) return false;
  if (file.sha256Checksum) return file.sha256Checksum === sha256;
  return file.md5Checksum === require('crypto').createHash('md5').update(bytes).digest('hex');
}

// Sube un archivo y lo verifica con la huella que calcula Drive. Idempotente: busca
// primero por appProperties (documento + formato), así un reintento tras un tiempo
// agotado que en realidad sí subió el archivo no crea un duplicado.
async function storeDocumentFile(jalId, { documentId, format, sha256, bytes, mimeType, name, folder }) {
  const { drive, cfg } = await getDriveForJal(jalId);
  const found = await drive.files.list({
    q: `appProperties has { key='doc' and value='${documentId}' } and appProperties has { key='fmt' and value='${format}' } and trashed=false`,
    fields: `files(${FILE_FIELDS})`,
  });
  const existing = (found.data.files || []).find((f) => matches(f, bytes, sha256));
  if (existing) return existing.id;

  const rootFolderId = cfg.folder_id || await getOrCreateFolder(drive);
  const docsFolderId = cfg.docs_folder_id || await getOrCreateSubfolder(drive, rootFolderId, DOCS_FOLDER_NAME);
  if (!cfg.folder_id || !cfg.docs_folder_id) {
    const fresh = await Jal.findByPk(jalId);
    await Jal.update({
      config: { ...fresh.config, drive_backup: { ...(fresh.config?.drive_backup || {}), folder_id: rootFolderId, docs_folder_id: docsFolderId } },
    }, { where: { id: jalId } });
  }
  const parent = await getOrCreateNestedFolder(drive, docsFolderId, folder.map((f) => safeSegment(f, 'documento')));
  const created = await drive.files.create({
    requestBody: { name, parents: [parent], appProperties: { doc: documentId, fmt: format, sha256 } },
    media: { mimeType, body: Readable.from([bytes]) },
    fields: FILE_FIELDS,
  });
  if (!matches(created.data, bytes, sha256)) {
    throw Object.assign(new Error('Drive devolvió una huella distinta'), { kind: 'corrupto' });
  }
  return created.data.id;
}

async function downloadDocumentFile(jalId, fileId) {
  const { drive } = await getDriveForJal(jalId);
  const res = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'arraybuffer' });
  return Buffer.from(res.data);
}

// true si el archivo sigue en Drive, fuera de la papelera, con ese tamaño y esa huella
async function verifyDocumentFile(jalId, fileId, sha256, size) {
  const { drive } = await getDriveForJal(jalId);
  try {
    const { data } = await drive.files.get({ fileId, fields: FILE_FIELDS });
    if (data.trashed || Number(data.size) !== Number(size)) return false;
    return data.sha256Checksum ? data.sha256Checksum === sha256 : true;
  } catch (err) {
    if (Number(err.code || err.status) === 404) return false;
    throw err;
  }
}

// Manda un archivo de documento a la papelera de Drive (recuperable 30 días; el espacio
// se libera cuando Google lo borra al día 30). Nunca se vacía la papelera de la cuenta.
async function trashDocumentFile(jalId, fileId) {
  const { drive } = await getDriveForJal(jalId);
  try {
    await drive.files.update({ fileId, requestBody: { trashed: true } });
  } catch (err) {
    if (Number(err.code || err.status) !== 404) throw err; // ya no estaba: nada que hacer
  }
}

// Capacidad de la cuenta (bytes). `limit` falta si es ilimitada. null si no se puede leer.
async function getQuota(jalId) {
  const { drive } = await getDriveForJal(jalId);
  const { data } = await drive.about.get({ fields: 'storageQuota' });
  const q = data.storageQuota || {};
  const n = (v) => (v == null ? null : Number(v));
  return { limit: n(q.limit), usage: n(q.usage), usageInDrive: n(q.usageInDrive), usageInDriveTrash: n(q.usageInDriveTrash) };
}

// Escribe data/documentos.json (sin el binario) y archivos/<id>.docx|pdf. El binario
// sale del disco si existe y, si no, de la copia en BD (file_docx/file_pdf) — en Render
// el disco no persiste y antes el zip quedaba sin archivos, mientras el JSON cargaba
// los bytes serializados como arreglos de números.
function addDocumentsToZip(zip, docs) {
  let filesAdded = 0;
  zip.file('data/documentos.json', JSON.stringify(docs.map((d) => {
    const j = d.toJSON(); delete j.file_docx; delete j.file_pdf; return j;
  }), null, 2));
  for (const doc of docs) {
    for (const ext of ['docx', 'pdf']) {
      const filePath = doc[`file_path_${ext}`];
      const bytes = filePath && fs.existsSync(filePath) ? fs.readFileSync(filePath) : doc[`file_${ext}`];
      if (bytes) { zip.file(`archivos/${doc.id}.${ext}`, bytes); filesAdded++; }
    }
  }
  return filesAdded;
}

// Tipos de documento + su plantilla, del disco o de la copia en BD (template_data):
// las plantillas subidas desde el panel solo viven en la BD y antes no entraban al zip.
function addDocTypesToZip(zip, docTypes) {
  zip.file('data/tipos_documento.json', JSON.stringify(docTypes.map((d) => {
    const t = d.toJSON(); delete t.template_data; return t;
  }), null, 2));
  for (const dt of docTypes) {
    const safe = dt.name.replace(/[^a-zA-Z0-9_-]/g, '_');
    if (dt.template_path && fs.existsSync(dt.template_path)) {
      zip.file(`plantillas/${safe}${path.extname(dt.template_path)}`, fs.readFileSync(dt.template_path));
    } else if (dt.template_data) {
      const b64 = dt.template_data.includes(',') ? dt.template_data.split(',')[1] : dt.template_data;
      zip.file(`plantillas/${safe}.docx`, Buffer.from(b64, 'base64'));
    }
  }
}

async function buildBackupBuffer(jalId) {
  const [docs, docTypes] = await Promise.all([
    Document.findAll({ where: { jal_id: jalId } }),
    DocType.findAll({ where: { jal_id: jalId } }),
  ]);

  const PizZip = getPizZip();
  const zip = new PizZip();
  const templatesPath = process.env.TEMPLATES_PATH || path.join(__dirname, '../../plantillas');

  zip.file('manifest.json', JSON.stringify({
    exportedAt: new Date().toISOString(),
    jal_id: jalId,
    counts: { documents: docs.length, docTypes: docTypes.length },
  }, null, 2));

  addDocumentsToZip(zip, docs);
  addDocTypesToZip(zip, docTypes);

  // Plantillas globales (carpeta plantillas/)
  if (fs.existsSync(templatesPath)) {
    for (const f of fs.readdirSync(templatesPath)) {
      const fp = path.join(templatesPath, f);
      if (fs.statSync(fp).isFile())
        zip.file(`plantillas_globales/${f}`, fs.readFileSync(fp));
    }
  }

  return zip.generate({ type: 'nodebuffer', compression: 'DEFLATE' });
}

const BACKUPS_LOCAL_PATH = path.resolve(
  process.env.BACKUPS_LOCAL_PATH ||
  path.join(process.env.STORAGE_PATH || path.join(__dirname, '../../data/output'), '../backups')
);

function getLocalBackupsPath() {
  fs.mkdirSync(BACKUPS_LOCAL_PATH, { recursive: true });
  return BACKUPS_LOCAL_PATH;
}

// Prefijo por JAL: sin él, el admin de una JAL podía listar/descargar los backups de
// otra y la retención de una JAL borraba los zips de las demás.
function localBackupPrefix(jalId) {
  return `backup_jal_${jalId}_`;
}

function isLocalBackupOf(filename, jalId) {
  return filename.endsWith('.zip') && (!jalId || filename.startsWith(localBackupPrefix(jalId)));
}

function listLocalBackups(jalId) {
  const dir = getLocalBackupsPath();
  return fs.readdirSync(dir)
    .filter((f) => isLocalBackupOf(f, jalId))
    .map((f) => {
      const stat = fs.statSync(path.join(dir, f));
      return { filename: f, size_bytes: stat.size, created_at: stat.birthtime };
    })
    .sort((a, b) => b.created_at - a.created_at);
}

function cleanLocalBackups(retention, jalId) {
  const dir   = getLocalBackupsPath();
  const files = fs.readdirSync(dir)
    .filter((f) => isLocalBackupOf(f, jalId))
    .map((f) => ({ f, mtime: fs.statSync(path.join(dir, f)).mtimeMs }))
    .sort((a, b) => a.mtime - b.mtime);
  const toDelete = files.slice(0, Math.max(0, files.length - retention));
  for (const { f } of toDelete) {
    try { fs.unlinkSync(path.join(dir, f)); } catch (err) {
      logger.warn('cleanLocalBackups: no se pudo borrar un backup local', { file: f, error: err.message });
    }
  }
}

async function runBackup(jalId, userId, type = 'manual') {
  const log = await BackupLog.create({ jal_id: jalId, status: 'running', type, created_by: userId });

  try {
    const jal = await Jal.findByPk(jalId);
    const cfg = jal.config?.drive_backup || {};
    const tokens = decryptTokens(cfg.tokens);
    if (!tokens) throw new Error('Google Drive no está conectado');

    const client = await getAuthedClient(tokens);
    const drive  = getGoogle().drive({ version: 'v3', auth: client });

    const folderId = cfg.folder_id || await getOrCreateFolder(drive);

    // Guardar folder_id si es nuevo — se relee la JAL justo antes de escribir (no se
    // reutiliza el snapshot `jal` de arriba) para no pisar cambios concurrentes en
    // Jal.config hechos por otro proceso (otro backup, un admin editando la config)
    // mientras este backup estaba en curso.
    if (!cfg.folder_id) {
      const fresh = await Jal.findByPk(jalId);
      await Jal.update(
        { config: { ...fresh.config, drive_backup: { ...(fresh.config?.drive_backup || {}), folder_id: folderId } } },
        { where: { id: jalId } }
      );
    }

    const buffer   = await buildBackupBuffer(jalId);
    const filename = `${localBackupPrefix(jalId)}${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}.zip`;

    // Guardar copia local
    const localDir  = getLocalBackupsPath();
    const localPath = path.join(localDir, filename);
    fs.writeFileSync(localPath, buffer);
    cleanLocalBackups(cfg.retention_count || 10, jalId);

    const stream = new Readable();
    stream.push(buffer);
    stream.push(null);

    const uploaded = await drive.files.create({
      requestBody: { name: filename, parents: [folderId] },
      media: { mimeType: 'application/zip', body: stream },
      fields: 'id, webViewLink, size',
    });

    // Respetar retención: eliminar backups viejos
    const retention = cfg.retention_count || 10;
    const existing  = await drive.files.list({
      // Solo los zips de backup: la subcarpeta "Documentos generados" vive en esta misma
      // carpeta raíz y, sin este filtro, la retención la borraba (files.delete no pasa
      // por la papelera) junto con todos los documentos subidos.
      q: `'${folderId}' in parents and trashed=false and mimeType='application/zip' and name contains 'backup_jal_'`,
      orderBy: 'createdTime asc',
      fields: 'files(id)',
    });
    const toDelete = existing.data.files.slice(0, Math.max(0, existing.data.files.length - retention));
    for (const f of toDelete) {
      await drive.files.delete({ fileId: f.id }).catch(() => {});
    }

    await log.update({
      status: 'success',
      filename,
      drive_file_id:  uploaded.data.id,
      drive_file_url: uploaded.data.webViewLink,
      size_bytes: buffer.length,
    });

    // Actualizar last_backup_at y calcular next_backup_at — de nuevo, se relee la JAL
    // justo antes de escribir por la misma razón que arriba.
    const now  = new Date();
    const next = calcNextBackup(cfg.schedule || 'daily', cfg.schedule_hour ?? 2, cfg.schedule_day ?? 1);
    const freshEnd = await Jal.findByPk(jalId);
    await Jal.update(
      {
        config: {
          ...freshEnd.config,
          drive_backup: {
            ...(freshEnd.config?.drive_backup || {}),
            folder_id: folderId,
            last_backup_at: now.toISOString(),
            next_backup_at: next.toISOString(),
          },
        },
      },
      { where: { id: jalId } }
    );

    return log;
  } catch (err) {
    await log.update({ status: 'failed', error_message: err.message });
    throw err;
  }
}

function calcNextBackup(schedule, hour = 2, day = 1) {
  const now  = new Date();
  const next = new Date(now);
  if (schedule === 'hourly') {
    next.setHours(next.getHours() + 1, 0, 0, 0);
  } else if (schedule === 'daily') {
    next.setDate(next.getDate() + 1);
    next.setHours(hour, 0, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
  } else if (schedule === 'weekly') {
    const daysUntil = (day - now.getDay() + 7) % 7 || 7;
    next.setDate(next.getDate() + daysUntil);
    next.setHours(hour, 0, 0, 0);
  }
  return next;
}

// Un backup normal tarda segundos o pocos minutos; 2 horas es holgado
const AUTO_RUNNING_TTL_MS = 2 * 60 * 60 * 1000;

function isStaleAutoRunning(cfg, now = new Date()) {
  if (!cfg.auto_running_since) return true;
  return now - new Date(cfg.auto_running_since) > AUTO_RUNNING_TTL_MS;
}

// Limpia el flag `auto_running` de una JAL al terminar el backup automático
// (éxito o fallo), releyendo la config fresca para no pisar cambios concurrentes.
async function clearAutoRunning(jalId) {
  try {
    const fresh = await Jal.findByPk(jalId);
    const cfg = { ...(fresh?.config?.drive_backup || {}) };
    if (!('auto_running' in cfg)) return;
    delete cfg.auto_running;
    delete cfg.auto_running_since;
    await Jal.update({ config: { ...fresh.config, drive_backup: cfg } }, { where: { id: jalId } });
  } catch (err) {
    logger.error('checkAutoBackups: no se pudo limpiar auto_running', { jalId, error: err.message });
  }
}

// Llamado periódicamente desde index.js
async function checkAutoBackups() {
  try {
    const jals = await Jal.findAll();
    const now  = new Date();
    for (const jal of jals) {
      const cfg = jal.config?.drive_backup;
      if (!cfg?.auto_enabled || !cfg?.tokens || !cfg?.next_backup_at) continue;
      // Evita que un ciclo del scheduler más corto que la duración de un backup
      // dispare el mismo backup dos veces en paralelo para la misma JAL (next_backup_at
      // solo se recalcula al terminar, así que sin este flag varios ticks sucesivos
      // seguían viéndolo vencido mientras el primero aún corría).
      //
      // La marca caduca (auditoría 2026-11-05, P0-1): si el proceso se reinicia a mitad de
      // un backup —normal en Render— nadie la limpiaba y esa JAL no volvía a hacer copias
      // automáticas nunca más. Una marca sin fecha (de antes de este cambio) o más vieja
      // que AUTO_RUNNING_TTL_MS se considera colgada.
      if (cfg.auto_running && !isStaleAutoRunning(cfg, now)) continue;
      if (new Date(cfg.next_backup_at) <= now) {
        await Jal.update(
          { config: { ...jal.config, drive_backup: { ...cfg, auto_running: true, auto_running_since: now.toISOString() } } },
          { where: { id: jal.id } },
        );

        // Falla silenciada a propósito para no tumbar el ciclo del scheduler por un
        // fallo de UNA JAL, pero antes no quedaba ningún rastro visible del error —
        // aquí sí se registra (runBackup ya deja su propio registro en BackupLog,
        // esto es adicional para monitoreo de infraestructura vía logs).
        runBackup(jal.id, null, 'auto')
          .catch((err) => {
            logger.error('checkAutoBackups: fallo en backup automático', { jalId: jal.id, error: err.message });
          })
          .finally(() => clearAutoRunning(jal.id));
      }
    }
  } catch (err) {
    logger.error('checkAutoBackups: fallo listando JALs para backup automático', { error: err.message });
  }
}

module.exports = { addDocumentsToZip, addDocTypesToZip, getAuthUrl, exchangeCode, getUserEmail, runBackup, checkAutoBackups, calcNextBackup, listLocalBackups, isLocalBackupOf, getLocalBackupsPath, decryptTokens, getDriveForJal, storeDocumentFile, downloadDocumentFile, verifyDocumentFile, trashDocumentFile, getQuota };
