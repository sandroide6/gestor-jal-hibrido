'use strict';
// Auditoría 2026-11-26 (M-5):
// - users.totp_secret pasa a TEXT y se guarda cifrado (AES-256-GCM con ENCRYPTION_KEY,
//   como los tokens de Drive), con el prefijo «enc:». Los secretos existentes se cifran aquí.
// - users.totp_last_step guarda el último paso de 30 s aceptado: un código ya usado no
//   vuelve a servir.
const { encrypt } = require('../src/utils/crypto');

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('users', 'totp_secret', { type: Sequelize.TEXT, allowNull: true });
    await queryInterface.addColumn('users', 'totp_last_step', { type: Sequelize.BIGINT, allowNull: true });
    const [rows] = await queryInterface.sequelize.query(
      "SELECT id, totp_secret FROM users WHERE totp_secret IS NOT NULL AND totp_secret NOT LIKE 'enc:%'",
    );
    for (const row of rows) {
      await queryInterface.sequelize.query('UPDATE users SET totp_secret = :s WHERE id = :id', {
        replacements: { s: `enc:${encrypt(row.totp_secret)}`, id: row.id },
      });
    }
    console.log(`[migración 0037] secretos de verificación en dos pasos cifrados: ${rows.length}`);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'totp_last_step');
    // Los secretos quedan cifrados: el código actual sabe leerlos en ambos formatos.
    await queryInterface.changeColumn('users', 'totp_secret', { type: Sequelize.TEXT, allowNull: true });
  },
};
