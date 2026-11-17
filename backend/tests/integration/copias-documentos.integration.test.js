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

let TOKEN; // credencial del equipo, creada por el administrador en beforeAll
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

// ── Storage falso ─────────────────────────────────────────
const objects = new Map();
const storageMode = { fail: null, corrupt: false, deletes: 0 };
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
    if (req.method === 'DELETE') { storageMode.deletes++; objects.delete(key); return reply(200, {}); }
    reply(405, {});
  });
});

// ── Drive falso ───────────────────────────────────────────
const driveFiles = new Map();
const driveMode = { error: null, timeoutAfterStore: false };

let app; let session; let Document; let DocumentCopy; let ds; let drive; let server;

beforeAll(async () => {
  await new Promise((r) => storageServer.listen(0, '127.0.0.1', r));
  process.env.SUPABASE_URL = `http://127.0.0.1:${storageServer.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'clave-servicio';
  app = require('../../src/app');
  ({ Document, DocumentCopy } = require('../../src/models'));
  ds = require('../../src/services/documentStorageService');
  drive = require('../../src/services/driveBackupService');
  const admin = await h.createTestUser('administrador');
  session = await h.login(app, admin.email);
  await h.ensureSignature(app, session);
  await new Promise((r) => { server = app.listen(0, '127.0.0.1', r); });
  const t = await adminPost('/v1/backup/drive/agent-token', { name: 'Equipo de prueba' });
  if (t.status !== 201) throw new Error(`agent-token ${t.status} ${JSON.stringify(t.body)}`);
  TOKEN = t.body.token;
  process.env.LOCAL_AGENT_TOKEN = TOKEN;
  process.env.GESTOR_URL = `http://127.0.0.1:${server.address().port}`;
}, 60000);

afterAll(async () => {
  await new Promise((r) => storageServer.close(r));
  await new Promise((r) => server.close(r));
});

beforeEach(async () => {
  storageMode.fail = null; storageMode.corrupt = false; storageMode.deletes = 0; driveMode.error = null; driveMode.timeoutAfterStore = false;
  for (const k of ['STORAGE_QUOTA_MB', 'STORAGE_BUDGET_MB', 'TEMP_RETENTION_DAYS', 'LOCAL_MIN_FREE_MB', 'LOCAL_MAX_AGE_DAYS', 'DRIVE_ACTIVE_DAYS']) delete process.env[k];
  process.env.STORAGE_INBOX_MAX = '100000'; // la base de pruebas es compartida entre corridas
  process.env.LOCAL_DOC_OUTPUT_PATH = fs.mkdtempSync(path.join(os.tmpdir(), 'agente-'));
  // Cada prueba empieza con la cola del equipo vacía: el agente toma 50 por pasada y las
  // copias locales sobrantes de pruebas anteriores dejarían fuera las de la prueba actual.
  await DocumentCopy.update({ next_attempt_at: new Date('2100-01-01') }, { where: { destination: 'local', status: ['pendiente', 'atencion'] } });
  vi.spyOn(require('../../src/services/libreOfficeConverter'), 'convert').mockResolvedValue(PDF);
  vi.spyOn(drive, 'storeDocumentFile').mockImplementation(async (jalId, f) => {
    if (driveMode.error) throw driveMode.error;
    const existing = [...driveFiles].find(([, v]) => v.doc === f.documentId && v.fmt === f.format);
    if (existing) return existing[0]; // idempotente, como la búsqueda por appProperties
    const id = `drive-${crypto.randomUUID()}`;
    driveFiles.set(id, { doc: f.documentId, fmt: f.format, bytes: f.bytes });
    if (driveMode.timeoutAfterStore) { // subió, pero la respuesta se perdió
      driveMode.timeoutAfterStore = false;
      throw Object.assign(new Error('socket timeout'), { name: 'TimeoutError' });
    }
    return id;
  });
  vi.spyOn(drive, 'downloadDocumentFile').mockImplementation(async (jalId, id) => {
    if (driveMode.error) throw driveMode.error;
    if (!driveFiles.has(id)) throw Object.assign(new Error('not found'), { status: 404 });
    return driveFiles.get(id).bytes;
  });
  vi.spyOn(drive, 'verifyDocumentFile').mockImplementation(async (jalId, id, s) => driveFiles.has(id) && sha(driveFiles.get(id).bytes) === s);
  vi.spyOn(drive, 'trashDocumentFile').mockImplementation(async (jalId, id) => { driveFiles.delete(id); });
  vi.spyOn(drive, 'getQuota').mockResolvedValue({ limit: 15e9, usage: 1e9, usageInDrive: 5e8, usageInDriveTrash: 0 });
  // Ningún otro documento pendiente de la base compartida interfiere con estas pruebas
  await DocumentCopy.update({ status: 'retirado' }, { where: { status: ['pendiente', 'atencion'] } });
});

afterEach(() => vi.restoreAllMocks());

async function crear(extra = {}) {
  const cedula = h.uniq();
  const res = await request(app).post('/v1/documents')
    .set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf)
    .send({ doc_type_id: h.DOC_TYPE_TEMPLATE, beneficiary_name: `Prueba ${cedula}`, beneficiary_id: cedula, ...h.templateFields(cedula), ...extra });
  return res;
}
function adminPost(url, body = {}) {
  return request(app).post(url).set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf).send(body);
}
const agentApi = (method, url, token = TOKEN) => request(app)[method](`/v1/backup/agent${url}`).set('Authorization', `Bearer ${token}`);
const agentMod = () => require('../../../scripts/agente_respaldo_local.js');
const localFile = (copy) => path.join(process.env.LOCAL_DOC_OUTPUT_PATH, copy.remote_ref || '');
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
    // Se guardó en Drive ANTES de responder: la respuesta ya lo dice
    expect(res.body.estado).toEqual({ almacenamiento: 'guardado', respaldo: 'pendiente' });

    let doc = await Document.findByPk(id);
    expect(doc.docx_sha256).toMatch(/^[0-9a-f]{64}$/);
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
    storageMode.fail = 503;
    const res = await crear();
    expect(res.body.estado.almacenamiento).toBe('guardado'); // el fallo del temporal no lo vuelve "no guardado"
    const id = docId(res);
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
    storageMode.corrupt = true;
    const id = docId(await crear());
    await ds.runOnce();
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.status).toBe('pendiente');
    expect(st.last_error_kind).toBe('corrupto');
    expect((await Document.findByPk(id)).file_docx).not.toBeNull();
  }, 60000);

  it('autorización de Drive revocada: se detiene, avisa y se reanuda al reconectar', async () => {
    driveMode.error = Object.assign(new Error('invalid_grant'), { status: 400 });
    const res = await crear();
    expect(res.status).toBe(201); // el radicado ya existe y se conserva…
    expect(res.body.estado.almacenamiento).toBe('atencion'); // …pero no se muestra como guardado
    const id = docId(res);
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
    driveMode.error = Object.assign(new Error('timeout'), { name: 'TimeoutError' }); // transitorio: Drive sigue pendiente
    const id = docId(await crear());
    await dueNow();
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
    storageMode.fail = 500;
    const id = docId(await crear()); // primer intento al crear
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

  it('sin dónde guardar (bandeja llena porque ni Drive ni Storage responden): bloquea con un mensaje claro', async () => {
    process.env.STORAGE_INBOX_MAX = '0';
    const res = await crear();
    expect(res.status).toBe(507);
    expect(res.body.code).toBe('STORAGE_FULL');
  }, 60000);

  it('agente local: solo con token, verifica la huella y retoma lo pendiente', async () => {
    const id = docId(await crear());
    await ds.runOnce();
    const dir = process.env.LOCAL_DOC_OUTPUT_PATH;
    expect((await request(app).get('/v1/backup/agent/pending')).status).toBe(401);
    expect((await agentApi('get', '/pending', 'otro-token-cualquiera-de-40-caracteres!!')).status).toBe(401);
    expect((await request(app).get('/v1/backup/agent/pending').set('Cookie', session.cookie)).status).toBe(401); // la sesión del admin no sirve

    const local = byDest(await copies(id), 'docx', 'local');
    const bad = await request(app).post('/v1/backup/agent/confirm').set('Authorization', `Bearer ${TOKEN}`)
      .send({ copy_id: local.id, sha256: '0'.repeat(64) });
    expect(bad.status).toBe(409);

    const agent = agentMod();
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

describe('Requisitos de almacenamiento y respaldo', () => {
  it('Drive guardó y Storage está lleno: sigue "guardado", sin copia temporal, la base se vacía y no bloquea', async () => {
    process.env.STORAGE_BUDGET_MB = '0.000001'; // presupuesto lleno y nada elegible para limpiar
    const res = await crear();
    expect(res.status).toBe(201);
    expect(res.body.estado).toEqual({ almacenamiento: 'guardado', respaldo: 'sin_temporal' });
    const id = docId(res);
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.status).toBe('pendiente');
    expect(st.last_error_kind).toBe('sin_espacio');
    expect(st.attempts).toBe(0); // esperar espacio no gasta intentos
    expect((await Document.findByPk(id)).file_docx).toBeNull(); // no se acumula en Postgres
    expect((await crear()).status).toBe(201); // Drive sigue recibiendo documentos
    const panel = await request(app).get('/v1/backup/drive/copies').set('Cookie', session.cookie);
    expect(panel.body.suspension_storage).toMatch(/presupuesto/);
  }, 60000);

  it('temporal innecesario: si Drive y el equipo ya lo tienen, no se sube y se marca retirado', async () => {
    process.env.STORAGE_BUDGET_MB = '0.000001';
    const id = docId(await crear());
    await agentMod().cycle(); // el equipo lo respalda (desde Drive)
    delete process.env.STORAGE_BUDGET_MB;
    await dueNow();
    await ds.runOnce();
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.status).toBe('retirado');
    expect(st.retire_reason).toBe('innecesario');
    expect(objects.has(`${(await Document.findByPk(id)).jal_id}/${id}.docx`)).toBe(false);
  }, 60000);

  it('tiempo agotado después de una subida exitosa a Drive: no duplica el archivo', async () => {
    driveMode.timeoutAfterStore = true;
    const id = docId(await crear());
    const timed = (await copies(id)).find((c) => c.destination === 'drive' && c.last_error_kind === 'timeout');
    expect(timed.status).toBe('pendiente'); // la respuesta se perdió: no se da por guardado
    await ds.runOnce(); // termina la pasada que lanzó la creación
    await dueNow();
    await ds.runOnce();
    expect((await DocumentCopy.findByPk(timed.id)).status).toBe('verificado');
    expect([...driveFiles.values()].filter((f) => f.doc === id)).toHaveLength(2); // uno por formato, sin duplicado
  }, 60000);

  it('doble envío simultáneo y pasadas concurrentes: un documento, una copia por destino', async () => {
    const clientId = crypto.randomUUID();
    const cedula = h.uniq();
    const send = () => request(app).post('/v1/documents').set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf)
      .send({ client_local_id: clientId, doc_type_id: h.DOC_TYPE_TEMPLATE, beneficiary_name: `Prueba ${cedula}`, beneficiary_id: cedula, ...h.templateFields(cedula) });
    const [a, b] = await Promise.all([send(), send()]);
    expect(docId(a)).toBe(docId(b));
    const id = docId(a);
    await Promise.all([ds.runOnce(), ds.saveNow(id), ds.runOnce()]);
    expect(await copies(id)).toHaveLength(6);
    expect([...driveFiles.values()].filter((f) => f.doc === id)).toHaveLength(2);
  }, 60000);

  it('descarga sin permisos: otro usuario sin rol de revisión no la obtiene', async () => {
    const id = docId(await crear());
    const aux = await h.createTestUser('auxiliar');
    const other = await h.login(app, aux.email);
    const dl = await request(app).get(`/v1/documents/${id}/download?format=pdf`).set('Cookie', other.cookie);
    expect([403, 404]).toContain(dl.status);
    expect(dl.body.length || 0).toBeLessThan(10);
  }, 60000);

  it('PC apagado: lo pendiente espera y se descarga al encender; recién entonces "respaldado"', async () => {
    const ids = [docId(await crear()), docId(await crear())];
    for (const id of ids) expect((await estado(id)).respaldo).toBe('pendiente');
    const { ok } = await agentMod().cycle();
    expect(ok).toBeGreaterThanOrEqual(4);
    for (const id of ids) {
      expect((await estado(id)).respaldo).toBe('respaldado');
      const c = byDest(await copies(id), 'pdf', 'local');
      expect(sha(fs.readFileSync(localFile(c)))).toBe((await Document.findByPk(id)).pdf_sha256);
    }
    const agente = (await request(app).get('/v1/backup/drive/copies').set('Cookie', session.cookie)).body.agente;
    expect(agente.visto).toBeTruthy();
    expect(agente.reporte.ok).toBeGreaterThanOrEqual(4);
  }, 60000);

  it('corte a mitad de descarga y reinicio de Windows: el archivo .parcial y el candado viejo no impiden terminar', async () => {
    const id = docId(await crear());
    const pdfLocal = byDest(await copies(id), 'pdf', 'local');
    const items = (await agentApi('get', '/pending?limit=100')).body.filter((i) => i.copy_id === pdfLocal.id);
    const file = path.join(process.env.LOCAL_DOC_OUTPUT_PATH, items[0].path);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(`${file}.parcial`, 'mitad'); // descarga cortada
    const lockDir = path.join(process.env.LOCAL_DOC_OUTPUT_PATH, '.agente');
    fs.mkdirSync(lockDir, { recursive: true });
    fs.writeFileSync(path.join(lockDir, 'agente.lock'), '999');
    const old = new Date(Date.now() - 3600000);
    fs.utimesSync(path.join(lockDir, 'agente.lock'), old, old); // candado de antes del apagado
    expect(await agentMod().main(['--una-vez'])).toBe(0);
    expect(byDest(await copies(id), 'pdf', 'local').status).toBe('verificado');
    expect(fs.existsSync(`${file}.parcial`)).toBe(false);
    expect(fs.existsSync(path.join(lockDir, 'agente.lock'))).toBe(false);
  }, 60000);

  it('sin ejecuciones simultáneas: con otra en curso, la segunda no hace nada', async () => {
    const id = docId(await crear());
    const lockDir = path.join(process.env.LOCAL_DOC_OUTPUT_PATH, '.agente');
    fs.mkdirSync(lockDir, { recursive: true });
    fs.writeFileSync(path.join(lockDir, 'agente.lock'), '999'); // candado reciente
    expect(await agentMod().main(['--una-vez'])).toBe(0);
    expect(byDest(await copies(id), 'docx', 'local').status).toBe('pendiente');
  }, 60000);

  it('disco local lleno: no escribe, informa el error y reintenta más tarde', async () => {
    const id = docId(await crear());
    process.env.LOCAL_MIN_FREE_MB = String(1e12);
    let c;
    for (let i = 0; i < 5 && !c; i++) { // el agente toma 20 por pasada, las más antiguas primero
      const { fallidos } = await agentMod().cycle();
      expect(fallidos).toBeGreaterThanOrEqual(1);
      c = (await copies(id)).find((x) => x.destination === 'local' && x.last_error_kind);
    }
    expect(c.last_error_kind).toBe('sin_espacio');
    expect(c.status).toBe('pendiente');
    expect(c.next_attempt_at.getTime()).toBeGreaterThan(Date.now()); // espera progresiva en el servidor
    expect((await estado(id)).respaldo).toBe('atencion');
    const agente = (await request(app).get('/v1/backup/drive/copies').set('Cookie', session.cookie)).body.agente;
    expect(agente.reporte.errores.join(' ')).toMatch(/sin_espacio/);
  }, 60000);

  it('archivo local modificado o borrado: la verificación periódica lo marca y el original distinto no se pisa', async () => {
    const id = docId(await crear());
    const agent = agentMod();
    await agent.cycle();
    let c = byDest(await copies(id), 'docx', 'local');
    const file = localFile(c);
    fs.writeFileSync(file, 'alguien lo editó');
    await DocumentCopy.update({ verified_at: new Date(Date.now() - 30 * 86400000) }, { where: { document_id: id, destination: 'local' } });
    const results = await agent.reverify({ force: true });
    expect(results.find((r) => r.copy_id === c.id).estado).toBe('modificado');
    c = byDest(await copies(id), 'docx', 'local');
    expect(c.status).toBe('pendiente');
    expect(c.last_error_kind).toBe('modificado');
    await agent.cycle(); // se vuelve a descargar; el distinto queda apartado
    expect(byDest(await copies(id), 'docx', 'local').status).toBe('verificado');
    expect(sha(fs.readFileSync(file))).toBe((await Document.findByPk(id)).docx_sha256);
    const aside = fs.readdirSync(path.dirname(file)).filter((f) => f.includes('.diferente-'));
    expect(aside).toHaveLength(1);
    expect(fs.readFileSync(path.join(path.dirname(file), aside[0]), 'utf8')).toBe('alguien lo editó');
  }, 60000);

  it('confirmación con tamaño u huella distintos se rechaza; nunca marca "respaldado"', async () => {
    const id = docId(await crear());
    const local = byDest(await copies(id), 'pdf', 'local');
    const doc = await Document.findByPk(id);
    const bad = await agentApi('post', '/confirm').send({ copy_id: local.id, sha256: doc.pdf_sha256, size: 1 });
    expect(bad.status).toBe(409);
    expect(byDest(await copies(id), 'pdf', 'local').status).toBe('pendiente');
  }, 60000);

  it('credencial del equipo revocada: el programa se detiene y lo dice', async () => {
    const t = await adminPost('/v1/backup/drive/agent-token', { name: 'Equipo temporal' });
    const temp = t.body.token;
    expect((await agentApi('get', '/pending', temp)).status).toBe(200);
    expect((await agentApi('get', '/pending', TOKEN)).status).toBe(401); // crear una nueva revoca la anterior
    const del = await request(app).delete('/v1/backup/drive/agent-token').set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf);
    expect(del.body.revocadas).toBe(1);
    process.env.LOCAL_AGENT_TOKEN = temp;
    expect(await agentMod().main(['--una-vez'])).toBe(2);
    // se restaura una credencial válida para las demás pruebas
    TOKEN = (await adminPost('/v1/backup/drive/agent-token', { name: 'Equipo de prueba' })).body.token;
    process.env.LOCAL_AGENT_TOKEN = TOKEN;
  }, 60000);

  it('disco externo: solo cuenta si la huella coincide y es otro disco; el mismo disco se rechaza', async () => {
    const id = docId(await crear());
    const agent = agentMod();
    await agent.cycle();
    // Copia "manual" en una carpeta del MISMO disco: no cuenta
    const same = fs.mkdtempSync(path.join(os.tmpdir(), 'externo-'));
    fs.cpSync(process.env.LOCAL_DOC_OUTPUT_PATH, same, { recursive: true });
    await expect(agent.verifyExternal(same)).rejects.toThrow(/mismo disco/);
    expect(byDest(await copies(id), 'pdf', 'externo')).toBeUndefined();
    // Otro disco (identificador distinto): huella correcta → verificado; distinta → atención
    const doc = await Document.findByPk(id);
    const loc = await copies(id);
    const r = await agentApi('post', '/external').send({ medio: 'dev-otro-disco', resultados: [
      { copy_id: byDest(loc, 'pdf', 'local').id, sha256: doc.pdf_sha256, path: 'x.pdf' },
      { copy_id: byDest(loc, 'docx', 'local').id, sha256: '0'.repeat(64), path: 'x.docx' },
    ] });
    expect(r.body).toMatchObject({ verificados: 1, distintos: 1 });
    const after = await copies(id);
    expect(byDest(after, 'pdf', 'externo').status).toBe('verificado');
    expect(byDest(after, 'docx', 'externo').status).toBe('atencion');
    // El mismo identificador de disco que la copia local se rechaza
    const medioLocal = byDest(after, 'pdf', 'local').medio;
    const same2 = await agentApi('post', '/external').send({ medio: medioLocal, resultados: [{ copy_id: byDest(after, 'pdf', 'local').id, sha256: doc.pdf_sha256 }] });
    expect(same2.status).toBe(409);
  }, 60000);

  it('limpieza: no retira un temporal si la copia local no se verificó hace poco, y dos limpiezas a la vez borran una sola vez', async () => {
    const id = docId(await crear());
    await agentMod().cycle();
    process.env.TEMP_RETENTION_DAYS = '0.000001';
    await DocumentCopy.update({ verified_at: new Date(Date.now() - 60 * 86400000) }, { where: { document_id: id, destination: 'local' } });
    await new Promise((r) => setTimeout(r, 100));
    await ds._internals.cleanupTemp();
    expect(byDest(await copies(id), 'docx', 'storage').status).toBe('verificado'); // confirmación local vieja: se queda
    await DocumentCopy.update({ verified_at: new Date() }, { where: { document_id: id, destination: 'local' } });
    storageMode.deletes = 0;
    await Promise.all([ds._internals.cleanupTemp(), ds._internals.cleanupTemp(), ds._internals.cleanupTemp()]);
    const st = byDest(await copies(id), 'docx', 'storage');
    expect(st.status).toBe('retirado');
    expect(st.retire_reason).toBe('retencion');
    const mine = (await copies(id)).filter((c) => c.destination === 'storage' && c.status === 'retirado').length;
    expect(storageMode.deletes).toBe(mine); // una eliminación por copia, no tres
  }, 60000);

  it('Drive verificado periódicamente: si alguien borró el archivo, se marca y se vuelve a subir', async () => {
    const id = docId(await crear());
    const dc = byDest(await copies(id), 'pdf', 'drive');
    driveFiles.delete(dc.remote_ref);
    await DocumentCopy.update({ verified_at: new Date(Date.now() - 30 * 86400000) }, { where: { id: dc.id } });
    await ds._internals.reverifyDrive(50);
    expect((await DocumentCopy.findByPk(dc.id)).last_error_kind).toBe('ausente');
    await ds.runOnce(); // puede ser la pasada que ya estaba en curso
    await ds.runOnce(); // se sube de nuevo desde Storage
    const again = byDest(await copies(id), 'pdf', 'drive');
    expect(again.status).toBe('verificado');
    expect(driveFiles.has(again.remote_ref)).toBe(true);
  }, 60000);

  it('archivo histórico de Drive: simulación con motivos, retiro solo con local + externo en discos distintos, y sigue registrado', async () => {
    const id = docId(await crear());
    await agentMod().cycle();
    // El documento queda fuera del periodo activo por fecha, no por el tiempo que tarde la
    // prueba: con un periodo de milisegundos, en CI la prueba corría antes de que venciera.
    await Document.sequelize.query("UPDATE documents SET created_at = created_at - interval '2 days' WHERE id = :id", { replacements: { id } });
    process.env.DRIVE_ACTIVE_DAYS = '1';
    const doc = await Document.findByPk(id);
    const { run } = require('../../scripts/archivar_drive');
    let sim = await run([doc.jal_id]);
    expect(sim.modo).toBe('simulacion');
    expect(sim.bloqueos.sin_disco_externo).toBeGreaterThanOrEqual(2);
    expect(byDest(await copies(id), 'pdf', 'drive').status).toBe('verificado'); // la simulación no cambia nada
    await expect(run([doc.jal_id, '--aplicar'])).rejects.toThrow(/--confirmar/);

    const loc = await copies(id);
    await agentApi('post', '/external').send({ medio: 'dev-disco-externo', resultados: ['pdf', 'docx'].map((f) => ({ copy_id: byDest(loc, f, 'local').id, sha256: doc[`${f}_sha256`], path: byDest(loc, f, 'local').remote_ref })) });
    // Nada más que este documento debe quedar autorizado en la base compartida
    await DocumentCopy.update({ status: 'atencion' }, { where: { destination: 'externo', document_id: { [require('sequelize').Op.ne]: id } } });
    sim = await run([doc.jal_id]);
    const mios = (await ds.planDriveArchive(doc.jal_id, { limit: 1e9 }))._todos.filter((i) => i.document_id === id);
    expect(mios.map((i) => i.motivos)).toEqual([[], []]);
    expect(sim.autorizados).toBe(2);
    const out = await run([doc.jal_id, '--aplicar', '--confirmar']);
    expect(out.archivados).toBe(2);
    const dc = byDest(await copies(id), 'pdf', 'drive');
    expect(dc.status).toBe('retirado');
    expect(dc.retire_reason).toBe('archivo_historico');
    expect(drive.trashDocumentFile).toHaveBeenCalled(); // papelera, no borrado definitivo
    // Retirar también Storage para simular que solo queda en el equipo y el disco externo
    await DocumentCopy.update({ status: 'retirado' }, { where: { document_id: id, destination: 'storage' } });
    // tampoco en la base ni en la caché del disco del servidor (efímera en Render)
    await Document.update({ file_docx: null, file_pdf: null, file_path_docx: null, file_path_pdf: null }, { where: { id } });
    const dl = await request(app).get(`/v1/documents/${id}/download?format=pdf`).set('Cookie', session.cookie);
    expect(dl.status).toBe(503);
    expect(dl.body.code).toBe('FILE_ARCHIVED');
    expect((await estado(id)).almacenamiento).toBe('archivado');
    process.env.DRIVE_ACTIVE_DAYS = '100000';
  }, 60000);

  it('migración interrumpida: se reanuda sin duplicar', async () => {
    const { run } = require('../../scripts/migrar_archivos');
    const id = docId(await crear());
    await DocumentCopy.destroy({ where: { document_id: id } });
    // Documento "antiguo": binarios en la base, sin huellas
    await Document.update({ docx_sha256: null, pdf_sha256: null, file_docx: Buffer.from('docx antiguo'), file_pdf: PDF }, { where: { id } });
    const spy = vi.spyOn(ds, 'registerFiles');
    spy.mockImplementationOnce(async () => { throw new Error('corte de luz'); });
    await expect(run(['--aplicar'], { writeReport: false })).rejects.toThrow(/corte/);
    spy.mockRestore();
    await run(['--aplicar'], { writeReport: false });
    await run(['--aplicar'], { writeReport: false });
    expect(await copies(id)).toHaveLength(6);
    expect((await Document.findByPk(id)).file_docx).not.toBeNull(); // nunca vacía la base sola
  }, 60000);

  it('restauración: extrae la versión exacta y repone desde la copia local solo si la huella coincide', async () => {
    const { run } = require('../../scripts/restaurar_documento');
    const id = docId(await crear());
    await agentMod().cycle();
    const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'restaurar-')), 'doc.pdf');
    const ext = await run([id, 'pdf', '--extraer', out]);
    const doc = await Document.findByPk(id);
    expect(sha(fs.readFileSync(out))).toBe(doc.pdf_sha256);
    expect(ext.origen).toBe('drive');
    // Se pierden Drive y Storage (y la caché del disco del servidor, efímera en Render)
    await Document.update({ file_path_docx: null, file_path_pdf: null }, { where: { id } });
    for (const c of await copies(id)) {
      if (c.destination === 'drive') driveFiles.delete(c.remote_ref);
      if (c.destination === 'storage') objects.delete(c.remote_ref);
    }
    await expect(run([id, 'pdf', '--extraer', out])).rejects.toThrow(/copia verificada/);
    const wrong = path.join(path.dirname(out), 'otro.pdf');
    fs.writeFileSync(wrong, 'otro');
    await expect(run([id, 'pdf', '--reponer', wrong])).rejects.toThrow(/huella/);
    await run([id, 'pdf', '--reponer', localFile(byDest(await copies(id), 'pdf', 'local'))]);
    await ds.runOnce(); // vuelve a Drive y a Storage desde la copia repuesta
    const after = await copies(id);
    expect(byDest(after, 'pdf', 'drive').status).toBe('verificado');
    expect(sha(driveFiles.get(byDest(after, 'pdf', 'drive').remote_ref).bytes)).toBe(doc.pdf_sha256);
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
