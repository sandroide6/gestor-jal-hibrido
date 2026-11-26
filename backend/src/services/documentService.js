'use strict';
const { v4: uuidv4 } = require('uuid');
const errorTracking = require('./errorTracking');
const { Op } = require('sequelize');
const { DocType, Document, Jal, User } = require('../models');
const E = require('../config/errorCodes');
// documentGeneratorService carga en cascada docx/pdf-lib/docxtemplater/mammoth/pizzip —
// pesados de requerir y este servicio se importa siempre al arrancar (vía las rutas de
// documentos). Diferirlo hasta el primer documento generado recorta el tiempo hasta el
// primer app.listen(); require() ya cachea el módulo tras la primera llamada.
function getDocumentGeneratorService() {
  return require('./documentGeneratorService');
}
const radicadoService = require('./radicadoService');
const documentNumberService = require('./documentNumberService');
const audit = require('./auditService');
const documentStorage = require('./documentStorageService');
const logger = require('../config/logger');
const { variablesInstitucionales } = require('../utils/institucion');
const { fechaEnLetras, fechaHoraLocal } = require('../utils/zonaHoraria');

const MAX_SIGNATURE_MB = parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10);
const ALLOWED_SIGNATURE_MIME = ['image/png', 'image/jpeg'];
const CARGO_MAP = {
  administrador: 'Presidente(a) de la JAL',
  edil: 'Edil(a)',
  auxiliar: 'Auxiliar de Gestión',
};

/**
 * Crea un documento: valida tipo, campos, firma, genera archivos y persiste en BD.
 * Lanza errores con `.status` para que el errorHandler los serialice correctamente.
 */
// Busca un documento ya creado con el mismo identificador del cliente. Pertenecer a
// otro usuario de la JAL con el mismo id solo puede ser un error o un intento de leer
// un documento ajeno: se rechaza sin revelar nada.
async function findByClientLocalId({ jalId, userId, clientLocalId }) {
  if (!clientLocalId) return null;
  const existing = await Document.findOne({
    where: { jal_id: jalId, client_local_id: clientLocalId },
    attributes: { exclude: ['file_docx', 'file_pdf'] },
  });
  if (existing && existing.user_id !== userId) {
    throw Object.assign(new Error('Identificador de documento en uso'), { status: 409, code: E.CONFLICT });
  }
  return existing;
}

function isUniqueClientIdViolation(err) {
  return err?.name === 'SequelizeUniqueConstraintError'
    && JSON.stringify(err.fields || err.errors || '').includes('client_local_id');
}

/**
 * Crea un documento: valida tipo, campos, firma, genera archivos y persiste en BD.
 * Lanza errores con `.status` para que el errorHandler los serialice correctamente.
 *
 * `clientLocalId` (opcional) hace la operación idempotente: si ya existe un documento
 * con ese identificador en la JAL, se devuelve ese documento con `duplicate: true` en
 * vez de crear otro con otro radicado. Lo usan la ruta en línea (reintentos) y la
 * sincronización sin conexión, que desde la auditoría 2026-11-05 pasa por aquí.
 */
// Auditoría 2026-11-26 (M-8): el formulario solo puede traer los campos del tipo de
// documento, con valores simples y de tamaño razonable. Antes entraba cualquier clave y
// valor (hasta 10 MB), que se pasaba a la plantilla y quedaba guardado en `metadata`.
const MAX_TEXT = { textarea: 5000 };
const MAX_TEXT_DEFAULT = 1000;

function cleanFormFields(fields, formFields) {
  const out = {};
  for (const f of fields || []) {
    if (!Object.prototype.hasOwnProperty.call(formFields, f.name)) continue;
    const v = formFields[f.name];
    if (v === null || v === undefined) continue;
    const bad = (why) => Object.assign(new Error(`El campo «${f.label || f.name}» ${why}.`), { status: 400, code: E.VALIDATION });
    if (Array.isArray(v)) {
      if (v.length > 100 || v.some((x) => typeof x !== 'string' || x.length > 500)) throw bad('no es válido');
      out[f.name] = v;
      continue;
    }
    if (!['string', 'number', 'boolean'].includes(typeof v)) throw bad('no es válido');
    const max = Math.max(Number(f.maxLength) || 0, MAX_TEXT[f.type] || MAX_TEXT_DEFAULT);
    if (typeof v === 'string' && v.length > max) throw bad(`supera ${max} caracteres`);
    out[f.name] = v;
  }
  return out;
}

async function createDocument({ jalId, userId, role, docTypeId, beneficiaryName, beneficiaryId, formFields, uploadedSignature, ip, edilId, clientLocalId = null }) {
  const previous = await findByClientLocalId({ jalId, userId, clientLocalId });
  if (previous) {
    return { doc: previous, docType: { id: previous.doc_type_id, name: previous.doc_type_name }, duplicate: true };
  }

  const docType = await DocType.findOne({
    where: { id: docTypeId, jal_id: jalId, active: true },
  });
  if (!docType) {
    throw Object.assign(new Error('Tipo de documento no encontrado o inactivo'), { status: 404, code: 'DOC_TYPE_NOT_FOUND' });
  }

  formFields = cleanFormFields(docType.fields, formFields || {});

  const missingFields = (docType.fields || [])
    .filter((f) => f.required && !formFields[f.name] && formFields[f.name] !== 0)
    .map((f) => f.label);
  if (missingFields.length > 0) {
    throw Object.assign(
      new Error(`Campos requeridos faltantes: ${missingFields.join(', ')}`),
      { status: 400 }
    );
  }

  if (uploadedSignature) {
    if (!ALLOWED_SIGNATURE_MIME.includes(uploadedSignature.mimetype)) {
      throw Object.assign(new Error('La firma debe ser PNG o JPG'), { status: 400 });
    }
    if (uploadedSignature.size > MAX_SIGNATURE_MB * 1024 * 1024) {
      throw Object.assign(new Error(`La firma no puede superar ${MAX_SIGNATURE_MB} MB`), { status: 400 });
    }
  }

  // Solo auxiliar (caso de uso original: preparar el documento para que el edil lo
  // revise) y administrador (control total) pueden generar a nombre de otro usuario.
  // Sin este chequeo, un edil podía pasar el id de OTRO edil y el sistema generaba el
  // documento con su firma, aunque el edil origen no tuviera ninguna relación con él.
  if (edilId && !['auxiliar', 'administrador'].includes(role)) {
    throw Object.assign(
      new Error('No tienes permiso para generar documentos a nombre de otro usuario'),
      { status: 403 }
    );
  }

  const [jal, signer, edilInfo] = await Promise.all([
    Jal.findByPk(jalId),
    User.unscoped().findByPk(userId, {
      attributes: ['name', 'cargo_titulo', 'signature_path', 'signature_data'],
    }),
    // IDOR: edilId viene del body del cliente — sin exigir jal_id + role:'edil' aquí,
    // cualquier usuario podía pasar el id de un edil de OTRA JAL y el sistema generaba
    // el documento con la firma y los datos de ese edil ajeno.
    edilId
      ? User.unscoped().findOne({
          where: { id: edilId, jal_id: jalId, role: 'edil', active: true },
          attributes: ['name', 'cargo_titulo', 'signature_path', 'signature_data'],
        })
      : Promise.resolve(null),
  ]);

  if (edilId && !edilInfo) {
    throw Object.assign(new Error('El edil seleccionado no existe o no pertenece a esta JAL'), { status: 404 });
  }

  let signaturePath = null;
  let signatureBuffer = null;
  let signatureMime = null;

  // Prefer edil's signature when document is generated on their behalf
  let sigSource = (edilInfo?.signature_data || edilInfo?.signature_path) ? edilInfo : signer;

  // Bloquear generación si no hay firma registrada
  if (!uploadedSignature && !sigSource?.signature_data && !sigSource?.signature_path) {
    const quien = edilId ? 'El edil seleccionado' : 'El firmante';
    throw Object.assign(
      new Error(`${quien} no tiene firma registrada. Registra una firma en el perfil antes de generar documentos.`),
      { status: 400, code: E.SIGNATURE_MISSING }
    );
  }

  if (uploadedSignature) {
    signaturePath = uploadedSignature.path;
  } else if (sigSource?.signature_data) {
    const [header, b64] = sigSource.signature_data.split(',');
    signatureMime = header.replace('data:', '').replace(';base64', '');
    signatureBuffer = Buffer.from(b64, 'base64');
  } else if (sigSource?.signature_path) {
    signaturePath = sigSource.signature_path;
  }

  const templateData = {
    beneficiary_name: beneficiaryName,
    beneficiary_id: beneficiaryId,
    // Campos opcionales que el usuario dejó sin tocar salen vacíos, no como dato faltante
    ...Object.fromEntries((docType.fields || []).map((f) => [f.name, ''])),
    ...formFields,
    jal_name: jal.name,
    // {jal_ciudad}, {jal_direccion}, {jal_telefono}, {jal_correo}, ... desde «Configuración»
    ...variablesInstitucionales(jal),
    doc_type_name: docType.name,
    fecha_expedicion: fechaEnLetras(),
    nombre_encargado: edilInfo?.name || signer?.name || '',
    cargo: edilInfo
      ? (edilInfo.cargo_titulo || CARGO_MAP['edil'] || 'Edil(a)')
      : (signer?.cargo_titulo || CARGO_MAP[role] || role),
    firma_img: '',
  };

  let doc;
  let numeroRadicado;
  let docxBuffer;
  let pdfBuffer;

  // El radicado se reclama, el DOCX se arma y el documento se inserta dentro de la MISMA
  // transacción: si algo falla, se revierte completa y el consecutivo queda libre para el
  // siguiente intento (sin huecos ni duplicados). El PDF (LibreOffice, segundos) se genera
  // DESPUÉS de confirmar (auditoría 2026-11-05, P2-2): antes se hacía dentro y el contador
  // del mismo jal_id + año + tipo_tramite quedaba bloqueado durante toda la conversión.
  // Si la conversión fallara, el documento ya existe con su DOCX y la descarga del PDF lo
  // genera en ese momento (documentController.download).
  // Antes de reclamar el radicado: si no hay dónde conservar el archivo, no se acepta
  await documentStorage.assertCanAccept();

  let prepared;
  try {
  await Document.sequelize.transaction(async (t) => {
    numeroRadicado = await radicadoService.assignNumeroRadicado({
      jalId,
      tipoTramite: docType.tipo_tramite,
      transaction: t,
    });
    templateData.numero_radicado = numeroRadicado;
    // Disponible para plantillas que quieran imprimir la hora del radicado
    // (p. ej. «Radicado No. {numero_radicado} del {fecha_hora_radicado}»).
    const { fecha, hora } = fechaHoraLocal();
    templateData.fecha_hora_radicado = `${fecha} ${hora}`;

    prepared = await getDocumentGeneratorService().generateDocx({
      jalId,
      jalName: jal.name,
      docType: {
        id: docType.id,
        name: docType.name,
        fields: docType.fields,
        template_path: docType.template_path,
        template_data: docType.template_data,
      },
      data: templateData,
      signaturePath,
      signatureBuffer,
      signatureMime,
    });
    ({ docxBuffer } = prepared);

    const documentNumber = await documentNumberService.assignDocumentNumber({ jalId, transaction: t });

    doc = await Document.create({
      id: uuidv4(),
      jal_id: jalId,
      user_id: userId,
      edil_id: edilId || null,
      doc_type_id: docType.id,
      doc_type_name: docType.name,
      beneficiary_name: beneficiaryName,
      beneficiary_id: beneficiaryId,
      metadata: templateData,
      file_path_docx: prepared.docxPath,
      file_path_pdf: null, // se completa al generar el PDF, fuera de la transacción
      // Copia además en Postgres (no solo en disco): el disco del backend en Render
      // (free tier) es efímero; la base es la que sobrevive. El disco se conserva como
      // caché rápida cuando existe.
      file_docx: docxBuffer,
      file_pdf: null,
      sync_status: 'synced',
      document_number: documentNumber,
      numero_radicado: numeroRadicado,
      tipo_tramite: docType.tipo_tramite,
      client_local_id: clientLocalId || null,
    }, { transaction: t });
    // Huella del DOCX emitido y sus copias pendientes, en la misma transacción
    await documentStorage.registerFiles(doc, { docx: docxBuffer }, { transaction: t });
  });
  } catch (err) {
    // Dos envíos simultáneos con el mismo identificador: el segundo choca con el índice
    // único, su transacción se revierte (el radicado queda libre) y devuelve el primero.
    if (clientLocalId && isUniqueClientIdViolation(err)) {
      const winner = await findByClientLocalId({ jalId, userId, clientLocalId });
      if (winner) return { doc: winner, docType: { id: winner.doc_type_id, name: winner.doc_type_name }, duplicate: true };
    }
    throw err;
  }

  try {
    pdfBuffer = await getDocumentGeneratorService().generatePdfFor(prepared);
    await doc.update({ file_pdf: pdfBuffer, file_path_pdf: prepared.pdfPath });
    await documentStorage.registerFiles(doc, { pdf: pdfBuffer });
  } catch (err) {
    // El documento y su radicado ya son válidos: se registra y el PDF se generará al
    // descargarlo. No se revierte (eso dejaría un hueco en la numeración oficial).
    logger.error('documentService: no se pudo generar el PDF; se generará al descargar', {
      documentId: doc.id, error: err.message,
    });
    errorTracking.captureError(err, { path: 'createDocument:pdf' });
  }

  // Se intenta guardar en Drive (y luego en Storage) ANTES de responder, con tope de
  // tiempo: la respuesta dice la verdad sobre dónde quedó. Lo que no alcance lo termina
  // la cola persistente (documentStorageService).
  await documentStorage.saveNow(doc.id);
  documentStorage.runOnce();

  await audit.log({
    userId,
    action: 'document.create',
    resource: `documents/${doc.id}`,
    result: 'success',
    ip,
    metadata: { doc_type: docType.name, beneficiary_id: beneficiaryId, numero_radicado: numeroRadicado },
  });

  return { doc, docType, duplicate: false };
}

// ── Queries de lectura ────────────────────────────────────

async function findDocumentInJal(id, jalId) {
  return Document.findOne({ where: { id, jal_id: jalId } });
}

async function findDocumentWithAuthor(id, jalId) {
  return Document.findOne({
    where: { id, jal_id: jalId },
    include: [{ model: User, as: 'author', attributes: ['id', 'name', 'email'] }],
    // Este resultado se serializa directo a JSON en el controlador (getById) — excluir
    // las copias BYTEA para no inflar la respuesta con el binario completo del documento.
    attributes: { exclude: ['file_docx', 'file_pdf'] },
  });
}

async function listOwnDocuments(jalId, userId, { page, limit }) {
  const offset = (page - 1) * limit;
  const { count, rows } = await Document.findAndCountAll({
    where: { jal_id: jalId, user_id: userId },
    order: [['created_at', 'DESC']],
    limit,
    offset,
    attributes: ['id', 'document_number', 'numero_radicado', 'tipo_tramite', 'doc_type_name', 'beneficiary_name', 'beneficiary_id', 'sync_status', 'reviewed', 'created_at', 'docx_sha256', 'pdf_sha256'],
  });
  return { data: rows, total: count, page, limit, pages: Math.ceil(count / limit) };
}

// Solo datos de identidad (decisión D1): nada de dirección, teléfono ni motivos anteriores
const PERSON_KEYS = {
  tipo_documento:  /^(tipodeidentificacion|tipodocumento|tipo_documento)$/i,
  lugar_documento: /^(lugardedocumento|lugardocumento|lugar_documento)$/i,
};

async function findPersonByDocumentId(jalId, beneficiaryId) {
  const doc = await Document.findOne({
    where: { jal_id: jalId, beneficiary_id: beneficiaryId },
    order: [['created_at', 'DESC']],
    attributes: ['beneficiary_name', 'metadata'],
  });
  if (!doc?.beneficiary_name) return null;
  const entries = Object.entries(doc.metadata || {});
  const pick = (re) => entries.find(([k, v]) => re.test(k) && v)?.[1] || '';
  return {
    nombre: doc.beneficiary_name,
    tipo_documento: pick(PERSON_KEYS.tipo_documento),
    lugar_documento: pick(PERSON_KEYS.lugar_documento),
  };
}

async function listDocumentsForEdil(jalId, filters) {
  const { doc_type_name, user_id, beneficiary, numero_radicado, sync_status, reviewed, date_from, date_to, page, limit } = filters;

  const where = { jal_id: jalId };

  if (doc_type_name) where.doc_type_name = doc_type_name;
  if (user_id)       where.user_id = user_id;
  if (sync_status)   where.sync_status = sync_status;
  if (reviewed !== undefined) where.reviewed = reviewed;
  if (numero_radicado) where.numero_radicado = { [Op.iLike]: `%${numero_radicado}%` };

  if (beneficiary) {
    where[Op.or] = [
      { beneficiary_name: { [Op.iLike]: `%${beneficiary}%` } },
      { beneficiary_id:   { [Op.iLike]: `%${beneficiary}%` } },
    ];
  }

  if (date_from || date_to) {
    where.created_at = {};
    if (date_from) where.created_at[Op.gte] = new Date(date_from);
    if (date_to) {
      const end = new Date(date_to);
      end.setHours(23, 59, 59, 999);
      where.created_at[Op.lte] = end;
    }
  }

  const offset = (page - 1) * limit;
  const { count, rows } = await Document.findAndCountAll({
    where,
    include: [
      { model: User, as: 'author', attributes: ['id', 'name', 'email'] },
      { model: User, as: 'anuladoPor', attributes: ['id', 'name'], required: false },
    ],
    order: [['created_at', 'DESC']],
    limit,
    offset,
    // Excluir las copias BYTEA del contenido — listar no necesita el binario completo
    // de cada documento, solo download() lo consulta.
    attributes: { exclude: ['file_docx', 'file_pdf'] },
  });

  return { total: count, page, limit, pages: Math.ceil(count / limit), data: rows };
}

async function markDocumentReviewed(doc, reviewedBy) {
  await doc.update({ reviewed: true, reviewed_at: new Date(), reviewed_by: reviewedBy });
}

async function countPendingReview(jalId) {
  return Document.count({
    where: { jal_id: jalId, reviewed: false, sync_status: 'synced', anulado_at: null },
  });
}

const MOTIVO_MIN = 10;

// Anular un documento emitido (Acuerdo AGN 001 de 2024, art. 4.2.3, parágrafo 4).
// No se borra nada: el documento sigue en el registro y en el libro de radicación, marcado
// como anulado, con quién lo hizo, cuándo y por qué. Su número no se reutiliza, así que el
// consecutivo no queda con huecos. Las copias en Drive, Storage y el equipo se conservan.
async function annulDocument(id, jalId, { userId, motivo, ip }) {
  const texto = String(motivo || '').trim();
  if (texto.length < MOTIVO_MIN) {
    throw Object.assign(new Error(`Escriba el motivo de la anulación (mínimo ${MOTIVO_MIN} caracteres).`), { status: 422 });
  }
  const doc = await Document.findOne({ where: { id, jal_id: jalId }, attributes: { exclude: ['file_docx', 'file_pdf'] } });
  if (!doc) throw Object.assign(new Error('Documento no encontrado'), { status: 404 });
  if (doc.anulado_at) {
    throw Object.assign(new Error(`El radicado ${doc.numero_radicado} ya estaba anulado.`), { status: 409 });
  }

  // Condicionado a que siga sin anular (auditoría 2026-11-26, B-1): si dos personas
  // anulan a la vez, solo una gana y la otra recibe el 409, sin pisar el motivo.
  const now = new Date();
  const [cambiadas] = await Document.update(
    { anulado_at: now, anulado_por: userId, motivo_anulacion: texto },
    { where: { id, jal_id: jalId, anulado_at: null } },
  );
  if (cambiadas !== 1) {
    throw Object.assign(new Error(`El radicado ${doc.numero_radicado} ya estaba anulado.`), { status: 409 });
  }
  Object.assign(doc, { anulado_at: now, anulado_por: userId, motivo_anulacion: texto });

  await audit.log({
    userId,
    action: 'document.annul',
    resource: `documents/${id}`,
    result: 'success',
    ip,
    metadata: {
      numero_radicado: doc.numero_radicado,
      doc_type_name: doc.doc_type_name,
      motivo: texto,
    },
  });

  return doc;
}

module.exports = {
  createDocument,
  cleanFormFields,
  findDocumentInJal,
  findDocumentWithAuthor,
  listOwnDocuments,
  listDocumentsForEdil,
  findPersonByDocumentId,
  markDocumentReviewed,
  countPendingReview,
  annulDocument,
};
