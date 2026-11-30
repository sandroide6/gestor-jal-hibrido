'use strict';
// Formato del paquete de traslado de una JAL (archivo .gjal). Lo escribe y lo lee
// services/trasladoService.js; aquí solo está el cifrado y el troceado.
//
//   "GJALTRAS" (8 bytes) + versión (1 byte)
//   u32 BE largo del encabezado + encabezado JSON (sin datos de la JAL: solo los
//          parámetros del cifrado, el identificador del paquete y la fecha)
//   registros: u32 BE largo + texto cifrado con AES-256-GCM + etiqueta (16 bytes)
//
// La clave sale de la frase que elige el administrador, con scrypt y una sal al azar:
// el paquete no depende de ningún secreto del servidor (ENCRYPTION_KEY, JWT, Google) y
// se abre en cualquier Gestor con la misma frase. Cada registro se cifra por separado
// (construcción STREAM): nonce = prefijo al azar (7 bytes) + contador (4) + marca de
// último (1), y el encabezado va como dato asociado. Así se puede leer el paquete por
// partes sin cargarlo entero en memoria, y no se puede reordenar, cortar, quitar ni
// agregar un registro sin que falle la etiqueta: si falta el registro final, el
// paquete está incompleto.
//
// Contenido de cada registro: u32 BE largo del JSON + JSON + bytes (los archivos van
// en binario, sin base64).
const crypto = require('crypto');

const MAGIC = Buffer.from('GJALTRAS');
const VERSION = 1;
const TAG = 16;
const MAX_HEADER = 64 * 1024;
const MAX_REGISTRO = 64 * 1024 * 1024; // un PDF o DOCX nunca pasa de esto
const MIN_CLAVE = 12;
const KDF = { alg: 'scrypt', N: 2 ** 16, r: 8, p: 1 };

class PaqueteError extends Error {
  constructor(message, code = 'PAQUETE_INVALIDO') {
    super(message);
    this.status = 400;
    this.code = code;
    this.expose = true;
  }
}

function validarClave(clave) {
  if (typeof clave !== 'string' || [...clave].length < MIN_CLAVE) {
    throw new PaqueteError(`La clave del paquete debe tener al menos ${MIN_CLAVE} caracteres.`, 'CLAVE_CORTA');
  }
}

function derivar(clave, kdf, sal) {
  if (kdf?.alg !== 'scrypt' || !Number.isInteger(kdf.N) || kdf.N > 2 ** 17 || kdf.r > 8 || kdf.p > 2) throw new PaqueteError('Parámetros de cifrado no admitidos.');
  return crypto.scryptSync(clave.normalize('NFC'), sal, 32, { N: kdf.N, r: kdf.r, p: kdf.p, maxmem: 256 * 1024 * 1024 });
}

function nonce(prefijo, contador, ultimo) {
  const n = Buffer.alloc(12);
  prefijo.copy(n, 0);
  n.writeUInt32BE(contador, 7);
  n[11] = ultimo ? 1 : 0;
  return n;
}

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

// ── Escritura ────────────────────────────────────────────

// `escribir(buffer)` debe devolver una promesa (respeta la contrapresión del destino).
function crearEscritor(clave, { paqueteId, kdf = KDF } = {}, escribir) {
  validarClave(clave);
  const sal = crypto.randomBytes(16);
  const prefijo = crypto.randomBytes(7);
  const header = Buffer.from(JSON.stringify({
    formato: 'gestor-jal-traslado', version: VERSION, paquete_id: paqueteId, creado: new Date().toISOString(),
    kdf: { ...kdf, sal: sal.toString('base64') }, nonce: prefijo.toString('base64'),
  }));
  const key = derivar(clave, kdf, sal);
  let contador = 0;
  let cerrado = false;
  let inicio = escribir(Buffer.concat([MAGIC, Buffer.from([VERSION]), u32(header.length), header]));

  async function registro(meta, bytes = null, ultimo = false) {
    if (cerrado) throw new Error('paquete ya cerrado');
    if (contador >= 0xffffffff) throw new Error('demasiados registros');
    const json = Buffer.from(JSON.stringify(meta));
    const plano = Buffer.concat([u32(json.length), json, bytes || Buffer.alloc(0)]);
    if (plano.length > MAX_REGISTRO) throw new Error('registro demasiado grande');
    const cipher = crypto.createCipheriv('aes-256-gcm', key, nonce(prefijo, contador++, ultimo));
    cipher.setAAD(header);
    const cifrado = Buffer.concat([cipher.update(plano), cipher.final(), cipher.getAuthTag()]);
    if (ultimo) cerrado = true;
    await inicio;
    inicio = null;
    await escribir(Buffer.concat([u32(cifrado.length), cifrado]));
  }
  return {
    registro: (meta, bytes) => registro(meta, bytes, false),
    cerrar: (meta) => registro(meta, null, true),
  };
}

// ── Lectura ──────────────────────────────────────────────

// Lee bytes exactos de un flujo (req de Express, fs.createReadStream, etc.).
function lectorDeBytes(stream) {
  const it = stream[Symbol.asyncIterator]();
  let buf = Buffer.alloc(0);
  let fin = false;
  async function leer(n, { puedeTerminar = false } = {}) {
    while (buf.length < n && !fin) {
      const { value, done } = await it.next();
      if (done) fin = true;
      else buf = buf.length ? Buffer.concat([buf, Buffer.from(value)]) : Buffer.from(value);
    }
    if (buf.length < n) {
      if (puedeTerminar && buf.length === 0) return null;
      throw new PaqueteError('El paquete está incompleto (se cortó la descarga o la subida).', 'PAQUETE_INCOMPLETO');
    }
    const out = buf.subarray(0, n);
    buf = buf.subarray(n);
    return out;
  }
  return { leer };
}

// Generador de registros { meta, bytes, ultimo }. Falla si la clave no corresponde, si
// algo cambió, o si el paquete termina antes del registro final o sigue después de él.
async function* leerPaquete(stream, clave) {
  validarClave(clave);
  const r = lectorDeBytes(stream);
  const magic = await r.leer(9);
  if (!magic.subarray(0, 8).equals(MAGIC)) throw new PaqueteError('Este archivo no es un paquete de traslado del Gestor JAL.');
  if (magic[8] !== VERSION) throw new PaqueteError('El paquete es de una versión más nueva del Gestor. Actualice este Gestor primero.', 'PAQUETE_VERSION');
  const largo = (await r.leer(4)).readUInt32BE();
  if (largo > MAX_HEADER) throw new PaqueteError('Encabezado del paquete dañado.');
  const header = await r.leer(largo);
  let h;
  try { h = JSON.parse(header.toString('utf8')); } catch { throw new PaqueteError('Encabezado del paquete dañado.'); }
  if (h.formato !== 'gestor-jal-traslado' || h.version !== VERSION) throw new PaqueteError('Este archivo no es un paquete de traslado del Gestor JAL.');
  const key = derivar(clave, h.kdf, Buffer.from(h.kdf.sal, 'base64'));
  const prefijo = Buffer.from(h.nonce, 'base64');
  let contador = 0;
  for (;;) {
    const lb = await r.leer(4, { puedeTerminar: true });
    if (!lb) throw new PaqueteError('El paquete está incompleto: falta el cierre. Vuelva a descargarlo del Gestor de origen.', 'PAQUETE_INCOMPLETO');
    const n = lb.readUInt32BE();
    if (n < TAG || n > MAX_REGISTRO + TAG + 16) throw new PaqueteError('El paquete está dañado.');
    const datos = await r.leer(n);
    let plano = null;
    let ultimo = false;
    for (const u of [false, true]) {
      try {
        const d = crypto.createDecipheriv('aes-256-gcm', key, nonce(prefijo, contador, u));
        d.setAAD(header);
        d.setAuthTag(datos.subarray(n - TAG));
        plano = Buffer.concat([d.update(datos.subarray(0, n - TAG)), d.final()]);
        ultimo = u;
        break;
      } catch { /* se prueba con la otra marca */ }
    }
    if (!plano) {
      throw new PaqueteError(contador === 0
        ? 'La clave no corresponde a este paquete (o el archivo está dañado).'
        : 'El paquete está dañado o fue modificado.', contador === 0 ? 'CLAVE_INCORRECTA' : 'PAQUETE_INVALIDO');
    }
    contador++;
    const lj = plano.readUInt32BE(0);
    const meta = JSON.parse(plano.subarray(4, 4 + lj).toString('utf8'));
    const bytes = plano.length > 4 + lj ? plano.subarray(4 + lj) : null;
    yield { meta, bytes, ultimo, encabezado: h };
    if (ultimo) {
      if (await r.leer(1, { puedeTerminar: true })) throw new PaqueteError('El paquete tiene datos de más después del cierre.');
      return;
    }
  }
}

module.exports = { crearEscritor, leerPaquete, validarClave, PaqueteError, MIN_CLAVE, KDF };
