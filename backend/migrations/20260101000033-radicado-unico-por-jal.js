'use strict';

// MJ-02 (docs/08_REPLICACION/ESTRATEGIA_MULTIJAL.md): el radicado era único en TODA la
// base. Si dos JAL compartían el código de dependencia (por ejemplo el «JAL» por defecto),
// la segunda no podía emitir su primer documento (error 500). El consecutivo ya se lleva
// por JAL (radicado_counters: jal_id + año + tipo de trámite), así que la unicidad que
// corresponde es la misma: (jal_id, numero_radicado).
//
// down vuelve al índice global; falla a propósito si ya hay dos JAL con el mismo radicado.
const VIEJO = 'idx_documents_numero_radicado_unique';
const NUEVO = 'idx_documents_jal_numero_radicado_unique';

module.exports = {
  async up(queryInterface) {
    await queryInterface.addIndex('documents', ['jal_id', 'numero_radicado'], { name: NUEVO, unique: true });
    await queryInterface.removeIndex('documents', VIEJO);
  },

  async down(queryInterface) {
    await queryInterface.addIndex('documents', ['numero_radicado'], { name: VIEJO, unique: true });
    await queryInterface.removeIndex('documents', NUEVO);
  },
};
