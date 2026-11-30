// Copias cifradas para memoria USB o disco externo.
//
// Una copia del equipo (carpeta «respaldo-…», ver respaldos.mjs) lleva la base completa y
// las claves de la instalación. Fuera del computador eso no puede viajar en claro: quien
// encuentre la memoria tendría los datos personales de la comunidad. Por eso a la memoria
// va UN archivo «respaldo-….gjalcopia» cifrado con una clave que escribe el administrador
// y que no se guarda en ningún lado.
//
// Formato: el mismo contenedor del paquete de traslado (backend/src/utils/paqueteTraslado.js):
// AES-256-GCM por registros, clave derivada con scrypt, encabezado autenticado. Detecta
// clave equivocada, bytes alterados, registros reordenados o quitados y archivo cortado.
//   registro 1      { tipo: 'copia-gestor-local', nombre, manifiesto, carpetas }
//                   (carpetas: todas, también las vacías, que PostgreSQL necesita)
//   registros       { archivo, parte, ultima } + bytes (trozos de 8 MB)
//   cierre          { tipo: 'fin', archivos }
// En el encabezado (sin cifrar, pero autenticado) va solo la versión y la fecha, para
// poder listar las copias de la memoria sin pedir la clave.
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verificarRespaldo } from './respaldos.mjs';

export const EXTENSION = '.gjalcopia';
const TROZO = 8 * 1024 * 1024;
const TIPO = 'copia-gestor-local';
const PREFIJO_ID = 'copia-local';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// Instalado: <app>/lanzador/lib → <app>/backend. En el repositorio: deploy/windows-local/lanzador/lib → raíz.
function cargarPaquete() {
  const candidatos = [
    process.env.GESTOR_APP_DIR && path.join(process.env.GESTOR_APP_DIR, 'backend'),
    path.join(AQUI, '..', '..', 'backend'),
    path.join(AQUI, '..', '..', '..', '..', 'backend'),
  ].filter(Boolean);
  for (const b of candidatos) {
    const f = path.join(b, 'src', 'utils', 'paqueteTraslado.js');
    if (fs.existsSync(f)) return require(f);
  }
  throw new Error('No se encontró el módulo de cifrado del Gestor (backend/src/utils/paqueteTraslado.js).');
}
const paquete = cargarPaquete();
export const MIN_CLAVE = paquete.MIN_CLAVE;

export function validarClave(clave) {
  try { paquete.validarClave(clave); } catch { throw new Error(`La clave de la copia debe tener al menos ${MIN_CLAVE} caracteres.`); }
}

function carpetasDe(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    out.push(path.relative(base, p).split(path.sep).join('/'), ...carpetasDe(p, base));
  }
  return out.sort();
}

function archivosDe(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...archivosDe(p, base));
    else if (e.isFile()) out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out.sort();
}

// Ruta relativa segura dentro de la carpeta de destino (nada de «..», rutas absolutas ni unidades).
function rutaSegura(raiz, relativa) {
  if (typeof relativa !== 'string' || !relativa || relativa.includes('\0') || /^[a-zA-Z]:|^[\\/]/.test(relativa)) {
    throw new Error('La copia trae un nombre de archivo no válido.');
  }
  const partes = relativa.split('/');
  if (partes.some((p) => !p || p === '.' || p === '..' || p.includes('\\'))) throw new Error('La copia trae un nombre de archivo no válido.');
  const final = path.resolve(raiz, ...partes);
  if (!final.startsWith(path.resolve(raiz) + path.sep)) throw new Error('La copia trae un nombre de archivo no válido.');
  return final;
}

function escritorDeArchivo(archivo) {
  const flujo = fs.createWriteStream(archivo, { flags: 'wx' });
  const errorFlujo = new Promise((_, reject) => flujo.once('error', reject));
  errorFlujo.catch(() => {});
  const escribir = (buf) => Promise.race([
    errorFlujo,
    new Promise((resolve) => { if (flujo.write(buf)) resolve(); else flujo.once('drain', resolve); }),
  ]);
  const terminar = () => Promise.race([errorFlujo, new Promise((resolve) => flujo.end(resolve))]);
  return { escribir, terminar, destruir: () => flujo.destroy() };
}

// Lee solo el encabezado (sin clave): versión y fecha que se pusieron al cifrar.
export function leerEncabezado(archivo) {
  let fd;
  try {
    fd = fs.openSync(archivo, 'r');
    const ini = Buffer.alloc(13);
    if (fs.readSync(fd, ini, 0, 13, 0) < 13 || !ini.subarray(0, 8).equals(Buffer.from('GJALTRAS'))) return null;
    const largo = ini.readUInt32BE(9);
    if (largo > 64 * 1024) return null;
    const h = Buffer.alloc(largo);
    fs.readSync(fd, h, 0, largo, 13);
    const json = JSON.parse(h.toString('utf8'));
    if (typeof json.paquete_id !== 'string' || !json.paquete_id.startsWith(`${PREFIJO_ID}|`)) return null;
    const [, version, creado] = json.paquete_id.split('|');
    return { version: version || null, creado: creado || json.creado };
  } catch {
    return null;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

// Cifra la carpeta de una copia del equipo en `carpetaDestino/<nombre>.gjalcopia`.
// Escribe primero «.incompleto», lo vuelve a abrir con la clave y compara cada archivo
// con la huella del manifiesto; solo entonces le pone su nombre final.
export async function cifrarRespaldo({ origen, carpetaDestino, clave }) {
  validarClave(clave);
  const problemas = verificarRespaldo(origen);
  if (problemas.length) throw new Error(`La copia del equipo está dañada: ${problemas.slice(0, 3).join('; ')}`);
  const manifiesto = JSON.parse(fs.readFileSync(path.join(origen, 'respaldo.json'), 'utf8'));
  const nombre = path.basename(origen);
  fs.mkdirSync(carpetaDestino, { recursive: true });
  const final = path.join(carpetaDestino, nombre + EXTENSION);
  const temporal = `${final}.incompleto`;
  fs.rmSync(temporal, { force: true });

  const salida = escritorDeArchivo(temporal);
  try {
    const paqueteId = [PREFIJO_ID, manifiesto.version || '', manifiesto.creado || ''].join('|');
    const w = paquete.crearEscritor(clave, { paqueteId }, salida.escribir);
    await w.registro({ tipo: TIPO, nombre, manifiesto, carpetas: carpetasDe(origen) });
    const lista = archivosDe(origen);
    for (const rel of lista) {
      const fd = fs.openSync(path.join(origen, ...rel.split('/')), 'r');
      try {
        const tam = fs.fstatSync(fd).size;
        let pos = 0;
        let parte = 0;
        do {
          const n = Math.min(TROZO, tam - pos);
          const buf = Buffer.alloc(n);
          if (n) fs.readSync(fd, buf, 0, n, pos);
          pos += n;
          await w.registro({ archivo: rel, parte: parte++, ultima: pos >= tam }, buf);
        } while (pos < tam);
      } finally {
        fs.closeSync(fd);
      }
    }
    await w.cerrar({ tipo: 'fin', archivos: lista.length });
    await salida.terminar();
  } catch (err) {
    salida.destruir();
    fs.rmSync(temporal, { force: true });
    throw err;
  }

  // Comprobación: se descifra completa en memoria de a trozos y se compara contra el manifiesto.
  try {
    await recorrer(temporal, clave, () => {});
  } catch (err) {
    fs.rmSync(temporal, { force: true });
    throw new Error(`La copia cifrada no quedó bien en la memoria: ${err.message}`);
  }
  fs.rmSync(final, { force: true });
  fs.renameSync(temporal, final);
  return final;
}

// Recorre la copia cifrada, comprueba huellas y llama a `alArchivo(rel, buffer, ultima)`.
async function recorrer(archivo, clave, alArchivo, alCarpetas = () => {}) {
  let cabecera = null;
  let hash = null;
  let actual = null;
  let siguienteParte = 0;
  const vistos = new Set();
  let total = 0;
  for await (const { meta, bytes, ultimo } of paquete.leerPaquete(fs.createReadStream(archivo), clave)) {
    if (!cabecera) {
      if (meta?.tipo !== TIPO || !meta.manifiesto?.archivos || !Array.isArray(meta.carpetas)) throw new Error('Ese archivo no es una copia del Gestor JAL de este computador (¿es un paquete de traslado?).');
      cabecera = meta;
      await alCarpetas(meta.carpetas);
      continue;
    }
    if (ultimo) {
      if (meta?.tipo !== 'fin' || actual) throw new Error('La copia está incompleta.');
      if (meta.archivos !== total) throw new Error('A la copia le faltan archivos.');
      const esperados = Object.keys(cabecera.manifiesto.archivos);
      const faltan = esperados.filter((f) => !vistos.has(f));
      if (faltan.length) throw new Error(`A la copia le falta ${faltan[0]}.`);
      return cabecera;
    }
    const rel = meta?.archivo;
    if (typeof rel !== 'string') throw new Error('La copia está dañada.');
    if (actual !== rel) {
      if (actual) throw new Error('La copia está dañada (archivo cortado).');
      if (vistos.has(rel)) throw new Error('La copia está dañada (archivo repetido).');
      if (meta.parte !== 0) throw new Error('La copia está dañada.');
      if (rel !== 'respaldo.json' && !cabecera.manifiesto.archivos[rel]) throw new Error('La copia trae un archivo que no está en su lista.');
      actual = rel; hash = crypto.createHash('sha256'); siguienteParte = 0;
    }
    if (meta.parte !== siguienteParte++) throw new Error('La copia está dañada.');
    const buf = bytes || Buffer.alloc(0);
    hash.update(buf);
    await alArchivo(rel, buf, meta.parte === 0, !!meta.ultima);
    if (meta.ultima) {
      const esperado = cabecera.manifiesto.archivos[rel];
      if (rel !== 'respaldo.json' && esperado !== hash.digest('hex')) throw new Error(`Cambió ${rel}.`);
      vistos.add(rel); total++; actual = null;
    }
  }
  throw new Error('La copia está incompleta.');
}

// Descifra la copia en `carpetaDestino/<nombre>` y la deja como una copia normal del
// equipo (lista para restaurarRespaldo). Clave equivocada o archivo dañado: error claro y
// nada a medias.
export async function descifrarRespaldo({ archivo, carpetaDestino, clave }) {
  validarClave(clave);
  const nombre = path.basename(archivo, EXTENSION);
  if (!/^respaldo-[\w-]+$/.test(nombre)) throw new Error('El nombre del archivo de la copia no es válido.');
  const final = path.join(carpetaDestino, nombre);
  const temporal = `${final}.incompleto`;
  fs.mkdirSync(carpetaDestino, { recursive: true });
  fs.rmSync(temporal, { recursive: true, force: true });
  fs.mkdirSync(temporal);
  let fd = null;
  try {
    await recorrer(archivo, clave, (rel, buf, primera, ultima) => {
      if (primera) {
        const destino = rutaSegura(temporal, rel);
        fs.mkdirSync(path.dirname(destino), { recursive: true });
        fd = fs.openSync(destino, 'wx');
      }
      fs.writeSync(fd, buf);
      if (ultima) { fs.closeSync(fd); fd = null; }
    }, (carpetas) => {
      for (const c of carpetas) fs.mkdirSync(rutaSegura(temporal, c), { recursive: true });
    });
  } catch (err) {
    if (fd !== null) fs.closeSync(fd);
    fs.rmSync(temporal, { recursive: true, force: true });
    if (err?.code === 'CLAVE_INCORRECTA') throw new Error('La clave no corresponde a esta copia.');
    throw err;
  }
  const problemas = verificarRespaldo(temporal);
  if (problemas.length) {
    fs.rmSync(temporal, { recursive: true, force: true });
    throw new Error(`La copia descifrada no está completa: ${problemas.slice(0, 3).join('; ')}`);
  }
  fs.rmSync(final, { recursive: true, force: true });
  fs.renameSync(temporal, final);
  return final;
}

// Copias cifradas que hay en una carpeta de la memoria (sin pedir la clave).
export function listarCifradas(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.startsWith('respaldo-') && e.name.endsWith(EXTENSION))
    .map((e) => {
      const ruta = path.join(dir, e.name);
      const h = leerEncabezado(ruta);
      return {
        nombre: e.name.slice(0, -EXTENSION.length), ruta, cifrada: true,
        creado: h?.creado || fs.statSync(ruta).mtime.toISOString(), version: h?.version || null,
      };
    });
}
