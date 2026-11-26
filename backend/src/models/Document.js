'use strict';
const { DataTypes } = require('sequelize');
const { SYNC_STATUSES } = require('../config/constants');

module.exports = (sequelize) =>
  sequelize.define(
    'Document',
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      document_number: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      // Identificador que genera el cliente antes de enviar; hace idempotente la
      // creación (reintentos en línea y cola sin conexión). Ver migración 0027.
      client_local_id: {
        type: DataTypes.STRING(64),
        allowNull: true,
      },
      numero_radicado: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      tipo_tramite: {
        type: DataTypes.ENUM('entrada', 'salida', 'interno'),
        allowNull: false,
      },
      jal_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      user_id: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      doc_type_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      doc_type_name: {
        type: DataTypes.STRING(200),
        allowNull: false,
      },
      beneficiary_name: {
        type: DataTypes.STRING(300),
        allowNull: false,
      },
      beneficiary_id: {
        type: DataTypes.STRING(20),
        allowNull: false,
      },
      metadata: {
        type: DataTypes.JSONB,
        defaultValue: {},
      },
      file_path_docx: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      file_path_pdf: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      // Copia del contenido en BD — fuente de verdad cuando el disco del backend no
      // persiste (ej. Render free tier). file_path_* se mantiene como caché rápida.
      file_docx: {
        type: DataTypes.BLOB('long'),
        allowNull: true,
      },
      file_pdf: {
        type: DataTypes.BLOB('long'),
        allowNull: true,
      },
      // Huella y tamaño de la versión emitida: toda copia se verifica contra ellos
      docx_sha256: { type: DataTypes.STRING(64), allowNull: true },
      docx_size: { type: DataTypes.INTEGER, allowNull: true },
      pdf_sha256: { type: DataTypes.STRING(64), allowNull: true },
      pdf_size: { type: DataTypes.INTEGER, allowNull: true },
      sync_status: {
        type: DataTypes.ENUM(...SYNC_STATUSES),
        defaultValue: 'synced',
        validate: { isIn: [SYNC_STATUSES] },
      },
      reviewed: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      reviewed_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reviewed_by: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      edil_id: {
        type: DataTypes.UUID,
        allowNull: true,
      },
      // Anulación (Acuerdo AGN 001 de 2024, art. 4.2.3): el documento no se borra, queda
      // en el registro marcado como anulado y su radicado no se reutiliza. Migración 34.
      anulado_at: { type: DataTypes.DATE, allowNull: true },
      anulado_por: { type: DataTypes.UUID, allowNull: true },
      motivo_anulacion: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: 'documents',
      underscored: true,
      paranoid: true,
      deletedAt: 'deleted_at',
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    }
  );
