'use strict';
// API del agente de respaldo local (scripts/agente_respaldo_local.js). El agente corre en
// un equipo de la JAL y SIEMPRE inicia la conexión: pide la lista de copias pendientes,
// descarga cada archivo, lo guarda, verifica la huella y la confirma. No hace falta
// abrir puertos ni túneles en el equipo. Si está apagado, las copias siguen pendientes
// y se ven así en el panel; al encenderlo, retoma donde quedó.
//
// Autenticación: cabecera `Authorization: Bearer <LOCAL_AGENT_TOKEN>`.
// shortcut: un solo token para todo el despliegue (una JAL por instalación); si algún
// día hay varias JAL con equipos distintos, pasar a un token por JAL.
const crypto = require('crypto');
const { Router } = require('express');
const { Op } = require('sequelize');
const { Document, DocumentCopy, Jal, sequelize } = require('../models');
const documentStorage = require('../services/documentStorageService');
const logger = require('../config/logger');

const router = Router();

function tokenOk(req) {
  const expected = process.env.LOCAL_AGENT_TOKEN;
  const given = (req.headers.authorization || '').replace(/^Bearer /, '');
  if (!expected || expected.length < 32 || !given) return false;
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

router.use((req, res, next) => {
  if (!tokenOk(req)) return res.status(401).json({ error: true, message: 'No autorizado' });
  next();
});

function localPath(doc, format) {
  const safe = (s) => String(s || 'documento').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 60);
  const year = new Date(doc.created_at).getUTCFullYear();
  return `${doc.jal_id}/${year}/${safe(doc.doc_type_name)}/${safe(doc.numero_radicado)}_${doc.id}.${format}`;
}

// Copias locales pendientes. Registra la última vez que se vio al agente.
router.get('/pending', async (req, res, next) => {
  try {
    documentStorage.runOnce(); // encender el equipo también adelanta la cola de la nube
    await sequelize.query(
      `UPDATE jals SET config = COALESCE(config, '{}'::jsonb) || jsonb_build_object('local_agent', jsonb_build_object('last_seen_at', NOW()))`,
    );
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const copies = await DocumentCopy.findAll({
      where: { destination: 'local', status: { [Op.in]: ['pendiente', 'atencion'] } },
      order: [['created_at', 'ASC']],
      limit,
    });
    const docs = await Document.findAll({
      where: { id: copies.map((c) => c.document_id) },
      paranoid: false,
      attributes: ['id', 'jal_id', 'doc_type_name', 'numero_radicado', 'created_at', 'docx_sha256', 'docx_size', 'pdf_sha256', 'pdf_size'],
    });
    const byId = new Map(docs.map((d) => [d.id, d]));
    res.json(copies.filter((c) => byId.has(c.document_id)).map((c) => {
      const d = byId.get(c.document_id);
      return { copy_id: c.id, format: c.format, sha256: d[`${c.format}_sha256`], size: d[`${c.format}_size`], path: localPath(d, c.format) };
    }));
  } catch (err) { next(err); }
});

router.get('/files/:copyId', async (req, res, next) => {
  try {
    const copy = await DocumentCopy.findOne({ where: { id: req.params.copyId, destination: 'local' } });
    if (!copy) return res.status(404).json({ error: true, message: 'Copia no encontrada' });
    const doc = await Document.findByPk(copy.document_id, { paranoid: false });
    const got = await documentStorage.getVerifiedBytes(doc, copy.format);
    if (!got) return res.status(503).json({ error: true, message: 'Sin copia verificada disponible ahora' });
    res.setHeader('Content-Type', documentStorage.MIME[copy.format]);
    res.setHeader('X-Sha256', doc[`${copy.format}_sha256`]);
    res.send(got.bytes);
  } catch (err) { next(err); }
});

// El agente confirma con la huella del archivo YA escrito en su disco. Solo se marca
// como respaldado si coincide con la de la versión emitida.
router.post('/confirm', async (req, res, next) => {
  try {
    const { copy_id: copyId, sha256 } = req.body || {};
    const copy = await DocumentCopy.findOne({ where: { id: String(copyId || ''), destination: 'local' } });
    if (!copy) return res.status(404).json({ error: true, message: 'Copia no encontrada' });
    const doc = await Document.findByPk(copy.document_id, { paranoid: false });
    if (sha256 !== doc[`${copy.format}_sha256`]) {
      await copy.update({ attempts: copy.attempts + 1, last_error_kind: 'corrupto', last_error_at: new Date() });
      return res.status(409).json({ error: true, message: 'La huella no coincide; vuelva a descargar' });
    }
    await copy.update({ status: 'verificado', verified_at: new Date(), remote_ref: String(req.body.path || '').slice(0, 500), last_error_kind: null });
    await documentStorage.releaseIfSafe(doc.id, copy.format);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Manifiesto: relaciona cada documento con sus huellas y la ubicación de cada copia. El
// agente guarda uno por día junto a los archivos (no contiene datos de la persona).
router.get('/manifest', async (req, res, next) => {
  try {
    const [rows] = await sequelize.query(`
      SELECT d.id, d.jal_id, d.numero_radicado, d.doc_type_name, d.created_at, d.deleted_at,
             d.docx_sha256, d.docx_size, d.pdf_sha256, d.pdf_size,
             COALESCE(json_agg(json_build_object('formato', c.format, 'destino', c.destination, 'estado', c.status,
               'ref', c.remote_ref, 'verificado', c.verified_at)) FILTER (WHERE c.id IS NOT NULL), '[]') AS copias
      FROM documents d LEFT JOIN document_copies c ON c.document_id = d.id
      GROUP BY d.id ORDER BY d.created_at`);
    res.json({ generado: new Date().toISOString(), documentos: rows });
  } catch (err) {
    logger.error('backupAgent: no se pudo generar el manifiesto', { error: err.message });
    next(err);
  }
});

module.exports = router;
// usado por las pruebas
module.exports.localPath = localPath;
module.exports._Jal = Jal;
