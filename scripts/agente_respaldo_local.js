'use strict';
// Agente de respaldo local: corre en un equipo de la JAL y guarda en disco una copia de
// cada documento emitido. SIEMPRE inicia él la conexión (salida HTTPS hacia el backend):
// no abre puertos ni necesita túneles. Si el equipo está apagado, las copias quedan
// pendientes en el servidor y este agente las retoma al volver a encenderse.
//
// Por cada copia pendiente: descarga, escribe en un archivo temporal, calcula la huella
// del archivo YA escrito, lo renombra a su nombre final y confirma con esa huella. El
// servidor solo lo marca como respaldado si coincide con la de la versión emitida.
// Una vez al día guarda el manifiesto (huellas y ubicación de cada copia).
//
// Uso:  set GESTOR_URL=https://...   set LOCAL_AGENT_TOKEN=...   node scripts/agente_respaldo_local.js
//       (o doble clic en recibir_documentos.bat). Requiere Node 18 o superior.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BASE = (process.env.GESTOR_URL || '').replace(/\/+$/, '');
const TOKEN = process.env.LOCAL_AGENT_TOKEN || '';
const ROOT = path.resolve(process.env.LOCAL_DOC_OUTPUT_PATH || path.join(__dirname, '..', 'documentos_locales'));
const INTERVAL_MS = Number(process.env.LOCAL_AGENT_INTERVAL_S || 120) * 1000;

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

// La ruta la propone el servidor; aquí se valida que quede dentro de ROOT.
function target(rel) {
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT + path.sep)) throw new Error(`Ruta fuera de la carpeta: ${rel}`);
  return full;
}

async function api(pathname, opts = {}) {
  const res = await fetch(`${BASE}/v1/backup/agent${pathname}`, {
    ...opts,
    headers: { Authorization: `Bearer ${TOKEN}`, ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
    signal: AbortSignal.timeout(90_000), // Render puede tardar ~1 min en despertar
  });
  return res;
}

async function saveCopy(item) {
  const file = target(item.path);
  // Ya escrito y correcto (p. ej. se cortó antes de confirmar): solo confirmar
  if (!fs.existsSync(file) || sha256(fs.readFileSync(file)) !== item.sha256) {
    const res = await api(`/files/${encodeURIComponent(item.copy_id)}`);
    if (!res.ok) throw new Error(`descarga ${res.status}`);
    const bytes = Buffer.from(await res.arrayBuffer());
    if (sha256(bytes) !== item.sha256) throw new Error('la descarga no coincide con la huella');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.parcial`;
    fs.writeFileSync(tmp, bytes);
    fs.renameSync(tmp, file);
  }
  const onDisk = sha256(fs.readFileSync(file));
  const res = await api('/confirm', { method: 'POST', body: JSON.stringify({ copy_id: item.copy_id, sha256: onDisk, path: item.path }) });
  if (!res.ok) throw new Error(`confirmación ${res.status}`);
}

async function saveManifest() {
  const day = new Date().toISOString().slice(0, 10);
  const file = path.join(ROOT, 'manifiestos', `manifiesto_${day}.json`);
  if (fs.existsSync(file)) return;
  const res = await api('/manifest');
  if (!res.ok) throw new Error(`manifiesto ${res.status}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.parcial`, Buffer.from(await res.arrayBuffer()));
  fs.renameSync(`${file}.parcial`, file);
}

async function cycle() {
  const res = await api('/pending?limit=50');
  if (res.status === 401) throw new Error('token rechazado (revise LOCAL_AGENT_TOKEN)');
  if (!res.ok) throw new Error(`pendientes ${res.status}`);
  const items = await res.json();
  let ok = 0;
  for (const item of items) {
    try { await saveCopy(item); ok++; } catch (err) { console.warn(`[agente] ${item.path}: ${err.message}`); }
  }
  if (items.length) console.log(`[agente] ${new Date().toLocaleString()} respaldados ${ok} de ${items.length}`);
  await saveManifest().catch((err) => console.warn(`[agente] ${err.message}`));
  return items.length === 50 && ok > 0; // había más: seguir sin esperar
}

async function main() {
  if (!BASE || TOKEN.length < 32) {
    console.error('[agente] Configure GESTOR_URL y LOCAL_AGENT_TOKEN (32 caracteres o más).');
    process.exit(1);
  }
  console.log(`[agente] Guardando en ${ROOT}`);
  for (;;) {
    let more = false;
    try { more = await cycle(); } catch (err) { console.warn(`[agente] ${err.message}; reintento en ${INTERVAL_MS / 1000} s`); }
    if (!more) await new Promise((r) => setTimeout(r, INTERVAL_MS));
  }
}

if (require.main === module) main();
module.exports = { target, saveCopy, cycle, sha256, ROOT };
