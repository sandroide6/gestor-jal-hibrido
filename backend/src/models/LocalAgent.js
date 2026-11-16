'use strict';
const { DataTypes } = require('sequelize');

// Equipo de respaldo de una JAL. Se autentica con un token propio (solo se guarda su
// sha256) que el administrador crea y puede revocar desde el panel.
module.exports = (sequelize) =>
  sequelize.define('LocalAgent', {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    jal_id: { type: DataTypes.UUID, allowNull: false },
    name: { type: DataTypes.STRING(100), allowNull: false },
    token_hash: { type: DataTypes.STRING(64), allowNull: false },
    created_by: { type: DataTypes.UUID },
    revoked_at: { type: DataTypes.DATE },
    last_seen_at: { type: DataTypes.DATE },
    last_report: { type: DataTypes.JSONB },
  }, { tableName: 'local_agents', underscored: true });
