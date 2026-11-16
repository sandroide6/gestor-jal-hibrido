'use strict';
// Credencial propia y revocable por equipo de respaldo (antes: un solo LOCAL_AGENT_TOKEN
// compartido en el servidor) y trazabilidad de cada retiro de copia.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('local_agents', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('gen_random_uuid()') },
      jal_id: { type: Sequelize.UUID, allowNull: false },
      name: { type: Sequelize.STRING(100), allowNull: false },
      token_hash: { type: Sequelize.STRING(64), allowNull: false, unique: true }, // sha256 del token; el token no se guarda
      created_by: { type: Sequelize.UUID, allowNull: true },
      revoked_at: { type: Sequelize.DATE, allowNull: true },
      last_seen_at: { type: Sequelize.DATE, allowNull: true },
      last_report: { type: Sequelize.JSONB, allowNull: true }, // resultados, espacio libre y errores del último ciclo
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.sequelize.query('ALTER TABLE public.local_agents ENABLE ROW LEVEL SECURITY');
    // medio: identificador del disco (equipo o disco externo) para exigir medios distintos
    await queryInterface.addColumn('document_copies', 'medio', { type: Sequelize.STRING(64), allowNull: true });
    await queryInterface.addColumn('document_copies', 'retired_at', { type: Sequelize.DATE, allowNull: true });
    await queryInterface.addColumn('document_copies', 'retire_reason', { type: Sequelize.STRING(40), allowNull: true });
  },

  async down(queryInterface) {
    for (const c of ['medio', 'retired_at', 'retire_reason']) await queryInterface.removeColumn('document_copies', c);
    await queryInterface.dropTable('local_agents');
  },
};
