'use strict';
// Correcciones de la auditoría de octubre 2026:
// - authenticate acepta solo access tokens (no refresh ni '2fa_pending')
// - errorHandler no expone mensajes internos de 5xx en producción
// - /metrics no es público en producción
// - backups: retención que no borra la carpeta "Documentos generados"
process.env.NODE_ENV = 'test';

const fs      = require('fs');
const os      = require('os');
const path    = require('path');
const Module  = require('module');

const TMP_BACKUPS_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'jal-hardening-test-'));

const request = require('supertest');
const jwt     = require('jsonwebtoken');
const app     = require('../app');
const models  = require('../models');
const { mockActiveSessionUser } = require('./helpers/activeUser');
const drive   = require('../services/driveBackupService');
const errorHandler = require('../middleware/errorHandler');
const { encryptJSON } = require('../utils/crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const sign = (payload) => jwt.sign(payload, JWT_SECRET, { algorithm: 'HS256', expiresIn: '1h' });

// Sesión simulada sin base: authenticate recibe un usuario activo (helpers/activeUser.js)
const mockOfflineDb = () => mockActiveSessionUser();

afterEach(() => vi.restoreAllMocks());
afterAll(() => fs.rmSync(TMP_BACKUPS_DIR, { recursive: true, force: true }));

describe('authenticate — solo access tokens', () => {
  it('rechaza el token temporal 2fa_pending (no permite saltarse el TOTP)', async () => {
    mockOfflineDb();
    const res = await request(app)
      .post('/v1/auth/logout-all')
      .set('Authorization', `Bearer ${sign({ sub: 'u1', type: '2fa_pending' })}`);
    expect(res.status).toBe(401);
  });

  it('rechaza un refresh token usado como access token', async () => {
    mockOfflineDb();
    const res = await request(app)
      .get('/v1/notifications')
      .set('Authorization', `Bearer ${sign({ sub: 'u1', type: 'refresh' })}`);
    expect(res.status).toBe(401);
  });
});

describe('errorHandler — mensajes de 5xx', () => {
  function run(err, env) {
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = env;
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    try {
      errorHandler(err, { id: 'r1', method: 'GET', originalUrl: '/x' }, res, () => {});
    } finally {
      process.env.NODE_ENV = prev;
    }
    return res.json.mock.calls[0][0];
  }

  it('oculta el mensaje interno de un 500 en producción', () => {
    const body = run(new Error('relation "users" does not exist'), 'production');
    expect(body.message).toBe('Error interno del servidor');
    expect(body.stack).toBeUndefined();
  });

  it('conserva el mensaje de un 4xx en producción', () => {
    const body = run(Object.assign(new Error('Documento no encontrado'), { status: 404 }), 'production');
    expect(body.message).toBe('Documento no encontrado');
  });
});

describe('GET /metrics', () => {
  const prevEnv = process.env.NODE_ENV;
  afterEach(() => {
    process.env.NODE_ENV = prevEnv;
    delete process.env.METRICS_TOKEN;
  });

  it('404 en producción sin METRICS_TOKEN', async () => {
    process.env.NODE_ENV = 'production';
    expect((await request(app).get('/metrics')).status).toBe(404);
  });

  it('exige el bearer cuando METRICS_TOKEN está configurado', async () => {
    process.env.METRICS_TOKEN = 'm-secret';
    expect((await request(app).get('/metrics')).status).toBe(404);
    const ok = await request(app).get('/metrics').set('Authorization', 'Bearer m-secret');
    expect(ok.status).toBe(200);
    expect(ok.text).toContain('jal_');
  });
});

describe('runBackup() — retención en Drive', () => {
  const googlePath = require.resolve('googleapis');
  let realGoogle;
  const files = {
    create: vi.fn().mockResolvedValue({ data: { id: 'new-zip', webViewLink: 'l', size: '1' } }),
    list:   vi.fn().mockResolvedValue({ data: { files: [] } }),
    delete: vi.fn().mockResolvedValue({}),
  };

  beforeAll(() => {
    realGoogle = require.cache[googlePath];
    // driveBackupService carga googleapis con require() perezoso — se sustituye en caché.
    const fake = new Module(googlePath);
    fake.loaded = true;
    fake.exports = {
      google: {
        auth: { OAuth2: class { setCredentials() {} on() {} } },
        drive: () => ({ files }),
      },
    };
    require.cache[googlePath] = fake;
  });
  afterAll(() => {
    if (realGoogle) require.cache[googlePath] = realGoogle;
    else delete require.cache[googlePath];
  });

  it('solo considera los zips de backup, no la carpeta "Documentos generados"', async () => {
    const cfg = { drive_backup: { tokens: encryptJSON({ access_token: 'x' }), folder_id: 'root', retention_count: 1 } };
    vi.spyOn(models.Jal, 'findByPk').mockResolvedValue({ id: 'jal-a', config: cfg });
    vi.spyOn(models.Jal, 'update').mockResolvedValue([1]);
    vi.spyOn(models.BackupLog, 'create').mockResolvedValue({ update: vi.fn() });
    vi.spyOn(models.Document, 'findAll').mockResolvedValue([]);
    vi.spyOn(models.DocType, 'findAll').mockResolvedValue([]);

    await drive.runBackup('jal-a', 'admin-1', 'manual');

    const { q } = files.list.mock.calls[0][0];
    expect(q).toContain("mimeType='application/zip'");
    expect(q).toContain("name contains 'backup_jal_'");
    // El zip lleva el prefijo de la JAL
    expect(files.create.mock.calls[0][0].requestBody.name).toMatch(/^backup_jal_jal-a_/);
  });
});

describe('addDocumentsToZip() — backups con la copia en BD', () => {
  const PizZip = require('pizzip');
  const fakeDoc = (over) => ({
    id: 'd1', file_path_docx: '/no/existe.docx', file_path_pdf: null,
    file_docx: Buffer.from('DOCX-BD'), file_pdf: Buffer.from('PDF-BD'),
    ...over,
    toJSON() { return { id: this.id, file_docx: this.file_docx, file_pdf: this.file_pdf, beneficiary_name: 'Ana' }; },
  });

  it('usa los bytes de BD cuando el archivo no está en disco y no los mete en el JSON', () => {
    const zip = new PizZip();
    expect(drive.addDocumentsToZip(zip, [fakeDoc()])).toBe(2);
    expect(zip.file('archivos/d1.docx').asText()).toBe('DOCX-BD');
    expect(zip.file('archivos/d1.pdf').asText()).toBe('PDF-BD');
    const json = JSON.parse(zip.file('data/documentos.json').asText());
    expect(json[0]).toEqual({ id: 'd1', beneficiary_name: 'Ana' });
  });

  it('prefiere el archivo en disco si existe', () => {
    const p = path.join(TMP_BACKUPS_DIR, 'd2.pdf');
    fs.writeFileSync(p, 'PDF-DISCO');
    const zip = new PizZip();
    drive.addDocumentsToZip(zip, [fakeDoc({ id: 'd2', file_path_pdf: p, file_docx: null })]);
    expect(zip.file('archivos/d2.pdf').asText()).toBe('PDF-DISCO');
    expect(zip.file('archivos/d2.docx')).toBeNull();
  });
});

describe('addDocTypesToZip() — plantillas en el backup', () => {
  const PizZip = require('pizzip');

  it('incluye la plantilla guardada solo en BD y no la duplica en el JSON', () => {
    const dt = {
      name: 'Certificado de Residencia', template_path: null,
      template_data: `data:application/octet-stream;base64,${Buffer.from('DOCX-TPL').toString('base64')}`,
      toJSON() { return { name: this.name, template_data: this.template_data }; },
    };
    const zip = new PizZip();
    drive.addDocTypesToZip(zip, [dt]);
    expect(zip.file('plantillas/Certificado_de_Residencia.docx').asText()).toBe('DOCX-TPL');
    expect(JSON.parse(zip.file('data/tipos_documento.json').asText())).toEqual([{ name: 'Certificado de Residencia' }]);
  });
});
