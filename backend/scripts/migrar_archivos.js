'use strict';
// Migra los binarios existentes (documents.file_docx / file_pdf) a los tres destinos.
// Reanudable e idempotente: se puede cortar y volver a correr; nunca duplica copias.
//
//   node scripts/migrar_archivos.js                      Ensayo (no cambia nada) + informe
//   node scripts/migrar_archivos.js --aplicar            Registra huellas y crea copias pendientes.
//                                                        NO borra nada de la base (release_db=false).
//   node scripts/migrar_archivos.js --liberar-bd --confirmar
//                                                        Vacía file_docx/file_pdf SOLO donde Drive
//                                                        (comprobado ahora) y el equipo local tienen
//                                                        copia verificada. Luego: VACUUM FULL documents.
//   node scripts/migrar_archivos.js --rehidratar         Reversión: vuelve a llenar file_docx/file_pdf
//                                                        desde una copia verificada.
//   --incluir-eliminados   también los documentos con borrado lógico (por defecto se dejan igual)
//
// Escribe el informe en migracion_archivos_<fecha>.json (sin datos de la persona).
require('dotenv').config();
const fs = require('fs');
const { Op } = require('sequelize');
const { Document, DocumentCopy, sequelize } = require('../src/models');
const ds = require('../src/services/documentStorageService');
const drive = require('../src/services/driveBackupService');

async function forEachDoc(where, paranoid, fn) {
  let lastId = '00000000-0000-0000-0000-000000000000';
  for (;;) { // de a 20 para no cargar todos los binarios en memoria
    const docs = await Document.findAll({ where: { ...where, id: { [Op.gt]: lastId } }, order: [['id', 'ASC']], limit: 20, paranoid });
    if (!docs.length) return;
    for (const d of docs) await fn(d);
    lastId = docs[docs.length - 1].id;
  }
}

async function run(argv = process.argv.slice(2), { writeReport = true } = {}) {
  const args = new Set(argv);
  const mode = args.has('--rehidratar') ? 'rehidratar' : args.has('--liberar-bd') ? 'liberar-bd' : args.has('--aplicar') ? 'aplicar' : 'ensayo';
  const paranoid = !args.has('--incluir-eliminados');
  const r = { modo: mode, inicio: new Date().toISOString(), documentos: 0, formatos: {}, problemas: [] };
  const count = (k) => { r.formatos[k] = (r.formatos[k] || 0) + 1; };
  const withBytes = { [Op.or]: [{ file_docx: { [Op.ne]: null } }, { file_pdf: { [Op.ne]: null } }] };

  if (mode === 'ensayo' || mode === 'aplicar') {
    await forEachDoc(withBytes, paranoid, async (d) => {
      r.documentos++;
      const toRegister = {};
      for (const f of ds.FORMATS) {
        const buf = d[`file_${f}`];
        if (!buf) continue;
        const sha = d[`${f}_sha256`];
        if (!sha) { toRegister[f] = buf; count(`${f}_por_registrar`); r.bytes = (r.bytes || 0) + buf.length; continue; }
        if (ds.sha256(buf) !== sha) { r.problemas.push({ id: d.id, formato: f, problema: 'binario distinto de la huella registrada' }); continue; }
        count(`${f}_ya_registrado`);
      }
      if (mode === 'aplicar' && Object.keys(toRegister).length) {
        await sequelize.transaction((transaction) => ds.registerFiles(d, toRegister, { transaction, releaseDb: false }));
      }
    });
  }

  if (mode === 'liberar-bd') {
    if (!args.has('--confirmar')) throw new Error('--liberar-bd borra binarios de la base: agregue --confirmar');
    await forEachDoc(withBytes, paranoid, async (d) => {
      r.documentos++;
      for (const f of ds.FORMATS) {
        if (!d[`file_${f}`]) continue;
        const copies = await DocumentCopy.findAll({ where: { document_id: d.id, format: f, status: 'verificado', destination: { [Op.in]: ['drive', 'local'] } } });
        const dc = copies.find((c) => c.destination === 'drive');
        if (!dc || !copies.some((c) => c.destination === 'local')) { count(`${f}_sin_dos_copias`); continue; }
        // Nunca la última copia: Drive se comprueba ahora, no solo por el registro
        if (!(await drive.verifyDocumentFile(d.jal_id, dc.remote_ref, d[`${f}_sha256`], d[`${f}_size`]))) {
          r.problemas.push({ id: d.id, formato: f, problema: 'la copia de Drive no se pudo comprobar' });
          continue;
        }
        await d.update({ [`file_${f}`]: null });
        count(`${f}_liberado`);
      }
    });
    r.siguiente_paso = 'Ejecutar VACUUM FULL documents; en horario sin uso para devolver el espacio';
  }

  if (mode === 'rehidratar') {
    await forEachDoc({ [Op.or]: [{ file_docx: null, docx_sha256: { [Op.ne]: null } }, { file_pdf: null, pdf_sha256: { [Op.ne]: null } }] }, paranoid, async (d) => {
      r.documentos++;
      for (const f of ds.FORMATS) {
        if (d[`file_${f}`] || !d[`${f}_sha256`]) continue;
        const got = await ds.getVerifiedBytes(d, f);
        if (!got) { r.problemas.push({ id: d.id, formato: f, problema: 'sin copia verificada para rehidratar' }); continue; }
        await d.update({ [`file_${f}`]: got.bytes });
        count(`${f}_rehidratado_desde_${got.source}`);
      }
    });
  }

  r.fin = new Date().toISOString();
  const out = `migracion_archivos_${r.inicio.slice(0, 19).replace(/[:T]/g, '-')}.json`;
  if (writeReport) {
    fs.writeFileSync(out, JSON.stringify(r, null, 2));
    console.log(JSON.stringify(r, null, 2));
    console.log(`Informe: ${out}`);
  }
  return r;
}

if (require.main === module) {
  run().then(() => sequelize.close()).catch((err) => { console.error(err.message); process.exitCode = 1; return sequelize.close(); });
}
module.exports = { run };
