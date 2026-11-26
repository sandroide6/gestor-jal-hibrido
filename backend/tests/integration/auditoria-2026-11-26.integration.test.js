'use strict';
// Correcciones de la auditoría de seguridad del 26-11-2026 (integración, base real).
process.env.NODE_ENV = 'test';
const request = require('supertest');
const h = require('./helpers');

let app;
beforeAll(() => { app = require('../../src/app'); });

const patchMe = (s, body) => request(app)
  .patch('/v1/users/me').set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf).send(body);

describe('A-1: cambiar el correo propio exige la contraseña', () => {
  it('sin contraseña responde 400 y el correo no cambia', async () => {
    const u = await h.createTestUser('auxiliar');
    const s = await h.login(app, u.email);
    const r = await patchMe(s, { email: `nuevo-${h.uniq()}@prueba.co` });
    expect(r.status).toBe(400);
    expect(r.body.code).toBe('PASSWORD_REQUIRED');
    const me = await request(app).get('/v1/users/me').set('Cookie', s.cookie);
    expect(me.body.email).toBe(u.email);
  });

  it('con la contraseña equivocada responde 401', async () => {
    const u = await h.createTestUser('auxiliar');
    const s = await h.login(app, u.email);
    const r = await patchMe(s, { email: `nuevo-${h.uniq()}@prueba.co`, current_password: 'otra-cosa-123' });
    expect(r.status).toBe(401);
  });

  it('con la contraseña cambia el correo (en minúsculas), cierra las otras sesiones y deja viva esta', async () => {
    const u = await h.createTestUser('auxiliar');
    const otraSesion = await h.login(app, u.email);
    await new Promise((r) => setTimeout(r, 1100)); // la revocación compara por segundos
    const s = await h.login(app, u.email);
    const nuevo = `Nuevo-${h.uniq()}@Prueba.co`;
    const r = await patchMe(s, { email: nuevo, current_password: u.password });
    expect(r.status).toBe(200);
    expect(r.body.email).toBe(nuevo.toLowerCase());

    const nuevaCookie = h.cookieValue(r, 'access_token');
    expect(nuevaCookie).toBeTruthy();
    const conNueva = await request(app).get('/v1/users/me').set('Cookie', `access_token=${nuevaCookie}`);
    expect(conNueva.status).toBe(200);

    await new Promise((res) => setTimeout(res, 1100));
    const vieja = await request(app).get('/v1/users/me').set('Cookie', otraSesion.cookie);
    expect(vieja.status).toBe(401);
  }, 20000);

  it('cambiar solo el nombre sigue sin pedir contraseña', async () => {
    const u = await h.createTestUser('edil');
    const s = await h.login(app, u.email);
    const r = await patchMe(s, { name: 'Nombre Cambiado', email: u.email.toUpperCase() });
    expect(r.status).toBe(200);
    expect(r.body.name).toBe('Nombre Cambiado');
  });
});

describe('M-3: correos sin distinguir mayúsculas', () => {
  it('se entra con el correo escrito en mayúsculas', async () => {
    const u = await h.createTestUser('auxiliar');
    const r = await request(app).post('/v1/auth/login').send({ email: u.email.toUpperCase(), password: u.password });
    expect(r.status).toBe(200);
  });
});

const asAdmin = async () => h.login(app, (await h.createTestUser('administrador')).email);
const patchUser = (s, id, body) => request(app)
  .patch(`/v1/users/${id}`).set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf).send(body);

describe('M-1: contraseña temporal con vencimiento y reposición por el administrador', () => {
  it('el administrador pone una temporal nueva: la persona debe cambiarla y sus sesiones se cierran', async () => {
    const admin = await asAdmin();
    const u = await h.createTestUser('auxiliar');
    const viejaSesion = await h.login(app, u.email);
    await new Promise((r) => setTimeout(r, 1100));
    const r = await patchUser(admin, u.id, { password: 'Temporal-Nueva-2026' });
    expect(r.status).toBe(200);
    await new Promise((res) => setTimeout(res, 1100));
    expect((await request(app).get('/v1/users/me').set('Cookie', viejaSesion.cookie)).status).toBe(401);
    const s = await h.login(app, u.email, 'Temporal-Nueva-2026');
    expect(s.user.must_change_password).toBe(true);
  }, 20000);

  it('una temporal vencida ya no sirve para entrar', async () => {
    const { User } = require('../../src/models');
    const u = await h.createTestUser('auxiliar', { mustChange: true });
    await User.update({ temp_password_expires_at: new Date(Date.now() - 60000) }, { where: { id: u.id } });
    const r = await request(app).post('/v1/auth/login').send({ email: u.email, password: u.password });
    expect(r.status).toBe(401);
    expect(r.body.code).toBe('AUTH_TEMP_PASSWORD_EXPIRED');
  });
});

describe('B-7: contraseñas nuevas', () => {
  it('rechaza menos de 10 caracteres y las demasiado comunes', async () => {
    const admin = await asAdmin();
    const u = await h.createTestUser('auxiliar');
    expect((await patchUser(admin, u.id, { password: 'Corta-123' })).status).toBe(400);
    expect((await patchUser(admin, u.id, { password: 'Admin1234!' })).status).toBe(400);
  });
});

describe('M-7: límite de documentos por usuario', () => {
  afterEach(() => { delete process.env.DOCS_PER_10_MIN; require('../../src/middleware/documentQuota')._resetForTests(); });

  it('al pasar el límite responde 429 sin reclamar radicado', async () => {
    process.env.DOCS_PER_10_MIN = '1';
    const u = await h.createTestUser('administrador');
    const s = await h.login(app, u.email);
    await h.ensureSignature(app, s);
    const crear = (cedula) => request(app).post('/v1/documents').set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf)
      .send({ doc_type_id: h.DOC_TYPE_SIMPLE, beneficiary_name: 'Prueba', beneficiary_id: cedula, ...h.simpleFields(cedula) });
    expect((await crear(`9${h.uniq()}`.slice(0, 10))).status).toBe(201);
    const segundo = await crear(`8${h.uniq()}`.slice(0, 10));
    expect(segundo.status).toBe(429);
    expect(segundo.body.code).toBe('RATE_LIMITED');
  }, 60000);
});

describe('M-8: campos del formulario contra el tipo de documento', () => {
  it('descarta claves que el tipo no pide y rechaza valores no simples', async () => {
    const u = await h.createTestUser('administrador');
    const s = await h.login(app, u.email);
    await h.ensureSignature(app, s);
    const cedula = `7${h.uniq()}`.slice(0, 10);
    const base = { doc_type_id: h.DOC_TYPE_SIMPLE, beneficiary_name: 'Prueba', beneficiary_id: cedula, ...h.simpleFields(cedula) };
    const ok = await request(app).post('/v1/documents').set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf)
      .send({ ...base, clave_inventada: 'x'.repeat(3000) });
    expect(ok.status).toBe(201);
    const { Document } = require('../../src/models');
    const doc = await Document.findByPk(ok.body.id, { attributes: ['metadata'] });
    expect(doc.metadata.clave_inventada).toBeUndefined();

    const malo = await request(app).post('/v1/documents').set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf)
      .send({ ...base, beneficiary_id: `6${h.uniq()}`.slice(0, 10), motivo: { anidado: true } });
    expect(malo.status).toBe(400);
  }, 60000);
});

describe('M-4: tokens de renovación de un solo uso', () => {
  const jwt = require('jsonwebtoken');
  const refreshCookie = (res) => {
    const raw = (res.headers['set-cookie'] || []).find((c) => c.startsWith('refresh_token=') && !c.startsWith('refresh_token=;'));
    return raw ? raw.split(';')[0].slice('refresh_token='.length) : null;
  };
  const entrar = async (u) => {
    const r = await request(app).post('/v1/auth/login').send({ email: u.email, password: u.password, remember_me: true });
    return { refresh: refreshCookie(r), csrf: h.cookieValue(r, 'csrf_token') };
  };
  const renovar = (refresh, csrf) => request(app).post('/v1/auth/refresh')
    .set('Cookie', [`refresh_token=${refresh}`, `csrf_token=${csrf}`]).set('X-CSRF-Token', csrf);

  it('renovar entrega un token nuevo; reusar el viejo fuera del margen cierra todas las sesiones', async () => {
    const { RefreshToken } = require('../../src/models');
    const u = await h.createTestUser('auxiliar');
    const s = await entrar(u);
    const r1 = await renovar(s.refresh, s.csrf);
    expect(r1.status).toBe(200);
    const nuevo = refreshCookie(r1);
    expect(nuevo).toBeTruthy();
    expect(nuevo).not.toBe(s.refresh);

    // Dentro del margen (dos pestañas a la vez) no se castiga
    expect((await renovar(s.refresh, s.csrf)).status).toBe(200);

    // Pasado el margen, reusar el viejo es señal de robo
    const { jti } = jwt.decode(s.refresh);
    await RefreshToken.update({ used_at: new Date(Date.now() - 5 * 60000) }, { where: { jti } });
    const robo = await renovar(s.refresh, s.csrf);
    expect(robo.status).toBe(401);
    await new Promise((res) => setTimeout(res, 1100));
    // ...y el token bueno del dueño también deja de servir: hay que volver a entrar
    expect((await renovar(nuevo, s.csrf)).status).toBe(401);
  }, 20000);

  it('cerrar sesión anula el token de renovación de ese navegador', async () => {
    const u = await h.createTestUser('auxiliar');
    const r = await request(app).post('/v1/auth/login').send({ email: u.email, password: u.password, remember_me: true });
    const refresh = refreshCookie(r);
    const access = h.cookieValue(r, 'access_token');
    const csrf = h.cookieValue(r, 'csrf_token');
    const out = await request(app).post('/v1/auth/logout')
      .set('Cookie', [`access_token=${access}`, `refresh_token=${refresh}`, `csrf_token=${csrf}`]).set('X-CSRF-Token', csrf);
    expect(out.status).toBe(200);
    expect((await renovar(refresh, csrf)).status).toBe(401);
  });

  it('un token de antes del cambio (sin jti) sirve una vez y se reemplaza', async () => {
    const authService = require('../../src/services/authService');
    const u = await h.createTestUser('auxiliar');
    const csrf = 'csrf-legado';
    const viejo = jwt.sign({ sub: u.id, type: 'refresh' }, process.env.JWT_SECRET, { algorithm: 'HS256', expiresIn: '30d' });
    expect(authService).toBeTruthy();
    const r = await renovar(viejo, csrf);
    expect(r.status).toBe(200);
    expect(jwt.decode(refreshCookie(r)).jti).toBeTruthy();
  });
});
