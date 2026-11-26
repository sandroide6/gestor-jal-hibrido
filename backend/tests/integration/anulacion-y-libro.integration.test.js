'use strict';
// Anulación de radicados y libro de radicación (Acuerdo AGN 001 de 2024, art. 4.2.3 y
// 4.2.5). Un documento emitido no se borra: se anula con motivo, sigue en el registro y
// en el libro, y el consecutivo no pierde su número. Base real, JAL y datos ficticios.
process.env.NODE_ENV = 'test';
const request = require('supertest');
const bcrypt = require('bcryptjs');
const ExcelJS = require('exceljs');
const { v4: uuidv4 } = require('uuid');
const h = require('./helpers');

let app;
let models;
let jal;
let admin;
let tipo;
const COD = `JALT${h.uniq().slice(-6)}`;
const con = (s, r) => r.set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf);

beforeAll(async () => {
  app = require('../../src/app');
  models = require('../../src/models');
  jal = await models.Jal.create({ id: uuidv4(), name: 'JAL Ficticia Libro', config: { codigo_dependencia: COD } });
  const email = `it-libro-${h.uniq()}@prueba.co`;
  await models.User.create({
    id: uuidv4(), jal_id: jal.id, name: 'Admin ficticio', email, role: 'administrador',
    password_hash: await bcrypt.hash(h.TEST_PASSWORD, 4), must_change_password: false,
  });
  admin = await h.login(app, email);
  await h.ensureSignature(app, admin);
  tipo = await models.DocType.create({
    id: uuidv4(), jal_id: jal.id, name: 'Constancia ficticia', active: true, tipo_tramite: 'salida',
    template_path: null, fields: [{ name: 'detalle', label: 'Detalle', type: 'text', required: true }],
  });
}, 60000);

async function emitir() {
  const res = await con(admin, request(app).post('/v1/documents')).send({
    doc_type_id: tipo.id, beneficiary_name: 'Persona Ficticia', beneficiary_id: h.uniq(), detalle: 'Prueba',
  });
  expect(res.status).toBe(201);
  return models.Document.findByPk(res.body.id ?? res.body.document?.id);
}

function binario(res, cb) {
  const chunks = [];
  res.on('data', (c) => chunks.push(c));
  res.on('end', () => cb(null, Buffer.concat(chunks)));
}

describe('Anulación de radicados y libro de radicación', () => {
  let d1;
  let d2;

  it('anular exige motivo, conserva el documento y no reutiliza el número', async () => {
    d1 = await emitir();
    d2 = await emitir();

    const sinMotivo = await con(admin, request(app).post(`/v1/documents/${d1.id}/anular`)).send({ motivo: 'corto' });
    expect(sinMotivo.status).toBe(400);

    const borrar = await con(admin, request(app).delete(`/v1/documents/${d1.id}`));
    expect(borrar.status).toBe(410);

    const ok = await con(admin, request(app).post(`/v1/documents/${d1.id}/anular`)).send({ motivo: 'Error en el nombre de la persona' });
    expect(ok.status).toBe(200);
    expect(ok.body.numero_radicado).toBe(d1.numero_radicado);

    const otra = await con(admin, request(app).post(`/v1/documents/${d1.id}/anular`)).send({ motivo: 'Error en el nombre de la persona' });
    expect(otra.status).toBe(409);

    await d1.reload();
    expect(d1.anulado_at).toBeTruthy();
    expect(d1.deleted_at).toBeFalsy();

    const d3 = await emitir();
    expect(d3.numero_radicado.endsWith('-000003')).toBe(true);

    const log = await models.AuditLog.findOne({ where: { action: 'document.annul', resource: `documents/${d1.id}` } });
    expect(log).toBeTruthy();
  }, 90000);

  it('el libro lista todo en orden, marca el anulado y confirma el consecutivo', async () => {
    const res = await con(admin, request(app).get('/v1/reports/libro-radicacion')).buffer(true).parse(binario);
    expect(res.status).toBe(200);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(res.body);
    const libro = wb.worksheets[0];
    const filas = [];
    libro.eachRow((row, n) => { if (n > 1) filas.push(row.values); });
    expect(filas.map((v) => v[1])).toEqual([d1.numero_radicado, d2.numero_radicado, expect.stringMatching(/-000003$/)]);
    expect(filas[0][9]).toBe('Anulado');
    expect(filas[0][12]).toBe('Error en el nombre de la persona');
    expect(filas[0][4]).toMatch(/[ap]\. m\.$/);

    const control = wb.getWorksheet('Control del consecutivo');
    const r = control.getRow(2).values;
    expect(r.slice(1, 7)).toEqual(['Salida', 1, 3, 3, 2, 1]);
    expect(r[10]).toBe('Consecutivo completo');
  }, 60000);
});

describe('B-1: dos anulaciones a la vez', () => {
  it('solo una gana; la otra recibe 409 y el motivo no se pisa', async () => {
    const d = await emitir();
    const anular = (motivo) => con(admin, request(app).post(`/v1/documents/${d.id}/anular`)).send({ motivo });
    const res = await Promise.all([anular('Motivo de la primera persona'), anular('Motivo de la segunda persona')]);
    const codigos = res.map((r) => r.status).sort();
    expect(codigos).toEqual([200, 409]);
    const ganador = res.find((r) => r.status === 200);
    const fila = await models.Document.findByPk(d.id, { attributes: ['motivo_anulacion'] });
    expect(fila.motivo_anulacion).toBe(ganador.request._data.motivo);
    const logs = await models.AuditLog.count({ where: { action: 'document.annul', resource: `documents/${d.id}` } });
    expect(logs).toBe(1);
  }, 60000);
});
