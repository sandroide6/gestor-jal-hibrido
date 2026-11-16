'use strict';
const { DataTypes } = require('sequelize');

// Una copia de un formato (docx|pdf) de un documento en un destino (storage|drive|local|externo).
// status: pendiente | verificado | atencion | retirando | retirado
module.exports = (sequelize) =>
  sequelize.define('DocumentCopy', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    document_id: { type: DataTypes.UUID, allowNull: false },
    jal_id: { type: DataTypes.UUID, allowNull: false },
    format: { type: DataTypes.STRING(4), allowNull: false },
    destination: { type: DataTypes.STRING(10), allowNull: false },
    status: { type: DataTypes.STRING(12), allowNull: false, defaultValue: 'pendiente' },
    attempts: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    next_attempt_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    last_error_kind: { type: DataTypes.STRING(20) },
    last_error_at: { type: DataTypes.DATE },
    remote_ref: { type: DataTypes.STRING(500) },
    verified_at: { type: DataTypes.DATE },
    release_db: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    medio: { type: DataTypes.STRING(64) },
    retired_at: { type: DataTypes.DATE },
    retire_reason: { type: DataTypes.STRING(40) },
  }, { tableName: 'document_copies', underscored: true });
