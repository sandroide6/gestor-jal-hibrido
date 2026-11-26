'use strict';
// Ingreso con Google: verificación del comprobante en el servidor, vinculación solo a
// cuentas existentes y mismas reglas que el ingreso con clave.
process.env.NODE_ENV = 'test';

const request = require('supertest');
const app = require('../app');
const models = require('../models');
const authService = require('../services/authService');
const googleAuthService = require('../services/googleAuthService');
const E = require('../config/errorCodes');
const { mockRefreshTokens } = require('./helpers/refreshTokens');
beforeEach(() => { mockRefreshTokens(); });

const CLIENT_ID = 'prueba-123.apps.googleusercontent.com';
const FAKE_JWT = 'aaa.bbb.ccc';

function googlePayload(overrides = {}) {
  return {
    iss: 'https://accounts.google.com',
    aud: CLIENT_ID,
    email: 'Edil.Uno@Gmail.com',
    email_verified: true,
    ...overrides,
  };
}

function fakeGoogle({ payload, error } = {}) {
  const verifyIdToken = vi.fn(async () => {
    if (error) throw error;
    return { getPayload: () => payload };
  });
  googleAuthService._setClientForTests({ verifyIdToken });
  return verifyIdToken;
}

function makeUser(overrides = {}) {
  return {
    id: 'user-1', email: 'edil.uno@gmail.com', jal_id: 'jal-1', role: 'edil', name: 'Edil Uno',
    active: true, failed_attempts: 0, locked_until: null, totp_enabled: false,
    consent_accepted_at: new Date('2026-11-01'), must_change_password: false,
    update: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

let scoped;
beforeEach(() => {
  process.env.GOOGLE_LOGIN_CLIENT_ID = CLIENT_ID;
  scoped = { findOne: vi.fn() };
  vi.spyOn(models.User, 'scope').mockReturnValue(scoped);
  vi.spyOn(models.AuditLog, 'create').mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.GOOGLE_LOGIN_CLIENT_ID;
  googleAuthService._setClientForTests(null);
});

// ── Verificación del comprobante ─────────────────────────────────────────────
describe('googleAuthService.verifyCredential', () => {
  it('pide a Google verificar con NUESTRO client id como audience', async () => {
    const verify = fakeGoogle({ payload: googlePayload() });
    const res = await googleAuthService.verifyCredential(FAKE_JWT);
    expect(verify).toHaveBeenCalledWith({ idToken: FAKE_JWT, audience: CLIENT_ID });
    expect(res).toEqual({ email: 'edil.uno@gmail.com' });
  });

  it('rechaza un comprobante que Google no valida (firma, vencido, otra app)', async () => {
    fakeGoogle({ error: new Error('Token used too late') });
    await expect(googleAuthService.verifyCredential(FAKE_JWT)).rejects.toMatchObject({ reason: 'google_token_invalid' });
  });

  it('rechaza un comprobante emitido para otro cliente', async () => {
    fakeGoogle({ payload: googlePayload({ aud: 'otra-app.apps.googleusercontent.com' }) });
    await expect(googleAuthService.verifyCredential(FAKE_JWT)).rejects.toMatchObject({ reason: 'google_token_invalid' });
  });

  it('rechaza un emisor distinto de Google', async () => {
    fakeGoogle({ payload: googlePayload({ iss: 'https://evil.example' }) });
    await expect(googleAuthService.verifyCredential(FAKE_JWT)).rejects.toMatchObject({ reason: 'google_token_invalid' });
  });

  it('rechaza un correo no verificado por Google', async () => {
    fakeGoogle({ payload: googlePayload({ email_verified: false }) });
    await expect(googleAuthService.verifyCredential(FAKE_JWT)).rejects.toMatchObject({ reason: 'google_email_unverified' });
  });

  it('no hace nada si GOOGLE_LOGIN_CLIENT_ID no está configurado', async () => {
    delete process.env.GOOGLE_LOGIN_CLIENT_ID;
    const verify = fakeGoogle({ payload: googlePayload() });
    await expect(googleAuthService.verifyCredential(FAKE_JWT)).rejects.toMatchObject({ reason: 'google_disabled' });
    expect(verify).not.toHaveBeenCalled();
  });
});

// ── authService.loginWithGoogle ──────────────────────────────────────────────
describe('authService.loginWithGoogle', () => {
  const ARGS = { credential: FAKE_JWT, ip: '10.0.0.1' };

  it('entra con la cuenta existente del mismo correo (sin distinguir mayúsculas) y lo audita como google', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(makeUser());

    const result = await authService.loginWithGoogle(ARGS);

    expect(result.token).toBeTruthy();
    expect(result.refreshToken).toBeTruthy();
    expect(result.user).toMatchObject({ id: 'user-1', role: 'edil', must_change_password: false });
    expect(JSON.stringify(scoped.findOne.mock.calls[0][0])).toContain('edil.uno@gmail.com');
    expect(models.AuditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      user_id: 'user-1', action: 'auth.login', result: 'success', metadata: { method: 'google' },
    }));
  });

  it('NO crea usuarios: correo sin cuenta → 403 y queda en la auditoría', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(null);
    const create = vi.spyOn(models.User, 'create');

    await expect(authService.loginWithGoogle(ARGS)).rejects.toMatchObject({ status: 403, code: E.GOOGLE_ACCOUNT_NOT_LINKED });
    expect(create).not.toHaveBeenCalled();
    expect(models.AuditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      result: 'failure', metadata: { method: 'google', reason: 'user_not_found', email: 'edil.uno@gmail.com' },
    }));
  });

  it('cuenta desactivada → 403', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(makeUser({ active: false }));
    await expect(authService.loginWithGoogle(ARGS)).rejects.toMatchObject({ status: 403, code: E.FORBIDDEN });
  });

  it('cuenta bloqueada → 423 y no reinicia el contador de intentos de clave', async () => {
    fakeGoogle({ payload: googlePayload() });
    const user = makeUser({ locked_until: new Date(Date.now() + 10 * 60000), failed_attempts: 5 });
    scoped.findOne.mockResolvedValue(user);
    await expect(authService.loginWithGoogle(ARGS)).rejects.toMatchObject({ status: 423, code: E.AUTH_ACCOUNT_LOCKED });
    expect(user.update).not.toHaveBeenCalled();
  });

  it('con 2FA activado pide el código (tempToken marcado como google)', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(makeUser({ totp_enabled: true }));
    const result = await authService.loginWithGoogle(ARGS);
    expect(result.requires2fa).toBe(true);
    const payload = authService.verifyToken(result.tempToken);
    expect(payload).toMatchObject({ sub: 'user-1', type: '2fa_pending', method: 'google' });
  });

  it('devuelve must_change_password para que el frontend exija cambiar la clave temporal', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(makeUser({ must_change_password: true, consent_accepted_at: null }));
    const result = await authService.loginWithGoogle(ARGS);
    expect(result.user).toMatchObject({ must_change_password: true, consent_accepted_at: null });
  });

  it('comprobante inválido → 401 auditado, sin buscar usuarios', async () => {
    fakeGoogle({ error: new Error('Invalid token signature') });
    await expect(authService.loginWithGoogle(ARGS)).rejects.toMatchObject({ status: 401 });
    expect(scoped.findOne).not.toHaveBeenCalled();
    expect(models.AuditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      result: 'failure', metadata: { method: 'google', reason: 'google_token_invalid' },
    }));
  });

  it('el ingreso con clave sigue auditándose igual que antes (sin metadata)', async () => {
    const bcrypt = require('bcryptjs');
    vi.spyOn(bcrypt, 'compare').mockResolvedValue(true);
    scoped.findOne.mockResolvedValue(makeUser({ password_hash: 'x' }));
    await authService.login({ email: 'edil.uno@gmail.com', password: 'Clave123!', ip: '10.0.0.1' });
    const call = models.AuditLog.create.mock.calls.find(([a]) => a.action === 'auth.login');
    expect(call[0]).not.toHaveProperty('metadata');
  });
});

// ── Rutas HTTP ───────────────────────────────────────────────────────────────
describe('GET /v1/auth/google/config', () => {
  it('desactivado sin la variable', async () => {
    delete process.env.GOOGLE_LOGIN_CLIENT_ID;
    const res = await request(app).get('/v1/auth/google/config');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ enabled: false, clientId: null });
  });

  it('activado con la variable', async () => {
    const res = await request(app).get('/v1/auth/google/config');
    expect(res.body).toEqual({ enabled: true, clientId: CLIENT_ID });
  });
});

describe('POST /v1/auth/google', () => {
  it('400 sin comprobante o con un comprobante mal formado', async () => {
    expect((await request(app).post('/v1/auth/google').send({})).status).toBe(400);
    expect((await request(app).post('/v1/auth/google').send({ credential: 'no es un jwt' })).status).toBe(400);
  });

  it('200: deja la sesión en cookies httpOnly y nunca en el cuerpo', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(makeUser());
    const res = await request(app).post('/v1/auth/google').send({ credential: FAKE_JWT, remember_me: true });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ id: 'user-1' });
    expect(res.body.token).toBeUndefined();
    const cookies = res.headers['set-cookie'].join(';');
    expect(cookies).toMatch(/access_token=[^;]+;[^]*HttpOnly/i);
    expect(cookies).toMatch(/refresh_token=/);
    expect(cookies).toMatch(/csrf_token=/);
  });

  it('403 con mensaje claro si el correo no tiene cuenta', async () => {
    fakeGoogle({ payload: googlePayload() });
    scoped.findOne.mockResolvedValue(null);
    const res = await request(app).post('/v1/auth/google').send({ credential: FAKE_JWT });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe(E.GOOGLE_ACCOUNT_NOT_LINKED);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('404 si el ingreso con Google no está activado', async () => {
    delete process.env.GOOGLE_LOGIN_CLIENT_ID;
    const res = await request(app).post('/v1/auth/google').send({ credential: FAKE_JWT });
    expect(res.status).toBe(404);
  });

  it('la CSP permite solo la ruta /gsi/ de Google y la ventana emergente', async () => {
    const res = await request(app).get('/v1/auth/google/config');
    const csp = res.headers['content-security-policy'];
    expect(csp).toContain('frame-src https://accounts.google.com/gsi/');
    expect(csp).toMatch(/script-src[^;]*https:\/\/accounts\.google\.com\/gsi\//);
    expect(res.headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups');
  });
});
