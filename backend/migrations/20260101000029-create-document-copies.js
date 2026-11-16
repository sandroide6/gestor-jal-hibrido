'use strict';

// Tres destinos para los archivos de cada documento (Storage temporal, Drive principal
// y equipo local). Cada fila es una copia de un formato en un destino, con su estado y
// la cola de reintentos: vive en Postgres para sobrevivir a los reinicios de Render.
// La huella y el tamaño de la versión emitida quedan en `documents` para verificar
// cualquier copia contra ellos.
module.exports = {
  async up(queryInterface, Sequelize) {
    for (const f of ['docx', 'pdf']) {
      await queryInterface.addColumn('documents', `${f}_sha256`, { type: Sequelize.STRING(64), allowNull: true });
      await queryInterface.addColumn('documents', `${f}_size`, { type: Sequelize.INTEGER, allowNull: true });
    }
    await queryInterface.createTable('document_copies', {
      id: { type: Sequelize.UUID, primaryKey: true, defaultValue: Sequelize.literal('gen_random_uuid()') },
      document_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'documents', key: 'id' }, onDelete: 'RESTRICT' },
      jal_id: { type: Sequelize.UUID, allowNull: false },
      format: { type: Sequelize.STRING(4), allowNull: false },
      destination: { type: Sequelize.STRING(10), allowNull: false },
      // pendiente | verificado | atencion (requiere acción del administrador) | retirado
      status: { type: Sequelize.STRING(12), allowNull: false, defaultValue: 'pendiente' },
      attempts: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      next_attempt_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      last_error_kind: { type: Sequelize.STRING(20), allowNull: true },
      last_error_at: { type: Sequelize.DATE, allowNull: true },
      remote_ref: { type: Sequelize.STRING(500), allowNull: true },
      verified_at: { type: Sequelize.DATE, allowNull: true },
      // Solo en la copia de Storage: al verificarla, vaciar el binario de Postgres.
      // Los documentos migrados entran con false (liberar la base exige aprobación).
      release_db: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });
    await queryInterface.addIndex('document_copies', ['document_id', 'format', 'destination'], { unique: true, name: 'document_copies_unique' });
    await queryInterface.addIndex('document_copies', ['destination', 'status', 'next_attempt_at'], { name: 'document_copies_queue' });
    // Igual que la migración 0026: sin RLS la API pública de Supabase expondría la tabla
    await queryInterface.sequelize.query('ALTER TABLE public.document_copies ENABLE ROW LEVEL SECURITY');
  },

  async down(queryInterface) {
    await queryInterface.dropTable('document_copies');
    for (const f of ['docx', 'pdf']) {
      await queryInterface.removeColumn('documents', `${f}_sha256`);
      await queryInterface.removeColumn('documents', `${f}_size`);
    }
  },
};
