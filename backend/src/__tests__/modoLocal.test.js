'use strict';
// Versión local (deploy/windows-local): se usa por http en la red de la sede. Con
// GESTOR_MODO_LOCAL=true la CSP no obliga a https ni se manda HSTS; sin la variable
// (la nube) todo queda como antes.
const request = require('supertest');

function cargarApp({ modoLocal }) {
  // app.js lee GESTOR_MODO_LOCAL al cargarse: se descarta lo ya cargado de src/
  const src = require('path').join(__dirname, '..');
  for (const k of Object.keys(require.cache)) if (k.startsWith(src)) delete require.cache[k];
  process.env.NODE_ENV = 'production';
  // validateEnv() exige secretos propios en producción
  process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://x:y@127.0.0.1:1/z';
  process.env.JWT_SECRET = 'prueba-modo-local';
  process.env.ENCRYPTION_KEY = 'prueba-modo-local';
  process.env.JWT_PRIVATE_KEY = 'prueba-modo-local';
  if (modoLocal) process.env.GESTOR_MODO_LOCAL = 'true';
  else delete process.env.GESTOR_MODO_LOCAL;
  return require('../app');
}

const CLAVES = ['NODE_ENV', 'GESTOR_MODO_LOCAL', 'DATABASE_URL', 'JWT_SECRET', 'ENCRYPTION_KEY', 'JWT_PRIVATE_KEY'];
const ENTORNO = Object.fromEntries(CLAVES.map((k) => [k, process.env[k]]));
afterAll(() => {
  for (const k of CLAVES) {
    if (ENTORNO[k] === undefined) delete process.env[k];
    else process.env[k] = ENTORNO[k];
  }
});

describe('cabeceras de seguridad según el modo', () => {
  it('en la nube (sin GESTOR_MODO_LOCAL) obliga a https y manda HSTS', async () => {
    const res = await request(cargarApp({ modoLocal: false })).get('/health/live');
    expect(res.headers['content-security-policy']).toContain('upgrade-insecure-requests');
    expect(res.headers['strict-transport-security']).toMatch(/max-age=31536000/);
  });

  it('en la versión local no obliga a https ni manda HSTS, y conserva el resto de la CSP', async () => {
    const res = await request(cargarApp({ modoLocal: true })).get('/health/live');
    const csp = res.headers['content-security-policy'];
    expect(csp).not.toContain('upgrade-insecure-requests');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(res.headers['strict-transport-security']).toBeUndefined();
  });
});

describe('perfil de LibreOffice como URL', () => {
  const { perfilComoUrl } = require('../services/libreOfficeConverter');
  const plataforma = Object.getOwnPropertyDescriptor(process, 'platform');
  afterEach(() => Object.defineProperty(process, 'platform', plataforma));

  it('en Linux queda igual que antes (file:// + ruta)', () => {
    Object.defineProperty(process, 'platform', { value: 'linux' });
    expect(perfilComoUrl('/tmp/loconv_1_profile')).toBe('file:///tmp/loconv_1_profile');
  });

  it('en Windows usa la forma file:///C:/…', () => {
    Object.defineProperty(process, 'platform', { value: 'win32' });
    const url = perfilComoUrl('C:\\Users\\JAL\\AppData\\Local\\Temp\\loconv_1_profile');
    expect(url.startsWith('file:///')).toBe(true);
    expect(url).not.toContain('\\');
  });
});
