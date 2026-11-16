'use strict';
// Programa de respaldo del equipo de la JAL: guarda en una carpeta normal una copia de
// cada documento emitido, organizada por año y tipo, legible sin la aplicación.
// SIEMPRE inicia él la conexión (HTTPS saliente hacia el backend): no abre puertos.
// Si el equipo está apagado, las copias quedan pendientes en el servidor y se retoman.
//
// Por cada copia pendiente: comprueba espacio, descarga, verifica tamaño y huella, escribe
// a un archivo provisional, vuelve a calcular la huella del archivo YA escrito, lo
// renombra a su nombre final y confirma. Un archivo existente distinto NO se pisa: se
// aparta con otro nombre. Nunca borra documentos por una eliminación remota.
// Los fallos se informan al servidor, que lleva los reintentos con espera progresiva.
// Una vez al día guarda el manifiesto y vuelve a verificar las copias antiguas.
//
// Uso (lo ejecuta la tarea programada de Windows; ver scripts/windows/instalar.ps1):
//   node agente_respaldo_local.js --una-vez            un ciclo completo y termina
//   node agente_respaldo_local.js                      en bucle (cada LOCAL_AGENT_INTERVAL_S)
//   node agente_respaldo_local.js --verificar-externo E:\GestorJAL
//                                                      verifica la copia manual en un disco externo
// Variables: GESTOR_URL, LOCAL_AGENT_TOKEN (credencial del equipo), LOCAL_DOC_OUTPUT_PATH,
// LOCAL_MIN_FREE_MB (500). Requiere Node 18.15 o superior.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const VERSION = '2.0.0';
// Se leen al usarse (no al cargar) para poder cambiarlas en pruebas
const BASE = () => (process.env.GESTOR_URL || '').replace(/\/+$/, '');
const TOKEN = () => process.env.LOCAL_AGENT_TOKEN || '';
const ROOT = () => path.resolve(process.env.LOCAL_DOC_OUTPUT_PATH || path.join(__dirname, '..', 'documentos_locales'));
const INTERVAL_MS = Number(process.env.LOCAL_AGENT_INTERVAL_S || 120) * 1000;
const MIN_FREE = () => Number(process.env.LOCAL_MIN_FREE_MB || 500) * 1024 * 1024;
const STATE_DIR = () => path.join(ROOT(), '.agente');

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const sha256File = (file) => sha256(fs.readFileSync(file));
const stamp = () => new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);

class AgentError extends Error {
  constructor(kind, message) { super(message); this.kind = kind; }
}

// La ruta la propone el servidor; aquí se valida que quede dentro de la carpeta.
function target(rel, root = ROOT()) {
  const full = path.resolve(root, rel);
  if (!full.startsWith(root + path.sep)) throw new AgentError('permisos', `Ruta fuera de la carpeta: ${rel}`);
  return full;
}

// Identificador del disco que contiene una carpeta (en Windows, el número de serie del
// volumen). Sirve para exigir que el disco externo sea otro medio.
function deviceId(dir) {
  return `dev-${fs.statSync(dir).dev}`;
}

function freeBytes(dir) {
  try { const s = fs.statfsSync(dir); return s.bavail * s.bsize; } catch { return null; }
}

function fsKind(err) {
  if (err instanceof AgentError) return err.kind;
  if (['ENOSPC', 'EDQUOT'].includes(err.code)) return 'sin_espacio';
  if (['EACCES', 'EPERM', 'EROFS', 'EBUSY'].includes(err.code)) return 'permisos';
  if (err.name === 'TimeoutError' || err.name === 'AbortError') return 'timeout';
  return 'caido';
}

async function api(pathname, opts = {}) {
  const res = await fetch(`${BASE()}/v1/backup/agent${pathname}`, {
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    headers: { Authorization: `Bearer ${TOKEN()}`, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
    signal: AbortSignal.timeout(90_000), // Render gratuito puede tardar ~1 min en despertar
  });
  if (res.status === 401) throw new AgentError('revocado', 'credencial del equipo rechazada o revocada: pida una nueva al administrador');
  return res;
}

// Un archivo existente con otro contenido no se pisa: se aparta con otro nombre.
function setAside(file) {
  const ext = path.extname(file);
  const aside = `${file.slice(0, -ext.length)}.diferente-${stamp()}${ext}`;
  fs.renameSync(file, aside);
  return aside;
}

async function saveCopy(item, log) {
  const file = target(item.path);
  if (fs.existsSync(file)) {
    if (sha256File(file) === item.sha256) return confirm(item); // ya estaba bien (se cortó antes de confirmar)
    log.push(`archivo distinto apartado: ${path.basename(setAside(file))}`);
  }
  const free = freeBytes(ROOT());
  if (free != null && free < (item.size || 0) + MIN_FREE()) throw new AgentError('sin_espacio', `quedan ${Math.round(free / 1048576)} MB libres`);
  const res = await api(`/files/${encodeURIComponent(item.copy_id)}`);
  if (res.status === 503) throw new AgentError('origen_no_disponible', 'el servidor no tiene ahora una copia verificada');
  if (!res.ok) throw new AgentError('caido', `descarga ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if ((item.size != null && bytes.length !== Number(item.size)) || sha256(bytes) !== item.sha256) {
    throw new AgentError('corrupto', 'la descarga no coincide en tamaño o huella');
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.parcial`; // un corte deja solo este; el siguiente ciclo lo reemplaza
  fs.writeFileSync(tmp, bytes);
  if (sha256File(tmp) !== item.sha256) { fs.rmSync(tmp, { force: true }); throw new AgentError('corrupto', 'el archivo escrito no coincide'); }
  fs.renameSync(tmp, file);
  return confirm(item);
}

async function confirm(item) {
  const file = target(item.path);
  const onDisk = fs.readFileSync(file);
  const res = await api('/confirm', { method: 'POST', body: { copy_id: item.copy_id, sha256: sha256(onDisk), size: onDisk.length, path: item.path, medio: deviceId(ROOT()) } });
  if (!res.ok) throw new AgentError('corrupto', `confirmación ${res.status}`);
}

async function report(item, err) {
  await api('/report', { method: 'POST', body: { copy_id: item.copy_id, kind: fsKind(err) } }).catch(() => {});
}

function dailyFile(name) {
  return path.join(STATE_DIR(), `${name}_${new Date().toISOString().slice(0, 10)}`);
}

async function saveManifest() {
  const day = new Date().toISOString().slice(0, 10);
  const file = path.join(ROOT(), 'manifiestos', `manifiesto_${day}.json`);
  if (fs.existsSync(file)) return;
  const res = await api('/manifest');
  if (!res.ok) throw new AgentError('caido', `manifiesto ${res.status}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.parcial`, Buffer.from(await res.arrayBuffer()));
  fs.renameSync(`${file}.parcial`, file);
}

// Verificación periódica de lo ya confirmado: ausente o modificado vuelve a pendiente.
async function reverify({ force = false } = {}) {
  if (!force && fs.existsSync(dailyFile('verificacion'))) return null;
  const res = await api('/verify');
  if (!res.ok) throw new AgentError('caido', `verificación ${res.status}`);
  const items = await res.json();
  const resultados = items.map((it) => {
    let file;
    try { file = target(it.path); } catch { return { copy_id: it.copy_id, estado: 'ausente' }; }
    if (!fs.existsSync(file)) return { copy_id: it.copy_id, estado: 'ausente' };
    return { copy_id: it.copy_id, estado: sha256File(file) === it.sha256 ? 'ok' : 'modificado' };
  });
  if (resultados.length) await api('/verify', { method: 'POST', body: { resultados } });
  fs.mkdirSync(STATE_DIR(), { recursive: true });
  fs.writeFileSync(dailyFile('verificacion'), new Date().toISOString());
  return resultados;
}

async function cycle() {
  fs.mkdirSync(ROOT(), { recursive: true });
  const log = [];
  let ok = 0; let fallidos = 0;
  for (let round = 0; round < 50; round++) { // hasta 2.500 copias por ejecución
    const res = await api('/pending?limit=50');
    if (!res.ok) throw new AgentError('caido', `pendientes ${res.status}`);
    const items = await res.json();
    let stop = false;
    for (const item of items) {
      try { await saveCopy(item, log); ok++; } catch (err) {
        if (err.kind === 'revocado') throw err;
        fallidos++;
        log.push(`${item.path}: ${fsKind(err)} (${err.message})`);
        await report(item, err);
        if (fsKind(err) === 'sin_espacio' || fsKind(err) === 'permisos') { stop = true; break; } // los demás fallarían igual
      }
    }
    if (stop || items.length < 50 || ok === 0) break;
  }
  await saveManifest().catch((err) => log.push(`manifiesto: ${err.message}`));
  await reverify().catch((err) => log.push(`verificación: ${err.message}`));
  await api('/heartbeat', { method: 'POST', body: { version: VERSION, ok, fallidos, libre_bytes: freeBytes(ROOT()), medio: deviceId(ROOT()), errores: log } }).catch(() => {});
  if (ok || fallidos) console.log(`[agente] ${new Date().toLocaleString()} respaldados ${ok}, con error ${fallidos}`);
  for (const l of log) console.warn(`[agente] ${l}`);
  return { ok, fallidos, log };
}

// Disco externo: el administrador copió la carpeta (p. ej. con el Explorador o robocopy).
// Se compara cada archivo con la huella del manifiesto y el servidor solo lo cuenta si
// coincide y el disco es distinto al del equipo.
async function verifyExternal(dir) {
  const root = path.resolve(dir);
  if (!fs.existsSync(root)) throw new AgentError('ausente', `No existe ${root}`);
  const medio = deviceId(root);
  if (medio === deviceId(ROOT())) throw new AgentError('mismo_disco', 'Esa carpeta está en el mismo disco que la copia del equipo: no cuenta como segunda copia');
  const res = await api('/manifest');
  if (!res.ok) throw new AgentError('caido', `manifiesto ${res.status}`);
  const { documentos } = await res.json();
  const resultados = [];
  for (const d of documentos) {
    for (const c of d.copias.filter((x) => x.destino === 'local' && x.estado === 'verificado' && x.ref)) {
      let file;
      try { file = target(c.ref, root); } catch { continue; }
      const sha = fs.existsSync(file) ? sha256File(file) : null;
      resultados.push({ copy_id: c.copy_id, sha256: sha, path: c.ref });
    }
  }
  const out = await api('/external', { method: 'POST', body: { medio, resultados } });
  const body = await out.json();
  if (!out.ok) throw new AgentError('mismo_disco', body.message || `externo ${out.status}`);
  return { revisados: resultados.length, ...body };
}

// Evita ejecuciones simultáneas: un candado en la carpeta; uno de más de 30 min se
// considera abandonado (corte de luz, cierre forzado).
function lock() {
  const file = path.join(STATE_DIR(), 'agente.lock');
  fs.mkdirSync(STATE_DIR(), { recursive: true });
  try {
    if (fs.existsSync(file) && Date.now() - fs.statSync(file).mtimeMs > 30 * 60000) fs.rmSync(file, { force: true });
    fs.writeFileSync(file, String(process.pid), { flag: 'wx' });
  } catch { return null; }
  return () => fs.rmSync(file, { force: true });
}

async function main(argv = process.argv.slice(2)) {
  if (!BASE() || TOKEN().length < 32) {
    console.error('[agente] Configure GESTOR_URL y LOCAL_AGENT_TOKEN (credencial del equipo).');
    return 1;
  }
  const ext = argv.indexOf('--verificar-externo');
  if (ext >= 0) {
    try { console.log(JSON.stringify(await verifyExternal(argv[ext + 1] || ''), null, 2)); return 0; } catch (err) { console.error(`[agente] ${err.message}`); return 1; }
  }
  const unlock = lock();
  if (!unlock) { console.log('[agente] Ya hay otra ejecución en curso.'); return 0; }
  try {
    for (;;) {
      try { await cycle(); } catch (err) {
        console.warn(`[agente] ${err.message}`);
        if (err.kind === 'revocado') return 2;
      }
      if (argv.includes('--una-vez')) return 0;
      await new Promise((r) => setTimeout(r, INTERVAL_MS));
    }
  } finally { unlock(); }
}

if (require.main === module) main().then((code) => { process.exitCode = code; });
module.exports = { target, saveCopy, cycle, sha256, verifyExternal, reverify, lock, deviceId, main, ROOT, VERSION };
