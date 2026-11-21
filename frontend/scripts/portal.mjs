// Compila el portal público (../portal) y lo copia dentro de dist/portal, para que
// Cloudflare Pages lo sirva en la misma dirección que la app: <app>/portal/.
// Corre después de `vite build` (ver package.json).
//
// Cabeceras: Cloudflare Pages solo lee el _headers de la raíz. Las reglas de
// portal/static/_headers se añaden con el prefijo /portal. Si una regla de la app y una
// del portal ponen la misma cabecera, Pages une los valores; por eso se omiten las que
// la app ya pone con el mismo valor. Con dos CSP el navegador aplica ambas: el portal
// solo usa 'self', así que funciona con las dos. El noindex de la app se quita en
// /portal porque el portal sí es público.
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FRONT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORTAL = path.resolve(FRONT, '..', 'portal');
const BASE = '/portal';
const DIST = path.join(FRONT, 'dist');

const correr = (cmd, env = {}) =>
  execSync(cmd, { cwd: PORTAL, stdio: 'inherit', env: { ...process.env, ...env } });

if (!fs.existsSync(path.join(PORTAL, 'node_modules'))) correr('npm ci --no-audit --no-fund');
correr('node build.mjs', { PORTAL_BASE: BASE });

const destino = path.join(DIST, 'portal');
fs.rmSync(destino, { recursive: true, force: true });
fs.cpSync(path.join(PORTAL, 'dist'), destino, { recursive: true });

const leer = (archivo) => fs.readFileSync(archivo, 'utf8').split('\n')
  .filter((l) => l.trim() && !l.startsWith('#'));
const hdrApp = path.join(DIST, '_headers');
const deLaApp = new Set();
let enRaiz = false;
for (const l of leer(hdrApp)) {
  if (l.startsWith('/')) enRaiz = l.trim() === '/*';
  else if (enRaiz) deLaApp.add(l.trim());
}

const hdrPortal = path.join(destino, '_headers');
const salida = ['', '# --- Portal público (/portal), generado por scripts/portal.mjs ---'];
for (const l of leer(hdrPortal)) {
  if (l.startsWith('/')) {
    salida.push(BASE + l.trim());
    if (l.trim() === '/*') salida.push('  ! X-Robots-Tag');
  } else if (!deLaApp.has(l.trim())) {
    salida.push(l);
  }
}
fs.rmSync(hdrPortal);
fs.appendFileSync(hdrApp, salida.join('\n') + '\n');
console.log(`Portal copiado en dist${BASE}/`);
