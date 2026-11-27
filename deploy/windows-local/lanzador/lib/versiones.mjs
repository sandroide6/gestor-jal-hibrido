// Control de versiones de la base de la versión local.
//
// - Al instalar una versión nueva encima, antes de migrar la base se hace SIEMPRE una
//   copia (aunque la última sea de hace una hora): si la migración sale mal, hay a qué
//   volver. La marca «version.json» de la carpeta de datos dice qué versión abrió la
//   base por última vez.
// - Una base que ya pasó por migraciones que este programa no conoce es de una versión
//   más nueva: abrirla con un programa más viejo puede dañarla, así que no se abre.
// - Tampoco se recupera una copia hecha con una versión más nueva que este programa.
import fs from 'node:fs';
import path from 'node:path';

export const MARCA = 'version.json';

// -1 si a < b, 0 si son iguales, 1 si a > b. Solo números (2.1.0, 2.10.3…).
export function compararVersiones(a, b) {
  const pa = String(a || '0').split(/[.+-]/).map((n) => Number.parseInt(n, 10) || 0);
  const pb = String(b || '0').split(/[.+-]/).map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length, 3); i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

export function leerMarca(dirDatos) {
  try { return JSON.parse(fs.readFileSync(path.join(dirDatos, MARCA), 'utf8')); } catch { return null; }
}

export function escribirMarca(dirDatos, version, ahora = new Date()) {
  fs.writeFileSync(path.join(dirDatos, MARCA), JSON.stringify({ version, abierta: ahora.toISOString() }, null, 2));
}

// ¿Es la primera vez que esta versión abre una base que ya existía? (instalación encima)
export function esActualizacion({ dirDatos, dirBase, version }) {
  if (!fs.existsSync(path.join(dirBase, 'PG_VERSION'))) return false;
  const marca = leerMarca(dirDatos);
  return !marca || marca.version !== version;
}

export function migracionesDelPrograma(dirMigraciones) {
  return new Set(fs.readdirSync(dirMigraciones).filter((f) => /\.(c?js)$/.test(f)));
}

// Nombres que están en la base (SequelizeMeta) y no en el programa: la base es más nueva.
export function migracionesDesconocidas(enBase, delPrograma) {
  return [...enBase].filter((n) => !delPrograma.has(n)).sort();
}

export function mensajeBaseMasNueva(desconocidas, version) {
  return `Esta base de datos ya fue usada por una versión más nueva del Gestor JAL `
    + `(tiene ${desconocidas.length} cambio(s) de estructura que la versión ${version} no conoce, por ejemplo ${desconocidas[0]}). `
    + 'Para no dañarla no se abre. Instale la versión más nueva del Gestor JAL, o recupere una copia hecha con esta versión.';
}

export function revisarCopiaParaRecuperar(copia, version) {
  if (copia?.version && compararVersiones(copia.version, version) > 0) {
    throw new Error(`Esa copia es de la versión ${copia.version}, más nueva que este programa (${version}). `
      + 'Instale primero la versión más nueva del Gestor JAL y después recupérela.');
  }
}
