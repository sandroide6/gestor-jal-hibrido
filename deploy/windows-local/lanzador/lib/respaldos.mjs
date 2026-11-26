// Respaldos de la versión local.
//
// Un respaldo es una carpeta «respaldo-AAAA-MM-DD-HHMM» con:
//   base/                 copia en frío de la carpeta de PostgreSQL (la base apagada)
//   configuracion.json    claves de esta instalación (sin ellas la base no abre)
//   respaldo.json         fecha, versión y huella de cada archivo
//
// Con esas tres cosas se recupera todo en el mismo equipo o en otro. Las copias llevan
// datos personales: la memoria USB debe guardarse bajo llave (ver LEEME).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const PREFIJO = 'respaldo-';
export const CARPETA_USB = 'GestorJAL-respaldos';

export function nombreRespaldo(fecha = new Date()) {
  const d = (n) => String(n).padStart(2, '0');
  return `${PREFIJO}${fecha.getFullYear()}-${d(fecha.getMonth() + 1)}-${d(fecha.getDate())}-${d(fecha.getHours())}${d(fecha.getMinutes())}`;
}

function archivos(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...archivos(p, base));
    else if (e.isFile()) out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out.sort();
}

function huella(archivo) {
  return crypto.createHash('sha256').update(fs.readFileSync(archivo)).digest('hex');
}

// La base debe estar APAGADA: una copia con PostgreSQL encendido puede quedar incompleta.
export function crearRespaldo({ dirBase, archivoConfig, destino, version, fecha = new Date() }) {
  if (!fs.existsSync(path.join(dirBase, 'PG_VERSION'))) throw new Error('No hay base de datos para respaldar todavía.');
  if (fs.existsSync(path.join(dirBase, 'postmaster.pid'))) throw new Error('La base está encendida o no se apagó bien; no se respalda así.');
  fs.mkdirSync(destino, { recursive: true });
  let nombre = nombreRespaldo(fecha);
  for (let i = 2; fs.existsSync(path.join(destino, nombre)); i++) nombre = `${nombreRespaldo(fecha)}-${i}`;
  const final = path.join(destino, nombre);
  const temporal = `${final}.incompleto`;
  fs.rmSync(temporal, { recursive: true, force: true });
  fs.cpSync(dirBase, path.join(temporal, 'base'), { recursive: true });
  fs.copyFileSync(archivoConfig, path.join(temporal, 'configuracion.json'));
  const lista = archivos(temporal);
  const manifiesto = {
    programa: 'Gestor JAL (versión local)',
    version,
    creado: fecha.toISOString(),
    archivos: Object.fromEntries(lista.map((f) => [f, huella(path.join(temporal, f))])),
  };
  fs.writeFileSync(path.join(temporal, 'respaldo.json'), JSON.stringify(manifiesto, null, 2));
  fs.renameSync(temporal, final); // solo aparece con su nombre cuando está completo
  return { nombre, ruta: final, archivos: lista.length };
}

// Revisa que no falte ni cambie ningún archivo. Devuelve la lista de problemas (vacía = bien).
export function verificarRespaldo(ruta) {
  const m = path.join(ruta, 'respaldo.json');
  if (!fs.existsSync(m)) return ['Falta respaldo.json: no es un respaldo del Gestor JAL o está incompleto.'];
  let manifiesto;
  try { manifiesto = JSON.parse(fs.readFileSync(m, 'utf8')); } catch { return ['respaldo.json está dañado.']; }
  const problemas = [];
  for (const [f, esperado] of Object.entries(manifiesto.archivos || {})) {
    const p = path.join(ruta, ...f.split('/'));
    if (!fs.existsSync(p)) problemas.push(`Falta ${f}`);
    else if (huella(p) !== esperado) problemas.push(`Cambió ${f}`);
  }
  if (!manifiesto.archivos?.['configuracion.json']) problemas.push('El respaldo no trae las claves de la instalación.');
  return problemas;
}

export function listarRespaldos(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith(PREFIJO) && !e.name.endsWith('.incompleto'))
    .map((e) => {
      const ruta = path.join(dir, e.name);
      let creado = null;
      let version = null;
      try {
        const m = JSON.parse(fs.readFileSync(path.join(ruta, 'respaldo.json'), 'utf8'));
        creado = m.creado;
        version = m.version;
      } catch { /* sin manifiesto: se muestra igual, la restauración lo rechazará */ }
      return { nombre: e.name, ruta, creado: creado || fs.statSync(ruta).mtime.toISOString(), version };
    })
    .sort((a, b) => b.creado.localeCompare(a.creado));
}

export function conservarUltimos(dir, cuantos) {
  const borrados = [];
  for (const r of listarRespaldos(dir).slice(cuantos)) {
    fs.rmSync(r.ruta, { recursive: true, force: true });
    borrados.push(r.nombre);
  }
  return borrados;
}

export function horasDesdeUltimo(dir, ahora = Date.now()) {
  const [ultimo] = listarRespaldos(dir);
  return ultimo ? (ahora - Date.parse(ultimo.creado)) / 3_600_000 : Infinity;
}

// Copia un respaldo ya hecho a otra carpeta (memoria USB, disco externo) y lo verifica allí.
export function copiarRespaldo(origen, carpetaDestino) {
  const final = path.join(carpetaDestino, path.basename(origen));
  const temporal = `${final}.incompleto`;
  fs.mkdirSync(carpetaDestino, { recursive: true });
  fs.rmSync(temporal, { recursive: true, force: true });
  fs.cpSync(origen, temporal, { recursive: true });
  const problemas = verificarRespaldo(temporal);
  if (problemas.length) {
    fs.rmSync(temporal, { recursive: true, force: true });
    throw new Error(`La copia no quedó igual al original: ${problemas.slice(0, 3).join('; ')}`);
  }
  fs.rmSync(final, { recursive: true, force: true });
  fs.renameSync(temporal, final);
  return final;
}

// Reemplaza la base actual por la del respaldo. La base debe estar APAGADA. Lo que había
// no se borra: queda en «antes-de-restaurar-…» por si hay que volver atrás.
export function restaurarRespaldo({ origen, dirBase, archivoConfig, dirDatos, fecha = new Date() }) {
  const problemas = verificarRespaldo(origen);
  if (problemas.length) throw new Error(`No se puede restaurar: ${problemas.slice(0, 3).join('; ')}`);
  if (fs.existsSync(path.join(dirBase, 'postmaster.pid'))) throw new Error('Apague la base antes de restaurar.');
  const guardado = path.join(dirDatos, `antes-de-restaurar-${nombreRespaldo(fecha).slice(PREFIJO.length)}`);
  fs.mkdirSync(guardado, { recursive: true });
  if (fs.existsSync(dirBase)) fs.renameSync(dirBase, path.join(guardado, 'base'));
  if (fs.existsSync(archivoConfig)) fs.copyFileSync(archivoConfig, path.join(guardado, 'configuracion.json'));
  fs.cpSync(path.join(origen, 'base'), dirBase, { recursive: true });
  // PostgreSQL exige que solo el dueño entre a su carpeta (en Windows lo controla la ACL)
  if (process.platform !== 'win32') fs.chmodSync(dirBase, 0o700);
  fs.copyFileSync(path.join(origen, 'configuracion.json'), archivoConfig);
  return { guardado };
}

// Deshace una restauración que no arrancó: vuelve a poner lo que se guardó aparte.
export function deshacerRestauracion({ guardado, dirBase, archivoConfig }) {
  fs.rmSync(dirBase, { recursive: true, force: true });
  fs.renameSync(path.join(guardado, 'base'), dirBase);
  if (fs.existsSync(path.join(guardado, 'configuracion.json'))) fs.copyFileSync(path.join(guardado, 'configuracion.json'), archivoConfig);
}
