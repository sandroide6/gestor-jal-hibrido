'use strict';
// Auditoría 2026-11-26 (M-4): cada token de renovación queda anotado y sirve una sola
// vez. Si alguien usa uno que ya se usó (señal de que lo copiaron), se cierran todas las
// sesiones de esa persona.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('refresh_tokens', {
      jti:         { type: Sequelize.STRING(80), primaryKey: true },
      user_id:     { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      family_id:   { type: Sequelize.UUID, allowNull: false },
      expires_at:  { type: Sequelize.DATE, allowNull: false },
      used_at:     { type: Sequelize.DATE, allowNull: true },
      revoked_at:  { type: Sequelize.DATE, allowNull: true },
      created_at:  { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('refresh_tokens', ['user_id']);
    await queryInterface.addIndex('refresh_tokens', ['family_id']);
    await queryInterface.addIndex('refresh_tokens', ['expires_at']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('refresh_tokens');
  },
};
