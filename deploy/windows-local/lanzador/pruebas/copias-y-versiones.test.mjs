// Copias cifradas para la memoria y control de versiones de la base (node --test).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { crearRespaldo, restaurarRespaldo, verificarRespaldo } from '../lib/respaldos.mjs';
import { cifrarRespaldo, descifrarRespaldo, leerEncabezado, listarCifradas } from '../lib/copiaCifrada.mjs';
import {
  compararVersiones, esActualizacion, escribirMarca, leerMarca, mensajeBaseMasNueva, migracionesDesconocidas, revisarCopiaParaRecuperar,
} from '../lib/versiones.mjs';

const CLAVE = 'una clave larga de prueba';

function escenario() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'gjal-cifrada-'));
  const dirBase = path.join(raiz, 'base');
  fs.mkdirSync(path.join(dirBase, 'global'), { recursive: true });
  fs.writeFileSync(path.join(dirBase, 'PG_VERSION'), '17\n');
  fs.writeFileSync(path.join(dirBase, 'global', 'pg_control'), 'datos-originales admin@jal.gov.co');
  fs.writeFileSync(path.join(dirBase, 'vacio'), '');
  // un archivo de más de un trozo (8 MB) para probar la división
  fs.writeFileSync(path.join(dirBase, 'grande.bin'), Buffer.alloc(9 * 1024 * 1024, 7));
  const archivoConfig = path.join(raiz, 'configuracion.json');
  fs.writeFileSync(archivoConfig, JSON.stringify({ JWT_SECRET: 'secreto-que-no-debe-verse' }));
  const r = crearRespaldo({ dirBase, archivoConfig, destino: path.join(raiz, 'respaldos'), version: '2.1.0' });
  return { raiz, dirBase, archivoConfig, r, usb: path.join(raiz, 'USB', 'GestorJAL-respaldos') };
}

test('la copia de la memoria va cifrada y se recupera igual con la clave', async () => {
  const e = escenario();
  const archivo = await cifrarRespaldo({ origen: e.r.ruta, carpetaDestino: e.usb, clave: CLAVE });
  assert.ok(archivo.endsWith('.gjalcopia'));
  const crudo = fs.readFileSync(archivo);
  assert.ok(!crudo.includes(Buffer.from('secreto-que-no-debe-verse')), 'las claves no van en claro');
  assert.ok(!crudo.includes(Buffer.from('admin@jal.gov.co')), 'los datos no van en claro');
  assert.equal(fs.readdirSync(e.usb).filter((f) => f.endsWith('.incompleto')).length, 0);

  const [listada] = listarCifradas(e.usb);
  assert.equal(listada.version, '2.1.0');
  assert.equal(listada.cifrada, true);
  assert.equal(leerEncabezado(archivo).version, '2.1.0');

  const traida = await descifrarRespaldo({ archivo, carpetaDestino: path.join(e.raiz, 'traidos'), clave: CLAVE });
  assert.deepEqual(verificarRespaldo(traida), []);
  assert.equal(fs.statSync(path.join(traida, 'base', 'grande.bin')).size, 9 * 1024 * 1024);
  fs.writeFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'datos-de-hoy');
  restaurarRespaldo({ origen: traida, dirBase: e.dirBase, archivoConfig: e.archivoConfig, dirDatos: e.raiz });
  assert.equal(fs.readFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'utf8'), 'datos-originales admin@jal.gov.co');
});

test('clave corta, clave equivocada, archivo alterado o cortado: no deja nada a medias', async () => {
  const e = escenario();
  await assert.rejects(cifrarRespaldo({ origen: e.r.ruta, carpetaDestino: e.usb, clave: 'corta' }), /al menos 12/);
  const archivo = await cifrarRespaldo({ origen: e.r.ruta, carpetaDestino: e.usb, clave: CLAVE });
  const traidos = path.join(e.raiz, 'traidos');
  await assert.rejects(descifrarRespaldo({ archivo, carpetaDestino: traidos, clave: 'otra clave larga x' }), /clave no corresponde/);
  assert.deepEqual(fs.existsSync(traidos) ? fs.readdirSync(traidos) : [], []);

  const original = fs.readFileSync(archivo);
  const alterado = Buffer.from(original);
  alterado[alterado.length - 100] ^= 0xff;
  fs.writeFileSync(archivo, alterado);
  await assert.rejects(descifrarRespaldo({ archivo, carpetaDestino: traidos, clave: CLAVE }), /dañad|modificad/);
  fs.writeFileSync(archivo, original.subarray(0, original.length - 50));
  await assert.rejects(descifrarRespaldo({ archivo, carpetaDestino: traidos, clave: CLAVE }), /incomplet|dañad/);
  assert.deepEqual(fs.readdirSync(traidos), []);
});

test('no cifra una copia del equipo dañada', async () => {
  const e = escenario();
  fs.writeFileSync(path.join(e.r.ruta, 'configuracion.json'), '{}');
  await assert.rejects(cifrarRespaldo({ origen: e.r.ruta, carpetaDestino: e.usb, clave: CLAVE }), /dañada/);
});

test('comparar versiones', () => {
  assert.equal(compararVersiones('2.1.0', '2.1.0'), 0);
  assert.equal(compararVersiones('2.10.0', '2.9.9'), 1);
  assert.equal(compararVersiones('2.1', '2.1.1'), -1);
  assert.equal(compararVersiones(null, '0.0.1'), -1);
});

test('instalar encima se detecta por la marca de versión', () => {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'gjal-version-'));
  const dirBase = path.join(raiz, 'base');
  assert.equal(esActualizacion({ dirDatos: raiz, dirBase, version: '2.1.0' }), false, 'instalación nueva');
  fs.mkdirSync(dirBase);
  fs.writeFileSync(path.join(dirBase, 'PG_VERSION'), '17');
  assert.equal(esActualizacion({ dirDatos: raiz, dirBase, version: '2.1.0' }), true, 'base de una versión sin marca');
  escribirMarca(raiz, '2.1.0');
  assert.equal(leerMarca(raiz).version, '2.1.0');
  assert.equal(esActualizacion({ dirDatos: raiz, dirBase, version: '2.1.0' }), false);
  assert.equal(esActualizacion({ dirDatos: raiz, dirBase, version: '2.2.0' }), true);
});

test('una base más nueva o una copia más nueva no se abren', () => {
  const programa = new Set(['001-a.js', '002-b.js']);
  assert.deepEqual(migracionesDesconocidas(['001-a.js'], programa), []);
  assert.deepEqual(migracionesDesconocidas(['001-a.js', '002-b.js', '003-c.js'], programa), ['003-c.js']);
  assert.match(mensajeBaseMasNueva(['003-c.js'], '2.1.0'), /versión más nueva/);
  assert.throws(() => revisarCopiaParaRecuperar({ version: '2.2.0' }, '2.1.0'), /más nueva que este programa/);
  assert.doesNotThrow(() => revisarCopiaParaRecuperar({ version: '2.0.0' }, '2.1.0'));
  assert.doesNotThrow(() => revisarCopiaParaRecuperar({ version: null }, '2.1.0'));
});

test('las carpetas vacías (que PostgreSQL necesita) vuelven con la copia', async () => {
  const e = escenario();
  fs.mkdirSync(path.join(e.dirBase, 'pg_notify'));
  fs.mkdirSync(path.join(e.dirBase, 'pg_tblspc', 'vacia'), { recursive: true });
  const r = crearRespaldo({ dirBase: e.dirBase, archivoConfig: e.archivoConfig, destino: path.join(e.raiz, 'respaldos'), version: '2.1.0' });
  const archivo = await cifrarRespaldo({ origen: r.ruta, carpetaDestino: e.usb, clave: CLAVE });
  const traida = await descifrarRespaldo({ archivo, carpetaDestino: path.join(e.raiz, 'traidos'), clave: CLAVE });
  assert.ok(fs.statSync(path.join(traida, 'base', 'pg_notify')).isDirectory());
  assert.ok(fs.statSync(path.join(traida, 'base', 'pg_tblspc', 'vacia')).isDirectory());
});
