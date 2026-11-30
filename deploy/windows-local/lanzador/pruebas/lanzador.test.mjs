// Pruebas del lanzador local (node --test). No necesitan PostgreSQL: la «base» es una
// carpeta de mentira con PG_VERSION.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  conservarUltimos, copiarRespaldo, crearRespaldo, horasDesdeUltimo, listarRespaldos, nombreRespaldo,
  deshacerRestauracion, restaurarRespaldo, verificarRespaldo,
} from '../lib/respaldos.mjs';
import { buscarLibreOffice, interpretarUnidades } from '../lib/sistema.mjs';
import { crearPanel, paginaPanel } from '../lib/panel.mjs';

function escenario() {
  const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'gjal-lanzador-'));
  const dirBase = path.join(raiz, 'base');
  fs.mkdirSync(path.join(dirBase, 'global'), { recursive: true });
  fs.writeFileSync(path.join(dirBase, 'PG_VERSION'), '17\n');
  fs.writeFileSync(path.join(dirBase, 'global', 'pg_control'), 'datos-originales');
  const archivoConfig = path.join(raiz, 'configuracion.json');
  fs.writeFileSync(archivoConfig, JSON.stringify({ base: { clave: 'original' } }));
  return { raiz, dirBase, archivoConfig, destino: path.join(raiz, 'respaldos') };
}

test('nombre del respaldo con fecha local legible', () => {
  assert.equal(nombreRespaldo(new Date(2026, 10, 26, 7, 5)), 'respaldo-2026-11-26-0705');
});

test('crea un respaldo completo y verificable', () => {
  const e = escenario();
  const r = crearRespaldo({ ...e, version: '2.1.0' });
  assert.ok(fs.existsSync(path.join(r.ruta, 'base', 'global', 'pg_control')));
  assert.ok(fs.existsSync(path.join(r.ruta, 'configuracion.json')));
  assert.deepEqual(verificarRespaldo(r.ruta), []);
  assert.equal(listarRespaldos(e.destino)[0].version, '2.1.0');
});

test('no respalda con la base encendida ni sin base', () => {
  const e = escenario();
  fs.writeFileSync(path.join(e.dirBase, 'postmaster.pid'), '123');
  assert.throws(() => crearRespaldo({ ...e, version: 'x' }), /encendida/);
  fs.rmSync(e.dirBase, { recursive: true });
  assert.throws(() => crearRespaldo({ ...e, version: 'x' }), /No hay base/);
});

test('detecta un respaldo alterado o incompleto', () => {
  const e = escenario();
  const r = crearRespaldo({ ...e, version: 'x' });
  fs.writeFileSync(path.join(r.ruta, 'base', 'global', 'pg_control'), 'alterado');
  assert.match(verificarRespaldo(r.ruta).join(), /Cambió base\/global\/pg_control/);
  fs.rmSync(path.join(r.ruta, 'configuracion.json'));
  assert.match(verificarRespaldo(r.ruta).join(), /Falta configuracion.json/);
  assert.match(verificarRespaldo(e.raiz).join(), /Falta respaldo.json/);
});

test('conserva solo los últimos N y calcula horas desde el último', () => {
  const e = escenario();
  const base = new Date(2026, 10, 20, 8, 0);
  for (let i = 0; i < 5; i++) crearRespaldo({ ...e, version: 'x', fecha: new Date(base.getTime() + i * 86_400_000) });
  assert.equal(listarRespaldos(e.destino).length, 5);
  const borrados = conservarUltimos(e.destino, 3);
  assert.deepEqual(borrados, ['respaldo-2026-11-21-0800', 'respaldo-2026-11-20-0800']);
  const ultimo = new Date(base.getTime() + 4 * 86_400_000).getTime();
  assert.equal(Math.round(horasDesdeUltimo(e.destino, ultimo + 5 * 3_600_000)), 5);
  assert.equal(horasDesdeUltimo(path.join(e.raiz, 'no-existe')), Infinity);
});

test('dos respaldos en el mismo minuto no se pisan', () => {
  const e = escenario();
  const f = new Date(2026, 10, 26, 9, 30);
  const a = crearRespaldo({ ...e, version: 'x', fecha: f });
  const b = crearRespaldo({ ...e, version: 'x', fecha: f });
  assert.notEqual(a.nombre, b.nombre);
});

test('copia a una memoria y la verifica allá', () => {
  const e = escenario();
  const r = crearRespaldo({ ...e, version: 'x' });
  const usb = path.join(e.raiz, 'USB', 'GestorJAL-respaldos');
  const copia = copiarRespaldo(r.ruta, usb);
  assert.deepEqual(verificarRespaldo(copia), []);
  assert.equal(listarRespaldos(usb).length, 1);
});

test('restaurar reemplaza base y claves y guarda lo anterior', () => {
  const e = escenario();
  const r = crearRespaldo({ ...e, version: 'x' });
  fs.writeFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'datos-de-hoy');
  fs.writeFileSync(e.archivoConfig, JSON.stringify({ base: { clave: 'otra' } }));
  const { guardado } = restaurarRespaldo({ origen: r.ruta, dirBase: e.dirBase, archivoConfig: e.archivoConfig, dirDatos: e.raiz });
  assert.equal(fs.readFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'utf8'), 'datos-originales');
  assert.equal(JSON.parse(fs.readFileSync(e.archivoConfig, 'utf8')).base.clave, 'original');
  assert.equal(fs.readFileSync(path.join(guardado, 'base', 'global', 'pg_control'), 'utf8'), 'datos-de-hoy');
  assert.equal(JSON.parse(fs.readFileSync(path.join(guardado, 'configuracion.json'), 'utf8')).base.clave, 'otra');
});

test('la base restaurada queda solo para su dueño y la restauración se puede deshacer', () => {
  const e = escenario();
  const r = crearRespaldo({ ...e, version: 'x' });
  fs.writeFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'datos-de-hoy');
  const hecho = restaurarRespaldo({ origen: r.ruta, dirBase: e.dirBase, archivoConfig: e.archivoConfig, dirDatos: e.raiz });
  if (process.platform !== 'win32') assert.equal(fs.statSync(e.dirBase).mode & 0o777, 0o700);
  deshacerRestauracion({ guardado: hecho.guardado, dirBase: e.dirBase, archivoConfig: e.archivoConfig });
  assert.equal(fs.readFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'utf8'), 'datos-de-hoy');
});

test('no restaura un respaldo dañado ni con la base encendida', () => {
  const e = escenario();
  const r = crearRespaldo({ ...e, version: 'x' });
  const args = { origen: r.ruta, dirBase: e.dirBase, archivoConfig: e.archivoConfig, dirDatos: e.raiz };
  fs.writeFileSync(path.join(e.dirBase, 'postmaster.pid'), '1');
  assert.throws(() => restaurarRespaldo(args), /Apague la base/);
  fs.rmSync(path.join(e.dirBase, 'postmaster.pid'));
  fs.writeFileSync(path.join(r.ruta, 'configuracion.json'), '{}');
  assert.throws(() => restaurarRespaldo(args), /No se puede restaurar/);
  assert.equal(fs.readFileSync(path.join(e.dirBase, 'global', 'pg_control'), 'utf8'), 'datos-originales');
});

test('LibreOffice: prefiere el propio del Gestor y respeta GESTOR_LIBREOFFICE=no', () => {
  const app = path.join('C:', 'GestorJAL');
  const propio = path.join(app, 'libreoffice', 'program', 'soffice.exe');
  const sistema = path.join('C:\\Program Files', 'LibreOffice', 'program', 'soffice.exe');
  const existe = (p) => p === propio || p === sistema;
  assert.deepEqual(buscarLibreOffice({ app, env: {}, windows: true, existe }), { dir: path.dirname(propio), propio: true });
  const soloSistema = (p) => p === sistema;
  assert.equal(buscarLibreOffice({ app, env: { ProgramFiles: 'C:\\Program Files' }, windows: true, existe: soloSistema }).propio, false);
  assert.equal(buscarLibreOffice({ app, env: { GESTOR_LIBREOFFICE: 'no' }, windows: true, existe }), null);
  assert.equal(buscarLibreOffice({ app, env: {}, windows: true, existe: () => false }), null);
  // la ruta que anota el instalador de LibreOffice tiene prioridad
  const anotada = path.join(app, 'libreoffice', 'PFiles', 'LibreOffice', 'program');
  const conRuta = buscarLibreOffice({
    app, env: {}, windows: true,
    existe: (p) => p === path.join(anotada, 'soffice.exe') || p === sistema,
    leer: (f) => (f.endsWith('ruta.txt') ? anotada : null),
  });
  assert.deepEqual(conRuta, { dir: anotada, propio: true });
});

test('interpreta las memorias USB que lista PowerShell', () => {
  const csv = '"DeviceID","VolumeName","FreeSpace"\r\n"E:","KINGSTON","15032385536"\r\n"F:","","1000000000"\r\n"basura"';
  assert.deepEqual(interpretarUnidades(csv), [
    { letra: 'E:', nombre: 'KINGSTON', libreGB: 15 },
    { letra: 'F:', nombre: 'Memoria USB', libreGB: 1 },
  ]);
  assert.deepEqual(interpretarUnidades(''), []);
});

test('la página del panel escapa el nombre del autor y lleva el token', () => {
  const html = paginaPanel({ token: 'abc', autor: '<b>Autor</b>', version: '1.0' });
  assert.match(html, /&lt;b&gt;Autor&lt;\/b&gt;/);
  assert.match(html, /const TOKEN = "abc"/);
});

function pedir(puerto, { metodo = 'GET', ruta = '/', cabeceras = {}, cuerpo } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port: puerto, path: ruta, method: metodo, headers: cabeceras }, (res) => {
      let d = '';
      res.on('data', (c) => { d += c; });
      res.on('end', () => resolve({ status: res.statusCode, cuerpo: d, cabeceras: res.headers }));
    });
    req.on('error', reject);
    if (cuerpo) req.write(cuerpo);
    req.end();
  });
}

test('panel: solo localhost, con token y sin orígenes ajenos', async () => {
  let apagado = false;
  const gestor = {
    estado: async () => ({ servidor: true }),
    apagarTodo: () => { apagado = true; },
    respaldarAhora: async () => ({ nombre: 'r1' }),
  };
  const puerto = 39000 + Math.floor(Math.random() * 1000);
  const panel = crearPanel({ puerto, gestor, recursos: {}, autor: 'A', version: '1' });
  await panel.iniciar();
  try {
    const host = { Host: `localhost:${puerto}` };
    assert.equal((await pedir(puerto, { cabeceras: { Host: 'malicioso.example:80' } })).status, 403, 'DNS rebinding');
    const pagina = await pedir(puerto, { cabeceras: host });
    assert.equal(pagina.status, 200);
    assert.match(pagina.cabeceras['content-security-policy'], /frame-ancestors 'none'/);
    assert.equal((await pedir(puerto, { ruta: '/api/estado', cabeceras: host })).status, 403, 'sin token');
    const t = { ...host, 'X-Panel-Token': panel.token };
    assert.equal((await pedir(puerto, { ruta: '/api/estado', cabeceras: t })).status, 200);
    assert.equal((await pedir(puerto, { ruta: '/api/respaldar', metodo: 'GET', cabeceras: t })).status, 405);
    const ajeno = await pedir(puerto, { ruta: '/api/apagar', metodo: 'POST', cabeceras: { ...t, Origin: 'https://ajeno.example' }, cuerpo: '{}' });
    assert.equal(ajeno.status, 403);
    const r = await pedir(puerto, { ruta: '/api/respaldar', metodo: 'POST', cabeceras: { ...t, Origin: `http://localhost:${puerto}` }, cuerpo: '{}' });
    assert.deepEqual(JSON.parse(r.cuerpo), { ok: true, nombre: 'r1' });
    assert.equal((await pedir(puerto, { ruta: '/recursos/..%2F..%2Fetc%2Fpasswd', cabeceras: host })).status, 404);
    assert.equal(apagado, false);
  } finally {
    await panel.cerrar();
  }
});
