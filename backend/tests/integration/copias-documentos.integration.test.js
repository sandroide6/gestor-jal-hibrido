'use strict';
// Tres destinos de cada documento (Storage temporal, Drive principal, equipo local) con
// la cola persistente en Postgres. Base real; Storage es un servidor HTTP falso que
// imita la API REST de Supabase, y Drive se reemplaza en memoria.
process.env.NODE_ENV = 'test';
process.env.DOC_COPIES_WORKER = 'on';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const request = require('supertest');
const h = require('./helpers');

const TOKEN = 'agente-de-prueba-'.padEnd(40, 'x');
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// ── Storage falso ─────────────────────────────────────────
const objects = new Map();
const storageMode = { fail: null, corrupt: false };
const storageServer = http.createServer((req, res) => {
  const key = decodeURIComponent(req.url.replace(/^\/storage\/v1\/object\/[^/]+\//, ''));
  const reply = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
  if (req.headers.authorization !== 'Bearer clave-servicio') return reply(401, { statusCode: '401', error: 'InvalidJWT' });
  if (storageMode.fail) return reply(storageMode.fail, { statusCode: String(storageMode.fail), error: 'Falla simulada' });
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    if (req.method === 'POST') {
      if (objects.has(key)) return reply(400, { statusCode: '409', error: 'Duplicate' });
      objects.set(key, Buffer.concat(chunks));
      return reply(200, { Key: key });
    }
    if (req.method === 'GET') {
      if (!objects.has(key)) return reply(400, { statusCode: '404', error: 'not_found' });
      res.writeHead(200);
      return res.end(storageMode.corrupt ? Buffer.from('dañado') : objects.get(key));
    }
    if (req.method === 'DELETE') { objects.delete(key); return reply(200, {}); }
    reply(405, {});
  });
});

// ── Drive falso ───────────────────────────────────────────
const driveFiles = new Map();
const driveMode = { error: null };

let app; let session; let Document; let DocumentCopy; let ds; let drive; let server;

beforeAll(async () => {
  await new Promise((r) => storageServer.listen(0, '127.0.0.1', r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${storageServer.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'clave-servicio';
  process.env.LOCAL_AGENT_TOKEN = TOKEN;
  app = require('../../src/app');
  ({ Document, DocumentCopy } = require('../../src/models'));
  ds = require('../../src/services/documentStorageService');
  drive = require('../../src/services/driveBackupService');
  const admin = await h.createTestUser('administrador');
  session = await h.login(app, admin.email);
  await h.ensureSignature(app, session);
  await new Promise((r) => { server = app.listen(0, '127.0.0.1', r); });
}, 60000);

afterAll(async () => {
  await new Promise((r) => storageServer.close(r));
  await new Promise((r) => server.close(r));
});

beforeEach(async () => {
  storageMode.fail = null; storageMode.corrupt = false; driveMode.error = null;
  delete process.env.STORAGE_QUOTA_MB; delete process.env.TEMP_RETENTION_DAYS; delete process.env.STORAGE_INBOX_MAX;
  vi.spyOn(require('../../src/services/libreOfficeConverter'), 'convert').mockResolvedValue(PDF);
  vi.spyOn(drive, 'storeDocumentFile').mockImplementation(async (jalId, f) => {
    if (driveMode.error) throw driveMode.error;
    const existing = [...driveFiles].find(([, v]) => v.doc === f.documentId && v.fmt === f.format);
    if (existing) return existing[0]; // idempotente, como la búsqueda por appProperties
    const id = `drive-${crypto.randomUUID()}`;
    driveFiles.set(id, { doc: f.documentId, fmt: f.format, bytes: f.bytes });
    return id;
  });
  vi.spyOn(drive, 'downloadDocumentFile').mockImplementation(async (jalId, id) => {
    if (driveMode.error) throw driveMode.error;
    if (!driveFiles.has(id)) throw Object.assign(new Error('not found'), { status: 404 });
    return driveFiles.get(id).bytes;
  });
  vi.spyOn(drive, 'verifyDocumentFile').mockImplementation(async (jalId, id, s) => driveFiles.has(id) && sha(driveFiles.get(id).bytes) === s);
  // Ningún otro documento pendiente de la base compartida interfiere con estas pruebas
  await DocumentCopy.update({ status: 'retirado' }, { where: { status: ['pendiente', 'atencion'] } });
});

afterEach(() => vi.restoreAllMocks());

async function crear() {
  const cedula = h.uniq();
  const res = await request(app).post('/v1/documents')
    .set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf)
    .send({ doc_type_id: h.DOC_TYPE_TEMPLATE, beneficiary_name: `Prueba ${cedula}`, beneficiary_id: cedula, ...h.templateFields(cedula) });
  return res;
}
const docId = (res) => res.body.id ?? res.body.document?.id;
const copies = (id) => DocumentCopy.findAll({ where: { document_id: id }, order: [['format', 'ASC'], ['destination', 'ASC']] });
const estado = async (id) => (await ds.statusForDocuments([await Document.findByPk(id)]))[id];
const byDest = (list, format, destination) => list.find((c) => c.format === format && c.destination === destination);
// Las esperas de reintento se adelantan para no depender del reloj
const dueNow = () => DocumentCopy.update({ next_attempt_at: new Date(0) }, { where: { status: 'pendiente' } });

describe('Copias de documentos en tres destinos', () => {
  it('flujo completo: primero Drive, luego Storage; con las dos verificadas se libera la base y el equipo local queda pendiente', async () => {
    const res = await crear();
    expect(res.status).toBe(201);
    const id = docId(res);
    expect(res.body.estado).toEqual({ almacenamiento: 'guardando', respaldo: 'pendiente' });

    let doc = await Document.findByPk(id);
    expect(doc.docx_sha256).toBe(sha(doc.file_docx));
    expect((await copies(id))).toHaveLength(6); // 2 formatos × 3 destinos

    await ds.runOnce();
    const list = await copies(id);
    for (const f of ['docx', 'pdf']) {
      expect(byDest(list, f, 'storage').status).toBe('verificado');
      expect(byDest(list, f, 'drive').status).toBe('verificado');
      expect(byDest(list, f, 'local').status).toBe('pendiente');
    }
    doc = await Document.findByPk(id);
    const drv = byDest(list, 'docx', 'drive'); const sto = byDest(list, 'docx', 'storage');
    expect(drv.verified_at.getTime()).toBeLessThanOrEqual(sto.verified_at.getTime()); // Drive primero
    expect(doc.file_docx).toBeNull(); // Postgres no es el almacén: solo bandeja hasta tener dos copias
    expect(doc.file_pdf).toBeNull();
    expect((await estado(id))).toEqual({ almacenamiento: 'guardado', respaldo: 'pendiente' });

    // La descarga sale de Drive y es exactamente la versión emitida
    const dl = await request(app).get(`/v1/documents/${id}/download?format=pdf`).set('Cookie', session.cookie);
    expect(dl.status).toBe(200);
    expect(sha(dl.body)).toBe(doc.pdf_sha256);
  }, 60000);

  it('Storage caído: el archivo sigue en la base, se reintenta con espera y se descarga igual', async () => {
    const id = docId(await crear());
    storageMode.fail = 503;
    await ds.runOnce();
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.status).toBe('pendiente');
    expect(st.last_error_kind).toBe('caido');
    expect(st.attempts).toBe(1);
    expect(st.next_attempt_at.getTime()).toBeGreaterThan(Date.now()); // espera progresiva
    expect((await Document.findByPk(id)).file_docx).not.toBeNull();
    // Drive se alimenta de la base mientras Storage no responde
    expect(byDest(await copies(id), 'docx', 'drive').status).toBe('verificado');

    storageMode.fail = null;
    await dueNow();
    await ds.runOnce();
    expect(byDest(await copies(id), 'docx', 'storage').status).toBe('verificado');
  }, 60000);

  it('archivo corrupto en Storage: no se marca verificado ni se borra de la base', async () => {
    const id = docId(await crear());
    storageMode.corrupt = true;
    await ds.runOnce();
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.status).toBe('pendiente');
    expect(st.last_error_kind).toBe('corrupto');
    expect((await Document.findByPk(id)).file_docx).not.toBeNull();
  }, 60000);

  it('autorización de Drive revocada: se detiene, avisa y se reanuda al reconectar', async () => {
    const id = docId(await crear());
    driveMode.error = Object.assign(new Error('invalid_grant'), { status: 400 });
    await ds.runOnce();
    const dc = byDest(await copies(id), 'docx', 'drive');
    expect(dc.status).toBe('atencion');
    expect(dc.last_error_kind).toBe('revocado');
    expect((await estado(id)).almacenamiento).toBe('atencion');
    // Excepción al orden: con Drive en atención, Storage se crea igual; con una sola copia la base no se vacía
    expect(byDest(await copies(id), 'docx', 'storage').status).toBe('verificado');
    expect((await Document.findByPk(id)).file_docx).not.toBeNull();

    driveMode.error = null;
    const doc = await Document.findByPk(id);
    expect(await ds.retryStopped(doc.jal_id, 'drive')).toBeGreaterThanOrEqual(2);
    await ds.runOnce();
    expect(byDest(await copies(id), 'docx', 'drive').status).toBe('verificado');
    expect((await Document.findByPk(id)).file_docx).toBeNull(); // Drive + Storage: ya hay dos copias
  }, 60000);

  it('Storage espera a Drive; si Drive no confirma en DRIVE_FIRST_GRACE_MIN, Storage se crea igual', async () => {
    const id = docId(await crear());
    driveMode.error = Object.assign(new Error('timeout'), { name: 'TimeoutError' }); // transitorio: Drive sigue pendiente
    await ds.runOnce();
    let list = await copies(id);
    expect(byDest(list, 'docx', 'drive').status).toBe('pendiente');
    expect(byDest(list, 'docx', 'storage').status).toBe('pendiente');
    expect(byDest(list, 'docx', 'storage').attempts).toBe(0); // ni siquiera se intentó

    // created_at no se puede cambiar con update() de Sequelize: SQL directo
    await DocumentCopy.sequelize.query("UPDATE document_copies SET created_at = NOW() - interval '31 minutes' WHERE document_id = :id", { replacements: { id } });
    await dueNow();
    await ds.runOnce();
    list = await copies(id);
    expect(byDest(list, 'docx', 'storage').status).toBe('verificado');
    expect((await Document.findByPk(id)).file_docx).not.toBeNull(); // una sola copia fuera: la bandeja la retiene
    expect(await ds._internals.inboxCount()).toBeGreaterThanOrEqual(1);
  }, 60000);

  it('se reintenta un número limitado de veces y luego queda en atención', async () => {
    const id = docId(await crear());
    storageMode.fail = 500;
    for (let i = 0; i < 8; i++) { await dueNow(); await ds.runOnce(); }
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.attempts).toBe(8);
    expect(st.status).toBe('atencion');
  }, 60000);

  it('sin duplicados: registrar dos veces no crea copias de más y subir algo que ya existe se verifica', async () => {
    const id = docId(await crear());
    const doc = await Document.findByPk(id);
    await ds.registerFiles(doc, { docx: doc.file_docx });
    expect(await copies(id)).toHaveLength(6);
    objects.set(`${doc.jal_id}/${doc.id}.docx`, doc.file_docx); // subida anterior que sí terminó
    await ds.runOnce();
    expect(byDest(await copies(id), 'docx', 'storage').status).toBe('verificado');
    expect([...driveFiles.values()].filter((f) => f.doc === id && f.fmt === 'docx')).toHaveLength(1);
  }, 60000);

  it('reinicio a mitad de un trabajo: el arriendo vence y otra pasada lo termina', async () => {
    const id = docId(await crear());
    await ds.runOnce(); // la pasada que dispara la creación
    await DocumentCopy.update({ status: 'pendiente', next_attempt_at: new Date(0) }, { where: { document_id: id, destination: 'storage' } });
    const taken = await ds._internals.claim('storage');
    expect(taken.length).toBeGreaterThan(0); // "Render se reinicia" aquí, sin terminar
    expect(await ds._internals.claim('storage')).toHaveLength(0); // nadie más lo toma mientras dura el arriendo
    await dueNow(); // vence el arriendo
    await ds.runOnce();
    expect(byDest(await copies(id), 'docx', 'storage').status).toBe('verificado');
  }, 60000);

  it('Storage lleno: bloquea documentos nuevos con un mensaje claro', async () => {
    process.env.STORAGE_QUOTA_MB = '0.0001';
    const res = await crear();
    expect(res.status).toBe(507);
    expect(res.body.code).toBe('STORAGE_FULL');
  }, 60000);

  it('agente local: solo con token, verifica la huella y retoma lo pendiente', async () => {
    const id = docId(await crear());
    await ds.runOnce();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agente-'));
    expect((await request(app).get('/v1/backup/agent/pending')).status).toBe(401);
    expect((await request(app).get('/v1/backup/agent/pending').set('Authorization', 'Bearer otro-token-cualquiera-de-40-caracteres!!')).status).toBe(401);

    const local = byDest(await copies(id), 'docx', 'local');
    const bad = await request(app).post('/v1/backup/agent/confirm').set('Authorization', `Bearer ${TOKEN}`)
      .send({ copy_id: local.id, sha256: '0'.repeat(64) });
    expect(bad.status).toBe(409);

    process.env.GESTOR_URL = `http://127.0.0.1:${server.address().port}`;
    process.env.LOCAL_DOC_OUTPUT_PATH = dir;
    const agent = require('../../../scripts/agente_respaldo_local.js');
    await agent.cycle();
    const list = await copies(id);
    expect(byDest(list, 'docx', 'local').status).toBe('verificado');
    expect(byDest(list, 'pdf', 'local').status).toBe('verificado');
    const doc = await Document.findByPk(id);
    const saved = path.join(dir, byDest(list, 'pdf', 'local').remote_ref);
    expect(sha(fs.readFileSync(saved))).toBe(doc.pdf_sha256);
    expect(fs.readdirSync(path.join(dir, 'manifiestos'))).toHaveLength(1);
    expect(() => agent.target('../fuera.pdf')).toThrow();
    expect((await estado(id))).toEqual({ almacenamiento: 'guardado', respaldo: 'respaldado' });
  }, 60000);

  it('la copia temporal se retira solo con Drive y equipo local verificados, y nunca si Drive no la tiene', async () => {
    const id = docId(await crear());
    process.env.TEMP_RETENTION_DAYS = '0.000001';
    await ds.runOnce();
    const doc = await Document.findByPk(id);
    const key = `${doc.jal_id}/${doc.id}.docx`;
    await new Promise((r) => setTimeout(r, 200));
    await ds.runOnce();
    expect(objects.has(key)).toBe(true); // falta el equipo local: no se retira

    await DocumentCopy.update({ status: 'verificado', verified_at: new Date() }, { where: { document_id: id, destination: 'local' } });
    // Drive perdió el archivo: no se retira y Drive vuelve a la cola
    const dc = byDest(await copies(id), 'docx', 'drive');
    driveFiles.delete(dc.remote_ref);
    await ds.runOnce();
    expect(objects.has(key)).toBe(true);
    // runOnce volvió a subir a Drive; la siguiente pasada ya puede retirar
    await new Promise((r) => setTimeout(r, 200));
    await ds.runOnce();
    expect(objects.has(key)).toBe(false);
    expect(byDest(await copies(id), 'docx', 'storage').status).toBe('retirado');
    // Sigue descargándose (desde Drive)
    const dl = await request(app).get(`/v1/documents/${id}/download?format=docx`).set('Cookie', session.cookie);
    expect(dl.status).toBe(200);
  }, 60000);

  it('migración: ensayo sin cambios, aplicación idempotente sin liberar la base, y rehidratación', async () => {
    const { run } = require('../../scripts/migrar_archivos');
    storageMode.fail = 503; // que la creación no alcance a vaciar la base
    const id = docId(await crear());
    await ds.runOnce();
    storageMode.fail = null;
    // Documento "antiguo": binarios en la base, sin huellas ni copias
    await DocumentCopy.destroy({ where: { document_id: id } });
    await Document.update({ docx_sha256: null, docx_size: null, pdf_sha256: null, pdf_size: null }, { where: { id } });

    const dry = await run([], { writeReport: false });
    expect(dry.formatos.docx_por_registrar).toBeGreaterThanOrEqual(1);
    expect(await copies(id)).toHaveLength(0);

    await run(['--aplicar'], { writeReport: false });
    await run(['--aplicar'], { writeReport: false }); // reanudable: la segunda no duplica
    const list = await copies(id);
    expect(list).toHaveLength(6);
    expect(list.every((c) => c.release_db === false)).toBe(true);

    await ds.runOnce();
    expect((await Document.findByPk(id)).file_docx).not.toBeNull(); // la migración nunca vacía la base sola

    await expect(run(['--liberar-bd'], { writeReport: false })).rejects.toThrow(/--confirmar/);
    await Document.update({ file_docx: null }, { where: { id } });
    const back = await run(['--rehidratar'], { writeReport: false });
    expect(back.problemas.filter((p) => p.id === id)).toHaveLength(0);
    const doc = await Document.findByPk(id);
    expect(sha(doc.file_docx)).toBe(doc.docx_sha256);
  }, 60000);
});

describe('classify', () => {
  it.each([
    [{ name: 'TimeoutError' }, 'timeout'],
    [{ message: 'connect ETIMEDOUT' }, 'timeout'],
    [{ message: 'invalid_grant' }, 'revocado'],
    [{ status: 401 }, 'revocado'],
    [{ errors: [{ reason: 'storageQuotaExceeded' }], status: 403 }, 'cuota'],
    [{ status: 413 }, 'cuota'],
    [{ status: 403, message: 'insufficientPermissions' }, 'permisos'],
    [{ status: 404 }, 'ausente'],
    [{ status: 503 }, 'caido'],
    [{ message: 'ECONNRESET' }, 'caido'],
    [{ kind: 'no_conectado' }, 'no_conectado'],
  ])('%o → %s', (err, kind) => {
    expect(require('../../src/services/documentStorageService').classify(err)).toBe(kind);
  });
});
