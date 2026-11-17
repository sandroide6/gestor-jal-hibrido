'use strict';
// La dirección vieja de Vercel reenvía al backend con su propio X-Forwarded-Host:
// debe recibir 403 aunque CORS la tomaría por mismo origen.
const { blockedHosts } = require('../middleware/blockedHosts');

function run(mw, headers) {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() };
  const next = vi.fn();
  mw({ headers }, res, next);
  return { res, next };
}

describe('blockedHosts', () => {
  const mw = blockedHosts({});

  it('bloquea por defecto la dirección vieja de Vercel (X-Forwarded-Host)', () => {
    const { res, next } = run(mw, { 'x-forwarded-host': 'gestor-jal-frontend-navy.vercel.app' });
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json.mock.calls[0][0].code).toBe('HOST_RETIRADO');
  });

  it('bloquea también por Origin o Referer', () => {
    expect(run(mw, { origin: 'https://gestor-jal-frontend-navy.vercel.app' }).res.status).toHaveBeenCalledWith(403);
    expect(run(mw, { referer: 'https://gestor-jal-frontend-navy.vercel.app/login' }).res.status).toHaveBeenCalledWith(403);
  });

  it('deja pasar Cloudflare Pages, Render directo y peticiones sin cabeceras', () => {
    expect(run(mw, { 'x-forwarded-host': 'gestor-jal.pages.dev', origin: 'https://gestor-jal.pages.dev' }).next).toHaveBeenCalled();
    expect(run(mw, { host: 'gestor-jal-backend.onrender.com' }).next).toHaveBeenCalled();
    expect(run(mw, {}).next).toHaveBeenCalled();
  });

  it('BLOCKED_HOSTS reemplaza la lista y vacío la desactiva', () => {
    const custom = blockedHosts({ BLOCKED_HOSTS: 'otra.example.com' });
    expect(run(custom, { 'x-forwarded-host': 'otra.example.com' }).res.status).toHaveBeenCalledWith(403);
    expect(run(custom, { 'x-forwarded-host': 'gestor-jal-frontend-navy.vercel.app' }).next).toHaveBeenCalled();
    const off = blockedHosts({ BLOCKED_HOSTS: '' });
    expect(run(off, { 'x-forwarded-host': 'gestor-jal-frontend-navy.vercel.app' }).next).toHaveBeenCalled();
  });
});
