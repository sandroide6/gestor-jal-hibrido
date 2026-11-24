'use strict';
// Configuración institucional (2026-11-24): datos de contacto parametrizables por JAL,
// cargo asignado por el administrador, matriz de permisos por rol y generación de cada
// tipo con plantilla oficial con datos FICTICIOS. Base real (la de la CI), sin mocks.
process.env.NODE_ENV = 'test';
const request = require('supertest');
const PizZip = require('pizzip');
const h = require('./helpers');

let app;
let models;
const sesiones = {};
let configOriginal;

const INSTITUCION = {
  nombre_corto: 'JAL Prueba', ciudad: 'Ciudad Ficticia', direccion: 'Calle 0 # 0-0',
  telefono: '600 000 0000', correo: 'jal.prueba@example.org', sitio_web: 'https://example.org',
};

function como(rol) {
  const s = sesiones[rol];
  const conCookie = (r) => r.set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf);
  return {
    get: (url) => conCookie(request(app).get(url)),
    post: (url) => conCookie(request(app).post(url)),
    patch: (url) => conCookie(request(app).patch(url)),
  };
}

function textoDocx(buffer) {
  const zip = new PizZip(buffer);
  return zip.file('word/document.xml').asText().replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
}

beforeAll(async () => {
  app = require('../../src/app');
  models = require('../../src/models');
  configOriginal = (await models.Jal.findByPk(h.JAL_ID)).config;
  for (const rol of ['administrador', 'edil', 'auxiliar']) {
    const u = await h.createTestUser(rol);
    sesiones[rol] = { ...(await h.login(app, u.email)), id: u.id };
    await h.ensureSignature(app, sesiones[rol]);
  }
}, 60000);

afterAll(async () => {
  // Deja la JAL sembrada como estaba para las demás pruebas
  await models.Jal.update({ config: configOriginal }, { where: { id: h.JAL_ID } });
});

describe('Configuración institucional de la JAL', () => {
  it('el administrador guarda los datos de contacto y el código de dependencia', async () => {
    const res = await como('administrador').patch('/v1/admin/jal-config')
      .send({ codigo_dependencia: 'JALPRUEBA', institucion: INSTITUCION });
    expect(res.status).toBe(200);
    expect(res.body.institucion).toEqual(INSTITUCION);
    expect(res.body.codigo_dependencia).toBe('JALPRUEBA');
  });

  it('un correo institucional inválido se rechaza', async () => {
    const res = await como('administrador').patch('/v1/admin/jal-config')
      .send({ institucion: { correo: 'no-es-correo' } });
    expect(res.status).toBe(400);
  });

  it('el edil puede leer la configuración pero no cambiarla; el auxiliar no entra', async () => {
    expect((await como('edil').get('/v1/admin/jal-config')).body.institucion.correo).toBe(INSTITUCION.correo);
    expect((await como('edil').patch('/v1/admin/jal-config').send({ institucion: { ciudad: 'X' } })).status).toBe(403);
    expect((await como('auxiliar').get('/v1/admin/jal-config')).status).toBe(403);
  });

  it('el administrador asigna el cargo de otra persona; nadie más puede', async () => {
    const res = await como('administrador').patch(`/v1/users/${sesiones.edil.id}`).send({ cargo_titulo: 'Edil de prueba' });
    expect(res.status).toBe(200);
    expect(res.body.cargo_titulo).toBe('Edil de prueba');
    expect((await como('edil').patch(`/v1/users/${sesiones.auxiliar.id}`).send({ cargo_titulo: 'X' })).status).toBe(403);
  });
});

describe('Permisos por rol', () => {
  const casos = [
    // [método, ruta, administrador, edil, auxiliar]
    ['get', '/v1/users', 200, 403, 403],
    ['get', '/v1/documents', 200, 200, 403],
    ['get', '/v1/documents/my', 200, 200, 200],
    ['get', '/v1/doc-types', 200, 200, 200],
    ['get', '/v1/reports/stats', 200, 200, 403],
    ['get', '/v1/admin/audit-logs', 200, 200, 403],
    ['get', '/v1/admin/export', 200, 403, 403],
  ];
  it.each(casos)('%s %s → admin %i, edil %i, auxiliar %i', async (metodo, ruta, admin, edil, aux) => {
    expect((await como('administrador')[metodo](ruta)).status).toBe(admin);
    expect((await como('edil')[metodo](ruta)).status).toBe(edil);
    expect((await como('auxiliar')[metodo](ruta)).status).toBe(aux);
  });

  it('solo el administrador crea tipos de documento', async () => {
    expect((await como('edil').post('/v1/doc-types').send({ name: 'X', fields: [] })).status).toBe(403);
    expect((await como('auxiliar').post('/v1/doc-types').send({ name: 'X', fields: [] })).status).toBe(403);
  });
});

describe('Generación con las plantillas oficiales (datos ficticios)', () => {
  const comunes = { fecha: '2026-11-24', tipodocumento: 'Cédula de ciudadanía', numerodocumento: '1000000001' };
  const tipos = [
    ['Comunicado Oficial', '00000000-0000-0000-0000-000000000021',
      { fecha: '2026-11-24', destinatario: 'Entidad Ficticia', asunto: 'Asunto de prueba', contenido: 'Texto de prueba.' }],
    ['Citación a Sesión', '00000000-0000-0000-0000-000000000022',
      { nombre_directivo: 'Persona Citada Ficticia', cargo_citado: 'Secretaría Ficticia', nombre_entidad: 'Entidad Ficticia',
        direccion_entidad: 'Calle 1', tema: 'Seguimiento', lugar: 'Sede', fecha: '2026-11-30', hora: '6:00 p. m.',
        nombre_comuna: 'Comuna 99', motivo: 'Proyecto ficticio' }],
    ['Certificado de Residencia', '00000000-0000-0000-0000-000000000023', h.templateFields('1000000002')],
    ['Carta Labor Social', '00000000-0000-0000-0000-000000000025',
      { ...comunes, universidad: 'Universidad Ficticia', nombre: 'Estudiante Ficticio', lugardocumento: 'Medellín',
        direccion: 'Calle 2', celular: '3000000000', correo: 'estudiante@example.org', programa: 'Programa',
        numerohoras: '80', lugarservicio: 'Sede', fechainicial: '2026-08-01', fechafinal: '2026-11-01', numeroperiodo: '2026-2' }],
  ];

  it.each(tipos)('%s: el auxiliar lo genera a nombre de un edil, con radicado de la JAL', async (_nombre, id, campos) => {
    const res = await como('auxiliar').post('/v1/documents').send({
      doc_type_id: id, beneficiary_name: 'Persona Ficticia', beneficiary_id: h.uniq(),
      edil_id: sesiones.edil.id, ...campos,
    });
    expect(res.status).toBe(201);
    const docId = res.body.id ?? res.body.document?.id;
    const doc = await models.Document.findByPk(docId);
    expect(doc.numero_radicado).toMatch(/^\d{4}-JALPRUEBA-SAL-\d{6}$/);
    expect(doc.metadata.jal_correo).toBe(INSTITUCION.correo);
    expect(doc.metadata.cargo).toBe('Edil de prueba');
    const texto = textoDocx(doc.file_docx);
    expect(texto).not.toMatch(/\{[a-z_]+\}/i); // ninguna variable sin llenar
    expect(texto).toContain('Edil de prueba');
  }, 60000);

  it('la citación lleva el cargo del citado y el correo institucional, no el cargo del firmante', async () => {
    const res = await como('edil').post('/v1/documents').send({
      doc_type_id: tipos[1][1], beneficiary_name: 'Persona Citada Ficticia', beneficiary_id: h.uniq(), ...tipos[1][2],
    });
    expect(res.status).toBe(201);
    const doc = await models.Document.findByPk(res.body.id ?? res.body.document?.id);
    const texto = textoDocx(doc.file_docx);
    expect(texto).toContain('Secretaría Ficticia');
    expect(texto).toContain(INSTITUCION.correo);
    expect(texto).not.toContain('XXXXX');
    // El cargo del firmante sale una sola vez (bajo la firma)
    expect(texto.split('Edil de prueba').length - 1).toBe(1);
  }, 60000);

  it('el auxiliar no ve el panel de todos los documentos ni marca revisados; el edil sí', async () => {
    const creado = await como('auxiliar').post('/v1/documents').send({
      doc_type_id: tipos[0][1], beneficiary_name: 'Persona Ficticia', beneficiary_id: h.uniq(),
      edil_id: sesiones.edil.id, ...tipos[0][2],
    });
    const id = creado.body.id ?? creado.body.document?.id;
    expect((await como('auxiliar').patch(`/v1/documents/${id}/review`)).status).toBe(403);
    expect((await como('edil').patch(`/v1/documents/${id}/review`)).status).toBe(200);
    expect((await como('auxiliar').get(`/v1/documents/${id}/download?format=docx`)).status).toBe(200);
  }, 60000);
});
