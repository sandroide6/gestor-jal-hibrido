'use strict';
// Radicado replicable en varias JAL (2026-11-26). Cierra MJ-02: el radicado es único por
// JAL, no en toda la base; cada JAL lleva su propio consecutivo; dos JAL de la misma base
// no pueden usar el mismo código de dependencia. Base real, datos ficticios.
process.env.NODE_ENV = 'test';
const request = require('supertest');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const h = require('./helpers');

let app;
let models;
let jal2;
let admin1;
let admin2;
let tipo2;
let configOriginal;
// Códigos únicos por corrida: la base de la CI conserva las JAL de corridas anteriores
const sufijo = h.uniq().slice(-6);
const COD1 = `JALA${sufijo}`;
const COD2 = `JALB${sufijo}`;

async function crearAdmin(jalId) {
  const email = `it-multijal-${h.uniq()}@prueba.co`;
  await models.User.create({
    id: uuidv4(), jal_id: jalId, name: 'Admin ficticio', email, role: 'administrador',
    password_hash: await bcrypt.hash(h.TEST_PASSWORD, 4), must_change_password: false,
  });
  const s = await h.login(app, email);
  await h.ensureSignature(app, s);
  return s;
}

const con = (s, r) => r.set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf);

beforeAll(async () => {
  app = require('../../src/app');
  models = require('../../src/models');
  configOriginal = (await models.Jal.findByPk(h.JAL_ID)).config;
  jal2 = await models.Jal.create({ id: uuidv4(), name: 'JAL Ficticia 2', config: {} });
  admin1 = await crearAdmin(h.JAL_ID);
  admin2 = await crearAdmin(jal2.id);
  tipo2 = await models.DocType.create({
    id: uuidv4(), jal_id: jal2.id, name: 'Constancia ficticia', active: true, tipo_tramite: 'salida',
    template_path: null, fields: [{ name: 'detalle', label: 'Detalle', type: 'text', required: true }],
  });
}, 60000);

afterAll(async () => {
  await models.Jal.update({ config: configOriginal }, { where: { id: h.JAL_ID } });
});

describe('Radicado en varias JAL de una misma base', () => {
  it('el código se guarda en mayúsculas y otra JAL no puede usar el mismo', async () => {
    const r1 = await con(admin1, request(app).patch('/v1/admin/jal-config')).send({ codigo_dependencia: COD1.toLowerCase() });
    expect(r1.status).toBe(200);
    expect(r1.body.codigo_dependencia).toBe(COD1);
    const r2 = await con(admin2, request(app).patch('/v1/admin/jal-config')).send({ codigo_dependencia: COD1 });
    expect(r2.status).toBe(409);
    expect(r2.body.message).toMatch(/ya lo usa otra JAL/);
    const r3 = await con(admin2, request(app).patch('/v1/admin/jal-config')).send({ codigo_dependencia: COD2 });
    expect(r3.status).toBe(200);
  });

  it('la JAL nueva empieza su propio consecutivo en 1 y el radicado sale en el documento', async () => {
    const res = await con(admin2, request(app).post('/v1/documents')).send({
      doc_type_id: tipo2.id, beneficiary_name: 'Persona Ficticia', beneficiary_id: h.uniq(), detalle: 'Prueba',
    });
    expect(res.status).toBe(201);
    const doc = await models.Document.findByPk(res.body.id ?? res.body.document?.id);
    expect(doc.numero_radicado).toBe(`${require('../../src/utils/zonaHoraria').anioLocal()}-${COD2}-SAL-000001`);
    expect(doc.jal_id).toBe(jal2.id);
  }, 60000);

  it('dos JAL pueden tener el mismo radicado (MJ-02); una misma JAL no', async () => {
    const base = await models.Document.findOne({ where: { jal_id: jal2.id } });
    const copia = (jalId) => models.Document.create({
      ...base.get({ plain: true }), id: uuidv4(), jal_id: jalId, client_local_id: null, document_number: null,
    });
    await expect(copia(h.JAL_ID)).resolves.toBeTruthy();
    await expect(copia(jal2.id)).rejects.toThrow();
  });
});
