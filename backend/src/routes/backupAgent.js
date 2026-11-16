'use strict';
// API del programa de respaldo del equipo de la JAL (scripts/agente_respaldo_local.js).
// El programa SIEMPRE inicia la conexión: pide las copias pendientes, descarga cada
// archivo, lo guarda, verifica tamaño y huella, y confirma. No se abren puertos en el
// equipo. Si está apagado, las copias siguen pendientes y así se ven en el panel.
//
// Autenticación: `Authorization: Bearer <token del equipo>`. Cada equipo tiene su propio
// token, creado y revocado por el administrador (routes/backup.js); aquí solo se guarda
// su sha256. El token solo sirve para estas rutas y solo para la JAL de ese equipo.
const crypto = require('crypto');
const { Router } = require('express');
const { Op } = require('sequelize');
const { Document, DocumentCopy, LocalAgent, sequelize } = require('../models');
const documentStorage = require('../services/documentStorageService');
const logger = require('../config/logger');

const router = Router();
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const BACKOFF_MIN = [5, 15, 60, 180, 360]; // reintentos de una copia local fallida
const REVERIFY_DAYS = () => Number(process.env.LOCAL_REVERIFY_DAYS) || 7;
const KINDS = new Set(['caido', 'timeout', 'sin_espacio', 'permisos', 'corrupto', 'modificado', 'ausente', 'origen_no_disponible']);

router.use(async (req, res, next) => {
  try {
    const given = (req.headers.authorization || '').replace(/^Bearer /, '');
    const agent = given.length >= 32 && await LocalAgent.findOne({ where: { token_hash: sha(given), revoked_at: null } });
    if (!agent) return res.status(401).json({ error: true, message: 'Credencial del equipo no válida o revocada' });
    req.agent = agent;
    next();
  } catch (err) { next(err); }
});

function localPath(doc, format) {
  const safe = (s) => String(s || 'documento').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 60);
  const year = new Date(doc.created_at).getUTCFullYear();
  return `${doc.jal_id}/${year}/${safe(doc.doc_type_name)}/${safe(doc.numero_radicado)}_${doc.id}.${format}`;
}

const DOC_ATTRS = ['id', 'jal_id', 'doc_type_name', 'numero_radicado', 'created_at', 'docx_sha256', 'docx_size', 'pdf_sha256', 'pdf_size'];
async function describe(copies) {
  const docs = await Document.findAll({ where: { id: copies.map((c) => c.document_id) }, paranoid: false, attributes: DOC_ATTRS });
  const byId = new Map(docs.map((d) => [d.id, d]));
  return copies.filter((c) => byId.has(c.document_id)).map((c) => {
    const d = byId.get(c.document_id);
    return { copy_id: c.id, format: c.format, sha256: d[`${c.format}_sha256`], size: d[`${c.format}_size`], path: c.remote_ref || localPath(d, c.format) };
  });
}

const seen = (req) => req.agent.update({ last_seen_at: new Date() });

// Copias locales pendientes cuyo reintento ya venció.
router.get('/pending', async (req, res, next) => {
  try {
    documentStorage.runOnce(); // encender el equipo también adelanta la cola de la nube
    await seen(req);
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const copies = await DocumentCopy.findAll({
      where: { jal_id: req.agent.jal_id, destination: 'local', status: { [Op.in]: ['pendiente', 'atencion'] }, next_attempt_at: { [Op.lte]: new Date() } },
      order: [['created_at', 'ASC']],
      limit,
    });
    res.json(await describe(copies));
  } catch (err) { next(err); }
});

async function ownCopy(req, id, destination = 'local') {
  return DocumentCopy.findOne({ where: { id: String(id || ''), destination, jal_id: req.agent.jal_id } });
}

router.get('/files/:copyId', async (req, res, next) => {
  try {
    const copy = await ownCopy(req, req.params.copyId);
    if (!copy) return res.status(404).json({ error: true, message: 'Copia no encontrada' });
    const doc = await Document.findByPk(copy.document_id, { paranoid: false });
    const got = await documentStorage.getVerifiedBytes(doc, copy.format);
    if (!got) return res.status(503).json({ error: true, message: 'Sin copia verificada disponible ahora' });
    res.setHeader('Content-Type', documentStorage.MIME[copy.format]);
    res.setHeader('X-Sha256', doc[`${copy.format}_sha256`]);
    res.send(got.bytes);
  } catch (err) { next(err); }
});

// El programa confirma con la huella y el tamaño del archivo YA escrito en su disco. Solo
// se marca como respaldado si coinciden con los de la versión emitida.
router.post('/confirm', async (req, res, next) => {
  try {
    const { copy_id: copyId, sha256, size, path, medio } = req.body || {};
    const copy = await ownCopy(req, copyId);
    if (!copy) return res.status(404).json({ error: true, message: 'Copia no encontrada' });
    const doc = await Document.findByPk(copy.document_id, { paranoid: false });
    if (sha256 !== doc[`${copy.format}_sha256`] || (size != null && Number(size) !== Number(doc[`${copy.format}_size`]))) {
      await copy.update({ attempts: copy.attempts + 1, last_error_kind: 'corrupto', last_error_at: new Date() });
      return res.status(409).json({ error: true, message: 'La huella o el tamaño no coinciden; vuelva a descargar' });
    }
    await copy.update({
      status: 'verificado', verified_at: new Date(), remote_ref: String(path || '').slice(0, 500),
      medio: medio ? String(medio).slice(0, 64) : copy.medio, last_error_kind: null, attempts: 0,
    });
    await documentStorage.releaseIfSafe(doc.id, copy.format);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Un fallo de una copia: se reintenta con espera progresiva (la lleva el servidor, así
// sobrevive a reinicios del equipo). Nunca pasa a "verificado" por esta vía.
router.post('/report', async (req, res, next) => {
  try {
    const { copy_id: copyId, kind } = req.body || {};
    const copy = await ownCopy(req, copyId);
    if (!copy) return res.status(404).json({ error: true, message: 'Copia no encontrada' });
    const attempts = copy.attempts + 1;
    const wait = BACKOFF_MIN[Math.min(attempts, BACKOFF_MIN.length) - 1];
    await copy.update({
      status: copy.status === 'verificado' ? 'pendiente' : copy.status,
      attempts, last_error_kind: KINDS.has(kind) ? kind : 'caido', last_error_at: new Date(),
      next_attempt_at: new Date(Date.now() + wait * 60000),
    });
    res.json({ ok: true, reintento_en_min: wait });
  } catch (err) { next(err); }
});

// Verificación periódica: copias locales confirmadas hace más de LOCAL_REVERIFY_DAYS.
router.get('/verify', async (req, res, next) => {
  try {
    const copies = await DocumentCopy.findAll({
      where: { jal_id: req.agent.jal_id, destination: 'local', status: 'verificado', verified_at: { [Op.lte]: new Date(Date.now() - REVERIFY_DAYS() * 86400000) } },
      order: [['verified_at', 'ASC']],
      limit: 200,
    });
    res.json(await describe(copies));
  } catch (err) { next(err); }
});

// Resultado: 'ok' renueva la fecha; 'ausente' o 'modificado' marca la discrepancia y la
// copia vuelve a pendiente para descargarse de nuevo (el programa no pisa el archivo
// distinto: lo aparta con otro nombre).
router.post('/verify', async (req, res, next) => {
  try {
    const results = Array.isArray(req.body?.resultados) ? req.body.resultados.slice(0, 500) : [];
    let ok = 0; let discrepancias = 0;
    for (const r of results) {
      const copy = await ownCopy(req, r.copy_id);
      if (!copy || copy.status !== 'verificado') continue;
      if (r.estado === 'ok') { await copy.update({ verified_at: new Date() }); ok++; continue; }
      const kind = r.estado === 'ausente' ? 'ausente' : 'modificado';
      await copy.update({ status: 'pendiente', attempts: 0, next_attempt_at: new Date(), last_error_kind: kind, last_error_at: new Date() });
      discrepancias++;
    }
    if (discrepancias) logger.warn('backupAgent: discrepancias en la verificación local', { agentId: req.agent.id, discrepancias });
    res.json({ ok, discrepancias });
  } catch (err) { next(err); }
});

// Disco externo: el administrador copió la carpeta a mano y el programa la verificó con
// las huellas. Solo cuenta si coincide la huella y el disco es distinto al del equipo.
router.post('/external', async (req, res, next) => {
  try {
    const medio = String(req.body?.medio || '').slice(0, 64);
    const results = Array.isArray(req.body?.resultados) ? req.body.resultados.slice(0, 5000) : [];
    if (!medio) return res.status(400).json({ error: true, message: 'Falta el identificador del disco' });
    const out = { verificados: 0, distintos: 0, mismo_disco: 0, desconocidos: 0 };
    for (const r of results) {
      const local = await ownCopy(req, r.copy_id);
      if (!local) { out.desconocidos++; continue; }
      if (local.medio && local.medio === medio) { out.mismo_disco++; continue; }
      const doc = await Document.findByPk(local.document_id, { paranoid: false });
      const good = r.sha256 === doc[`${local.format}_sha256`];
      const [ext] = await DocumentCopy.findOrCreate({
        where: { document_id: local.document_id, format: local.format, destination: 'externo' },
        defaults: { jal_id: local.jal_id, status: 'pendiente', release_db: false },
      });
      if (good) {
        await ext.update({ status: 'verificado', verified_at: new Date(), medio, remote_ref: String(r.path || '').slice(0, 500), last_error_kind: null });
        out.verificados++;
      } else {
        await ext.update({ status: 'atencion', medio, last_error_kind: r.sha256 ? 'modificado' : 'ausente', last_error_at: new Date() });
        out.distintos++;
      }
    }
    if (out.mismo_disco) return res.status(409).json({ ...out, error: true, message: 'El disco externo es el mismo disco del equipo: no cuenta como segunda copia' });
    res.json(out);
  } catch (err) { next(err); }
});

// Resumen de cada ciclo: última conexión, resultados, espacio libre y errores (sin datos
// de la persona: solo tipos de error y rutas internas).
router.post('/heartbeat', async (req, res, next) => {
  try {
    const b = req.body || {};
    const report = {
      at: new Date().toISOString(), version: String(b.version || '').slice(0, 20),
      ok: Number(b.ok) || 0, fallidos: Number(b.fallidos) || 0, libre_bytes: Number(b.libre_bytes) || null,
      carpeta_medio: b.medio ? String(b.medio).slice(0, 64) : null,
      errores: (Array.isArray(b.errores) ? b.errores : []).slice(0, 20).map((e) => String(e).slice(0, 200)),
    };
    await req.agent.update({ last_seen_at: new Date(), last_report: report });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Manifiesto de la JAL del equipo: cada documento con sus huellas y dónde está cada copia.
// El programa guarda uno por día junto a los archivos (no contiene datos de la persona).
router.get('/manifest', async (req, res, next) => {
  try {
    const [rows] = await sequelize.query(`
      SELECT d.id, d.jal_id, d.numero_radicado, d.doc_type_name, d.created_at, d.deleted_at,
             d.docx_sha256, d.docx_size, d.pdf_sha256, d.pdf_size,
             COALESCE(json_agg(json_build_object('copy_id', c.id, 'formato', c.format, 'destino', c.destination, 'estado', c.status,
               'ref', c.remote_ref, 'verificado', c.verified_at)) FILTER (WHERE c.id IS NOT NULL), '[]') AS copias
      FROM documents d LEFT JOIN document_copies c ON c.document_id = d.id
      WHERE d.jal_id = :jalId
      GROUP BY d.id ORDER BY d.created_at`, { replacements: { jalId: req.agent.jal_id } });
    res.json({ generado: new Date().toISOString(), documentos: rows });
  } catch (err) {
    logger.error('backupAgent: no se pudo generar el manifiesto', { error: err.message });
    next(err);
  }
});

module.exports = router;
module.exports.localPath = localPath;
module.exports.hashToken = sha;
