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
