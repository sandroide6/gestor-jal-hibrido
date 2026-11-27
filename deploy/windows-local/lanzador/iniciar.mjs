// Gestor JAL — lanzador de la versión local.
//
// Enciende, en este orden y en el propio computador:
//   1. PostgreSQL portátil (paquete embedded-postgres), solo en 127.0.0.1:54329.
//   2. Las migraciones de la base y, la primera vez, los datos iniciales.
//   3. El servidor del Gestor (backend/src/index.js), que también sirve la página.
//   4. El centro de control en http://localhost:3010 (solo este computador).
//   5. El navegador en http://localhost:3001.
//
// Uso:  node iniciar.mjs                  enciende todo y abre el Gestor
//       node iniciar.mjs --sin-navegador  enciende sin abrir nada (al iniciar Windows)
//       node iniciar.mjs --panel          enciende si hace falta y abre el centro de control
//       node iniciar.mjs --detener        apaga lo que esté encendido
//
// No toca la versión en la nube. Todo lo que guarda queda en la carpeta de datos:
//   Windows: %LOCALAPPDATA%\GestorJAL     Otros: ~/.gestor-jal     (o GESTOR_DATOS)
import EmbeddedPostgres from 'embedded-postgres';
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  CARPETA_USB, conservarUltimos, copiarRespaldo, crearRespaldo, deshacerRestauracion, horasDesdeUltimo, listarRespaldos,
  restaurarRespaldo,
} from './lib/respaldos.mjs';
import { ES_WINDOWS, abrirCarpeta, abrirEnNavegador, buscarLibreOffice, matar, unidadesExtraibles } from './lib/sistema.mjs';
import { crearPanel } from './lib/panel.mjs';
import { cifrarRespaldo, descifrarRespaldo, listarCifradas, validarClave } from './lib/copiaCifrada.mjs';
import {
  esActualizacion, escribirMarca, mensajeBaseMasNueva, migracionesDelPrograma, migracionesDesconocidas, revisarCopiaParaRecuperar,
} from './lib/versiones.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ARGS = new Set(process.argv.slice(2));
const AUTOR = 'Santiago Andrés Echeverri';

// Instalado: <app>/lanzador/iniciar.mjs junto a <app>/backend. En el repositorio:
// deploy/windows-local/lanzador → raíz del repositorio.
const APP = process.env.GESTOR_APP_DIR
  || (fs.existsSync(path.join(AQUI, '..', 'backend')) ? path.join(AQUI, '..') : path.join(AQUI, '..', '..', '..'));
const BACKEND = path.join(APP, 'backend');
const VERSION = JSON.parse(fs.readFileSync(path.join(BACKEND, 'package.json'), 'utf8')).version;

const DATOS = process.env.GESTOR_DATOS
  || (ES_WINDOWS ? path.join(process.env.LOCALAPPDATA || os.homedir(), 'GestorJAL') : path.join(os.homedir(), '.gestor-jal'));
const DIR_BASE = path.join(DATOS, 'base');
const DIR_REGISTROS = path.join(DATOS, 'registros');
const DIR_RESPALDOS = path.join(DATOS, 'respaldos');
const CONFIG = path.join(DATOS, 'configuracion.json');
const ESTADO = path.join(DATOS, 'encendido.json');
const ARRANCANDO = path.join(DATOS, 'encendiendo.pid');
const PRIMER_INGRESO = path.join(DATOS, 'PRIMER-INGRESO.txt');
const SOLICITUD_APAGAR = path.join(DATOS, 'apagar.solicitud');
const ERROR_HTML = path.join(DIR_REGISTROS, 'error.html');

const PUERTO = Number(process.env.GESTOR_PUERTO || 3001);
const PUERTO_BASE = Number(process.env.GESTOR_PUERTO_BASE || 54329);
const PUERTO_PANEL = Number(process.env.GESTOR_PUERTO_PANEL || 3010);
const URL_LOCAL = `http://localhost:${PUERTO}`;
const URL_PANEL = `http://localhost:${PUERTO_PANEL}`;
const RESPALDOS_A_GUARDAR = Number(process.env.GESTOR_RESPALDOS || 7);

fs.mkdirSync(DIR_REGISTROS, { recursive: true });
const registro = fs.createWriteStream(path.join(DIR_REGISTROS, 'lanzador.log'), { flags: 'a' });
function decir(msg) {
  const linea = `[${new Date().toLocaleString('es-CO')}] ${msg}`;
  console.log(linea);
  registro.write(linea + '\n');
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function responde(url, timeoutMs = 1500) {
  return new Promise((resolve) => {
    const req = http.get(url, { timeout: timeoutMs }, (res) => { res.resume(); resolve(res.statusCode === 200); });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}
const servidorResponde = () => responde(`${URL_LOCAL}/health/live`);

async function esperarServidor(maxMs) {
  const fin = Date.now() + maxMs;
  while (Date.now() < fin) {
    if (await servidorResponde()) return true;
    await espera(1000);
  }
  return false;
}

// Contraseña inicial que cumple la política del Gestor. Se cambia al primer ingreso.
function claveInicial() {
  return `Local-${crypto.randomBytes(6).toString('hex')}-${crypto.randomInt(10, 99)}A!`;
}

// Secretos propios de esta instalación. Se crean una vez y no salen del equipo (salvo en
// las copias de seguridad, que los necesitan para poder recuperarse).
function leerOCrearConfiguracion() {
  if (fs.existsSync(CONFIG)) return { cfg: JSON.parse(fs.readFileSync(CONFIG, 'utf8')), nueva: false };
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const cfg = {
    creada: new Date().toISOString(),
    version_configuracion: 1,
    base: { usuario: 'gestor', clave: crypto.randomBytes(24).toString('hex'), nombre: 'gestor_jal' },
    JWT_SECRET: crypto.randomBytes(64).toString('hex'),
    ENCRYPTION_KEY: crypto.randomBytes(32).toString('hex'),
    JWT_PRIVATE_KEY: privateKey.trim().replace(/\n/g, '\\n'),
    JWT_PUBLIC_KEY: publicKey.trim().replace(/\n/g, '\\n'),
    ADMIN_INITIAL_PASSWORD: claveInicial(),
  };
  fs.mkdirSync(DATOS, { recursive: true });
  fs.writeFileSync(CONFIG, JSON.stringify(cfg, null, 2), { mode: 0o600 });
  return { cfg, nueva: true };
}

function binarioPostgres(nombre) {
  const paquete = ES_WINDOWS ? 'windows-x64' : `${process.platform}-${process.arch}`;
  return path.join(AQUI, 'node_modules', '@embedded-postgres', paquete, 'native', 'bin', ES_WINDOWS ? `${nombre}.exe` : nombre);
}

// pg_ctl stop -m fast: cierre ordenado (embedded-postgres en Windows usa taskkill /f).
function pgCtlStop() {
  if (!fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) return;
  const pgCtl = binarioPostgres('pg_ctl');
  if (fs.existsSync(pgCtl)) spawnSync(pgCtl, ['stop', '-D', DIR_BASE, '-m', 'fast', '-w', '-t', '30'], { stdio: 'ignore', windowsHide: true });
}

// Si algo falla al arrancar sin ventana, se abre una página que lo explica.
function mostrarError(titulo, detalle) {
  decir(`ERROR: ${titulo} ${detalle || ''}`);
  const esc = (s) => String(s || '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  fs.writeFileSync(ERROR_HTML, `<!doctype html><meta charset="utf-8"><title>Gestor JAL: no pudo encender</title>
<body style="font:16px/1.5 'Segoe UI',system-ui,sans-serif;background:#FAF8F3;color:#222A27;max-width:680px;margin:48px auto;padding:0 20px">
<h1 style="font-family:Georgia,serif;color:#9B4133">El Gestor JAL no pudo encender</h1>
<p><strong>${esc(titulo)}</strong></p><pre style="white-space:pre-wrap;background:#F1EDE4;padding:12px;border-radius:8px">${esc(detalle)}</pre>
<p>Pruebe apagar y volver a abrir «Gestor JAL». Si sigue igual, envíe a soporte la carpeta de registros:<br><code>${esc(DIR_REGISTROS)}</code></p></body>`);
  if (!ARGS.has('--sin-navegador')) abrirEnNavegador(pathToFileURL(ERROR_HTML).href);
}

// ── Detener (otro proceso) ──────────────────────────────────────────────────
// Windows no deja mandar señales a otro proceso: se deja una solicitud en la carpeta de
// datos; el lanzador encendido la ve en un segundo y apaga en orden. Si en 30 s no
// responde, se fuerza.
if (ARGS.has('--detener')) {
  decir('Apagando el Gestor JAL…');
  if (fs.existsSync(ESTADO)) {
    fs.writeFileSync(SOLICITUD_APAGAR, new Date().toISOString());
    const fin = Date.now() + 30_000;
    while (fs.existsSync(ESTADO) && Date.now() < fin) await espera(500);
    if (fs.existsSync(ESTADO)) {
      decir('El lanzador no respondió; se fuerza el apagado.');
      const estado = JSON.parse(fs.readFileSync(ESTADO, 'utf8'));
      matar(estado.lanzador);
      matar(estado.servidor);
      await espera(1500);
      pgCtlStop();
      fs.rmSync(ESTADO, { force: true });
    }
  } else {
    pgCtlStop(); // por si quedó la base sola
  }
  fs.rmSync(SOLICITUD_APAGAR, { force: true });
  decir('Gestor JAL apagado.');
  process.exit(0);
}

// ── Ya encendido: solo abrir ────────────────────────────────────────────────
if (await servidorResponde()) {
  decir(`El Gestor JAL ya está encendido en ${URL_LOCAL}`);
  if (ARGS.has('--panel')) abrirEnNavegador(URL_PANEL);
  else if (!ARGS.has('--sin-navegador')) abrirEnNavegador(URL_LOCAL);
  process.exit(0);
}

// ── Otro lanzador está encendiendo (doble clic mientras arranca): esperar y abrir ──
const vivo = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
// La marca se renueva cada 30 s: una vieja (apagón) no cuenta aunque Windows reuse el número.
let otro = null;
try { if (Date.now() - fs.statSync(ARRANCANDO).mtimeMs < 5 * 60 * 1000) otro = Number(fs.readFileSync(ARRANCANDO, 'utf8')); } catch { /* no hay */ }
if (otro && otro !== process.pid && vivo(otro)) {
  decir('El Gestor JAL se está encendiendo; se abre cuando esté listo.');
  if (await esperarServidor(5 * 60 * 1000)) {
    if (ARGS.has('--panel')) abrirEnNavegador(URL_PANEL);
    else if (!ARGS.has('--sin-navegador')) abrirEnNavegador(URL_LOCAL);
  }
  process.exit(0);
}
fs.mkdirSync(DATOS, { recursive: true });
fs.writeFileSync(ARRANCANDO, String(process.pid));
setInterval(() => { try { const t = new Date(); fs.utimesSync(ARRANCANDO, t, t); } catch { /* nada */ } }, 30_000).unref();
process.on('exit', () => { try { if (Number(fs.readFileSync(ARRANCANDO, 'utf8')) === process.pid) fs.rmSync(ARRANCANDO); } catch { /* nada */ } });

// Copias de una memoria: las cifradas (.gjalcopia) y, por compatibilidad, carpetas sin cifrar
// de versiones anteriores.
function respaldosDeMemoria(raizUnidad) {
  const dir = path.join(raizUnidad, CARPETA_USB);
  return [...listarCifradas(dir), ...listarRespaldos(dir)].sort((a, b) => b.creado.localeCompare(a.creado));
}

// ── El Gestor en este equipo ────────────────────────────────────────────────
class GestorLocal {
  constructor() {
    this.pg = null;
    this.servidor = null;
    this.apagando = false;
    this.pausado = false; // durante un respaldo o una restauración
    this.reinicios = 0;
    this.libreOffice = buscarLibreOffice({ app: APP });
    this.ocupado = Promise.resolve();
  }

  cargarConfig() {
    const { cfg, nueva } = leerOCrearConfiguracion();
    this.cfg = cfg;
    return nueva;
  }

  entorno() {
    const cfg = this.cfg;
    return {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(PUERTO),
      DATABASE_URL: `postgresql://${cfg.base.usuario}:${cfg.base.clave}@127.0.0.1:${PUERTO_BASE}/${cfg.base.nombre}`,
      DB_SSL: 'false',
      JWT_SECRET: cfg.JWT_SECRET,
      ENCRYPTION_KEY: cfg.ENCRYPTION_KEY,
      JWT_PRIVATE_KEY: cfg.JWT_PRIVATE_KEY,
      JWT_PUBLIC_KEY: cfg.JWT_PUBLIC_KEY,
      ADMIN_INITIAL_PASSWORD: cfg.ADMIN_INITIAL_PASSWORD,
      ALLOWED_ORIGINS: URL_LOCAL,
      GESTOR_MODO_LOCAL: 'true',
      // La carpeta del programa puede ser de solo lectura: los archivos de trabajo van a datos.
      STORAGE_PATH: path.join(DATOS, 'archivos'),
      // Nada de la nube: sin despertador de Render, sin Sentry, sin Storage ni avisos externos.
      RENDER_EXTERNAL_URL: '',
      KEEPALIVE_URL: '',
      KEEPALIVE_DISABLED: 'true',
      SENTRY_DSN: '',
      SUPABASE_URL: '',
      SUPABASE_SERVICE_ROLE_KEY: '',
      ALERT_WEBHOOK_URL: '',
      PATH: this.libreOffice ? `${this.libreOffice.dir}${path.delimiter}${process.env.PATH || ''}` : process.env.PATH,
    };
  }

  async encenderBase() {
    this.pg = new EmbeddedPostgres({
      databaseDir: DIR_BASE,
      user: this.cfg.base.usuario,
      password: this.cfg.base.clave,
      port: PUERTO_BASE,
      persistent: true,
      authMethod: 'scram-sha-256',
      // Solo este equipo llega a la base: los demás entran por el servidor del Gestor.
      postgresFlags: ['-c', 'listen_addresses=127.0.0.1'],
      initdbFlags: ['--encoding=UTF8', '--locale=C'],
      createPostgresUser: !ES_WINDOWS && os.userInfo().uid === 0, // solo pruebas en Linux como root
      onLog: (m) => fs.appendFileSync(path.join(DIR_REGISTROS, 'base.log'), m),
      onError: (m) => fs.appendFileSync(path.join(DIR_REGISTROS, 'base.log'), `ERROR ${m}\n`),
    });
    const primeraVez = !fs.existsSync(path.join(DIR_BASE, 'PG_VERSION'));
    if (primeraVez) {
      decir('Primera vez: creando la base de datos local…');
      await this.pg.initialise();
    }
    if (fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) {
      decir('La base no se apagó bien la última vez; PostgreSQL se recuperará solo.');
    }
    await this.pg.start();
    decir(`Base de datos encendida (127.0.0.1:${PUERTO_BASE}).`);
    if (primeraVez) await this.pg.createDatabase(this.cfg.base.nombre);
    return primeraVez;
  }

  async apagarBase() {
    if (!this.pg) return;
    if (ES_WINDOWS) pgCtlStop();
    else {
      // Si PostgreSQL no llegó a encender (por ejemplo, una copia que no abre), stop() puede
      // quedarse esperando para siempre: a los 15 s se apaga con pg_ctl.
      const limite = new Promise((r) => setTimeout(() => r('limite'), 15_000).unref());
      const r = await Promise.race([this.pg.stop().then(() => 'ok', () => 'error'), limite]);
      if (r !== 'ok') pgCtlStop();
    }
    this.pg = null;
  }

  correrCli(args) {
    const cli = path.join(BACKEND, 'node_modules', 'sequelize-cli', 'lib', 'sequelize');
    const r = spawnSync(process.execPath, [cli, ...args], { cwd: BACKEND, env: this.entorno(), encoding: 'utf8', windowsHide: true });
    fs.appendFileSync(path.join(DIR_REGISTROS, 'migraciones.log'), `${r.stdout || ''}${r.stderr || ''}`);
    if (r.status !== 0) throw new Error(`Falló «${args.join(' ')}». Ver ${path.join(DIR_REGISTROS, 'migraciones.log')}`);
  }

  // Una base con migraciones que este programa no trae es de una versión más nueva.
  async revisarVersionDeLaBase() {
    const cliente = this.pg.getPgClient(this.cfg.base.nombre, '127.0.0.1');
    await cliente.connect();
    let enBase = [];
    try {
      const r = await cliente.query('SELECT name FROM "SequelizeMeta"');
      enBase = r.rows.map((f) => f.name);
    } catch { /* base nueva: todavía no hay tabla de migraciones */ } finally {
      await cliente.end();
    }
    const desconocidas = migracionesDesconocidas(enBase, migracionesDelPrograma(path.join(BACKEND, 'migrations')));
    if (desconocidas.length) throw new Error(mensajeBaseMasNueva(desconocidas, VERSION));
  }

  async prepararBase(sembrar) {
    decir('Revisando la estructura de la base…');
    await this.revisarVersionDeLaBase();
    this.correrCli(['db:migrate']);
    escribirMarca(DATOS, VERSION);
    if (!sembrar) return;
    this.correrCli(['db:seed:all']);
    // Nombre neutro: la semilla trae el de la instalación de prueba.
    const cliente = this.pg.getPgClient(this.cfg.base.nombre, '127.0.0.1');
    await cliente.connect();
    await cliente.query(`UPDATE jals SET name = 'JAL (instalación local)' WHERE name LIKE 'JAL Comuna 12%'`);
    await cliente.end();
    fs.writeFileSync(PRIMER_INGRESO, [
      'Gestor JAL — primer ingreso (versión local)',
      '',
      `Dirección:   ${URL_LOCAL}`,
      'Correo:      admin@jal.gov.co',
      `Contraseña:  ${this.cfg.ADMIN_INITIAL_PASSWORD}`,
      '',
      'El sistema le pedirá cambiar la contraseña al entrar. Después borre este archivo.',
      '',
    ].join(ES_WINDOWS ? '\r\n' : '\n'));
    this.primeraVez = true;
  }

  arrancarServidor() {
    const salida = fs.openSync(path.join(DIR_REGISTROS, 'servidor.log'), 'a');
    const hijo = spawn(process.execPath, [path.join(BACKEND, 'src', 'index.js')], {
      cwd: BACKEND, env: this.entorno(), stdio: ['ignore', salida, salida], windowsHide: true,
    });
    this.servidor = hijo;
    fs.writeFileSync(ESTADO, JSON.stringify({ lanzador: process.pid, servidor: hijo.pid, desde: new Date().toISOString() }));
    hijo.on('exit', (code) => {
      if (this.apagando || this.pausado || this.servidor !== hijo) return;
      this.reinicios += 1;
      if (this.reinicios > 5) {
        mostrarError('El servidor se cayó varias veces seguidas.', 'Revise registros/servidor.log');
        this.apagarTodo(1);
        return;
      }
      decir(`El servidor se detuvo (código ${code}); se reinicia en 3 s…`);
      setTimeout(() => { if (!this.apagando && !this.pausado) this.arrancarServidor(); }, 3000);
    });
  }

  async detenerServidor() {
    const hijo = this.servidor;
    if (!hijo || hijo.exitCode !== null) return;
    const salio = new Promise((r) => { hijo.once('exit', r); setTimeout(r, 12000); });
    if (ES_WINDOWS) matar(hijo.pid); else hijo.kill('SIGTERM');
    await salio;
  }

  async encenderTodo() {
    const nueva = this.cargarConfig();
    if (esActualizacion({ dirDatos: DATOS, dirBase: DIR_BASE, version: VERSION })) {
      // Versión nueva instalada encima: copia obligatoria antes de tocar la estructura.
      // Si la base quedó mal apagada, se enciende y se apaga en orden para poder copiarla.
      if (fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) {
        await this.encenderBase();
        await this.apagarBase();
      }
      decir(`Versión ${VERSION} instalada: se hace una copia antes de actualizar la base.`);
      try {
        this.respaldoProgramado(`antes de actualizar a ${VERSION}`, { forzar: true });
      } catch (err) {
        throw new Error(`No se pudo hacer la copia antes de actualizar, así que la base no se tocó: ${err.message}. Libere espacio en el disco y vuelva a abrir el Gestor.`);
      }
    } else {
      this.respaldoProgramado('al encender');
    }
    const primeraVez = await this.encenderBase();
    await this.prepararBase(primeraVez || nueva);
    decir(this.libreOffice
      ? `LibreOffice en ${this.libreOffice.dir}: los PDF salen con el diseño de la plantilla.`
      : 'LibreOffice no está instalado: los PDF saldrán en formato simple.');
    this.arrancarServidor();
    if (!(await esperarServidor(90_000))) throw new Error('El servidor no respondió en 90 s. Revise registros/servidor.log');
    this.reinicios = 0;
  }

  // Para respaldar o restaurar hay que apagar un momento (la copia se hace con la base
  // apagada). Si después no vuelve a encender y hay cómo deshacer, se deshace y se reintenta.
  async enPausa(fn, { deshacer } = {}) {
    const anterior = this.ocupado;
    let liberar;
    this.ocupado = new Promise((r) => { liberar = r; });
    await anterior;
    this.pausado = true;
    let resultado;
    try {
      await this.detenerServidor();
      await this.apagarBase();
      resultado = await fn();
    } catch (err) {
      await this.volverAEncender().catch((e) => decir(`No volvió a encender: ${e?.message || e}`));
      liberar();
      throw err;
    }
    try {
      await this.volverAEncender();
      return resultado;
    } catch (err) {
      if (!deshacer) throw new Error(`El Gestor no volvió a encender: ${err?.message || 'revise registros/base.log'}`);
      decir('No encendió con la copia recuperada; se deshace y se vuelve a lo de antes.');
      await this.apagarBase().catch(() => {});
      fs.rmSync(path.join(DIR_BASE, 'postmaster.pid'), { force: true });
      deshacer(resultado);
      await this.volverAEncender();
      throw new Error('Esa copia no pudo encender, así que se dejó todo como estaba. Revise registros/base.log');
    } finally {
      this.pausado = false;
      liberar();
    }
  }

  async volverAEncender() {
    this.cargarConfig();
    await this.encenderBase();
    await this.prepararBase(false);
    this.pausado = false;
    this.arrancarServidor();
    if (!(await esperarServidor(90_000))) throw new Error('El servidor no respondió en 90 s.');
  }

  // Copia diaria: antes de encender la base y, si el equipo queda prendido, cada noche.
  respaldoProgramado(motivo, { forzar = false } = {}) {
    if (!forzar && horasDesdeUltimo(DIR_RESPALDOS) < 20) return null;
    if (!fs.existsSync(path.join(DIR_BASE, 'PG_VERSION'))) return null;
    if (fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) {
      if (forzar) throw new Error('la base no se apagó bien');
      decir('Copia diaria pospuesta: la base no se apagó bien la última vez.');
      return null;
    }
    const r = crearRespaldo({ dirBase: DIR_BASE, archivoConfig: CONFIG, destino: DIR_RESPALDOS, version: VERSION });
    const borrados = conservarUltimos(DIR_RESPALDOS, RESPALDOS_A_GUARDAR);
    decir(`${forzar ? "Copia obligatoria" : "Copia diaria"} (${motivo}): ${r.nombre}${borrados.length ? `; se retiraron ${borrados.length} antiguas` : ''}.`);
    return r;
  }

  async respaldarAhora() {
    const r = await this.enPausa(() => {
      const hecho = crearRespaldo({ dirBase: DIR_BASE, archivoConfig: CONFIG, destino: DIR_RESPALDOS, version: VERSION });
      conservarUltimos(DIR_RESPALDOS, RESPALDOS_A_GUARDAR);
      return hecho;
    });
    decir(`Copia hecha a pedido: ${r.nombre}`);
    return { nombre: r.nombre };
  }

  // A la memoria va siempre cifrada (lleva datos personales y las claves de la instalación).
  async copiarAUsb(ruta, clave) {
    validarClave(clave);
    const unidad = unidadesExtraibles().find((u) => u.ruta === ruta);
    if (!unidad) throw new Error('Esa memoria ya no está conectada. Pulse «Buscar de nuevo».');
    let [ultimo] = listarRespaldos(DIR_RESPALDOS);
    if (!ultimo || Date.now() - Date.parse(ultimo.creado) > 3_600_000) {
      await this.respaldarAhora(); // la copia de la memoria debe ser de hoy
      [ultimo] = listarRespaldos(DIR_RESPALDOS);
    }
    const destino = await cifrarRespaldo({ origen: ultimo.ruta, carpetaDestino: path.join(unidad.ruta, CARPETA_USB), clave });
    decir(`Copia ${ultimo.nombre} guardada cifrada en ${destino}`);
    return { destino };
  }

  respaldosEn(ruta) {
    if (!ruta) return { respaldos: listarRespaldos(DIR_RESPALDOS) };
    const unidad = unidadesExtraibles().find((u) => u.ruta === ruta);
    if (!unidad) throw new Error('Esa memoria ya no está conectada.');
    return { respaldos: respaldosDeMemoria(unidad.ruta) };
  }

  async restaurar(ruta, clave) {
    // Solo copias que el propio panel lista: las del equipo o las de una memoria conectada.
    const validas = [
      ...listarRespaldos(DIR_RESPALDOS),
      ...unidadesExtraibles().flatMap((u) => respaldosDeMemoria(u.ruta)),
    ];
    const elegida = validas.find((r) => r.ruta === ruta);
    if (!elegida) throw new Error('No se encontró esa copia.');
    revisarCopiaParaRecuperar(elegida, VERSION);
    if (elegida.cifrada) validarClave(clave);
    // Una copia de la memoria se trae primero al equipo: si la memoria falla a mitad, no pasa nada.
    let local = elegida.ruta;
    if (!local.startsWith(DIR_RESPALDOS)) {
      fs.rmSync(path.join(DATOS, 'traidos'), { recursive: true, force: true }); // solo la última traída
      local = elegida.cifrada
        ? await descifrarRespaldo({ archivo: elegida.ruta, carpetaDestino: path.join(DATOS, 'traidos'), clave })
        : copiarRespaldo(elegida.ruta, path.join(DATOS, 'traidos'));
    }
    const r = await this.enPausa(
      () => restaurarRespaldo({ origen: local, dirBase: DIR_BASE, archivoConfig: CONFIG, dirDatos: DATOS }),
      { deshacer: (hecho) => deshacerRestauracion({ guardado: hecho.guardado, dirBase: DIR_BASE, archivoConfig: CONFIG }) },
    );
    decir(`Copia ${elegida.nombre} recuperada. Lo anterior quedó en ${r.guardado}`);
    return { guardado: r.guardado };
  }

  async estado() {
    const red = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal);
    return {
      version: VERSION,
      servidor: !this.pausado && (await servidorResponde()),
      base: !!this.pg,
      libreoffice: !!this.libreOffice,
      url: URL_LOCAL,
      urlRed: red ? `http://${red.address}:${PUERTO}` : null,
      datos: DATOS,
      respaldos: listarRespaldos(DIR_RESPALDOS).map(({ nombre, creado, version }) => ({ nombre, creado, version })),
      unidades: unidadesExtraibles(),
    };
  }

  abrirGestor() { abrirEnNavegador(URL_LOCAL); return {}; }
  abrirDatos() { abrirCarpeta(DATOS); return {}; }

  async apagarTodo(codigo = 0) {
    if (this.apagando) return;
    this.apagando = true;
    decir('Apagando…');
    await this.detenerServidor();
    await this.apagarBase();
    await this.panel?.cerrar().catch(() => {});
    fs.rmSync(ESTADO, { force: true });
    decir('Listo. El Gestor JAL quedó apagado.');
    process.exit(codigo);
  }
}

// ── Encender ────────────────────────────────────────────────────────────────
decir(`Gestor JAL ${VERSION} (versión local). Datos en ${DATOS}`);
fs.rmSync(ERROR_HTML, { force: true });
const gestor = new GestorLocal();
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(s, () => gestor.apagarTodo(0));
fs.rmSync(SOLICITUD_APAGAR, { force: true });

try {
  await gestor.encenderTodo();
} catch (err) {
  mostrarError('Algo falló al encender.', err.message);
  await gestor.apagarTodo(1);
}

const frontDist = path.join(APP, 'frontend', 'dist');
const fuente = (patron) => {
  const dir = path.join(frontDist, 'assets');
  const f = fs.existsSync(dir) ? fs.readdirSync(dir).find((n) => patron.test(n)) : null;
  return f ? path.join(dir, f) : null;
};
gestor.panel = crearPanel({
  puerto: PUERTO_PANEL,
  gestor,
  autor: AUTOR,
  version: VERSION,
  recursos: {
    'icono.png': path.join(frontDist, 'icons', 'icon-192x192.png'),
    'public-sans.woff2': fuente(/^public-sans-latin-wght-normal.*\.woff2$/),
    'source-serif.woff2': fuente(/^source-serif-4-latin-wght-normal.*\.woff2$/),
  },
});
try {
  await gestor.panel.iniciar();
} catch (err) {
  decir(`El centro de control no pudo abrir el puerto ${PUERTO_PANEL}: ${err.message}`);
}

setInterval(() => { if (fs.existsSync(SOLICITUD_APAGAR)) gestor.apagarTodo(0); }, 1000);
// Si el computador queda prendido de noche, la copia diaria se hace a la 1 a. m.
setInterval(() => {
  if (new Date().getHours() === 1 && horasDesdeUltimo(DIR_RESPALDOS) >= 20 && !gestor.pausado) {
    gestor.respaldarAhora().catch((e) => decir(`Copia nocturna fallida: ${e.message}`));
  }
}, 10 * 60 * 1000);

decir(`Gestor JAL listo en ${URL_LOCAL}`);
decir(`Centro de control: ${URL_PANEL}`);
if (fs.existsSync(PRIMER_INGRESO)) decir(`Datos del primer ingreso: ${PRIMER_INGRESO}`);
// Sin ventana negra, la clave inicial se muestra abriendo el archivo (Bloc de notas).
if (gestor.primeraVez && !ARGS.has('--sin-navegador')) abrirCarpeta(PRIMER_INGRESO);
if (ARGS.has('--panel')) abrirEnNavegador(URL_PANEL);
else if (!ARGS.has('--sin-navegador')) abrirEnNavegador(URL_LOCAL);
