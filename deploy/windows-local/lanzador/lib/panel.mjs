// Centro de control de la versión local: una página en http://localhost:3010, solo para
// este computador, con el estado del Gestor y los botones de abrir, respaldar, copiar a
// USB, restaurar y apagar.
//
// Seguridad: escucha solo en 127.0.0.1; cada acción exige el token de esta sesión (va en
// la página) y un Host/Origin de localhost, así una página web ajena no puede disparar
// acciones aunque el navegador la deje llamar a localhost.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { MIN_CLAVE } from './copiaCifrada.mjs';

const HOSTS = (puerto) => new Set([`localhost:${puerto}`, `127.0.0.1:${puerto}`]);

export function crearPanel({ puerto, gestor, recursos, autor, version }) {
  const token = crypto.randomBytes(24).toString('hex');
  const hosts = HOSTS(puerto);

  function enviar(res, codigo, cuerpo, tipo = 'application/json; charset=utf-8') {
    res.writeHead(codigo, {
      'Content-Type': tipo,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'",
    });
    res.end(typeof cuerpo === 'string' || Buffer.isBuffer(cuerpo) ? cuerpo : JSON.stringify(cuerpo));
  }

  function leerJson(req) {
    return new Promise((resolve, reject) => {
      let datos = '';
      req.on('data', (c) => { datos += c; if (datos.length > 10_000) req.destroy(); });
      req.on('end', () => { try { resolve(datos ? JSON.parse(datos) : {}); } catch { reject(new Error('JSON inválido')); } });
      req.on('error', reject);
    });
  }

  const servidor = http.createServer(async (req, res) => {
    try {
      if (!hosts.has(req.headers.host)) return enviar(res, 403, { error: 'Solo desde este computador' });
      const url = new URL(req.url, `http://localhost:${puerto}`);

      if (req.method === 'GET' && url.pathname === '/') {
        return enviar(res, 200, paginaPanel({ token, autor, version }), 'text/html; charset=utf-8');
      }
      if (req.method === 'GET' && url.pathname.startsWith('/recursos/')) {
        const nombre = path.basename(url.pathname);
        const archivo = recursos[nombre];
        if (!archivo || !fs.existsSync(archivo)) return enviar(res, 404, { error: 'No existe' });
        const tipo = nombre.endsWith('.png') ? 'image/png' : nombre.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream';
        return enviar(res, 200, fs.readFileSync(archivo), tipo);
      }
      if (!url.pathname.startsWith('/api/')) return enviar(res, 404, { error: 'No existe' });

      // Toda la API: token de la sesión; las acciones además, POST desde el mismo origen.
      if (req.headers['x-panel-token'] !== token) return enviar(res, 403, { error: 'Token inválido' });
      if (req.method === 'GET' && url.pathname === '/api/estado') return enviar(res, 200, await gestor.estado());
      if (req.method !== 'POST') return enviar(res, 405, { error: 'Método no permitido' });
      const origen = req.headers.origin;
      if (origen && !hosts.has(origen.replace(/^https?:\/\//, ''))) return enviar(res, 403, { error: 'Origen no permitido' });

      const cuerpo = await leerJson(req);
      const accion = url.pathname.slice('/api/'.length);
      const acciones = {
        'abrir-gestor': () => gestor.abrirGestor(),
        'abrir-datos': () => gestor.abrirDatos(),
        respaldar: () => gestor.respaldarAhora(),
        'copiar-usb': () => gestor.copiarAUsb(cuerpo.ruta, cuerpo.clave),
        'buscar-respaldos': () => gestor.respaldosEn(cuerpo.ruta),
        restaurar: () => gestor.restaurar(cuerpo.ruta, cuerpo.clave),
        apagar: () => { setTimeout(() => gestor.apagarTodo(0), 300); return { mensaje: 'Apagando el Gestor JAL…' }; },
      };
      if (!acciones[accion]) return enviar(res, 404, { error: 'Acción desconocida' });
      return enviar(res, 200, { ok: true, ...(await acciones[accion]()) });
    } catch (err) {
      return enviar(res, 500, { error: err?.message || 'No se pudo completar la acción.' });
    }
  });

  return {
    token,
    url: `http://localhost:${puerto}`,
    iniciar: () => new Promise((resolve, reject) => {
      servidor.once('error', reject);
      servidor.listen(puerto, '127.0.0.1', resolve);
    }),
    cerrar: () => new Promise((resolve) => servidor.close(() => resolve())),
  };
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function paginaPanel({ token, autor, version }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Centro de control · Gestor JAL</title>
<link rel="icon" href="/recursos/icono.png">
<style>
@font-face { font-family: 'Public Sans'; src: url('/recursos/public-sans.woff2') format('woff2'); font-weight: 100 900; }
@font-face { font-family: 'Source Serif 4'; src: url('/recursos/source-serif.woff2') format('woff2'); font-weight: 200 900; }
:root {
  --bg: #FAF8F3; --surface: #FFFFFF; --sunken: #F1EDE4; --line: #E3DED2;
  --ink: #222A27; --muted: #5B6560; --brand: #193B35; --brand-hover: #12302A; --brand-tint: #EEF3F0;
  --accent: #9B4133; --accent-tint: #FAF0EC; --ok: #2F6B4F; --ok-bg: #E8F2EC; --warn: #8A5A00; --warn-bg: #FBF1DC;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.5 'Public Sans', 'Segoe UI', system-ui, sans-serif; }
header { background: var(--brand); color: #fff; }
.barra { max-width: 960px; margin: 0 auto; padding: 20px 24px; display: flex; align-items: center; gap: 14px; }
.barra img { width: 44px; height: 44px; border-radius: 10px; background: #fff; }
.barra h1 { font: 600 22px/1.2 'Source Serif 4', Georgia, serif; margin: 0; }
.barra p { margin: 2px 0 0; color: #DCE7E1; font-size: 14px; }
main { max-width: 960px; margin: 0 auto; padding: 24px; display: grid; gap: 20px; }
.tarjeta { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; padding: 20px 22px; }
.tarjeta h2 { font: 600 19px/1.3 'Source Serif 4', Georgia, serif; margin: 0 0 4px; }
.tarjeta > p { margin: 0 0 14px; color: var(--muted); font-size: 15px; }
.estado { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
.dato { background: var(--sunken); border-radius: 10px; padding: 12px 14px; }
.dato span { display: block; font-size: 13px; color: var(--muted); }
.dato strong { font-weight: 600; overflow-wrap: anywhere; }
.punto { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: 6px; background: #CFC9BB; vertical-align: 1px; }
.punto.si { background: var(--ok); } .punto.no { background: var(--accent); }
.acciones { display: flex; flex-wrap: wrap; gap: 10px; }
button { font: inherit; font-weight: 600; border-radius: 10px; padding: 10px 16px; cursor: pointer; border: 1px solid var(--brand); background: var(--brand); color: #fff; }
button:hover { background: var(--brand-hover); }
button.sec { background: #fff; color: var(--brand); }
button.sec:hover { background: var(--brand-tint); }
button.peligro { border-color: var(--accent); background: #fff; color: var(--accent); }
button.peligro:hover { background: var(--accent-tint); }
button:disabled { opacity: .55; cursor: wait; }
button:focus-visible, select:focus-visible, input:focus-visible { outline: 3px solid #8FAF9F; outline-offset: 2px; }
select, input { font: inherit; padding: 9px 12px; border: 1px solid #CFC9BB; border-radius: 10px; background: #fff; min-width: 240px; }
.fila { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 12px; }
.aviso { margin-top: 14px; padding: 12px 14px; border-radius: 10px; display: none; }
.aviso.ok { display: block; background: var(--ok-bg); color: var(--ok); }
.aviso.error { display: block; background: var(--accent-tint); color: var(--accent); }
.aviso.info { display: block; background: var(--warn-bg); color: var(--warn); }
.nota { margin: 14px 0 0; font-size: 15px; color: var(--muted); }
input[hidden] { display: none; }
.lista { margin: 10px 0 0; padding: 0; list-style: none; display: grid; gap: 6px; font-size: 15px; }
.lista li { display: flex; justify-content: space-between; gap: 12px; padding: 8px 12px; background: var(--sunken); border-radius: 8px; }
footer { max-width: 960px; margin: 0 auto; padding: 8px 24px 32px; color: var(--muted); font-size: 14px; }
footer strong { color: var(--ink); }
</style>
</head>
<body>
<header><div class="barra">
  <img src="/recursos/icono.png" alt="">
  <div><h1>Centro de control del Gestor JAL</h1><p>Versión local en este computador · ${esc(version)}</p></div>
</div></header>
<main>
  <section class="tarjeta" aria-labelledby="t-estado">
    <h2 id="t-estado">Estado</h2>
    <p>Mientras este computador esté encendido, el Gestor funciona sin internet.</p>
    <div class="estado" id="estado"><div class="dato"><span>Cargando…</span></div></div>
    <div class="fila acciones">
      <button id="b-abrir">Abrir el Gestor</button>
      <button class="sec" id="b-datos">Ver carpeta de datos</button>
    </div>
  </section>

  <section class="tarjeta" aria-labelledby="t-resp">
    <h2 id="t-resp">Copias de seguridad</h2>
    <p>Se hace una copia sola cada día en este computador. Guarde además una copia en una memoria USB fuera de la oficina: si el computador se daña o se pierde, esa es la que salva los datos.</p>
    <div class="acciones">
      <button id="b-respaldar">Hacer una copia ahora</button>
    </div>
    <div class="fila">
      <label for="usb">Copiar la última copia a:</label>
      <select id="usb"><option value="">Buscando memorias USB…</option></select>
      <button class="sec" id="b-refrescar" title="Volver a buscar memorias USB">Buscar de nuevo</button>
    </div>
    <p class="nota">La copia de la memoria va <strong>cifrada</strong> con una clave que usted elige (mínimo ${MIN_CLAVE} caracteres). Sin esa clave nadie puede abrirla, ni siquiera el Gestor: anótela y guárdela en un lugar distinto a la memoria.</p>
    <div class="fila">
      <input type="password" id="clave-usb" autocomplete="new-password" placeholder="Clave de la copia" aria-label="Clave de la copia">
      <input type="password" id="clave-usb2" autocomplete="new-password" placeholder="Repita la clave" aria-label="Repita la clave">
      <button class="sec" id="b-usb">Copiar a la memoria</button>
    </div>
    <div class="aviso" id="m-resp" role="status"></div>
    <ul class="lista" id="lista-resp"></ul>
  </section>

  <section class="tarjeta" aria-labelledby="t-rest">
    <h2 id="t-rest">Recuperar una copia</h2>
    <p>Vuelve el Gestor al día de la copia. Lo de hoy no se borra: queda guardado aparte por si hay que deshacer. Sirve también para pasar el Gestor a otro computador.</p>
    <div class="fila">
      <label for="origen">Buscar copias en:</label>
      <select id="origen"></select>
      <button class="sec" id="b-buscar">Buscar copias</button>
    </div>
    <div class="fila">
      <select id="copia" disabled><option>Primero busque las copias</option></select>
      <input type="password" id="clave-rest" autocomplete="off" placeholder="Clave de la copia" aria-label="Clave de la copia de la memoria" hidden>
      <button class="peligro" id="b-restaurar" disabled>Recuperar esta copia</button>
    </div>
    <div class="aviso" id="m-rest" role="status"></div>
  </section>

  <section class="tarjeta" aria-labelledby="t-apagar">
    <h2 id="t-apagar">Apagar</h2>
    <p>Apaga el Gestor y la base de datos en orden. Nadie podrá entrar hasta que lo vuelva a abrir.</p>
    <button class="peligro" id="b-apagar">Apagar el Gestor JAL</button>
    <div class="aviso" id="m-apagar" role="status"></div>
  </section>
</main>
<footer>
  Gestor JAL · Sistema de gestión documental para Juntas Administradoras Locales.<br>
  Desarrollado por <strong>${esc(autor)}</strong> · © 2026.
</footer>
<script>
const TOKEN = ${JSON.stringify(token)};
const MIN_CLAVE = ${MIN_CLAVE};
const $ = (id) => document.getElementById(id);
async function api(ruta, cuerpo) {
  const r = await fetch('/api/' + ruta, {
    method: cuerpo === undefined ? 'GET' : 'POST',
    headers: { 'X-Panel-Token': TOKEN, 'Content-Type': 'application/json' },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'No se pudo completar');
  return d;
}
function aviso(id, tipo, texto) { const e = $(id); e.className = 'aviso ' + tipo; e.textContent = texto; }
function fecha(iso) { return new Date(iso).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' }); }
function dato(t, v, bien) {
  const d = document.createElement('div'); d.className = 'dato';
  const s = document.createElement('span'); s.textContent = t;
  const b = document.createElement('strong');
  if (bien !== undefined) { const p = document.createElement('i'); p.className = 'punto ' + (bien ? 'si' : 'no'); b.append(p); }
  b.append(v); d.append(s, b); return d;
}
async function ocupado(boton, fn) {
  document.querySelectorAll('button').forEach((b) => (b.disabled = true));
  const texto = boton.textContent; boton.textContent = 'Un momento…';
  try { await fn(); } finally { boton.textContent = texto; document.querySelectorAll('button').forEach((b) => (b.disabled = false)); $('b-restaurar').disabled = !$('copia').value; }
}
let ultimo = null;
async function refrescar() {
  try {
    const e = await api('estado');
    ultimo = e;
    const c = $('estado'); c.replaceChildren(
      dato('Gestor', e.servidor ? 'Encendido' : 'Apagado', e.servidor),
      dato('Base de datos', e.base ? 'Encendida' : 'Apagada', e.base),
      dato('PDF con diseño oficial', e.libreoffice ? 'Sí (LibreOffice)' : 'No: falta LibreOffice', e.libreoffice),
      dato('Última copia', e.respaldos[0] ? fecha(e.respaldos[0].creado) : 'Todavía no hay', !!e.respaldos[0]),
      dato('En este computador', e.url),
      dato('Desde otros equipos de la red', e.urlRed || 'Sin red'),
    );
    const l = $('lista-resp'); l.replaceChildren(...e.respaldos.slice(0, 7).map((r) => {
      const li = document.createElement('li'); const a = document.createElement('span'); a.textContent = fecha(r.creado);
      const b = document.createElement('span'); b.textContent = r.nombre; b.style.color = 'var(--muted)'; li.append(a, b); return li;
    }));
  } catch { $('estado').replaceChildren(dato('Gestor', 'No responde', false)); }
}
async function cargarUnidades() {
  const e = ultimo || await api('estado');
  const u = $('usb'); u.replaceChildren(); const o = $('origen'); o.replaceChildren();
  const propio = document.createElement('option'); propio.value = ''; propio.textContent = 'Este computador (copias diarias)'; o.append(propio);
  if (!e.unidades.length) { const op = document.createElement('option'); op.value = ''; op.textContent = 'No hay memorias USB conectadas'; u.append(op); }
  for (const x of e.unidades) {
    const t = x.letra + ' ' + x.nombre + (x.libreGB != null ? ' (' + x.libreGB + ' GB libres)' : '');
    const a = document.createElement('option'); a.value = x.ruta; a.textContent = t; u.append(a);
    const b = document.createElement('option'); b.value = x.ruta; b.textContent = t; o.append(b);
  }
}
$('b-abrir').onclick = () => api('abrir-gestor', {});
$('b-datos').onclick = () => api('abrir-datos', {});
$('b-refrescar').onclick = async () => { ultimo = null; await cargarUnidades(); };
$('b-respaldar').onclick = (ev) => ocupado(ev.target, async () => {
  aviso('m-resp', 'info', 'Haciendo la copia. El Gestor se pausa unos segundos…');
  try { const r = await api('respaldar', {}); aviso('m-resp', 'ok', 'Copia lista: ' + r.nombre + '.'); }
  catch (e) { aviso('m-resp', 'error', e.message); }
  await refrescar();
});
$('b-usb').onclick = (ev) => ocupado(ev.target, async () => {
  if (!$('usb').value) return aviso('m-resp', 'error', 'Conecte una memoria USB y pulse «Buscar de nuevo».');
  const clave = $('clave-usb').value;
  if ([...clave].length < MIN_CLAVE) return aviso('m-resp', 'error', 'La clave debe tener al menos ' + MIN_CLAVE + ' caracteres.');
  if (clave !== $('clave-usb2').value) return aviso('m-resp', 'error', 'Las dos claves no coinciden.');
  aviso('m-resp', 'info', 'Cifrando, copiando y comprobando la copia…');
  try {
    const r = await api('copiar-usb', { ruta: $('usb').value, clave });
    $('clave-usb').value = ''; $('clave-usb2').value = '';
    aviso('m-resp', 'ok', 'Copia cifrada guardada y comprobada en ' + r.destino + '. Ya puede retirar la memoria. Sin la clave no se puede recuperar.');
  } catch (e) { aviso('m-resp', 'error', e.message); }
});
$('b-buscar').onclick = (ev) => ocupado(ev.target, async () => {
  try {
    const r = await api('buscar-respaldos', { ruta: $('origen').value });
    const s = $('copia'); s.replaceChildren();
    if (!r.respaldos.length) { const o = document.createElement('option'); o.value = ''; o.textContent = 'No hay copias en ese lugar'; s.append(o); s.disabled = true; }
    else { for (const x of r.respaldos) { const o = document.createElement('option'); o.value = x.ruta; o.dataset.cifrada = x.cifrada ? '1' : ''; o.textContent = fecha(x.creado) + (x.version ? ' · versión ' + x.version : '') + (x.cifrada ? ' · cifrada' : ''); s.append(o); } s.disabled = false; }
    mostrarClave();
    $('m-rest').className = 'aviso';
  } catch (e) { aviso('m-rest', 'error', e.message); }
});
function mostrarClave() { const o = $('copia').selectedOptions[0]; $('clave-rest').hidden = !(o && o.dataset.cifrada); }
$('copia').onchange = () => { $('b-restaurar').disabled = !$('copia').value; mostrarClave(); };
$('b-restaurar').onclick = (ev) => {
  const elegido = $('copia').selectedOptions[0];
  if (!elegido || !elegido.value) return;
  const clave = elegido.dataset.cifrada ? $('clave-rest').value : undefined;
  if (elegido.dataset.cifrada && [...clave].length < MIN_CLAVE) return aviso('m-rest', 'error', 'Escriba la clave con la que se cifró esa copia.');
  if (!confirm('¿Recuperar la copia del ' + elegido.textContent + '?\\n\\nEl Gestor volverá a ese día. Lo de hoy queda guardado aparte.')) return;
  ocupado(ev.target, async () => {
    aviso('m-rest', 'info', 'Recuperando la copia. El Gestor se apaga y se vuelve a encender…');
    try { const r = await api('restaurar', { ruta: elegido.value, clave }); $('clave-rest').value = ''; aviso('m-rest', 'ok', 'Listo. Lo que había antes quedó en ' + r.guardado + '. Todos deben volver a entrar.'); }
    catch (e) { aviso('m-rest', 'error', e.message); }
    await refrescar();
  });
};
$('b-apagar').onclick = async () => {
  if (!confirm('¿Apagar el Gestor JAL? Nadie podrá entrar hasta que lo vuelva a abrir.')) return;
  await api('apagar', {}).catch(() => {});
  aviso('m-apagar', 'ok', 'El Gestor JAL se está apagando. Puede cerrar esta pestaña. Para volver a usarlo, abra «Gestor JAL» desde el escritorio.');
  document.querySelectorAll('button').forEach((b) => (b.disabled = true));
};
refrescar().then(cargarUnidades);
setInterval(refrescar, 15000);
</script>
</body>
</html>`;
}
