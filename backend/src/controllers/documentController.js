'use strict';
const { getIp } = require('../utils/request');
const docService = require('../services/documentService');
const documentStorage = require('../services/documentStorageService');
const { DocumentCopy } = require('../models');
const audit = require('../services/auditService');
const notificationService = require('../services/notificationService');
const usersService = require('../services/usersService');


// Schemas en src/validations/documents.js — validate middleware aplicado en routes/documents.js

async function create(req, res, next) {
  try {
    const { doc_type_id, beneficiary_name, beneficiary_id, edil_id, client_local_id, ...formFields } = req.body;

    const { doc, docType, duplicate } = await docService.createDocument({
      jalId: req.user.jal_id,
      userId: req.user.sub,
      role: req.user.role,
      docTypeId: doc_type_id,
      beneficiaryName: beneficiary_name,
      beneficiaryId: beneficiary_id,
      formFields,
      uploadedSignature: req.file || null,
      ip: getIp(req),
      edilId: edil_id || null,
      clientLocalId: client_local_id || null,
    });

    // Reintento de un envío que ya se procesó: se devuelve el mismo documento (200)
    // sin volver a notificar.
    if (edil_id && !duplicate) {
      await notificationService.notify({
        userId: edil_id,
        type: 'document.pending_review',
        message: `${req.user.name} generó el documento "${docType.name}" a tu nombre para ${beneficiary_name}. Revísalo.`,
        metadata: { document_id: doc.id, doc_type_name: docType.name, created_by: req.user.name },
      });
    }

    const estado = (await documentStorage.statusForDocuments([doc]))[doc.id];
    res.status(duplicate ? 200 : 201).json({
      id: doc.id,
      duplicate: !!duplicate,
      estado,
      document_number: doc.document_number,
      numero_radicado: doc.numero_radicado,
      doc_type_name: docType.name,
      beneficiary_name: doc.beneficiary_name ?? beneficiary_name,
      beneficiary_id: doc.beneficiary_id ?? beneficiary_id,
      created_at: doc.created_at,
      download: {
        docx: `/documents/${doc.id}/download?format=docx`,
        pdf: `/documents/${doc.id}/download?format=pdf`,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function download(req, res, next) {
  try {
    const { id } = req.params;
    const format = req.query.format === 'docx' ? 'docx' : 'pdf';

    const doc = await docService.findDocumentInJal(id, req.user.jal_id);
    if (!doc) return res.status(404).json({ error: true, message: 'Documento no encontrado' });

    // IDOR: solo el autor del documento o un edil/administrador de la JAL (con función
    // de revisión sobre todos los documentos) pueden descargarlo — un auxiliar no puede
    // descargar documentos generados por otros usuarios solo por conocer el UUID.
    const isOwner = doc.user_id === req.user.sub;
    const canAccessAnyInJal = ['edil', 'administrador'].includes(req.user.role);
    if (!isOwner && !canAccessAnyInJal) {
      return res.status(404).json({ error: true, message: 'Documento no encontrado' });
    }

    const mimeType = documentStorage.MIME[format];
    const send = (bytes) => {
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="documento_${doc.id.slice(0, 8)}.${format}"`);
      return res.send(bytes);
    };

    // Drive (principal) → Storage (temporal) → Postgres → disco, cada copia verificada
    // contra la huella de la versión emitida. Nunca se regenera un archivo ya emitido.
    const got = await documentStorage.getVerifiedBytes(doc, format);
    if (got) return send(got.bytes);

    // El PDF se genera después de guardar el documento (P2-2). Si esa conversión falló,
    // el PDF nunca se emitió (no tiene huella): se genera ahora, una sola vez, desde el
    // DOCX emitido y verificado, y queda registrado como la versión emitida.
    if (format === 'pdf' && !doc.pdf_sha256) {
      const docx = await documentStorage.getVerifiedBytes(doc, 'docx');
      if (docx) {
        const pdf = await require('../services/documentGeneratorService').docxBufferToPdf(docx.bytes);
        await doc.update({ file_pdf: pdf });
        await documentStorage.registerFiles(doc, { pdf });
        documentStorage.runOnce();
        return send(pdf);
      }
    }

    // Sin huella ni archivo: ese formato nunca existió para este documento
    if (!doc[`${format}_sha256`]) {
      return res.status(404).json({ error: true, message: 'Archivo no disponible' });
    }
    // Archivado: ya no está en línea, sí en el equipo y el disco externo de la JAL
    const archived = await DocumentCopy.findOne({ where: { document_id: doc.id, format, destination: 'drive', retire_reason: 'archivo_historico' } });
    if (archived) {
      const local = await DocumentCopy.findOne({ where: { document_id: doc.id, format, destination: 'local', status: 'verificado' } });
      return res.status(503).json({
        error: true,
        code: 'FILE_ARCHIVED',
        message: `El archivo ${format.toUpperCase()} está archivado en el equipo de la JAL${local?.remote_ref ? ` (${local.remote_ref})` : ''}. Pídale al administrador que lo reponga; no hay descarga inmediata.`,
      });
    }
    // Hay registro pero ninguna copia verificada a mano: no se entrega nada dudoso.
    return res.status(503).json({
      error: true,
      code: 'FILE_UNAVAILABLE',
      message: `El archivo ${format.toUpperCase()} no está disponible en este momento. El administrador fue avisado; intente más tarde.`,
    });
  } catch (err) {
    next(err);
  }
}

// Añade a cada documento su estado de almacenamiento y de respaldo, por separado
async function withEstado(result) {
  const estados = await documentStorage.statusForDocuments(result.data);
  return { ...result, data: result.data.map((d) => ({ ...(d.toJSON ? d.toJSON() : d), estado: estados[d.id] })) };
}

async function list(req, res, next) {
  try {
    const result = await docService.listOwnDocuments(req.user.jal_id, req.user.sub, req.query);
    res.json(await withEstado(result));
  } catch (err) {
    next(err);
  }
}

async function findPerson(req, res, next) {
  try {
    const person = await docService.findPersonByDocumentId(req.user.jal_id, req.query.cedula);
    await audit.log({
      userId: req.user.sub,
      action: 'document.person_lookup',
      resource: 'documents/person',
      result: 'success',
      ip: getIp(req),
      metadata: { beneficiary_id: req.query.cedula, found: !!person },
    });
    res.json({ person });
  } catch (err) {
    next(err);
  }
}

async function listForEdil(req, res, next) {
  try {
    const result = await docService.listDocumentsForEdil(req.user.jal_id, req.query);
    res.json(await withEstado(result));
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    const doc = await docService.findDocumentWithAuthor(req.params.id, req.user.jal_id);
    if (!doc) return res.status(404).json({ error: true, message: 'Documento no encontrado' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

async function markReviewed(req, res, next) {
  try {
    const doc = await docService.findDocumentInJal(req.params.id, req.user.jal_id);
    if (!doc) return res.status(404).json({ error: true, message: 'Documento no encontrado' });

    await docService.markDocumentReviewed(doc, req.user.sub);

    await audit.log({
      userId: req.user.sub,
      action: 'document.review',
      resource: `documents/${doc.id}`,
      result: 'success',
      ip: getIp(req),
      metadata: { beneficiary_id: doc.beneficiary_id },
    });

    await notificationService.notify({
      userId: doc.user_id,
      type: 'document.reviewed',
      message: `Tu documento "${doc.doc_type_name}" para ${doc.beneficiary_name} fue revisado por ${req.user.name}.`,
      metadata: { document_id: doc.id, doc_type_name: doc.doc_type_name, reviewer_name: req.user.name },
    });

    const admins = await usersService.listAdmins(req.user.jal_id);
    await Promise.all(
      admins
        .filter(a => a.id !== doc.user_id)
        .map(a =>
          notificationService.notify({
            userId: a.id,
            type: 'document.reviewed',
            message: `${req.user.name} revisó el documento "${doc.doc_type_name}" para ${doc.beneficiary_name}.`,
            metadata: { document_id: doc.id, doc_type_name: doc.doc_type_name, reviewer_name: req.user.name },
          })
        )
    );

    res.json({ id: doc.id, reviewed: true, reviewed_at: doc.reviewed_at });
  } catch (err) {
    next(err);
  }
}

async function pendingReviewCount(req, res, next) {
  try {
    const count = await docService.countPendingReview(req.user.jal_id);
    res.json({ count });
  } catch (err) {
    next(err);
  }
}

async function annul(req, res, next) {
  try {
    const doc = await docService.annulDocument(req.params.id, req.user.jal_id, {
      userId: req.user.sub,
      motivo: req.body.motivo,
      ip: getIp(req),
    });
    res.json({ id: doc.id, numero_radicado: doc.numero_radicado, anulado_at: doc.anulado_at, motivo_anulacion: doc.motivo_anulacion });
  } catch (err) {
    next(err);
  }
}

// Un documento radicado ya no se borra (Acuerdo AGN 001 de 2024, art. 4.2.3): se anula.
function remove(_req, res) {
  res.status(410).json({
    error: true,
    code: 'DOCUMENT_DELETE_REMOVED',
    message: 'Los documentos radicados no se eliminan. Use «Anular» y escriba el motivo.',
  });
}

module.exports = { create, download, list, findPerson, listForEdil, getById, markReviewed, pendingReviewCount, annul, remove };
