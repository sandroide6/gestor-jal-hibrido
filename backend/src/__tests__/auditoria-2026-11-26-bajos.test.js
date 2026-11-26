'use strict';
// Hallazgos bajos de la auditoría del 26-11-2026 (pruebas sin base).
process.env.NODE_ENV = 'test';
const request = require('supertest');
const jwt     = require('jsonwebtoken');
const PizZip  = require('pizzip');
const app     = require('../app');
const models  = require('../models');
const { mockActiveSessionUser } = require('./helpers/activeUser');
const { checkTemplateSafety } = require('../controllers/docTypesController');
const jalConfig = require('../validations/jalConfig');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const token = (role) => jwt.sign({ sub: 'u-1', jal_id: 'jal-1', role }, JWT_SECRET, { algorithm: 'HS256', expiresIn: '1h' });

afterEach(() => vi.restoreAllMocks());

function docx(rels) {
  const zip = new PizZip();
  zip.file('word/document.xml', '<w:document><w:body><w:p><w:r><w:t>{nombre}</w:t></w:r></w:p></w:body></w:document>');
  zip.file('word/_rels/document.xml.rels', `<Relationships>${rels}</Relationships>`);
  return zip.generate({ type: 'nodebuffer' });
}

describe('B-5: plantillas', () => {
  it('acepta una plantilla normal, con un hipervínculo externo', () => {
    expect(checkTemplateSafety(docx('<Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://ejemplo.co" TargetMode="External"/>'))).toBeNull();
  });
  it('rechaza una imagen traída de internet', () => {
    expect(checkTemplateSafety(docx('<Relationship Id="r1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="http://169.254.169.254/x" TargetMode="External"/>'))).toMatch(/internet/);
  });
  it('rechaza lo que no es un docx', () => {
    expect(checkTemplateSafety(Buffer.from('no soy un zip'))).toMatch(/válido/);
  });
});

describe('B-6: el logo solo por https', () => {
  it('rechaza http y acepta https', () => {
    expect(jalConfig.update.validate({ logo_url: 'http://ejemplo.co/logo.png' }).error).toBeTruthy();
    expect(jalConfig.update.validate({ logo_url: 'https://ejemplo.co/logo.png' }).error).toBeFalsy();
  });
});

describe('B-3: el edil ve el registro sin cédulas completas ni IP', () => {
  function mockLogs() {
    mockActiveSessionUser();
    vi.spyOn(models.User, 'findAll').mockResolvedValue([{ id: 'u-1' }]);
    vi.spyOn(models.AuditLog, 'findAndCountAll').mockResolvedValue({ count: 1, rows: [{
      id: 1, timestamp: new Date(), action: 'document.person_lookup', resource: 'documents/person', result: 'success',
      ip: '10.0.0.1', metadata: { beneficiary_id: '1234567890', found: true }, user: null,
    }] });
  }
  it('edil: cédula enmascarada y sin IP', async () => {
    mockLogs();
    const res = await request(app).get('/v1/admin/audit-logs').set('Authorization', `Bearer ${token('edil')}`);
    expect(res.status).toBe(200);
    expect(res.body.rows[0].metadata.beneficiary_id).toBe('*******890');
    expect(res.body.rows[0].ip).toBeNull();
  });
  it('administrador: lo ve completo', async () => {
    mockLogs();
    const res = await request(app).get('/v1/admin/audit-logs').set('Authorization', `Bearer ${token('administrador')}`);
    expect(res.body.rows[0].metadata.beneficiary_id).toBe('1234567890');
    expect(res.body.rows[0].ip).toBe('10.0.0.1');
  });
});

describe('B-10: salud y métricas', () => {
  it('/health no dice versión ni entorno', async () => {
    vi.spyOn(models.sequelize, 'authenticate').mockResolvedValue();
    const res = await request(app).get('/health');
    expect(res.body.version).toBeUndefined();
    expect(res.body.environment).toBeUndefined();
  });
  it('/metrics con METRICS_TOKEN: rechaza un token equivocado y acepta el correcto', async () => {
    process.env.METRICS_TOKEN = 'token-de-prueba-metricas';
    try {
      expect((await request(app).get('/metrics').set('Authorization', 'Bearer otro')).status).toBe(404);
      expect((await request(app).get('/metrics').set('Authorization', 'Bearer token-de-prueba-metricas')).status).toBe(200);
    } finally { delete process.env.METRICS_TOKEN; }
  });
});

describe('B-4: la sincronización no muestra errores internos', () => {
  const documentService = require('../services/documentService');
  const syncService = require('../services/syncService');
  const audit = require('../services/auditService');
  const op = { operation: 'create', payload: { resource: 'documents', localId: 'l-1', data: {} } };

  it('un error interno sale con un mensaje genérico', async () => {
    vi.spyOn(audit, 'log').mockResolvedValue();
    vi.spyOn(documentService, 'createDocument').mockRejectedValue(new Error('relation "documents" does not exist'));
    const out = await syncService.processBatch({ operations: [op], userId: 'u', jalId: 'j', role: 'auxiliar', ip: '1' });
    expect(out[0].message).not.toMatch(/relation/);
  });

  it('un error del usuario (4xx) conserva su mensaje', async () => {
    vi.spyOn(audit, 'log').mockResolvedValue();
    vi.spyOn(documentService, 'createDocument').mockRejectedValue(Object.assign(new Error('Falta la cédula'), { status: 400 }));
    const out = await syncService.processBatch({ operations: [op], userId: 'u', jalId: 'j', role: 'auxiliar', ip: '1' });
    expect(out[0].message).toBe('Falta la cédula');
  });
});
