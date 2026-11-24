'use strict';

// La plantilla «Citaciones Sesiones.docx» usaba {cargo} en el bloque del destinatario, y
// {cargo} es el cargo de quien firma: la citación salía con el cargo del edil debajo del
// nombre del citado. Desde 2026-11-24 la plantilla usa {cargo_citado} en ese bloque
// (y {jal_correo} donde antes había «XXXXX@XXXXXX» resaltado en amarillo).
//
// Esta migración agrega el campo «Cargo del citado» (opcional) a los tipos que usan esa
// plantilla desde el disco del servidor (template_path, sin plantilla propia cargada en
// template_data). No toca tipos con una plantilla subida desde el panel, que pueden no
// tener la etiqueta. Es reversible: down quita solo el campo agregado.
const PLANTILLA = '%Citaciones Sesiones.docx';
const CAMPO = { name: 'cargo_citado', label: 'Cargo del citado', type: 'text', required: false };

module.exports = {
  async up(queryInterface) {
    const [tipos] = await queryInterface.sequelize.query(
      `SELECT id, fields FROM doc_types
        WHERE template_path LIKE :plantilla AND template_data IS NULL`,
      { replacements: { plantilla: PLANTILLA } }
    );
    for (const tipo of tipos) {
      const fields = Array.isArray(tipo.fields) ? tipo.fields : [];
      if (fields.some((f) => f && f.name === CAMPO.name)) continue;
      const i = fields.findIndex((f) => f && f.name === 'nombre_directivo');
      const nuevos = [...fields];
      nuevos.splice(i >= 0 ? i + 1 : nuevos.length, 0, CAMPO);
      await queryInterface.sequelize.query(
        'UPDATE doc_types SET fields = CAST(:fields AS JSONB), updated_at = NOW() WHERE id = :id',
        { replacements: { id: tipo.id, fields: JSON.stringify(nuevos) } }
      );
    }
  },

  async down(queryInterface) {
    const [tipos] = await queryInterface.sequelize.query(
      `SELECT id, fields FROM doc_types WHERE template_path LIKE :plantilla`,
      { replacements: { plantilla: PLANTILLA } }
    );
    for (const tipo of tipos) {
      const fields = Array.isArray(tipo.fields) ? tipo.fields : [];
      if (!fields.some((f) => f && f.name === CAMPO.name)) continue;
      await queryInterface.sequelize.query(
        'UPDATE doc_types SET fields = CAST(:fields AS JSONB), updated_at = NOW() WHERE id = :id',
        { replacements: { id: tipo.id, fields: JSON.stringify(fields.filter((f) => f.name !== CAMPO.name)) } }
      );
    }
  },
};
