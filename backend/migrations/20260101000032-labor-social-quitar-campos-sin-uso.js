'use strict';

// Desde 2026-11-24 la plantilla «Carta Labor Social.docx» es la versión que la JAL usa hoy
// (convertida a plantilla a partir de un certificado emitido, sin datos personales). Esa
// versión ya no imprime la dirección de residencia ni el lugar del servicio (el texto dice
// fijo «en la Junta Administradora Local»), así que el formulario dejaría de pedirlos.
//
// Quita los campos `direccion` y `lugarservicio` de los tipos que usan esa plantilla desde
// el disco del servidor (template_path, sin plantilla propia en template_data). Los
// documentos ya emitidos conservan sus datos en metadata. Reversible: down los devuelve.
const PLANTILLA = '%Carta Labor Social.docx';
const QUITAR = {
  direccion: { name: 'direccion', label: 'Dirección de residencia', type: 'text', required: true, despues: 'lugardocumento' },
  lugarservicio: { name: 'lugarservicio', label: 'Lugar del servicio social', type: 'text', required: true, despues: 'numerohoras' },
};

async function tipos(queryInterface, soloDisco) {
  const [rows] = await queryInterface.sequelize.query(
    `SELECT id, fields FROM doc_types WHERE template_path LIKE :plantilla${soloDisco ? ' AND template_data IS NULL' : ''}`,
    { replacements: { plantilla: PLANTILLA } }
  );
  return rows;
}

async function guardar(queryInterface, id, fields) {
  await queryInterface.sequelize.query(
    'UPDATE doc_types SET fields = CAST(:fields AS JSONB), updated_at = NOW() WHERE id = :id',
    { replacements: { id, fields: JSON.stringify(fields) } }
  );
}

module.exports = {
  async up(queryInterface) {
    for (const tipo of await tipos(queryInterface, true)) {
      const fields = Array.isArray(tipo.fields) ? tipo.fields : [];
      const nuevos = fields.filter((f) => !(f && f.name in QUITAR));
      if (nuevos.length !== fields.length) await guardar(queryInterface, tipo.id, nuevos);
    }
  },

  async down(queryInterface) {
    for (const tipo of await tipos(queryInterface, false)) {
      const fields = Array.isArray(tipo.fields) ? [...tipo.fields] : [];
      let cambio = false;
      for (const { despues, ...campo } of Object.values(QUITAR)) {
        if (fields.some((f) => f && f.name === campo.name)) continue;
        const i = fields.findIndex((f) => f && f.name === despues);
        fields.splice(i >= 0 ? i + 1 : fields.length, 0, campo);
        cambio = true;
      }
      if (cambio) await guardar(queryInterface, tipo.id, fields);
    }
  },
};
