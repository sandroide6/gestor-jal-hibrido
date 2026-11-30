// Prueba de extremo a extremo de la versión local, con el lanzador ya encendido sobre una
// carpeta de datos vacía y una «memoria USB» de mentira (GESTOR_UNIDADES_PRUEBA):
//   1. respaldo a pedido desde el centro de control,
//   2. copia a la memoria USB, verificada,
//   3. se crea un documento DESPUÉS de la copia,
//   4. se recupera la copia desde la memoria: el documento nuevo ya no está y el
//      administrador sigue entrando con su clave,
//   5. lo de antes de recuperar quedó guardado aparte.
// Antes corre e2e/flujo-principal.mjs (ingreso, cambio de clave, documento con PDF).
//
// Uso: CLAVE=<clave actual del admin> node pruebas/extremo-a-extremo.mjs [capturas]
// (se ejecuta desde la carpeta e2e/ para encontrar playwright)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const GESTOR = process.env.GESTOR_URL || 'http://localhost:3001';
const PANEL = process.env.PANEL_URL || 'http://localhost:3010';
const CLAVE = process.env.CLAVE;
const CAPTURAS = process.argv[2] || '';
if (!CLAVE) { console.error('Falta CLAVE'); process.exit(2); }

let paso = 0;
const ok = (t) => console.log(`[local] OK  ${++paso}. ${t}`);
const falla = (t) => { console.error(`[local] FALLO: ${t}`); process.exit(1); };

async function token() {
  const html = await (await fetch(PANEL)).text();
  return /const TOKEN = "([a-f0-9]+)"/.exec(html)[1];
}
async function panel(ruta, cuerpo) {
  const r = await fetch(`${PANEL}/api/${ruta}`, {
    method: cuerpo ? 'POST' : 'GET',
    headers: { 'X-Panel-Token': await token(), 'Content-Type': 'application/json', Origin: PANEL },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const d = await r.json();
  if (!r.ok) falla(`${ruta}: ${d.error}`);
  return d;
}
async function sesion() {
  const r = await fetch(`${GESTOR}/v1/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@jal.gov.co', password: CLAVE }),
  });
  if (r.status !== 200) falla(`no se pudo entrar (${r.status})`);
  return r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
}
async function documentos(cookie) {
  const r = await fetch(`${GESTOR}/v1/documents`, { headers: { Cookie: cookie } });
  return (await r.json()).total;
}

const estado = await panel('estado');
if (!estado.servidor || !estado.base) falla('el Gestor no está encendido');
ok(`centro de control responde; LibreOffice: ${estado.libreoffice ? 'sí' : 'no'}`);

const antes = await documentos(await sesion());
const resp = await panel('respaldar', {});
ok(`copia a pedido: ${resp.nombre}; el Gestor volvió a encender`);
if (antes !== await documentos(await sesion())) falla('la copia cambió los datos');

const usb = (await panel('estado')).unidades[0];
if (!usb) falla('no aparece la memoria de prueba');
const CLAVE_COPIA = 'clave de la copia en la memoria';
const copia = await panel('copiar-usb', { ruta: usb.ruta, clave: CLAVE_COPIA });
if (!copia.destino.endsWith('.gjalcopia')) falla(`la copia de la memoria no quedó cifrada: ${copia.destino}`);
const crudo = fs.readFileSync(copia.destino);
if (crudo.includes(Buffer.from('JWT_SECRET')) || crudo.includes(Buffer.from('admin@jal.gov.co'))) falla('la copia de la memoria tiene datos en claro');
ok(`copia cifrada guardada y verificada en ${copia.destino}`);

// Documento nuevo después de la copia (por el navegador, como lo haría un auxiliar)
const browser = await chromium.launch();
const page = await (await browser.newContext({ serviceWorkers: 'block', locale: 'es-CO' })).newPage();
await page.goto(`${GESTOR}/login`);
await page.getByLabel('Correo electrónico').fill('admin@jal.gov.co');
await page.getByLabel('Contraseña', { exact: true }).fill(CLAVE);
await page.locator('form button[type="submit"]').click();
await page.waitForURL(/\/inicio/);
const cookieNavegador = (await page.context().cookies()).map((c) => `${c.name}=${c.value}`).join('; ');
const csrf = (await page.context().cookies()).find((c) => c.name === 'csrf_token')?.value;
const tipos = await (await fetch(`${GESTOR}/v1/doc-types`, { headers: { Cookie: cookieNavegador } })).json();
const tipo = (tipos.data || tipos).find((t) => /residencia/i.test(t.name));
const campos = Object.fromEntries((tipo.fields || []).filter((f) => f.required).map((f) => [f.key || f.name, f.type === 'date' ? '2026-11-26' : 'Dato de prueba']));
const nuevo = await fetch(`${GESTOR}/v1/documents`, {
  method: 'POST',
  headers: { Cookie: cookieNavegador, 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
  body: JSON.stringify({ doc_type_id: tipo.id, beneficiary_name: 'Persona Posterior', beneficiary_id: '1000000002', fields: campos, ...campos }),
});
const despues = await documentos(await sesion());
if (despues !== antes + 1) falla(`no se creó el documento posterior (HTTP ${nuevo.status}: ${(await nuevo.text()).slice(0, 200)})`);
ok(`documento creado después de la copia (${antes} → ${despues})`);

// Captura del centro de control
const p2 = await (await browser.newContext({ viewport: { width: 1100, height: 900 } })).newPage();
await p2.goto(PANEL);
await p2.waitForSelector('#lista-resp li');
if (CAPTURAS) { fs.mkdirSync(CAPTURAS, { recursive: true }); await p2.screenshot({ path: path.join(CAPTURAS, 'centro-de-control.png'), fullPage: true }); }
await browser.close();

const enUsb = await panel('buscar-respaldos', { ruta: usb.ruta });
if (!enUsb.respaldos.length) falla('no hay copias en la memoria');
if (!enUsb.respaldos[0].cifrada) falla('la copia de la memoria no aparece como cifrada');
const mala = await fetch(`${PANEL}/api/restaurar`, {
  method: 'POST',
  headers: { 'X-Panel-Token': await token(), 'Content-Type': 'application/json', Origin: PANEL },
  body: JSON.stringify({ ruta: enUsb.respaldos[0].ruta, clave: 'clave equivocada!!' }),
});
if (mala.ok || !/clave no corresponde/.test((await mala.json()).error)) falla('aceptó una clave equivocada');
if (await documentos(await sesion()) !== antes + 1) falla('la clave equivocada cambió los datos');
ok('clave equivocada rechazada sin tocar nada');
const rest = await panel('restaurar', { ruta: enUsb.respaldos[0].ruta, clave: CLAVE_COPIA });
ok(`copia recuperada desde la memoria; lo anterior quedó en ${rest.guardado}`);

const final = await documentos(await sesion());
if (final !== antes) falla(`después de recuperar hay ${final} documentos; se esperaban ${antes}`);
ok(`el documento posterior ya no está (${final}) y la clave del administrador sigue sirviendo`);
if (!fs.existsSync(path.join(rest.guardado, 'base', 'PG_VERSION'))) falla('no se guardó lo anterior');
ok('lo de antes de recuperar quedó guardado aparte');
console.log('[local] flujo de copias y recuperación verificado');
