'use strict';
// Trasladar la JAL de un Gestor a otro (nube → computador, computador → nube, nube →
// nube) con un paquete cifrado. Ver docs/07_OPERACION/TRASLADO_Y_RESTAURACION_ENTRE_ENTORNOS.md.
//
// EXPORTAR (Gestor de origen)
//   1. Cierra la emisión: config.traslado.solo_lectura = true. Desde ese momento este
//      Gestor no da radicados ni acepta cambios (middleware/authenticate.js y
//      radicadoService). El UPDATE espera a que terminen los documentos que se estaban
//      creando (que toman la fila de la JAL con FOR SHARE), así ninguno queda por fuera.
//   2. Toma una foto coherente de la base (REPEATABLE READ) y la escribe en el paquete:
//      usuarios (con su firma y el hash de su contraseña, sin el secreto de dos pasos),
//      tipos de documento con sus plantillas, documentos con su PDF y su DOCX (sacados de
//      la base, de Drive o del depósito temporal, comprobados contra su huella),
//      consecutivos del radicado, configuración de la JAL y el registro de auditoría.
//   NO lleva: tokens de Google Drive, credenciales del programa de respaldo, sesiones,
//   ni ninguna variable del servidor (ENCRYPTION_KEY, JWT_*, GOOGLE_*, SUPABASE_*).
//
// IMPORTAR (Gestor de destino)
//   Todo en una sola transacción: si algo falla, el destino queda como estaba. Se puede
//   «ensayar» (se hace todo y al final se revierte) para ver el informe antes de cargar.
//   Solo reemplaza datos del destino si no se pierde nada: el destino no tiene
//   documentos, o está cerrado por un traslado y todos sus radicados vienen en el
//   paquete con contadores iguales o mayores (caso de volver al entorno anterior).
//   Los usuarios llegan con la verificación en dos pasos apagada (su secreto estaba
//   cifrado con la clave del servidor de origen) y deben volver a activarla.
const crypto = require('crypto');
const { Op } = require('sequelize');
const { sequelize, Jal } = require('../models');
const documentStorage = require('./documentStorageService');
const storage = require('./supabaseStorage');
const audit = require('./auditService');
const logger = require('../config/logger');
const { crearEscritor, leerPaquete, validarClave, PaqueteError } = require('../utils/paqueteTraslado');
const appVersion = require('../../package.json').version;

const LOTE = 200;
const FORMATOS = ['docx', 'pdf'];
// Claves de jals.config propias de cada instalación: no viajan y el destino conserva las suyas
const CONFIG_LOCAL = ['drive_backup', 'db_backup', 'traslado'];

// Tablas que viajan. `excluir`: columnas que no salen (secretos o archivos, que van aparte).
const TABLAS = {
  users: { excluir: ['totp_secret', 'totp_last_step'] },
  doc_types: { excluir: [] },
  documents: { excluir: ['file_docx', 'file_pdf'] },
  radicado_counters: { excluir: [] },
  audit_logs: { excluir: [] },
};
const ORDEN = ['users', 'doc_types', 'documents', 'radicado_counters', 'audit_logs'];

const err = (message, status = 409, code = 'TRASLADO_NO_PERMITIDO') => Object.assign(new Error(message), { status, code, expose: true });

function entorno() {
  return process.env.GESTOR_MODO_LOCAL === 'true' ? 'computador' : 'nube';
}

function estadoDe(jal) {
  const t = jal?.config?.traslado || {};
  return {
    solo_lectura: !!t.solo_lectura,
    cerrado_at: t.cerrado_at || null,
    paquete_id: t.paquete_id || null,
    importado: t.importado || null,
    historial: Array.isArray(t.historial) ? t.historial.slice(-20) : [],
  };
}

// ── Solo lectura ─────────────────────────────────────────

const cache = new Map(); // jal_id → { hasta, solo }
async function estaEnSoloLectura(jalId) {
  const c = cache.get(jalId);
  if (c && c.hasta > Date.now()) return c.estado;
  const jal = await Jal.findByPk(jalId, { attributes: ['id', 'config'] });
  const t = jal?.config?.traslado;
  const estado = t?.solo_lectura ? { cerrado_at: t.cerrado_at || null } : false;
  cache.set(jalId, { hasta: Date.now() + 3000, estado });
  return estado;
}
function olvidarCache(jalId) { cache.delete(jalId); }

function errorSoloLectura(cerradoAt) {
  const fecha = cerradoAt ? new Date(cerradoAt).toLocaleString('es-CO', { timeZone: 'America/Bogota' }) : null;
  return Object.assign(new Error(
    `Este Gestor está en solo lectura: la JAL se trasladó a otro lugar${fecha ? ` el ${fecha}` : ''}. ` +
    'Aquí se puede consultar, pero los documentos nuevos se hacen en el Gestor nuevo.'
  ), { status: 423, code: 'JAL_TRASLADADA', expose: true });
}

// ── Utilidades de base ───────────────────────────────────

async function columnas(tabla, transaction) {
  const rows = await sequelize.query(
    `SELECT column_name, udt_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = :tabla`,
    { replacements: { tabla }, type: sequelize.QueryTypes.SELECT, transaction }
  );
  return new Map(rows.map((r) => [r.column_name, r.udt_name]));
}

async function ultimaMigracion(transaction) {
  const [row] = await sequelize.query('SELECT MAX(name) AS name FROM "SequelizeMeta"', { type: sequelize.QueryTypes.SELECT, transaction });
  return row?.name || null;
}

function filtroTabla(tabla) {
  if (tabla === 'audit_logs') return '(jal_id = :jal OR user_id IN (SELECT id FROM users WHERE jal_id = :jal))';
  return 'jal_id = :jal';
}

function configExportable(config) {
  const c = { ...(config || {}) };
  for (const k of CONFIG_LOCAL) delete c[k];
  return c;
}

// ── Exportar ─────────────────────────────────────────────

async function cerrarEmision(jalId, userId) {
  return sequelize.transaction(async (transaction) => {
    const jal = await Jal.findByPk(jalId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!jal) throw err('JAL no encontrada', 404);
    const t = { ...(jal.config?.traslado || {}) };
    const yaCerrada = !!t.solo_lectura;
    if (!yaCerrada) {
      t.solo_lectura = true;
      t.cerrado_at = new Date().toISOString();
      t.cerrado_por = userId;
      t.paquete_id = crypto.randomUUID();
      t.historial = [...(t.historial || []), { evento: 'cerrado', at: t.cerrado_at, por: userId, paquete_id: t.paquete_id }];
      await jal.update({ config: { ...jal.config, traslado: t } }, { transaction });
    }
    return { paqueteId: t.paquete_id, cerradoAt: t.cerrado_at, yaCerrada };
  }).finally(() => olvidarCache(jalId));
}

/**
 * Cierra la emisión (si estaba abierta) y escribe el paquete con `escribir(buffer)`.
 * Devuelve el resumen de lo exportado.
 */
async function exportar({ jalId, userId, clave, escribir, ip }) {
  validarClave(clave);
  const { paqueteId, cerradoAt, yaCerrada } = await cerrarEmision(jalId, userId);
  if (!yaCerrada) {
    await audit.log({ userId, action: 'traslado.cerrar_emision', resource: `jals/${jalId}`, result: 'success', ip, metadata: { paquete_id: paqueteId } });
  }

  const resumen = { paquete_id: paqueteId, conteos: {}, archivos: 0, faltantes: [] };
  await sequelize.transaction({ isolationLevel: 'REPEATABLE READ' }, async (transaction) => {
    const q = (sql, replacements = {}) => sequelize.query(sql, { replacements: { jal: jalId, ...replacements }, type: sequelize.QueryTypes.SELECT, transaction });
    const jal = await Jal.findByPk(jalId, { transaction });

    for (const t of ORDEN) resumen.conteos[t] = Number((await q(`SELECT COUNT(*)::int AS n FROM ${t} WHERE ${filtroTabla(t)}`))[0].n);
    const radicados = (await q('SELECT numero_radicado FROM documents WHERE jal_id = :jal ORDER BY numero_radicado')).map((r) => r.numero_radicado);
    const contadores = await q('SELECT year, tipo_tramite, last_value FROM radicado_counters WHERE jal_id = :jal ORDER BY year, tipo_tramite');
    const [esperados] = await q(`SELECT (COUNT(*) FILTER (WHERE docx_sha256 IS NOT NULL) + COUNT(*) FILTER (WHERE pdf_sha256 IS NOT NULL))::int AS n FROM documents WHERE jal_id = :jal`);
    const con2fa = (await q('SELECT name FROM users WHERE jal_id = :jal AND totp_enabled AND deleted_at IS NULL ORDER BY name')).map((r) => r.name);

    const paquete = crearEscritor(clave, { paqueteId }, escribir);
    await paquete.registro({
      t: 'manifiesto',
      paquete_id: paqueteId,
      creado_at: new Date().toISOString(),
      cerrado_at: cerradoAt,
      origen: { jal_id: jalId, nombre: jal.name, codigo_dependencia: jal.config?.codigo_dependencia || null, entorno: entorno(), version: appVersion },
      ultima_migracion: await ultimaMigracion(transaction),
      conteos: resumen.conteos,
      archivos_esperados: esperados.n,
      radicados,
      contadores,
      usuarios_con_2fa: con2fa,
    });
    await paquete.registro({ t: 'jal', fila: { name: jal.name, logo_url: jal.logo_url, features: jal.features || {}, config: configExportable(jal.config) } });

    for (const tabla of ORDEN) {
      const cols = [...(await columnas(tabla, transaction)).keys()].filter((c) => !TABLAS[tabla].excluir.includes(c));
      const lista = cols.map((c) => `"${c}"`).join(', ');
      if (tabla === 'radicado_counters') {
        const filas = await q(`SELECT ${lista} FROM radicado_counters WHERE jal_id = :jal`);
        if (filas.length) await paquete.registro({ t: 'filas', tabla, filas });
        continue;
      }
      let ultimo = '00000000-0000-0000-0000-000000000000';
      for (;;) {
        const filas = await q(`SELECT ${lista} FROM ${tabla} WHERE ${filtroTabla(tabla)} AND id > :ultimo ORDER BY id LIMIT ${LOTE}`, { ultimo });
        if (!filas.length) break;
        await paquete.registro({ t: 'filas', tabla, filas });
        ultimo = filas[filas.length - 1].id;
      }
    }

    // Archivos: de a pocos documentos para no cargar todos los binarios en memoria
    const { Document } = require('../models');
    let ultimo = '00000000-0000-0000-0000-000000000000';
    for (;;) {
      const docs = await Document.findAll({
        where: { jal_id: jalId, id: { [Op.gt]: ultimo } }, order: [['id', 'ASC']], limit: 10, paranoid: false, transaction,
      });
      if (!docs.length) break;
      for (const d of docs) {
        for (const formato of FORMATOS) {
          if (!d[`${formato}_sha256`]) continue;
          const got = await documentStorage.getVerifiedBytes(d, formato);
          if (!got) { resumen.faltantes.push({ numero_radicado: d.numero_radicado, formato }); continue; }
          await paquete.registro({ t: 'archivo', documento: d.id, formato, sha256: d[`${formato}_sha256`] }, got.bytes);
          resumen.archivos++;
        }
      }
      ultimo = docs[docs.length - 1].id;
    }

    await paquete.cerrar({ t: 'fin', conteos: resumen.conteos, archivos: resumen.archivos, faltantes: resumen.faltantes });
  });

  await audit.log({
    userId, action: 'traslado.exportar', resource: `jals/${jalId}`, result: 'success', ip,
    metadata: { paquete_id: paqueteId, ...resumen.conteos, archivos: resumen.archivos, faltantes: resumen.faltantes.length },
  });
  return resumen;
}

// ── Importar ─────────────────────────────────────────────

async function insertar(tabla, filas, tipos, transaction, { ignorarRepetidos = false } = {}) {
  if (!filas.length) return 0;
  const cols = Object.keys(filas[0]).filter((c) => tipos.has(c));
  const valores = [];
  const grupos = filas.map((f) => `(${cols.map((c) => {
    let v = f[c] === undefined ? null : f[c];
    if (v !== null && (tipos.get(c) === 'jsonb' || tipos.get(c) === 'json')) v = JSON.stringify(v);
    valores.push(v);
    return `$${valores.length}`;
  }).join(', ')})`);
  const sql = `INSERT INTO ${tabla} (${cols.map((c) => `"${c}"`).join(', ')}) VALUES ${grupos.join(', ')}${ignorarRepetidos ? ' ON CONFLICT DO NOTHING' : ''}`;
  const [, n] = await sequelize.query(sql, { bind: valores, transaction });
  return typeof n === 'number' ? n : filas.length;
}

async function comprobarDestino(jalId, manifiesto, transaction) {
  const jal = await Jal.findByPk(jalId, { transaction, lock: transaction.LOCK.UPDATE });
  if (!jal) throw err('JAL no encontrada', 404);
  const estado = estadoDe(jal);
  if (estado.paquete_id && estado.paquete_id === manifiesto.paquete_id && estado.solo_lectura) {
    throw err('Este paquete salió de este mismo Gestor. Si el traslado se canceló, use «Reabrir este Gestor».');
  }
  const destinoMig = await ultimaMigracion(transaction);
  if (manifiesto.ultima_migracion && destinoMig && manifiesto.ultima_migracion > destinoMig) {
    throw err(`Este Gestor es más antiguo que el de origen (le falta ${manifiesto.ultima_migracion}). Actualícelo e intente de nuevo.`, 409, 'TRASLADO_VERSION');
  }

  const q = (sql) => sequelize.query(sql, { replacements: { jal: jalId }, type: sequelize.QueryTypes.SELECT, transaction });
  const propios = (await q('SELECT numero_radicado FROM documents WHERE jal_id = :jal')).map((r) => r.numero_radicado);
  if (propios.length && !estado.solo_lectura) {
    throw err(`Este Gestor ya tiene ${propios.length} documento(s) propios y está en uso. Solo se puede cargar un paquete en un Gestor recién instalado o en uno cerrado por un traslado.`);
  }
  const enPaquete = new Set(manifiesto.radicados || []);
  const perdidos = propios.filter((r) => !enPaquete.has(r));
  if (perdidos.length) {
    throw err(`El paquete no trae ${perdidos.length} radicado(s) que sí están en este Gestor (por ejemplo ${perdidos.slice(0, 3).join(', ')}). Cargarlo los borraría: use un paquete más reciente.`);
  }
  const contadores = await q('SELECT year, tipo_tramite, last_value FROM radicado_counters WHERE jal_id = :jal');
  const delPaquete = new Map((manifiesto.contadores || []).map((c) => [`${c.year}|${c.tipo_tramite}`, Number(c.last_value)]));
  const atras = contadores.filter((c) => (delPaquete.get(`${c.year}|${c.tipo_tramite}`) ?? 0) < Number(c.last_value));
  if (atras.length) {
    throw err(`El consecutivo de este Gestor va más adelante que el del paquete (${atras.map((c) => `${c.year} ${c.tipo_tramite}: ${c.last_value}`).join('; ')}). Cargarlo repetiría radicados.`);
  }
  const codigo = manifiesto.origen?.codigo_dependencia;
  if (codigo) {
    const [otra] = await sequelize.query(
      `SELECT name FROM jals WHERE id <> :jal AND UPPER(config->>'codigo_dependencia') = UPPER(:codigo) LIMIT 1`,
      { replacements: { jal: jalId, codigo }, type: sequelize.QueryTypes.SELECT, transaction }
    );
    if (otra) throw err(`En este Gestor ya hay otra JAL («${otra.name}») con el código de radicado ${codigo}.`);
  }
  return { jal, estado, reemplaza: propios.length };
}

async function vaciarDestino(jalId, transaction) {
  const run = (sql) => sequelize.query(sql, { replacements: { jal: jalId }, transaction });
  await run('DELETE FROM document_copies WHERE jal_id = :jal OR document_id IN (SELECT id FROM documents WHERE jal_id = :jal)');
  await run('DELETE FROM documents WHERE jal_id = :jal');
  await run('DELETE FROM radicado_counters WHERE jal_id = :jal');
  await run('DELETE FROM doc_types WHERE jal_id = :jal');
  await run('DELETE FROM sync_queue WHERE jal_id = :jal OR user_id IN (SELECT id FROM users WHERE jal_id = :jal)');
  await run('DELETE FROM notifications WHERE user_id IN (SELECT id FROM users WHERE jal_id = :jal)');
  await run('DELETE FROM users WHERE jal_id = :jal'); // refresh_tokens se van en cascada
}

/**
 * Lee el paquete de `stream` y lo carga en la JAL `jalId`. Con `ensayo` hace todo y
 * revierte al final. Devuelve el informe.
 */
async function importar({ jalId, userId, clave, stream, ensayo = false, ip }) {
  validarClave(clave);
  const informe = { ensayo, conteos: {}, archivos: 0, faltantes: [], usuarios_sin_2fa: [], reemplazo: 0 };
  const REVERTIR = Symbol('revertir');
  const inicio = Date.now();
  let auditMeta = null;

  try {
    await sequelize.transaction(async (transaction) => {
      let manifiesto = null;
      let fin = null;
      const tipos = {};
      const docs = new Map(); // id → { docx_sha256, pdf_sha256 }
      const usuarios = new Set();
      const copias = [];

      for await (const { meta, bytes } of leerPaquete(stream, clave)) {
        if (!manifiesto) {
          if (meta.t !== 'manifiesto') throw new PaqueteError('El paquete no empieza por su índice.');
          manifiesto = meta;
          const { reemplaza } = await comprobarDestino(jalId, manifiesto, transaction);
          informe.reemplazo = reemplaza;
          informe.origen = manifiesto.origen;
          informe.paquete_id = manifiesto.paquete_id;
          informe.cerrado_at = manifiesto.cerrado_at;
          informe.usuarios_sin_2fa = manifiesto.usuarios_con_2fa || [];
          await vaciarDestino(jalId, transaction);
          continue;
        }
        if (meta.t === 'jal') {
          const jal = await Jal.findByPk(jalId, { transaction });
          const local = {};
          for (const k of CONFIG_LOCAL) if (jal.config?.[k] !== undefined) local[k] = jal.config[k];
          const f = meta.fila || {};
          await jal.update({
            name: f.name || jal.name,
            logo_url: f.logo_url ?? null,
            features: f.features || {},
            config: { ...configExportable(f.config), ...local },
          }, { transaction });
        } else if (meta.t === 'filas') {
          const tabla = meta.tabla;
          if (!TABLAS[tabla]) throw new PaqueteError(`El paquete trae una tabla desconocida (${tabla}).`);
          tipos[tabla] = tipos[tabla] || await columnas(tabla, transaction);
          const ahora = new Date().toISOString();
          const filas = (meta.filas || []).map((f) => {
            const r = { ...f };
            for (const c of TABLAS[tabla].excluir) delete r[c];
            if ('jal_id' in r || tabla !== 'audit_logs') r.jal_id = jalId;
            if (tabla === 'users') {
              Object.assign(r, { totp_enabled: false, totp_secret: null, totp_last_step: null, tokens_invalid_before: ahora, failed_attempts: 0, locked_until: null });
            }
            if (tabla === 'users') usuarios.add(r.id);
            if (tabla === 'documents') {
              // Un documento solo puede apuntar a usuarios que llegan en el mismo paquete
              for (const c of ['user_id', 'edil_id', 'reviewed_by', 'anulado_por']) {
                if (r[c] && !usuarios.has(r[c])) throw new PaqueteError('Un documento del paquete apunta a un usuario que no viene en él.');
              }
              docs.set(r.id, { docx_sha256: r.docx_sha256, pdf_sha256: r.pdf_sha256 });
            }
            return r;
          });
          if (tabla === 'users' && filas.length) {
            const choques = await sequelize.query(
              'SELECT email FROM users WHERE LOWER(email) IN (:emails) AND jal_id <> :jal',
              { replacements: { emails: filas.map((f) => String(f.email).toLowerCase()), jal: jalId }, type: sequelize.QueryTypes.SELECT, transaction }
            );
            if (choques.length) throw err(`Estos correos ya los usa otra JAL en este Gestor: ${choques.map((c) => c.email).join(', ')}.`);
          }
          await insertar(tabla, filas, tipos[tabla], transaction, { ignorarRepetidos: tabla === 'audit_logs' });
          informe.conteos[tabla] = (informe.conteos[tabla] || 0) + filas.length;
        } else if (meta.t === 'archivo') {
          const esperado = docs.get(meta.documento)?.[`${meta.formato}_sha256`];
          if (!FORMATOS.includes(meta.formato) || !esperado || !bytes) throw new PaqueteError('El paquete trae un archivo que no corresponde a ningún documento.');
          if (documentStorage.sha256(bytes) !== esperado) throw new PaqueteError('Un archivo del paquete no coincide con su huella.');
          await sequelize.query(`UPDATE documents SET file_${meta.formato} = $1 WHERE id = $2 AND jal_id = $3`, { bind: [bytes, meta.documento, jalId], transaction });
          for (const destination of ['storage', 'drive', 'local']) {
            if (destination === 'storage' && !storage.isConfigured()) continue;
            // release_db=false: el archivo se queda en la base del destino (no bloquea la
            // bandeja de documentos nuevos); se libera después con migrar_archivos.js.
            copias.push({ document_id: meta.documento, jal_id: jalId, format: meta.formato, destination, release_db: false });
          }
          informe.archivos++;
        } else if (meta.t === 'fin') {
          fin = meta;
        } else {
          throw new PaqueteError(`Registro desconocido en el paquete (${meta.t}).`);
        }
      }
      if (!manifiesto || !fin) throw new PaqueteError('El paquete está incompleto.', 'PAQUETE_INCOMPLETO');

      // Lo que llegó debe ser exactamente lo que el origen dijo que mandaba
      for (const t of ORDEN) {
        const esperado = Number(manifiesto.conteos?.[t] || 0);
        if ((informe.conteos[t] || 0) !== esperado) throw new PaqueteError(`El paquete está incompleto: ${t} trae ${informe.conteos[t] || 0} de ${esperado}.`);
      }
      if (informe.archivos !== Number(fin.archivos)) throw new PaqueteError('El paquete está incompleto: faltan archivos.');
      informe.faltantes = fin.faltantes || [];

      const { DocumentCopy } = require('../models');
      for (let i = 0; i < copias.length; i += 500) {
        await DocumentCopy.bulkCreate(copias.slice(i, i + 500), { transaction, ignoreDuplicates: true });
      }

      // Comprobación final: los radicados y consecutivos cargados son los del paquete
      const q = (sql) => sequelize.query(sql, { replacements: { jal: jalId }, type: sequelize.QueryTypes.SELECT, transaction });
      const cargados = (await q('SELECT numero_radicado FROM documents WHERE jal_id = :jal ORDER BY numero_radicado')).map((r) => r.numero_radicado);
      if (cargados.join('\n') !== [...(manifiesto.radicados || [])].sort().join('\n')) throw new PaqueteError('Los radicados cargados no coinciden con el índice del paquete.');
      informe.ultimo_radicado = cargados.length ? cargados[cargados.length - 1] : null;
      informe.contadores = await q('SELECT year, tipo_tramite, last_value FROM radicado_counters WHERE jal_id = :jal ORDER BY year, tipo_tramite');

      const jal = await Jal.findByPk(jalId, { transaction });
      const t = { ...(jal.config?.traslado || {}) };
      const ahora = new Date().toISOString();
      t.solo_lectura = false;
      t.importado = { at: ahora, por: userId, paquete_id: manifiesto.paquete_id, origen: manifiesto.origen, cerrado_at: manifiesto.cerrado_at };
      t.paquete_id = null;
      t.historial = [...(t.historial || []), { evento: 'importado', at: ahora, por: userId, paquete_id: manifiesto.paquete_id, origen: manifiesto.origen?.entorno }];
      await jal.update({ config: { ...jal.config, traslado: t } }, { transaction });

      auditMeta = { paquete_id: manifiesto.paquete_id, origen: manifiesto.origen?.entorno, ...informe.conteos, archivos: informe.archivos, faltantes: informe.faltantes.length };
      if (ensayo) throw REVERTIR;
    });
  } catch (e) {
    if (e !== REVERTIR) {
      logger.warn('traslado.importar: no se cargó el paquete', { jalId, error: e.message, code: e.code });
      await audit.log({ userId, action: ensayo ? 'traslado.ensayo' : 'traslado.importar', resource: `jals/${jalId}`, result: 'failure', ip, metadata: { motivo: String(e.message).slice(0, 300) } }).catch(() => {});
      throw e;
    }
  } finally {
    olvidarCache(jalId);
  }
  // Después de la transacción: en una carga real el usuario que la hizo ya no existe en
  // este Gestor (llegaron los del paquete); el registro queda igual, con su id.
  await audit.log({ userId, action: ensayo ? 'traslado.ensayo' : 'traslado.importar', resource: `jals/${jalId}`, result: 'success', ip, metadata: auditMeta });
  informe.segundos = Math.round((Date.now() - inicio) / 1000);
  if (!ensayo) documentStorage.runOnce();
  return informe;
}

// ── Reabrir (cancelar un traslado) ───────────────────────

async function reabrir({ jalId, userId, motivo, ip }) {
  const r = await sequelize.transaction(async (transaction) => {
    const jal = await Jal.findByPk(jalId, { transaction, lock: transaction.LOCK.UPDATE });
    const t = { ...(jal.config?.traslado || {}) };
    if (!t.solo_lectura) throw err('Este Gestor no está cerrado.');
    const ahora = new Date().toISOString();
    t.historial = [...(t.historial || []), { evento: 'reabierto', at: ahora, por: userId, paquete_id: t.paquete_id, motivo }];
    t.solo_lectura = false;
    t.paquete_id = null;
    await jal.update({ config: { ...jal.config, traslado: t } }, { transaction });
    return { reabierto_at: ahora };
  }).finally(() => olvidarCache(jalId));
  await audit.log({ userId, action: 'traslado.reabrir', resource: `jals/${jalId}`, result: 'success', ip, metadata: { motivo } });
  return r;
}

// ── Estado para la pantalla ──────────────────────────────

async function resumen(jalId) {
  const jal = await Jal.findByPk(jalId);
  const q = (sql) => sequelize.query(sql, { replacements: { jal: jalId }, type: sequelize.QueryTypes.SELECT });
  const [c] = await q(`SELECT
      (SELECT COUNT(*) FROM users WHERE jal_id = :jal AND deleted_at IS NULL)::int AS usuarios,
      (SELECT COUNT(*) FROM documents WHERE jal_id = :jal)::int AS documentos,
      (SELECT COUNT(*) FROM doc_types WHERE jal_id = :jal AND deleted_at IS NULL)::int AS tipos,
      (SELECT COALESCE(SUM(COALESCE(docx_size, 0) + COALESCE(pdf_size, 0)), 0) FROM documents WHERE jal_id = :jal)::bigint AS bytes`);
  const con2fa = (await q('SELECT name FROM users WHERE jal_id = :jal AND totp_enabled AND deleted_at IS NULL ORDER BY name')).map((r) => r.name);
  const [ult] = await q('SELECT numero_radicado FROM documents WHERE jal_id = :jal ORDER BY created_at DESC, numero_radicado DESC LIMIT 1');
  return {
    jal: jal.name,
    entorno: entorno(),
    version: appVersion,
    ...estadoDe(jal),
    conteos: { usuarios: c.usuarios, documentos: c.documentos, tipos: c.tipos },
    tamano_estimado_mb: Math.ceil(Number(c.bytes) / (1024 * 1024)),
    ultimo_radicado: ult?.numero_radicado || null,
    usuarios_con_2fa: con2fa,
    puede_recibir: c.documentos === 0 || estadoDe(jal).solo_lectura,
  };
}

module.exports = { exportar, importar, reabrir, resumen, estaEnSoloLectura, errorSoloLectura, estadoDe, olvidarCache, _internals: { cerrarEmision, comprobarDestino } };
