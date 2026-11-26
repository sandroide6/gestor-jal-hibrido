'use strict';

// Acuerdo AGN 001 de 2024, art. 4.2.3: no puede haber números de radicado «enmendados,
// corregidos o tachados», y si se anula uno se deja constancia con la justificación.
// Un documento emitido ya no se borra: se anula. Queda en el registro y en el libro de
// radicación con quién lo anuló, cuándo y por qué, y su número no se vuelve a usar.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('documents', 'anulado_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('documents', 'anulado_por', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    });
    await queryInterface.addColumn('documents', 'motivo_anulacion', { type: Sequelize.TEXT, allowNull: true });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('documents', 'motivo_anulacion');
    await queryInterface.removeColumn('documents', 'anulado_por');
    await queryInterface.removeColumn('documents', 'anulado_at');
  },
};
