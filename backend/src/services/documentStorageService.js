'use strict';
// Archivos de cada documento en tres destinos, con estado persistente en Postgres:
//
//   storage  Supabase Storage privado: depósito TEMPORAL de archivos recientes.
//   drive    Google Drive de la JAL: almacenamiento PRINCIPAL de los definitivos.
//   local    Equipo de la JAL: respaldo independiente. Lo trae un agente que se conecta
//            hacia el servidor (scripts/agente_respaldo_local.js); aquí no hay push.
//
// Cada copia es una fila de document_copies, que además sirve de cola: un trabajo se
// "toma" moviendo next_attempt_at hacia adelante (arriendo de LEASE_MS). Si Render se
// reinicia a mitad, la fila vuelve a estar disponible al vencer el arriendo. Nada vive
// solo en memoria ni en el disco efímero.
//
// Orden: primero Drive, después Storage (temporal) y luego el equipo local. Excepción:
// si Drive no confirma en DRIVE_FIRST_GRACE_MIN o queda en atención (revocado, sin
// cuota), Storage se crea igual para no depender solo de la bandeja.
//
// Mientras no haya DOS copias verificadas fuera de Postgres, el binario sigue en
// file_docx/file_pdf como bandeja de entrada acotada (INBOX_MAX documentos): así un
// documento aceptado nunca se queda con una sola copia.
const crypto = require('crypto');
const { Op } = require('sequelize');
const { Document, DocumentCopy } = require('../models');
const storage = require('./supabaseStorage');
const drive = require('./driveBackupService');
const logger = require('../config/logger');
const { sendAlert } = require('./alertService');

const FORMATS = ['docx', 'pdf'];
const MIME = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pdf: 'application/pdf',
};
const LEASE_MS = 10 * 60 * 1000;
const BACKOFF_MIN = [1, 5, 15, 60, 360]; // espera progresiva; después, 6 h entre intentos
const MAX_TRANSIENT_ATTEMPTS = 8;

const num = (name, def) => Number(process.env[name]) || def;
const quotaBytes = () => num('STORAGE_QUOTA_MB', 1024) * 1024 * 1024; // Supabase Free: 1 GB
const inboxMax = () => num('STORAGE_INBOX_MAX', 25);
const retentionDays = () => num('TEMP_RETENTION_DAYS', 7);
const driveGraceMin = () => num('DRIVE_FIRST_GRACE_MIN', 30);

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

// ── Clasificación de errores ─────────────────────────────
// timeout | caido (transitorios: se reintenta con espera) y permisos | revocado |
// cuota | no_conectado | corrupto | ausente (requieren acción: se detiene y se avisa,
// salvo corrupto, que se reintenta porque suele ser una subida a medias).
function classify(err) {
  const status = Number(err?.status || err?.code || err?.response?.status) || 0;
  const reason = err?.errors?.[0]?.reason || err?.response?.data?.error?.errors?.[0]?.reason || '';
  const msg = `${err?.message || ''} ${err?.code || ''} ${reason}`;
  if (err?.kind) return err.kind;
  if (err?.name === 'TimeoutError' || err?.name === 'AbortError' || /ETIMEDOUT|ESOCKETTIMEDOUT|timeout/i.test(msg)) return 'timeout';
  if (/invalid_grant|revoked|expired/i.test(msg) || status === 401) return 'revocado';
  if (/storageQuotaExceeded|quotaExceeded|quota|EntityTooLarge/i.test(msg) || status === 413 || status === 507) return 'cuota';
  if (status === 403 || /insufficient|forbidden|AccessDenied/i.test(msg)) return 'permisos';
  if (status === 404 || /NoSuchKey|not.?found/i.test(msg)) return 'ausente';
  return 'caido'; // red, 5xx, 429 o desconocido: transitorio
}
const TRANSIENT = new Set(['timeout', 'caido', 'corrupto']);

function nextDelayMs(attempts) {
  return (BACKOFF_MIN[attempts - 1] ?? 360) * 60 * 1000;
}

// ── Registro de archivos emitidos ────────────────────────

// Guarda huella y tamaño de cada formato y crea sus copias pendientes. Idempotente:
// llamarlo dos veces no duplica filas (índice único documento+formato+destino).
async function registerFiles(doc, buffers, { transaction, releaseDb = true } = {}) {
  const fields = {};
  const rows = [];
  for (const format of FORMATS) {
    const buf = buffers[format];
    if (!buf) continue;
    fields[`${format}_sha256`] = sha256(buf);
    fields[`${format}_size`] = buf.length;
    for (const destination of ['storage', 'drive', 'local']) {
      if (destination === 'storage' && !storage.isConfigured()) continue;
      rows.push({ document_id: doc.id, jal_id: doc.jal_id, format, destination, release_db: releaseDb });
    }
  }
  if (!rows.length) return;
  await doc.update(fields, { transaction });
  await DocumentCopy.bulkCreate(rows, { transaction, ignoreDuplicates: true });
}

// ── Capacidad ────────────────────────────────────────────

// Bytes que ocupamos en Storage: copias verificadas aún no retiradas + las pendientes
// de subir (van a ocupar sitio).
async function storageUsage() {
  const [[row]] = await Document.sequelize.query(`
    SELECT COALESCE(SUM(CASE c.format WHEN 'pdf' THEN d.pdf_size ELSE d.docx_size END), 0)::bigint AS bytes,
           COUNT(*) FILTER (WHERE c.status <> 'verificado')::int AS pending
    FROM document_copies c JOIN documents d ON d.id = c.document_id
    WHERE c.destination = 'storage' AND c.status IN ('pendiente', 'atencion', 'verificado')`);
  return { bytes: Number(row.bytes), pending: row.pending, quota: quotaBytes() };
}

// Documentos cuyo binario sigue en la bandeja de Postgres esperando a Drive o Storage
// (el equipo local no cuenta: si está apagado días, no debe bloquear la emisión).
async function inboxCount() {
  const [[row]] = await Document.sequelize.query(`
    SELECT COUNT(DISTINCT d.id)::int AS n
    FROM documents d JOIN document_copies c ON c.document_id = d.id
    WHERE c.release_db AND c.destination IN ('drive', 'storage') AND c.status IN ('pendiente', 'atencion')
      AND ((c.format = 'docx' AND d.file_docx IS NOT NULL) OR (c.format = 'pdf' AND d.file_pdf IS NOT NULL))`);
  return row.n;
}

// Vacía la bandeja de un formato solo si ya hay dos copias verificadas fuera de Postgres.
// Un único UPDATE condicional: dos procesos a la vez no pueden vaciarla antes de tiempo.
async function releaseIfSafe(documentId, format) {
  if (!FORMATS.includes(format)) return;
  await Document.sequelize.query(`
    UPDATE documents SET file_${format} = NULL
    WHERE id = :documentId AND file_${format} IS NOT NULL
      AND EXISTS (SELECT 1 FROM document_copies WHERE document_id = :documentId AND format = :format AND release_db)
      AND (SELECT COUNT(*) FROM document_copies WHERE document_id = :documentId AND format = :format
           AND destination IN ('drive', 'storage', 'local') AND status = 'verificado') >= 2`,
  { replacements: { documentId, format } });
}

// Llamado antes de aceptar un documento. Rechaza si no hay dónde conservarlo con
// seguridad: Storage al 90 % de la cuota, o demasiados documentos sin copia en Storage
// (la bandeja de Postgres no debe crecer sin límite si Storage no responde).
async function assertCanAccept() {
  if (!storage.isConfigured()) return; // modo anterior: el binario queda en Postgres
  const u = await storageUsage();
  const ratio = u.bytes / u.quota;
  if (ratio >= 0.7) {
    sendAlert('storage.capacidad', { summary: `Storage temporal al ${Math.round(ratio * 100)} % de su cuota` }).catch(() => {});
  }
  if (ratio >= 0.9 || await inboxCount() >= inboxMax()) {
    throw Object.assign(new Error(
      'No hay espacio seguro para guardar documentos nuevos. Avise al administrador: debe revisar las copias pendientes en Configuración › Copias de seguridad.'
    ), { status: 507, code: 'STORAGE_FULL', expose: true });
  }
}

// ── Lectura verificada ───────────────────────────────────

async function readFromCopy(doc, copy) {
  if (copy.destination === 'storage') return storage.download(copy.remote_ref);
  if (copy.destination === 'drive') return drive.downloadDocumentFile(doc.jal_id, copy.remote_ref);
  return null; // el equipo local no se consulta en línea
}

// Devuelve los bytes de un formato verificados contra la huella registrada. Orden:
// Drive (principal) → Storage (temporal) → Postgres → disco. Una fuente con huella
// distinta se descarta y se sigue con la siguiente. Nunca regenera.
async function getVerifiedBytes(doc, format) {
  const expected = doc[`${format}_sha256`];
  const copies = await DocumentCopy.findAll({
    where: { document_id: doc.id, format, status: 'verificado', destination: { [Op.in]: ['drive', 'storage'] } },
  });
  copies.sort((a, b) => (a.destination === 'drive' ? -1 : 1) - (b.destination === 'drive' ? -1 : 1));
  const candidates = [
    ...copies.map((c) => ({ name: c.destination, read: () => readFromCopy(doc, c) })),
    { name: 'postgres', read: async () => doc[`file_${format}`] || null },
    { name: 'disco', read: async () => readDisk(doc[`file_path_${format}`]) },
  ];
  const problems = [];
  for (const c of candidates) {
    try {
      const buf = await c.read();
      if (!buf) continue;
      if (!expected || sha256(buf) === expected) return { bytes: buf, source: c.name };
      problems.push(`${c.name}: huella distinta`);
    } catch (err) {
      problems.push(`${c.name}: ${classify(err)}`);
    }
  }
  if (problems.length) {
    logger.error('documentStorage: ninguna copia verificada disponible', { documentId: doc.id, format, problems });
    sendAlert('documento.archivo_no_disponible', { summary: `Archivo ${format} de un documento sin copia verificada disponible (${problems.join('; ')})` }).catch(() => {});
  }
  return null;
}

function readDisk(filePath) {
  if (!filePath) return null;
  const fs = require('fs');
  const path = require('path');
  const root = path.resolve(process.env.STORAGE_PATH || path.join(__dirname, '..', '..', 'data', 'output'));
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(root + path.sep) || !fs.existsSync(resolved)) return null;
  return fs.readFileSync(resolved);
}

// ── Cola ─────────────────────────────────────────────────

// Storage espera a Drive: solo toma copias cuyo Drive ya está verificado o en atención,
// o que llevan más de DRIVE_FIRST_GRACE_MIN sin que Drive confirme (la excepción).
const AFTER_DRIVE = `AND (c.created_at <= NOW() - (:grace || ' minutes')::interval OR NOT EXISTS (
  SELECT 1 FROM document_copies dc WHERE dc.document_id = c.document_id AND dc.format = c.format
    AND dc.destination = 'drive' AND dc.status = 'pendiente'))`;

// Toma hasta `limit` copias vencidas de un destino con FOR UPDATE SKIP LOCKED: dos
// procesos (o dos ticks) nunca trabajan la misma fila.
async function claim(destination, limit = 10) {
  const [rows] = await Document.sequelize.query(`
    UPDATE document_copies SET next_attempt_at = NOW() + (:lease || ' milliseconds')::interval, updated_at = NOW()
    WHERE id IN (
      SELECT c.id FROM document_copies c
      WHERE c.destination = :destination AND c.status = 'pendiente' AND c.next_attempt_at <= NOW()
      ${destination === 'storage' ? AFTER_DRIVE : ''}
      ORDER BY c.next_attempt_at LIMIT :limit FOR UPDATE OF c SKIP LOCKED)
    RETURNING id`, { replacements: { destination, limit, lease: String(LEASE_MS), grace: String(driveGraceMin()) } });
  if (!rows.length) return [];
  return DocumentCopy.findAll({ where: { id: rows.map((r) => r.id) } });
}

async function markFailure(copy, err) {
  const kind = classify(err);
  const attempts = copy.attempts + 1;
  const stop = !TRANSIENT.has(kind) || attempts >= MAX_TRANSIENT_ATTEMPTS;
  await copy.update({
    attempts,
    last_error_kind: kind,
    last_error_at: new Date(),
    status: stop ? 'atencion' : 'pendiente',
    next_attempt_at: new Date(Date.now() + nextDelayMs(attempts)),
  });
  logger.warn('documentStorage: copia fallida', { copyId: copy.id, destination: copy.destination, kind, attempts, error: err.message });
  if (stop) sendAlert(`copia.${copy.destination}.${kind}`, { summary: `Copias a ${copy.destination} detenidas: ${kind}. Revise Configuración › Copias de seguridad.` }).catch(() => {});
}

async function processStorage(copy) {
  const doc = await Document.findByPk(copy.document_id, { paranoid: false });
  const path = `${doc.jal_id}/${doc.id}.${copy.format}`;
  const expected = doc[`${copy.format}_sha256`];
  const src = doc[`file_${copy.format}`];
  if (src) {
    if (sha256(src) !== expected) throw Object.assign(new Error('el binario en Postgres no coincide con la huella'), { kind: 'corrupto' });
    await storage.upload(path, src, MIME[copy.format]); // si ya existía, se verifica abajo
  }
  const back = await storage.download(path);
  if (sha256(back) !== expected) throw Object.assign(new Error('la copia en Storage no coincide con la huella'), { kind: 'corrupto' });
  await copy.update({ status: 'verificado', remote_ref: path, verified_at: new Date(), last_error_kind: null });
  await releaseIfSafe(doc.id, copy.format);
}

async function processDrive(copy) {
  const doc = await Document.findByPk(copy.document_id, { paranoid: false });
  const got = await getVerifiedBytes(doc, copy.format);
  if (!got) throw Object.assign(new Error('no hay una copia verificada de origen'), { kind: 'ausente' });
  const fileId = await drive.storeDocumentFile(doc.jal_id, {
    documentId: doc.id,
    format: copy.format,
    sha256: doc[`${copy.format}_sha256`],
    bytes: got.bytes,
    mimeType: MIME[copy.format],
    name: `${doc.numero_radicado || doc.id}.${copy.format}`,
    folder: [doc.doc_type_name, new Date(doc.created_at).toISOString().slice(0, 10)],
  });
  await copy.update({ status: 'verificado', remote_ref: fileId, verified_at: new Date(), last_error_kind: null });
  await releaseIfSafe(doc.id, copy.format);
}

// Retira la copia temporal solo si Drive y el equipo local están verificados, pasó la
// retención y Drive confirma AHORA que su copia sigue ahí con la misma huella. Nunca
// retira la última copia.
async function cleanupTemp() {
  const cutoff = new Date(Date.now() - retentionDays() * 86400000);
  // Solo candidatas con Drive y local verificados: las que esperan al equipo local no
  // deben ocupar el lote y dejar sin turno a las demás.
  const both = (dest) => Document.sequelize.literal(`EXISTS (SELECT 1 FROM document_copies o WHERE o.document_id = "DocumentCopy".document_id
    AND o.format = "DocumentCopy".format AND o.destination = '${dest}' AND o.status = 'verificado')`);
  const temps = await DocumentCopy.findAll({
    where: { destination: 'storage', status: 'verificado', verified_at: { [Op.lte]: cutoff }, [Op.and]: [both('drive'), both('local')] },
    order: [['verified_at', 'ASC']],
    limit: 20,
  });
  for (const t of temps) {
    const others = await DocumentCopy.findAll({
      where: { document_id: t.document_id, format: t.format, destination: { [Op.in]: ['drive', 'local'] }, status: 'verificado' },
    });
    const driveCopy = others.find((o) => o.destination === 'drive');
    if (!driveCopy || !others.some((o) => o.destination === 'local')) continue;
    try {
      const doc = await Document.findByPk(t.document_id, { paranoid: false });
      const ok = await drive.verifyDocumentFile(doc.jal_id, driveCopy.remote_ref, doc[`${t.format}_sha256`], doc[`${t.format}_size`]);
      if (!ok) {
        await driveCopy.update({ status: 'pendiente', attempts: 0, next_attempt_at: new Date(), last_error_kind: 'ausente' });
        continue;
      }
      await storage.remove(t.remote_ref);
      await t.update({ status: 'retirado' });
    } catch (err) {
      logger.warn('documentStorage: no se pudo retirar una copia temporal', { copyId: t.id, kind: classify(err) });
    }
  }
}

let running = null;
// Una pasada: Drive, Storage y limpieza. Nunca lanza. Se llama al arrancar, cada minuto
// mientras Render está despierto, tras crear un documento y cuando el agente local
// consulta (así encender el equipo también despierta y adelanta la cola).
function runOnce() {
  // Las pruebas lo apagan (vitest.config): los archivos de prueba comparten base y una
  // pasada en uno tomaría las copias de otro.
  if (process.env.DOC_COPIES_WORKER === 'off') return Promise.resolve();
  if (running) return running;
  running = (async () => {
    try {
      for (const [destination, handler] of [['drive', processDrive], ['storage', processStorage]]) {
        if (destination === 'storage' && !storage.isConfigured()) continue;
        for (const copy of await claim(destination)) {
          try { await handler(copy); } catch (err) { await markFailure(copy, err); }
        }
      }
      if (storage.isConfigured()) await cleanupTemp();
    } catch (err) {
      logger.error('documentStorage: pasada de la cola fallida', { error: err.message });
    } finally {
      running = null;
    }
  })();
  return running;
}

// Tras reconectar Drive (o por acción del administrador): reactiva las copias detenidas.
async function retryStopped(jalId, destination) {
  const where = { jal_id: jalId, status: 'atencion' };
  if (destination) where.destination = destination;
  const [n] = await DocumentCopy.update({ status: 'pendiente', attempts: 0, next_attempt_at: new Date() }, { where });
  return n;
}

// ── Estados visibles ─────────────────────────────────────

// Estado por documento, separado en almacenamiento y respaldo:
//   almacenamiento: guardando (solo en la bandeja) | temporal (Storage verificado) |
//                   guardado (Drive verificado) | atencion
//   respaldo:       pendiente | respaldado (equipo local verificado) | atencion
function summarize(copies, formats) {
  const of = (dest) => copies.filter((c) => c.destination === dest && formats.includes(c.format));
  const all = (list, st) => list.length > 0 && list.length === formats.length && list.every((c) => c.status === st || (st === 'verificado' && c.status === 'retirado'));
  const drv = of('drive');
  const sto = of('storage');
  const loc = of('local');
  let almacenamiento = 'guardando';
  if (all(drv, 'verificado')) almacenamiento = 'guardado';
  else if (all(sto, 'verificado')) almacenamiento = 'temporal';
  if (almacenamiento !== 'guardado' && [...drv, ...sto].some((c) => c.status === 'atencion')) almacenamiento = 'atencion';
  let respaldo = all(loc, 'verificado') ? 'respaldado' : 'pendiente';
  if (respaldo === 'pendiente' && loc.some((c) => c.status === 'atencion')) respaldo = 'atencion';
  return { almacenamiento, respaldo };
}

async function statusForDocuments(docs) {
  const ids = docs.map((d) => d.id);
  if (!ids.length) return {};
  const copies = await DocumentCopy.findAll({ where: { document_id: ids }, attributes: ['document_id', 'format', 'destination', 'status'] });
  const out = {};
  for (const d of docs) {
    const mine = copies.filter((c) => c.document_id === d.id);
    const formats = FORMATS.filter((f) => d[`${f}_sha256`]);
    // Documentos anteriores a este sistema: siguen en Postgres hasta migrarlos
    out[d.id] = mine.length ? summarize(mine, formats) : { almacenamiento: 'base_de_datos', respaldo: 'pendiente' };
  }
  return out;
}

// Panel del administrador: capacidad, pendientes y su antigüedad, errores y agente.
async function adminStatus(jalId) {
  const [rows] = await Document.sequelize.query(`
    SELECT destination, status, COUNT(*)::int AS n, MIN(created_at) AS oldest,
           MAX(last_error_at) AS last_error_at,
           (ARRAY_AGG(last_error_kind ORDER BY last_error_at DESC NULLS LAST))[1] AS last_error_kind
    FROM document_copies WHERE jal_id = :jalId GROUP BY destination, status`, { replacements: { jalId } });
  const usage = storage.isConfigured() ? await storageUsage() : null;
  return { storage_configurado: storage.isConfigured(), uso_storage: usage, copias: rows, retencion_dias: retentionDays() };
}

module.exports = {
  FORMATS, MIME, sha256, classify, registerFiles, assertCanAccept, getVerifiedBytes,
  runOnce, retryStopped, statusForDocuments, adminStatus, storageUsage, summarize, releaseIfSafe,
  _internals: { claim, inboxCount, processStorage, processDrive, cleanupTemp, markFailure, nextDelayMs },
};
