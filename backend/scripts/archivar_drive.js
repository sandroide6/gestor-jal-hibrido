'use strict';
// Archivo histórico de Google Drive: procedimiento EXPLÍCITO del administrador. Nada se
// borra solo. Por defecto es una simulación.
//
//   node scripts/archivar_drive.js <jal_id>                        Simulación: candidatos,
//                                                                   bloqueos y espacio recuperable
//   node scripts/archivar_drive.js <jal_id> --aplicar --confirmar  Manda a la papelera de Drive
//                                                                   SOLO los autorizados
//
// Autorizado = más antiguo que DRIVE_ACTIVE_DAYS, con copia en el equipo de la JAL y en un
// disco externo DISTINTO, ambas verificadas por huella recientemente. Se comprueba de
// nuevo justo antes de cada retiro. El archivo va a la papelera de Drive (recuperable 30
// días; Google libera el espacio al borrarlo al día 30). El registro, las huellas y la
// ubicación local quedan en la aplicación. Reanudable: un retiro cortado a mitad
// ('retirando') se completa al volver a correrlo.
require('dotenv').config();
const { DocumentCopy, sequelize } = require('../src/models');
const ds = require('../src/services/documentStorageService');
const drive = require('../src/services/driveBackupService');
const audit = require('../src/services/auditService');

async function run([jalId, ...flags]) {
  if (!jalId) throw new Error('Uso: archivar_drive.js <jal_id> [--aplicar --confirmar]');
  const apply = flags.includes('--aplicar');
  if (apply && !flags.includes('--confirmar')) throw new Error('--aplicar retira archivos de Drive: agregue --confirmar');
  const plan = await ds.planDriveArchive(jalId, { limit: 1e9 });
  const r = { modo: apply ? 'aplicar' : 'simulacion', candidatos: plan.candidatos, autorizados: plan.autorizados, bytes_recuperables: plan.bytes_recuperables, bloqueos: plan.bloqueos, archivados: 0, problemas: [] };
  if (!apply) return r;
  for (const item of plan._todos.filter((i) => i.autorizado)) {
    // Toma exclusiva: si otra ejecución la tomó, se salta
    const [, meta] = await sequelize.query(
      `UPDATE document_copies SET status = 'retirando', updated_at = NOW() WHERE id = :id AND status IN ('verificado', 'retirando')`,
      { replacements: { id: item.copy_id } },
    );
    if (!meta?.rowCount) continue;
    // Se vuelve a comprobar justo antes: dos copias verificadas en medios distintos
    const fresh = (await ds.planDriveArchive(jalId, { limit: 1e9 }))._todos.find((i) => i.copy_id === item.copy_id);
    if (!fresh?.autorizado) {
      await DocumentCopy.update({ status: 'verificado' }, { where: { id: item.copy_id } });
      r.problemas.push({ radicado: item.numero_radicado, formato: item.format, problema: 'ya no cumple las condiciones' });
      continue;
    }
    try {
      await drive.trashDocumentFile(jalId, item.remote_ref);
      await DocumentCopy.update({ status: 'retirado', retired_at: new Date(), retire_reason: 'archivo_historico' }, { where: { id: item.copy_id } });
      await audit.log({ action: 'document.copy.retire', resource: `documents/${item.document_id}`, result: 'success', metadata: { destino: 'drive', formato: item.format, motivo: 'archivo_historico' } });
      r.archivados++;
    } catch (err) {
      await DocumentCopy.update({ status: 'verificado' }, { where: { id: item.copy_id } });
      r.problemas.push({ radicado: item.numero_radicado, formato: item.format, problema: ds.classify(err) });
    }
  }
  return r;
}

if (require.main === module) {
  run(process.argv.slice(2))
    .then((r) => console.log(JSON.stringify(r, null, 2)))
    .catch((err) => { console.error(err.message); process.exitCode = 1; })
    .finally(() => sequelize.close());
}
module.exports = { run };
