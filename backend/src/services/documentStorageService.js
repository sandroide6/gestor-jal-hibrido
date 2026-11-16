'use strict';
// Archivos de cada documento en tres destinos, con estado persistente en Postgres:
//
//   storage  Supabase Storage privado: depósito TEMPORAL de archivos recientes.
//   drive    Google Drive de la JAL: almacenamiento PRINCIPAL de los definitivos.
//   local    Equipo de la JAL: respaldo independiente. Lo trae un agente que se conecta
//            hacia el servidor (scripts/agente_respaldo_local.js); aquí no hay push.
//   externo  Disco externo: copia manual del administrador; solo cuenta cuando el agente
//            la verifica por huella en un medio distinto al del equipo.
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
// Postgres guarda el binario (file_docx/file_pdf) solo como bandeja de entrada acotada
// (INBOX_MAX documentos) hasta que Drive lo confirma y Storage tuvo su oportunidad. No es
// un almacén ni un respaldo independiente (Storage y Postgres son el mismo proyecto).
const crypto = require('crypto');
const { Op } = require('sequelize');
const { Document, DocumentCopy } = require('../models');
const storage = require('./supabaseStorage');
const drive = require('./driveBackupService');
const logger = require('../config/logger');
const { sendAlert } = require('./alertService');
const audit = require('./auditService');

const FORMATS = ['docx', 'pdf'];
const MIME = {
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pdf: 'application/pdf',
};
const LEASE_MS = 10 * 60 * 1000;
const BACKOFF_MIN = [1, 5, 15, 60, 360]; // espera progresiva; después, 6 h entre intentos
const MAX_TRANSIENT_ATTEMPTS = 8;

const num = (name, def) => Number(process.env[name]) || def;
const MB = 1024 * 1024;
const quotaBytes = () => num('STORAGE_QUOTA_MB', 1024) * MB; // cuota real (Supabase Free: 1 GB)
// Presupuesto propio dentro de la cuota (deja margen) y umbral de aviso
const budgetBytes = () => Math.min(num('STORAGE_BUDGET_MB', num('STORAGE_QUOTA_MB', 1024) * 0.8) * MB, quotaBytes());
const warnRatio = () => num('STORAGE_WARN_PCT', 70) / 100;
const localMaxAgeDays = () => num('LOCAL_MAX_AGE_DAYS', 30); // verificación local vigente
const driveReverifyDays = () => num('DRIVE_REVERIFY_DAYS', 7);
const inboxMax = () => (process.env.STORAGE_INBOX_MAX === '0' ? 0 : num('STORAGE_INBOX_MAX', 25)); // 0 = nunca dejar archivos en Postgres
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

// Bytes que ocupamos en Storage (copias verificadas o a medio retirar) y cuántas esperan,
// separando las que esperan por falta de espacio.
async function storageUsage() {
  const [[row]] = await Document.sequelize.query(`
    SELECT COALESCE(SUM(CASE c.format WHEN 'pdf' THEN d.pdf_size ELSE d.docx_size END)
             FILTER (WHERE c.status IN ('verificado', 'retirando')), 0)::bigint AS bytes,
           COUNT(*) FILTER (WHERE c.status IN ('pendiente', 'atencion'))::int AS pending,
           COUNT(*) FILTER (WHERE c.status = 'pendiente' AND c.last_error_kind = 'sin_espacio')::int AS sin_espacio
    FROM document_copies c JOIN documents d ON d.id = c.document_id
    WHERE c.destination = 'storage'`);
  return { bytes: Number(row.bytes), pending: row.pending, sin_espacio: row.sin_espacio, budget: budgetBytes(), quota: quotaBytes() };
}

// Documentos cuyo binario sigue en la bandeja de Postgres (aún sin Drive, o con Storage
// reintentando). Los anteriores a este sistema (release_db=false) no cuentan.
async function inboxCount() {
  const [[row]] = await Document.sequelize.query(`
    SELECT COUNT(DISTINCT d.id)::int AS n
    FROM documents d JOIN document_copies c ON c.document_id = d.id AND c.release_db
    WHERE (c.format = 'docx' AND d.file_docx IS NOT NULL) OR (c.format = 'pdf' AND d.file_pdf IS NOT NULL)`);
  return row.n;
}

// Vacía la bandeja de un formato cuando ya no hace falta:
//   - hay dos copias verificadas en Drive, Storage o el equipo, o
//   - Drive está verificado y Storage ya no está reintentando (verificado, sin espacio,
//     detenido o innecesario): los archivos rechazados no se acumulan en Postgres.
// Un único UPDATE condicional: dos procesos a la vez no pueden vaciarla antes de tiempo.
async function releaseIfSafe(documentId, format) {
  if (!FORMATS.includes(format)) return;
  await Document.sequelize.query(`
    UPDATE documents SET file_${format} = NULL
    WHERE id = :documentId AND file_${format} IS NOT NULL
      AND EXISTS (SELECT 1 FROM document_copies WHERE document_id = :documentId AND format = :format AND release_db)
      AND ((SELECT COUNT(*) FROM document_copies WHERE document_id = :documentId AND format = :format
             AND destination IN ('drive', 'storage', 'local') AND status = 'verificado') >= 2
        OR (EXISTS (SELECT 1 FROM document_copies WHERE document_id = :documentId AND format = :format
                     AND destination = 'drive' AND status = 'verificado')
            AND NOT EXISTS (SELECT 1 FROM document_copies WHERE document_id = :documentId AND format = :format
                     AND destination = 'storage' AND status = 'pendiente' AND COALESCE(last_error_kind, '') <> 'sin_espacio')))`,
  { replacements: { documentId, format } });
}

// Llamado antes de aceptar un documento. Storage lleno NO bloquea (Drive es el principal);
// solo se rechaza cuando la bandeja de Postgres está llena, es decir, cuando muchos
// documentos no logran guardarse en Drive ni en Storage: no hay dónde conservarlos.
async function assertCanAccept() {
  if (!storage.isConfigured()) return; // modo anterior: el binario queda en Postgres
  if (await inboxCount() >= inboxMax()) {
    sendAlert('copias.bandeja_llena', { summary: 'Documentos nuevos bloqueados: no se están guardando en Drive ni en el depósito temporal' }).catch(() => {});
    throw Object.assign(new Error(
      'No hay dónde guardar documentos nuevos con seguridad: Google Drive y el depósito temporal no están respondiendo. Avise al administrador (Configuración › Copias de seguridad).'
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
async function claim(destination, limit = 10, documentId = null) {
  const [rows] = await Document.sequelize.query(`
    UPDATE document_copies SET next_attempt_at = NOW() + (:lease || ' milliseconds')::interval, updated_at = NOW()
    WHERE id IN (
      SELECT c.id FROM document_copies c
      WHERE c.destination = :destination AND c.status = 'pendiente' AND c.next_attempt_at <= NOW()
      ${destination === 'storage' ? AFTER_DRIVE : ''}
      ${documentId ? 'AND c.document_id = :documentId' : ''}
      ORDER BY c.next_attempt_at LIMIT :limit FOR UPDATE OF c SKIP LOCKED)
    RETURNING id`, { replacements: { destination, limit, documentId, lease: String(LEASE_MS), grace: String(driveGraceMin()) } });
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

const verifiedIn = async (documentId, format, destination) => !!(await DocumentCopy.count({
  where: { document_id: documentId, format, destination, status: 'verificado' },
}));

async function processStorage(copy) {
  const doc = await Document.findByPk(copy.document_id, { paranoid: false });
  const path = `${doc.jal_id}/${doc.id}.${copy.format}`;
  const expected = doc[`${copy.format}_sha256`];
  // Ya cumplió su finalidad: con Drive y el equipo verificados, un temporal sobra
  if (await verifiedIn(doc.id, copy.format, 'drive') && await verifiedIn(doc.id, copy.format, 'local')) {
    await copy.update({ status: 'retirado', retired_at: new Date(), retire_reason: 'innecesario', last_error_kind: null });
    await releaseIfSafe(doc.id, copy.format);
    return;
  }
  // Presupuesto: primero se limpia lo elegible; si aun así no cabe, se espera sin gastar
  // intentos ni borrar nada y se avisa. Drive sigue guardando mientras tanto.
  const size = doc[`${copy.format}_size`] || 0;
  if ((await storageUsage()).bytes + size > budgetBytes()) await cleanupTemp({ pressure: true });
  if ((await storageUsage()).bytes + size > budgetBytes()) {
    await copy.update({ last_error_kind: 'sin_espacio', last_error_at: new Date(), next_attempt_at: new Date(Date.now() + 3600000) });
    sendAlert('storage.lleno', { summary: 'Depósito temporal lleno y sin copias que se puedan retirar: los documentos nuevos quedan solo en Drive hasta tener respaldo local' }).catch(() => {});
    await releaseIfSafe(doc.id, copy.format);
    return;
  }
  let src = doc[`file_${copy.format}`];
  if (!src) { // la bandeja ya se vació (p. ej. tras esperar espacio): se toma de Drive
    const got = await getVerifiedBytes(doc, copy.format);
    src = got?.bytes;
  }
  if (src) {
    if (sha256(src) !== expected) throw Object.assign(new Error('el binario de origen no coincide con la huella'), { kind: 'corrupto' });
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

// Retira copias temporales. Elegible: Drive verificado y comprobado AHORA en Drive, y
// copia local verificada hace menos de LOCAL_MAX_AGE_DAYS; además pasó la retención, o
// el depósito está sobre el presupuesto (`pressure`). Nunca la última copia.
// Un retiro se marca primero 'retirando' con un UPDATE condicional: dos procesos no
// retiran la misma copia y, si se corta a mitad, otra pasada lo termina.
async function cleanupTemp({ pressure = false } = {}) {
  const over = pressure || (await storageUsage()).bytes > budgetBytes();
  const [rows] = await Document.sequelize.query(`
    SELECT s.id FROM document_copies s
    WHERE s.destination = 'storage'
      AND (s.status = 'verificado' OR (s.status = 'retirando' AND s.updated_at < NOW() - (:lease || ' milliseconds')::interval))
      AND (:over OR s.verified_at <= NOW() - (:days || ' days')::interval)
      AND EXISTS (SELECT 1 FROM document_copies o WHERE o.document_id = s.document_id AND o.format = s.format
                  AND o.destination = 'drive' AND o.status = 'verificado')
      AND EXISTS (SELECT 1 FROM document_copies o WHERE o.document_id = s.document_id AND o.format = s.format
                  AND o.destination = 'local' AND o.status = 'verificado'
                  AND o.verified_at >= NOW() - (:localDays || ' days')::interval)
    ORDER BY s.verified_at ASC LIMIT 20`,
  { replacements: { over, days: String(retentionDays()), localDays: String(localMaxAgeDays()), lease: String(LEASE_MS) } });
  for (const { id } of rows) {
    const [, n] = await Document.sequelize.query(`
      UPDATE document_copies SET status = 'retirando', updated_at = NOW()
      WHERE id = :id AND (status = 'verificado' OR (status = 'retirando' AND updated_at < NOW() - (:lease || ' milliseconds')::interval))`,
    { replacements: { id, lease: String(LEASE_MS) } });
    if (!n?.rowCount && !(typeof n === 'number' && n > 0)) continue; // otra tarea la tomó
    const t = await DocumentCopy.findByPk(id);
    try {
      const driveCopy = await DocumentCopy.findOne({ where: { document_id: t.document_id, format: t.format, destination: 'drive', status: 'verificado' } });
      const doc = await Document.findByPk(t.document_id, { paranoid: false });
      const ok = driveCopy && await drive.verifyDocumentFile(doc.jal_id, driveCopy.remote_ref, doc[`${t.format}_sha256`], doc[`${t.format}_size`]);
      if (!ok) {
        if (driveCopy) await driveCopy.update({ status: 'pendiente', attempts: 0, next_attempt_at: new Date(), last_error_kind: 'ausente' });
        await t.update({ status: 'verificado' }); // se queda: es necesaria
        continue;
      }
      await storage.remove(t.remote_ref); // borrar algo que ya no está no es error
      const reason = over ? 'presupuesto' : 'retencion';
      await t.update({ status: 'retirado', retired_at: new Date(), retire_reason: reason });
      await audit.log({ action: 'document.copy.retire', resource: `documents/${t.document_id}`, result: 'success', metadata: { destino: 'storage', formato: t.format, motivo: reason } });
    } catch (err) {
      await t.update({ status: 'verificado' }).catch(() => {});
      logger.warn('documentStorage: no se pudo retirar una copia temporal', { copyId: t.id, kind: classify(err) });
    }
  }
}

// Verificación periódica de Drive: una confirmación antigua no garantiza que el archivo
// siga ahí. Unas pocas por pasada, las de verificación más antigua.
async function reverifyDrive(limit = 5) {
  const due = await DocumentCopy.findAll({
    where: { destination: 'drive', status: 'verificado', verified_at: { [Op.lte]: new Date(Date.now() - driveReverifyDays() * 86400000) } },
    order: [['verified_at', 'ASC']],
    limit,
  });
  for (const c of due) {
    try {
      const doc = await Document.findByPk(c.document_id, { paranoid: false });
      const ok = await drive.verifyDocumentFile(doc.jal_id, c.remote_ref, doc[`${c.format}_sha256`], doc[`${c.format}_size`]);
      if (ok) await c.update({ verified_at: new Date() });
      else {
        await c.update({ status: 'pendiente', attempts: 0, next_attempt_at: new Date(), last_error_kind: 'ausente', last_error_at: new Date() });
        sendAlert('copia.drive.ausente', { summary: 'Un documento ya no está en Drive (borrado o en la papelera); se vuelve a subir desde otra copia verificada' }).catch(() => {});
      }
    } catch (err) {
      logger.warn('documentStorage: no se pudo volver a verificar Drive', { copyId: c.id, kind: classify(err) });
      return; // Drive no responde: se intenta en otra pasada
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
      await reverifyDrive();
    } catch (err) {
      logger.error('documentStorage: pasada de la cola fallida', { error: err.message });
    } finally {
      running = null;
    }
  })();
  return running;
}

// Al crear un documento: intenta guardarlo YA en Drive (y luego en Storage) antes de
// responder, para no mostrar éxito si Drive falló. Usa la misma cola (arriendo y SKIP
// LOCKED), así que no choca con una pasada en curso. Con tope de tiempo: lo que no
// alcance queda pendiente y la cola lo termina.
async function saveNow(documentId, timeoutMs = num('SAVE_NOW_TIMEOUT_MS', 25000)) {
  if (process.env.DOC_COPIES_WORKER === 'off') return;
  const work = (async () => {
    for (const [destination, handler] of [['drive', processDrive], ['storage', processStorage]]) {
      if (destination === 'storage' && !storage.isConfigured()) continue;
      for (const copy of await claim(destination, 2, documentId)) {
        try { await handler(copy); } catch (err) { await markFailure(copy, err); }
      }
    }
  })();
  let timer;
  await Promise.race([work, new Promise((r) => { timer = setTimeout(r, timeoutMs); })]).catch((err) => {
    logger.error('documentStorage: guardado inmediato fallido', { documentId, error: err.message });
  });
  clearTimeout(timer);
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
  const complete = (list) => list.length > 0 && list.length === formats.length;
  if (complete(drv) && drv.every((c) => c.status === 'verificado')) almacenamiento = 'guardado';
  else if (complete(drv) && drv.every((c) => c.status === 'retirado' || c.status === 'verificado') && drv.some((c) => c.status === 'retirado')) almacenamiento = 'archivado';
  else if (all(sto, 'verificado')) almacenamiento = 'temporal';
  if (almacenamiento === 'guardando' || almacenamiento === 'temporal') {
    if ([...drv, ...sto].some((c) => c.status === 'atencion')) almacenamiento = 'atencion';
  }
  const localOk = complete(loc) && loc.every((c) => c.status === 'verificado');
  let respaldo = localOk ? 'respaldado' : 'pendiente';
  if (!localOk && loc.some((c) => c.status === 'atencion' || (c.status === 'pendiente' && c.last_error_kind))) respaldo = 'atencion';
  // Respaldo pendiente y además sin copia temporal (Storage lleno o detenido)
  if (respaldo === 'pendiente' && sto.some((c) => c.status === 'atencion' || c.last_error_kind === 'sin_espacio')) respaldo = 'sin_temporal';
  return { almacenamiento, respaldo };
}

async function statusForDocuments(docs) {
  const ids = docs.map((d) => d.id);
  if (!ids.length) return {};
  const copies = await DocumentCopy.findAll({ where: { document_id: ids }, attributes: ['document_id', 'format', 'destination', 'status', 'last_error_kind'] });
  const out = {};
  for (const d of docs) {
    const mine = copies.filter((c) => c.document_id === d.id);
    const formats = FORMATS.filter((f) => d[`${f}_sha256`]);
    // Documentos anteriores a este sistema: siguen en Postgres hasta migrarlos
    out[d.id] = mine.length ? summarize(mine, formats) : { almacenamiento: 'base_de_datos', respaldo: 'pendiente' };
  }
  return out;
}

// Panel del administrador: capacidad, pendientes y su antigüedad y errores por destino.
async function adminStatus(jalId) {
  const [rows] = await Document.sequelize.query(`
    SELECT destination, status, COUNT(*)::int AS n, MIN(created_at) AS oldest,
           MAX(last_error_at) AS last_error_at,
           (ARRAY_AGG(last_error_kind ORDER BY last_error_at DESC NULLS LAST))[1] AS last_error_kind
    FROM document_copies WHERE jal_id = :jalId GROUP BY destination, status`, { replacements: { jalId } });
  const usage = storage.isConfigured() ? await storageUsage() : null;
  let suspension = null;
  if (usage?.sin_espacio) suspension = 'El depósito temporal está en su presupuesto y no hay copias que se puedan retirar (faltan copias locales verificadas). Los documentos nuevos siguen guardándose en Drive.';
  return {
    storage_configurado: storage.isConfigured(), uso_storage: usage, aviso_storage: usage ? usage.bytes >= usage.budget * warnRatio() : false,
    suspension_storage: suspension, copias: rows, retencion_dias: retentionDays(), bandeja: await inboxCount(), bandeja_max: inboxMax(),
  };
}

// Copias de un documento (por id o radicado), para el panel.
async function copiesOfDocument(jalId, ref) {
  const doc = await Document.findOne({
    where: { jal_id: jalId, [/^[0-9a-f-]{36}$/i.test(ref) ? 'id' : 'numero_radicado']: ref },
    paranoid: false,
    attributes: ['id', 'numero_radicado', 'doc_type_name', 'created_at', 'deleted_at', 'docx_sha256', 'docx_size', 'pdf_sha256', 'pdf_size'],
  });
  if (!doc) return null;
  const copies = await DocumentCopy.findAll({
    where: { document_id: doc.id },
    attributes: ['format', 'destination', 'status', 'verified_at', 'last_error_kind', 'last_error_at', 'remote_ref', 'retire_reason', 'retired_at'],
    order: [['format', 'ASC'], ['destination', 'ASC']],
  });
  return { documento: doc, copias: copies };
}

// ── Archivo histórico de Drive ───────────────────────────
// Esta primera versión NO borra nada sola: calcula candidatos y motivos de bloqueo, y
// el retiro lo hace el administrador con scripts/archivar_drive.js (simulación primero).
const activeDays = () => num('DRIVE_ACTIVE_DAYS', 730);
const externalMaxAgeDays = () => num('EXTERNAL_MAX_AGE_DAYS', 180);

async function planDriveArchive(jalId, { limit = 50 } = {}) {
  const [rows] = await Document.sequelize.query(`
    SELECT c.id AS copy_id, d.id AS document_id, d.numero_radicado, c.format, c.remote_ref, c.status AS drive_status,
           CASE c.format WHEN 'pdf' THEN d.pdf_size ELSE d.docx_size END AS size,
           l.status AS local_status, l.verified_at AS local_at, l.medio AS local_medio, l.remote_ref AS local_ref,
           e.status AS ext_status, e.verified_at AS ext_at, e.medio AS ext_medio
    FROM document_copies c JOIN documents d ON d.id = c.document_id
    LEFT JOIN document_copies l ON l.document_id = c.document_id AND l.format = c.format AND l.destination = 'local'
    LEFT JOIN document_copies e ON e.document_id = c.document_id AND e.format = c.format AND e.destination = 'externo'
    WHERE c.jal_id = :jalId AND c.destination = 'drive' AND c.status IN ('verificado', 'retirando')
      AND d.created_at < NOW() - (:days || ' days')::interval
    ORDER BY d.created_at ASC`, { replacements: { jalId, days: String(activeDays()) } });
  const now = Date.now();
  const old = (date, days) => !date || now - new Date(date).getTime() > days * 86400000;
  const bloqueos = {};
  let autorizados = 0; let bytes = 0;
  const lista = rows.map((r) => {
    const motivos = [];
    if (r.local_status !== 'verificado') motivos.push('sin_copia_local');
    else if (old(r.local_at, localMaxAgeDays())) motivos.push('copia_local_sin_verificar_reciente');
    if (r.ext_status !== 'verificado') motivos.push('sin_disco_externo');
    else if (old(r.ext_at, externalMaxAgeDays())) motivos.push('disco_externo_sin_verificar_reciente');
    if (r.local_medio && r.ext_medio && r.local_medio === r.ext_medio) motivos.push('mismo_disco');
    for (const m of motivos) bloqueos[m] = (bloqueos[m] || 0) + 1;
    if (!motivos.length) { autorizados++; bytes += Number(r.size) || 0; }
    return { ...r, autorizado: !motivos.length, motivos };
  });
  return {
    activos_dias: activeDays(), candidatos: lista.length, autorizados, bytes_recuperables: bytes, bloqueos,
    muestra: lista.slice(0, limit).map(({ copy_id, numero_radicado, format, size, autorizado, motivos }) => ({ copy_id, numero_radicado, format, size, autorizado, motivos })),
    _todos: lista,
  };
}

module.exports = {
  FORMATS, MIME, sha256, classify, registerFiles, assertCanAccept, getVerifiedBytes,
  runOnce, saveNow, retryStopped, statusForDocuments, adminStatus, storageUsage, summarize, releaseIfSafe,
  budgetBytes, warnRatio, localMaxAgeDays, retentionDays, copiesOfDocument, planDriveArchive, externalMaxAgeDays,
  _internals: { claim, inboxCount, reverifyDrive, processStorage, processDrive, cleanupTemp, markFailure, nextDelayMs },
};
