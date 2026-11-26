'use strict';
// Auditoría 2026-11-26 (M-1): la contraseña temporal (la que pone el administrador o el
// script configurar-jal) no vencía: servía hasta que alguien la usara. Ahora vence a las
// 72 horas; el administrador puede dar una nueva desde «Usuarios › Editar».
// A las cuentas que hoy esperan el cambio se les dan 72 horas desde esta migración.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'temp_password_expires_at', {
      type: Sequelize.DATE,
      allowNull: true,
    });
    const [, meta] = await queryInterface.sequelize.query(
      "UPDATE users SET temp_password_expires_at = NOW() + INTERVAL '72 hours' WHERE must_change_password = true AND deleted_at IS NULL",
    );
    console.log(`[migración 0035] contraseñas temporales con vencimiento: ${meta?.rowCount ?? 0}`);
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'temp_password_expires_at');
  },
};
