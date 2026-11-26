'use strict';
const { getIp } = require('../utils/request');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
// pizzip es pesado de requerir y este controlador se importa siempre al arrancar (vía
// las rutas). Diferirlo hasta el primer uso real recorta el tiempo hasta el primer
// app.listen(); require() ya cachea el módulo tras la primera llamada.
function getPizZip() {
  return require('pizzip');
}
const docTypes = require('../services/docTypesService');
const audit = require('../services/auditService');
const { VARIABLES_AUTOMATICAS } = require('../utils/institucion');

const TEMPLATES_ROOT = path.resolve(path.join(__dirname, '..', '..', 'plantillas'));

// ── Template helpers ──────────────────────────────────────

function extractDocxVariables(buffer) {
  try {
    const PizZip = getPizZip();
    const zip = new PizZip(buffer);
    const xml = zip.file('word/document.xml')?.asText() || '';
    const clean = xml.replace(/<[^>]+>/g, '');
    // Mismos delimitadores simples que usa documentGeneratorService ({variable}); el prefijo % es el de imágenes
    const matches = clean.match(/\{[^{}]+\}/g) || [];
    return [...new Set(matches.map((m) => m.slice(1, -1).replace(/^%/, '').trim()))];
  } catch {
    return [];
  }
}

function validateTemplateVars(buffer, fieldNames) {
  // Variables que el sistema llena solo (incluye las institucionales {jal_*})
  const systemVars = VARIABLES_AUTOMATICAS;
  // Igual que al generar: {Nombre} o {dirección} se llenan con el campo nombre / direccion
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const known = new Set([...fieldNames, ...systemVars].map(norm));
  const tplVars = extractDocxVariables(buffer);
  const unknown = tplVars.filter((v) => !known.has(norm(v)));
  return unknown.length ? [`Variables en la plantilla sin campo definido: ${unknown.join(', ')}`] : [];
}

// Auditoría 2026-11-26 (B-5): una plantilla .docx es un zip. Se rechaza la que al
// descomprimirse pase de 50 MB (bomba zip) y la que pida traer archivos de internet
// (imágenes, plantillas o marcos con TargetMode="External"), que LibreOffice podría ir
// a buscar al convertir a PDF. Los enlaces (hipervínculos) externos sí se permiten.
const MAX_TEMPLATE_UNZIPPED = 50 * 1024 * 1024;
function checkTemplateSafety(buffer) {
  let zip;
  try { zip = new (getPizZip())(buffer); } catch { return 'El archivo no es un .docx válido.'; }
  const files = Object.values(zip.files);
  if (!zip.file('word/document.xml')) return 'El archivo no es un .docx válido.';
  const total = files.reduce((n, f) => n + (f._data?.uncompressedSize || 0), 0);
  if (total > MAX_TEMPLATE_UNZIPPED) return 'La plantilla es demasiado grande al abrirla (máximo 50 MB).';
  for (const f of files) {
    if (f.dir || !f.name.endsWith('.rels')) continue;
    const xml = f.asText();
    if (xml.length > 5 * 1024 * 1024) return 'La plantilla tiene un formato no admitido.';
    for (const rel of xml.match(/<Relationship\b[^>]*>/g) || []) {
      if (/TargetMode\s*=\s*["']External["']/i.test(rel) && !/\/hyperlink["']/i.test(rel)) {
        return 'La plantilla trae imágenes o archivos enlazados desde internet. Inserte las imágenes dentro del documento y vuelva a subirla.';
      }
    }
  }
  return null;
}

// ── Handlers ──────────────────────────────────────────────

async function list(req, res, next) {
  try {
    const types = await docTypes.listDocTypes(req.user.jal_id);
    res.json(types);
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const { name, fields, tipo_tramite } = req.body;

    const names = fields.map((f) => f.name);
    if (new Set(names).size !== names.length) {
      return res.status(400).json({ error: true, message: 'Los nombres de campo deben ser únicos' });
    }

    let templateData = null;
    let warnings = [];

    if (req.file) {
      const buffer = await fs.readFile(req.file.path);
      await fs.unlink(req.file.path);
      const unsafe = checkTemplateSafety(buffer);
      if (unsafe) return res.status(400).json({ error: true, code: 'TEMPLATE_REJECTED', message: unsafe });
      templateData = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${buffer.toString('base64')}`;
      warnings = validateTemplateVars(buffer, names);
    }

    const docType = await docTypes.createDocType({
      jalId: req.user.jal_id,
      name,
      fields,
      tipoTramite: tipo_tramite,
      templateData,
    });

    await audit.log({
      userId: req.user.sub,
      action: 'doc_type.create',
      resource: `doc_types/${docType.id}`,
      result: 'success',
      ip: getIp(req),
    });

    const result = docType.toJSON();
    delete result.template_data;
    res.status(201).json({ ...result, has_template: !!templateData, warnings });
  } catch (err) { next(err); }
}

async function getOne(req, res, next) {
  try {
    const docType = await docTypes.findDocType(req.params.id, req.user.jal_id);
    if (!docType) return res.status(404).json({ error: true, message: 'Tipo de documento no encontrado' });
    res.json(docType);
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const docType = await docTypes.findDocType(req.params.id, req.user.jal_id);
    if (!docType) return res.status(404).json({ error: true, message: 'Tipo de documento no encontrado' });

    const { name, fields, active, tipo_tramite } = req.body;
    const updates = {};
    if (name         !== undefined) updates.name         = name;
    if (fields       !== undefined) updates.fields       = fields;
    if (active       !== undefined) updates.active       = active;
    if (tipo_tramite !== undefined) updates.tipo_tramite = tipo_tramite;

    let warnings = [];

    if (req.file) {
      const buffer = await fs.readFile(req.file.path);
      await fs.unlink(req.file.path);
      const unsafe = checkTemplateSafety(buffer);
      if (unsafe) return res.status(400).json({ error: true, code: 'TEMPLATE_REJECTED', message: unsafe });
      updates.template_data = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${buffer.toString('base64')}`;
      updates.template_path = null;
      const fieldNames = (updates.fields || docType.fields || []).map((f) => f.name);
      warnings = validateTemplateVars(buffer, fieldNames);
    }

    await docTypes.updateDocType(docType, updates);

    await audit.log({
      userId: req.user.sub,
      action: 'doc_type.update',
      resource: `doc_types/${docType.id}`,
      result: 'success',
      ip: getIp(req),
      metadata: { changes: Object.keys(updates) },
    });

    const result = docType.toJSON();
    delete result.template_data;
    res.json({ ...result, has_template: !!(updates.template_data || docType.template_data), warnings });
  } catch (err) { next(err); }
}

// Descarga el binario DOCX de la plantilla — usado por el frontend para caché offline
async function getTemplate(req, res, next) {
  try {
    const docType = await docTypes.findDocType(req.params.id, req.user.jal_id);
    if (!docType) return res.status(404).json({ error: true, message: 'Tipo de documento no encontrado' });

    let buffer = null;

    if (docType.template_data) {
      const raw = docType.template_data;
      const b64 = raw.includes(',') ? raw.split(',')[1] : raw;
      buffer = Buffer.from(b64, 'base64');
    } else if (docType.template_path) {
      // path.basename elimina cualquier traversal de directorios
      const tplPath = path.resolve(TEMPLATES_ROOT, path.basename(docType.template_path));
      if (tplPath.startsWith(TEMPLATES_ROOT) && fsSync.existsSync(tplPath)) {
        buffer = fsSync.readFileSync(tplPath);
      }
    }

    if (!buffer) {
      return res.status(404).json({ error: true, message: 'Este tipo de documento no tiene plantilla' });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.send(buffer);
  } catch (err) { next(err); }
}

module.exports = { list, getOne, create, update, getTemplate, validateTemplateVars, checkTemplateSafety };
