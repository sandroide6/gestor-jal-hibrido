'use strict';
// Auditoría 2026-11-26 (A-2): en producción solo se atiende lo que llega por el proxy de
// Cloudflare Pages, y la IP de la auditoría ya no sale del X-Forwarded-For crudo.
const requireProxy = require('../middleware/requireProxy');
const { getIp, fromTrustedProxy } = require('../utils/request');

function run(req) {
  const res = { statusCode: 200, body: null, status(c) { this.statusCode = c; return this; }, json(b) { this.body = b; return this; } };
  let passed = false;
  requireProxy({ headers: {}, path: '/v1/auth/login', ...req }, res, () => { passed = true; });
  return { passed, res };
}

describe('requireProxy', () => {
  const saved = { env: process.env.NODE_ENV, secret: process.env.PROXY_SHARED_SECRET };
  afterEach(() => { process.env.NODE_ENV = saved.env; process.env.PROXY_SHARED_SECRET = saved.secret; });

  it('fuera de producción no bloquea', () => {
    process.env.NODE_ENV = 'test';
    process.env.PROXY_SHARED_SECRET = 'secreto';
    expect(run({}).passed).toBe(true);
  });

  it('en producción sin secreto configurado no bloquea (despliegue gradual)', () => {
    process.env.NODE_ENV = 'production';
    delete process.env.PROXY_SHARED_SECRET;
    expect(run({}).passed).toBe(true);
  });

  it('en producción con secreto rechaza la petición directa con 403', () => {
    process.env.NODE_ENV = 'production';
    process.env.PROXY_SHARED_SECRET = 'secreto-de-prueba';
    const { passed, res } = run({ headers: { 'x-forwarded-for': '1.2.3.4' } });
    expect(passed).toBe(false);
    expect(res.statusCode).toBe(403);
  });

  it('deja pasar la petición firmada por el proxy', () => {
    process.env.NODE_ENV = 'production';
    process.env.PROXY_SHARED_SECRET = 'secreto-de-prueba';
    expect(run({ headers: { 'x-gestor-proxy': 'secreto-de-prueba' } }).passed).toBe(true);
    expect(run({ headers: { 'x-gestor-proxy': 'secreto-de-prueb' } }).passed).toBe(false);
  });

  it('deja abiertos el chequeo de salud, el agente de respaldo y el regreso de Drive', () => {
    process.env.NODE_ENV = 'production';
    process.env.PROXY_SHARED_SECRET = 'secreto-de-prueba';
    expect(run({ path: '/health/live' }).passed).toBe(true);
    expect(run({ path: '/v1/backup/agent/pending' }).passed).toBe(true);
    expect(run({ path: '/v1/backup/drive/callback' }).passed).toBe(true);
    expect(run({ path: '/v1/backup/drive/config' }).passed).toBe(false);
    expect(run({ path: '/health' }).passed).toBe(false);
  });
});

describe('getIp / fromTrustedProxy', () => {
  it('usa req.ip, no el primer valor de X-Forwarded-For', () => {
    expect(getIp({ ip: '198.51.100.9', headers: { 'x-forwarded-for': '6.6.6.6, 198.51.100.9' } })).toBe('198.51.100.9');
  });

  it('sin secreto configurado nada se considera del proxy', () => {
    const saved = process.env.PROXY_SHARED_SECRET;
    delete process.env.PROXY_SHARED_SECRET;
    expect(fromTrustedProxy({ headers: { 'x-gestor-proxy': '' } })).toBe(false);
    process.env.PROXY_SHARED_SECRET = saved;
  });
});
