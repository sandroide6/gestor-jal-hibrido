'use strict';
// Restaurar el archivo de un documento emitido.
//
//   node scripts/restaurar_documento.js <id> <docx|pdf> --extraer [salida]
//       Escribe el archivo desde la mejor copia verificada (Drive → Storage → base).
//   node scripts/restaurar_documento.js <id> <docx|pdf> --reponer <archivo>
//       Repone el archivo desde una copia externa (p. ej. la del equipo local). Solo se
//       acepta si su huella coincide con la registrada al emitirlo; nunca se regenera.
//       Queda en la base y las copias de Drive y Storage se vuelven a crear.
require('dotenv').config();
const fs = require('fs');
const { Document, DocumentCopy, sequelize } = require('../src/models');
const ds = require('../src/services/documentStorageService');

async function run([id, format, action, file]) {
  if (!id || !ds.FORMATS.includes(format) || !['--extraer', '--reponer'].includes(action)) {
    throw new Error('Uso: restaurar_documento.js <id> <docx|pdf> --extraer [salida] | --reponer <archivo>');
  }
  const doc = await Document.findByPk(id, { paranoid: false });
  if (!doc) throw new Error('Documento no encontrado');
  const expected = doc[`${format}_sha256`];

  if (action === '--extraer') {
    const got = await ds.getVerifiedBytes(doc, format);
    if (!got) throw new Error('No hay ninguna copia verificada en línea; use la del equipo local con --reponer');
    const out = file || `${doc.numero_radicado || doc.id}.${format}`.replace(/[^a-zA-Z0-9._-]+/g, '_');
    fs.writeFileSync(out, got.bytes);
    return { archivo: out, origen: got.source };
  }

  if (!file) throw new Error('Indique el archivo a reponer');
  const bytes = fs.readFileSync(file);
  if (!expected) throw new Error('El documento no tiene huella registrada; no se puede comprobar que sea el emitido');
  if (ds.sha256(bytes) !== expected) throw new Error('La huella del archivo no coincide con la del documento emitido');
  await sequelize.transaction(async (transaction) => {
    await doc.update({ [`file_${format}`]: bytes }, { transaction });
    // Lo que no esté verificado ahora (o ya se retiró) se vuelve a copiar desde la base
    await DocumentCopy.update(
      { status: 'pendiente', attempts: 0, next_attempt_at: new Date(), release_db: false },
      { where: { document_id: doc.id, format, destination: ['drive', 'storage'] }, transaction },
    );
  });
  return { repuesto: true };
}

if (require.main === module) {
  run(process.argv.slice(2))
    .then((r) => console.log(JSON.stringify(r)))
    .catch((err) => { console.error(err.message); process.exitCode = 1; })
    .finally(() => sequelize.close());
}
module.exports = { run };
