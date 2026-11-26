// Gestor JAL — lanzador de la versión local (PROTOTIPO).
//
// Enciende, en este orden y en el propio computador:
//   1. PostgreSQL portátil (paquete embedded-postgres), solo en 127.0.0.1:54329.
//   2. Las migraciones de la base y, la primera vez, los datos iniciales.
//   3. El servidor del Gestor (backend/src/index.js), que también sirve la página.
//   4. El navegador en http://localhost:3001.
//
// Uso:  node iniciar.mjs              enciende todo y abre el navegador
//       node iniciar.mjs --sin-navegador   (al iniciar Windows)
//       node iniciar.mjs --detener     apaga lo que esté encendido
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
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const ES_WINDOWS = process.platform === 'win32';
const ARGS = new Set(process.argv.slice(2));

// Instalado: <app>/lanzador/iniciar.mjs junto a <app>/backend. En el repositorio:
// deploy/windows-local/lanzador → raíz del repositorio.
const APP = process.env.GESTOR_APP_DIR
  || (fs.existsSync(path.join(AQUI, '..', 'backend')) ? path.join(AQUI, '..') : path.join(AQUI, '..', '..', '..'));
const BACKEND = path.join(APP, 'backend');

const DATOS = process.env.GESTOR_DATOS
  || (ES_WINDOWS ? path.join(process.env.LOCALAPPDATA || os.homedir(), 'GestorJAL') : path.join(os.homedir(), '.gestor-jal'));
const DIR_BASE = path.join(DATOS, 'base');
const DIR_REGISTROS = path.join(DATOS, 'registros');
const DIR_RESPALDOS = path.join(DATOS, 'respaldos');
const CONFIG = path.join(DATOS, 'configuracion.json');
const ESTADO = path.join(DATOS, 'encendido.json');
const PRIMER_INGRESO = path.join(DATOS, 'PRIMER-INGRESO.txt');

const PUERTO = Number(process.env.GESTOR_PUERTO || 3001);
const PUERTO_BASE = Number(process.env.GESTOR_PUERTO_BASE || 54329);
const URL_LOCAL = `http://localhost:${PUERTO}`;
const RESPALDOS_A_GUARDAR = 7;

fs.mkdirSync(DIR_REGISTROS, { recursive: true });
const registro = fs.createWriteStream(path.join(DIR_REGISTROS, 'lanzador.log'), { flags: 'a' });
function decir(msg) {
  const linea = `[${new Date().toLocaleString('es-CO')}] ${msg}`;
  console.log(linea);
  registro.write(linea + '\n');
}

// ── Utilidades ──────────────────────────────────────────────────────────────

function saludDelServidor(timeoutMs = 1500) {
  return new Promise((resolve) => {
    const req = http.get(`${URL_LOCAL}/health/live`, { timeout: timeoutMs }, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.on('error', () => resolve(false));
    req.on('timeout', () => { req.destroy(); resolve(false); });
  });
}

async function esperarServidor(maxMs) {
  const fin = Date.now() + maxMs;
  while (Date.now() < fin) {
    if (await saludDelServidor()) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

function abrirNavegador() {
  if (ARGS.has('--sin-navegador')) return;
  try {
    if (ES_WINDOWS) spawn('explorer.exe', [URL_LOCAL], { detached: true, stdio: 'ignore' }).unref();
    else if (process.platform === 'darwin') spawn('open', [URL_LOCAL], { detached: true, stdio: 'ignore' }).unref();
    else if (process.env.DISPLAY) spawn('xdg-open', [URL_LOCAL], { detached: true, stdio: 'ignore' }).unref();
  } catch { /* sin navegador: el usuario abre la dirección a mano */ }
}

// Contraseña inicial que cumple la política del Gestor (mayúscula, minúscula, número,
// símbolo, 12+ caracteres). El administrador la cambia al primer ingreso.
function claveInicial() {
  const base = crypto.randomBytes(6).toString('hex');
  return `Local-${base}-${crypto.randomInt(10, 99)}A!`;
}

// Secretos propios de esta instalación. Se crean una vez y no salen del equipo.
function leerOCrearConfiguracion() {
  if (fs.existsSync(CONFIG)) return { cfg: JSON.parse(fs.readFileSync(CONFIG, 'utf8')), nueva: false };
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const cfg = {
    creada: new Date().toISOString(),
    version_prototipo: 1,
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

// LibreOffice no viene en el instalador (pesa unos 350 MB). Si está instalado, se usa
// para el PDF con el formato exacto de la plantilla; si no, el Gestor usa su PDF simple.
function buscarLibreOffice() {
  const candidatos = ES_WINDOWS
    ? [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], 'C:\\Program Files']
        .filter(Boolean).map((p) => path.join(p, 'LibreOffice', 'program'))
    : ['/usr/bin', '/usr/local/bin', '/opt/libreoffice/program', '/Applications/LibreOffice.app/Contents/MacOS'];
  const exe = ES_WINDOWS ? 'soffice.exe' : 'soffice';
  return candidatos.find((dir) => fs.existsSync(path.join(dir, exe))) || null;
}

// Copia en frío de la base (con PostgreSQL apagado, la copia es consistente). Una al día,
// se guardan las últimas RESPALDOS_A_GUARDAR. No reemplaza la copia en disco externo.
function respaldoDiario() {
  if (!fs.existsSync(path.join(DIR_BASE, 'PG_VERSION'))) return;
  fs.mkdirSync(DIR_RESPALDOS, { recursive: true });
  const previos = fs.readdirSync(DIR_RESPALDOS).filter((n) => n.startsWith('base-')).sort();
  const ultimo = previos.at(-1);
  if (ultimo && Date.now() - fs.statSync(path.join(DIR_RESPALDOS, ultimo)).mtimeMs < 20 * 3600 * 1000) return;
  if (fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) {
    decir('Respaldo omitido: la base no se apagó bien la última vez. Se hará en el próximo arranque.');
    return;
  }
  const nombre = `base-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`;
  fs.cpSync(DIR_BASE, path.join(DIR_RESPALDOS, nombre), { recursive: true });
  decir(`Respaldo de la base guardado en ${path.join(DIR_RESPALDOS, nombre)}`);
  for (const viejo of [...previos, nombre].slice(0, -RESPALDOS_A_GUARDAR)) {
    fs.rmSync(path.join(DIR_RESPALDOS, viejo), { recursive: true, force: true });
  }
}

function binarioPostgres(nombre) {
  const paquete = ES_WINDOWS ? 'windows-x64' : `${process.platform}-${process.arch}`;
  const exe = ES_WINDOWS ? `${nombre}.exe` : nombre;
  return path.join(AQUI, 'node_modules', '@embedded-postgres', paquete, 'native', 'bin', exe);
}

// pg_ctl stop -m fast: cierre ordenado. embedded-postgres en Windows usa taskkill /f, que
// obliga a PostgreSQL a recuperarse en el siguiente arranque.
function apagarBase() {
  if (!fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) return;
  const pgCtl = binarioPostgres('pg_ctl');
  if (fs.existsSync(pgCtl)) spawnSync(pgCtl, ['stop', '-D', DIR_BASE, '-m', 'fast', '-w', '-t', '30'], { stdio: 'ignore' });
}

function matar(pid) {
  if (!pid) return;
  try {
    if (ES_WINDOWS) spawnSync('taskkill', ['/pid', String(pid), '/t', '/f'], { stdio: 'ignore' });
    else process.kill(pid, 'SIGTERM');
  } catch { /* ya no existe */ }
}

// ── Detener ─────────────────────────────────────────────────────────────────

// Windows no deja mandar señales a otro proceso: se deja una solicitud en la carpeta de
// datos y el lanzador encendido la ve en un segundo y apaga todo en orden. Si en 30 s no
// responde (colgado), se fuerza.
const SOLICITUD_APAGAR = path.join(DATOS, 'apagar.solicitud');
if (ARGS.has('--detener')) {
  decir('Apagando el Gestor JAL…');
  if (fs.existsSync(ESTADO)) {
    fs.writeFileSync(SOLICITUD_APAGAR, new Date().toISOString());
    const fin = Date.now() + 30_000;
    while (fs.existsSync(ESTADO) && Date.now() < fin) await new Promise((r) => setTimeout(r, 500));
    if (fs.existsSync(ESTADO)) {
      decir('El lanzador no respondió; se fuerza el apagado.');
      const estado = JSON.parse(fs.readFileSync(ESTADO, 'utf8'));
      matar(estado.lanzador);
      matar(estado.servidor);
      await new Promise((r) => setTimeout(r, 1500));
      apagarBase();
      fs.rmSync(ESTADO, { force: true });
    }
  } else {
    apagarBase(); // por si quedó la base sola
  }
  fs.rmSync(SOLICITUD_APAGAR, { force: true });
  decir('Gestor JAL apagado.');
  process.exit(0);
}

// ── Encender ────────────────────────────────────────────────────────────────

if (await saludDelServidor()) {
  decir(`El Gestor JAL ya está encendido en ${URL_LOCAL}`);
  abrirNavegador();
  process.exit(0);
}

decir(`Gestor JAL local (prototipo). Datos en ${DATOS}`);
const { cfg, nueva } = leerOCrearConfiguracion();
respaldoDiario();

const pg = new EmbeddedPostgres({
  databaseDir: DIR_BASE,
  user: cfg.base.usuario,
  password: cfg.base.clave,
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
  await pg.initialise();
}
if (fs.existsSync(path.join(DIR_BASE, 'postmaster.pid'))) {
  // Quedó de un apagado brusco (corte de luz): si no hay proceso vivo, PostgreSQL lo limpia.
  decir('La base no se apagó bien la última vez; PostgreSQL se recuperará solo.');
}
await pg.start();
decir(`Base de datos encendida (127.0.0.1:${PUERTO_BASE}).`);
if (primeraVez) await pg.createDatabase(cfg.base.nombre);

const libreOffice = buscarLibreOffice();
const entorno = {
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
  // La carpeta del programa puede ser de solo lectura (Archivos de programa): los archivos
  // de trabajo del servidor van a la carpeta de datos.
  STORAGE_PATH: path.join(DATOS, 'archivos'),
  GESTOR_MODO_LOCAL: 'true',
  // Nada de la nube: sin despertador de Render, sin Sentry, sin Storage ni avisos externos.
  RENDER_EXTERNAL_URL: '',
  KEEPALIVE_URL: '',
  KEEPALIVE_DISABLED: 'true',
  SENTRY_DSN: '',
  SUPABASE_URL: '',
  SUPABASE_SERVICE_ROLE_KEY: '',
  ALERT_WEBHOOK_URL: '',
  PATH: libreOffice ? `${libreOffice}${path.delimiter}${process.env.PATH || ''}` : process.env.PATH,
};
decir(libreOffice
  ? `LibreOffice encontrado en ${libreOffice}: los PDF salen con el formato de la plantilla.`
  : 'LibreOffice no está instalado: los PDF saldrán en formato simple. Instálelo gratis desde libreoffice.org.');

function correrCli(args) {
  const cli = path.join(BACKEND, 'node_modules', 'sequelize-cli', 'lib', 'sequelize');
  const r = spawnSync(process.execPath, [cli, ...args], { cwd: BACKEND, env: entorno, encoding: 'utf8' });
  fs.appendFileSync(path.join(DIR_REGISTROS, 'migraciones.log'), `${r.stdout || ''}${r.stderr || ''}`);
  if (r.status !== 0) throw new Error(`Falló «${args.join(' ')}». Ver ${path.join(DIR_REGISTROS, 'migraciones.log')}`);
}

try {
  decir('Revisando la estructura de la base…');
  correrCli(['db:migrate']);
  if (primeraVez || nueva) {
    correrCli(['db:seed:all']);
    // Nombre neutro: la semilla trae el de la instalación de prueba.
    const cliente = pg.getPgClient(cfg.base.nombre, '127.0.0.1');
    await cliente.connect();
    await cliente.query(`UPDATE jals SET name = 'JAL (instalación local)' WHERE name LIKE 'JAL Comuna 12%'`);
    await cliente.end();
    fs.writeFileSync(PRIMER_INGRESO, [
      'Gestor JAL — primer ingreso (versión local, prototipo)',
      '',
      `Dirección:   ${URL_LOCAL}`,
      'Correo:      admin@jal.gov.co',
      `Contraseña:  ${cfg.ADMIN_INITIAL_PASSWORD}`,
      '',
      'El sistema le pedirá cambiar la contraseña al entrar. Después borre este archivo.',
      '',
    ].join(ES_WINDOWS ? '\r\n' : '\n'));
  }
} catch (err) {
  decir(`ERROR: ${err.message}`);
  apagarBase();
  process.exit(1);
}

// ── Servidor del Gestor ─────────────────────────────────────────────────────

let servidor;
let apagando = false;
let reinicios = 0;

function arrancarServidor() {
  const salida = fs.openSync(path.join(DIR_REGISTROS, 'servidor.log'), 'a');
  servidor = spawn(process.execPath, [path.join(BACKEND, 'src', 'index.js')], {
    cwd: BACKEND, env: entorno, stdio: ['ignore', salida, salida], windowsHide: true,
  });
  fs.writeFileSync(ESTADO, JSON.stringify({ lanzador: process.pid, servidor: servidor.pid, desde: new Date().toISOString() }));
  servidor.on('exit', (code) => {
    if (apagando) return;
    reinicios += 1;
    if (reinicios > 5) {
      decir('El servidor se cayó varias veces seguidas. Revise registros/servidor.log');
      apagar(1);
      return;
    }
    decir(`El servidor se detuvo (código ${code}); se reinicia en 3 s…`);
    setTimeout(arrancarServidor, 3000);
  });
}

async function apagar(codigo = 0) {
  if (apagando) return;
  apagando = true;
  decir('Apagando…');
  if (servidor && servidor.exitCode === null) {
    servidor.kill(ES_WINDOWS ? undefined : 'SIGTERM');
    await new Promise((r) => { servidor.once('exit', r); setTimeout(r, 12000); });
  }
  if (ES_WINDOWS) apagarBase();
  else await pg.stop().catch(() => apagarBase());
  fs.rmSync(ESTADO, { force: true });
  decir('Listo. El Gestor JAL quedó apagado.');
  process.exit(codigo);
}
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP', 'SIGBREAK']) process.on(s, () => apagar(0));
fs.rmSync(SOLICITUD_APAGAR, { force: true });
setInterval(() => { if (fs.existsSync(SOLICITUD_APAGAR)) apagar(0); }, 1000);

arrancarServidor();
if (!(await esperarServidor(90_000))) {
  decir('El servidor no respondió en 90 s. Revise registros/servidor.log');
  await apagar(1);
}
decir(`Gestor JAL listo en ${URL_LOCAL}`);
const ip = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal);
if (ip) decir(`Otros equipos de la misma red: http://${ip.address}:${PUERTO} (si el firewall lo permite)`);
if (fs.existsSync(PRIMER_INGRESO)) decir(`Datos del primer ingreso: ${PRIMER_INGRESO}`);
decir('No cierre esta ventana mientras usen el Gestor. Para apagarlo, ciérrela o use «Detener Gestor JAL».');
abrirNavegador();
