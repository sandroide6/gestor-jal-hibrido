'use strict';
const { DataTypes } = require('sequelize');

// Tokens de renovación emitidos (auditoría 2026-11-26, M-4). Ver services/refreshTokens.js
module.exports = (sequelize) =>
  sequelize.define('RefreshToken', {
    jti:        { type: DataTypes.STRING(80), primaryKey: true },
    user_id:    { type: DataTypes.UUID, allowNull: false },
    family_id:  { type: DataTypes.UUID, allowNull: false },
    expires_at: { type: DataTypes.DATE, allowNull: false },
    used_at:    { type: DataTypes.DATE },
    revoked_at: { type: DataTypes.DATE },
  }, {
    tableName: 'refresh_tokens',
    underscored: true,
    updatedAt: false,
  });
