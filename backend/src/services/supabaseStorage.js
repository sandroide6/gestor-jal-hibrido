'use strict';
// Cliente mínimo de Supabase Storage (API REST, sin SDK) para el depósito temporal y
// privado de archivos recientes. Usa la clave de servicio: el bucket NO debe ser público
// y nunca se entregan URLs firmadas al navegador; las descargas pasan por el backend,
// que autoriza por usuario, rol y JAL.
//
// Variables: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, STORAGE_BUCKET (documentos-temporales).

const TIMEOUT_MS = 30_000;

function isConfigured() {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function bucket() {
  return process.env.STORAGE_BUCKET || 'documentos-temporales';
}

function objectUrl(path) {
  const base = process.env.SUPABASE_URL.replace(/\/+$/, '');
  return `${base}/storage/v1/object/${bucket()}/${path.split('/').map(encodeURIComponent).join('/')}`;
}

function headers(extra = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return { Authorization: `Bearer ${key}`, apikey: key, ...extra };
}

// Lanza un error con `.status` y `.code` para que storageErrors.classify lo entienda.
async function fail(res, op) {
  let body = {};
  try { body = await res.json(); } catch { /* cuerpo vacío o no JSON */ }
  const code = body.error || body.code || '';
  // El mensaje no incluye la ruta (lleva el id del documento, pero nada personal) ni la clave
  throw Object.assign(new Error(`Storage ${op}: HTTP ${res.status} ${code}`.trim()), {
    status: Number(body.statusCode) || res.status, code, service: 'storage',
  });
}

// Sube sin sobrescribir. 409 (ya existe) se devuelve como { exists: true }: puede ser
// un reintento de una subida que sí terminó (tiempo agotado después de subir); quien
// llama lo verifica descargando y comparando la huella.
async function upload(path, bytes, contentType) {
  const res = await fetch(objectUrl(path), {
    method: 'POST',
    headers: headers({ 'Content-Type': contentType, 'x-upsert': 'false' }),
    body: bytes,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return { exists: false };
  if (res.status === 409) return { exists: true };
  const clone = res.clone();
  let body = {};
  try { body = await clone.json(); } catch { /* sin cuerpo */ }
  if (Number(body.statusCode) === 409 || /exists|duplicate/i.test(body.error || body.code || '')) return { exists: true };
  return fail(res, 'subir');
}

async function download(path) {
  const res = await fetch(objectUrl(path), { headers: headers(), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) return fail(res, 'descargar');
  return Buffer.from(await res.arrayBuffer());
}

async function remove(path) {
  const res = await fetch(objectUrl(path), { method: 'DELETE', headers: headers(), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok && res.status !== 404) return fail(res, 'borrar');
}

module.exports = { isConfigured, upload, download, remove, bucket };
