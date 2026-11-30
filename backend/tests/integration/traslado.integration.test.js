'use strict';
// Botón «Trasladar la JAL»: paquete cifrado, cierre de la emisión en el origen y carga en
// otro Gestor. Contra PostgreSQL real. La parte entre dos instalaciones usa una segunda
// base creada aquí mismo (otro «servidor») y el script de línea de comandos, que llama
// al mismo servicio que el botón.
process.env.NODE_ENV = 'test';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const request = require('supertest');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { Client } = require('pg');
const h = require('./helpers');

const CLAVE = 'una frase larga de prueba 2026';
const PDF_FALSO = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const BACKEND = path.join(__dirname, '..', '..');

let app; let models; let converter;
const A = { id: uuidv4(), codigo: `TRAS${h.uniq().slice(-6)}` };
let admin; let session; let paquete; let tmp;
let beneficiario;

function binario(res, cb) {
  const partes = [];
  res.on('data', (c) => partes.push(c));
  res.on('end', () => cb(null, Buffer.concat(partes)));
}

async function crearUsuario(jalId, role, extra = {}) {
  const email = `tr-${role}-${h.uniq()}@prueba.co`;
  const u = await models.User.create({
    id: uuidv4(), jal_id: jalId, name: `Traslado ${role}`, email, role,
    password_hash: await bcrypt.hash(h.TEST_PASSWORD, 4), ...extra,
  });
  return { id: u.id, email };
}

function crearDocumento(s, cedula) {
  return request(app).post('/v1/documents').set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf).send({
    doc_type_id: A.tipo, beneficiary_name: `Persona ${cedula}`, beneficiary_id: cedula, ...h.simpleFields(cedula),
  });
}

async function esperarPdf(id) {
  for (let i = 0; i < 60; i++) {
    const d = await models.Document.findByPk(id, { attributes: ['pdf_sha256'] });
    if (d?.pdf_sha256) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('el PDF no se generó');
}

function exportar(s, body = { clave: CLAVE, confirmacion: 'CERRAR' }) {
  return request(app).post('/v1/traslado/exportar').set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf)
    .send(body).buffer(true).parse(binario);
}

function importar(s, buf, { ensayo = true, clave = CLAVE } = {}) {
  const r = request(app).post(`/v1/traslado/importar${ensayo ? '?ensayo=1' : ''}`).set('Cookie', s.cookie).set('X-CSRF-Token', s.csrf)
    .set('Content-Type', 'application/octet-stream').set('X-Clave-Traslado', Buffer.from(clave).toString('base64url'));
  if (!ensayo) r.set('X-Confirmacion', 'CARGAR');
  return r.send(buf);
}

beforeAll(async () => {
  app = require('../../src/app');
  models = require('../../src/models');
  converter = require('../../src/services/libreOfficeConverter');
  vi.spyOn(converter, 'convert').mockResolvedValue(PDF_FALSO);
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'traslado-'));

  // Una JAL propia para no cerrar la que usan las demás pruebas
  await models.Jal.create({ id: A.id, name: 'JAL de prueba del traslado', config: { codigo_dependencia: A.codigo, institucion: { ciudad: 'Medellín' } } });
  const base = await models.DocType.findByPk(h.DOC_TYPE_SIMPLE);
  const tipo = await models.DocType.create({ jal_id: A.id, name: 'Certificado del traslado', fields: base.fields, tipo_tramite: 'salida', active: true });
  A.tipo = tipo.id;
  admin = await crearUsuario(A.id, 'administrador');
  await crearUsuario(A.id, 'edil', { totp_enabled: true, totp_secret: 'enc:secreto-del-servidor-de-origen' });
  session = await h.login(app, admin.email);
  await h.ensureSignature(app, session);
  beneficiario = `Beneficiaria Única ${h.uniq()}`;
  for (const cedula of [h.uniq().slice(-9), h.uniq().slice(-9)]) {
    const res = await crearDocumento(session, cedula);
    expect(res.status).toBe(201);
    await esperarPdf(res.body.id || res.body.document?.id);
  }
  await models.Document.update({ beneficiary_name: beneficiario }, { where: { jal_id: A.id } });
}, 90000);

afterAll(() => {
  vi.restoreAllMocks();
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('Trasladar la JAL: origen', () => {
  it('el resumen cuenta lo que se va a trasladar y avisa quién tiene dos pasos', async () => {
    const res = await request(app).get('/v1/traslado/resumen').set('Cookie', session.cookie);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ solo_lectura: false, puede_recibir: false, conteos: { documentos: 2, usuarios: 2, tipos: 1 } });
    expect(res.body.usuarios_con_2fa).toEqual(['Traslado edil']);
  });

  it('pide una clave larga y la palabra CERRAR', async () => {
    expect((await exportar(session, { clave: 'corta', confirmacion: 'CERRAR' })).status).toBe(400);
    expect((await exportar(session, { clave: CLAVE })).status).toBe(400);
    const jal = await models.Jal.findByPk(A.id);
    expect(jal.config.traslado?.solo_lectura).toBeFalsy();
  });

  it('cerrar la emisión espera al documento que se está creando en ese momento', async () => {
    const radicado = require('../../src/services/radicadoService');
    const traslado = require('../../src/services/trasladoService');
    const orden = [];
    let soltar;
    const enCurso = models.sequelize.transaction(async (transaction) => {
      await radicado.assignNumeroRadicado({ jalId: A.id, tipoTramite: 'interno', transaction });
      orden.push('radicado reclamado');
      await new Promise((r) => { soltar = r; });
      orden.push('documento guardado');
    });
    while (!soltar) await new Promise((r) => setTimeout(r, 10));
    const cierre = traslado._internals.cerrarEmision(A.id, admin.id).then(() => orden.push('emisión cerrada'));
    await new Promise((r) => setTimeout(r, 300));
    expect(orden).toEqual(['radicado reclamado']); // el cierre está esperando
    soltar();
    await Promise.all([enCurso, cierre]);
    expect(orden).toEqual(['radicado reclamado', 'documento guardado', 'emisión cerrada']);
    // Se deja como estaba para la prueba siguiente (el contador «interno» queda en la foto)
    await traslado.reabrir({ jalId: A.id, userId: admin.id, motivo: 'prueba de concurrencia' });
  });

  it('exporta el paquete y deja el origen en solo lectura', async () => {
    // Un PDF que ya salió de la base y solo está en Drive, y otro que no está en ninguna parte
    const drive = require('../../src/services/driveBackupService');
    const [d1, d2] = await models.Document.findAll({ where: { jal_id: A.id }, order: [['numero_radicado', 'ASC']] });
    const pdfDeDrive = d1.file_pdf;
    await models.DocumentCopy.update({ status: 'verificado', remote_ref: 'archivo-en-drive', verified_at: new Date() }, { where: { document_id: d1.id, format: 'pdf', destination: 'drive' } });
    await models.Document.update({ file_pdf: null }, { where: { id: d1.id } });
    const descarga = vi.spyOn(drive, 'downloadDocumentFile').mockResolvedValue(pdfDeDrive);
    const docxPerdido = { file_docx: d2.file_docx, file_path_docx: d2.file_path_docx };
    await models.Document.update({ file_docx: null, file_path_docx: null }, { where: { id: d2.id } }); // ni en la base ni en el disco

    const res = await exportar(session);
    expect(res.status).toBe(200);
    paquete = res.body;
    expect(paquete.subarray(0, 8).toString()).toBe('GJALTRAS');
    fs.writeFileSync(path.join(tmp, 'p1.gjal'), paquete);
    expect(descarga).toHaveBeenCalledWith(A.id, 'archivo-en-drive');
    const { leerPaquete } = require('../../src/utils/paqueteTraslado');
    const registros = [];
    for await (const { meta, bytes } of leerPaquete(require('stream').Readable.from([paquete]), CLAVE)) registros.push({ meta, bytes });
    const pdfD1 = registros.find((r) => r.meta.t === 'archivo' && r.meta.documento === d1.id && r.meta.formato === 'pdf');
    expect(pdfD1.bytes.equals(pdfDeDrive)).toBe(true);
    const fin = registros[registros.length - 1].meta;
    expect(fin.faltantes).toEqual([{ numero_radicado: d2.numero_radicado, formato: 'docx' }]);
    expect(fin.archivos).toBe(3);
    // Se devuelve el DOCX para el resto de las pruebas
    await models.Document.update(docxPerdido, { where: { id: d2.id } });

    const estado = await request(app).get('/v1/traslado/estado').set('Cookie', session.cookie);
    expect(estado.body.solo_lectura).toBe(true);

    // No se puede emitir ni cambiar nada; sí consultar
    const nuevo = await crearDocumento(session, h.uniq().slice(-9));
    expect(nuevo.status).toBe(423);
    expect(nuevo.body.code).toBe('JAL_TRASLADADA');
    const otro = await request(app).patch('/v1/admin/jal-config').set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf).send({ name: 'Otro nombre' });
    expect(otro.status).toBe(423);
    expect((await request(app).get('/v1/documents').set('Cookie', session.cookie)).status).toBe(200);

    const radicado = require('../../src/services/radicadoService');
    await expect(models.sequelize.transaction((transaction) => radicado.assignNumeroRadicado({ jalId: A.id, tipoTramite: 'salida', transaction })))
      .rejects.toMatchObject({ status: 423 });
  });

  it('el paquete va cifrado: no se lee ningún dato ni secreto del servidor', () => {
    for (const texto of [beneficiario, admin.email, 'password_hash', 'secreto-del-servidor-de-origen', A.codigo, '%PDF-1.4']) {
      expect(paquete.includes(Buffer.from(texto))).toBe(false);
    }
    expect(paquete.includes(Buffer.from(process.env.ENCRYPTION_KEY || 'dev-encryption-key-change-in-production'))).toBe(false);
  });

  it('un segundo paquete del Gestor cerrado sale con el mismo identificador', async () => {
    const res = await exportar(session);
    expect(res.status).toBe(200);
    const { leerPaquete } = require('../../src/utils/paqueteTraslado');
    const ids = [];
    for (const b of [paquete, res.body]) {
      for await (const { meta } of leerPaquete(require('stream').Readable.from([b]), CLAVE)) { ids.push(meta.paquete_id); break; }
    }
    expect(ids[0]).toBe(ids[1]);
  });

  it('rechaza clave equivocada, paquete alterado o cortado, y cargarlo en el mismo Gestor', async () => {
    const mala = await importar(session, paquete, { clave: 'otra frase larga cualquiera' });
    expect(mala.status).toBe(400);
    expect(mala.body.code).toBe('CLAVE_INCORRECTA');

    // Alterado o cortado: se lee completo (el detalle del formato está en paqueteTraslado.test.js)
    const { leerPaquete } = require('../../src/utils/paqueteTraslado');
    const leerTodo = async (b) => { for await (const _ of leerPaquete(require('stream').Readable.from([b]), CLAVE)) { /* nada */ } };
    const alterado = Buffer.from(paquete);
    alterado[alterado.length - 40] ^= 1;
    await expect(leerTodo(alterado)).rejects.toMatchObject({ status: 400 });
    await expect(leerTodo(paquete.subarray(0, paquete.length - 100))).rejects.toMatchObject({ code: 'PAQUETE_INCOMPLETO' });
    await expect(leerTodo(paquete)).resolves.toBeUndefined();

    const mismo = await importar(session, paquete);
    expect(mismo.status).toBe(409);
    expect(mismo.body.message).toMatch(/mismo Gestor/);
  });

  it('en la misma base, otra JAL no puede recibir correos que ya existen', async () => {
    const B = await models.Jal.create({ name: 'JAL receptora de prueba', config: {} });
    const adminB = await crearUsuario(B.id, 'administrador');
    const sB = await h.login(app, adminB.email);
    const res = await importar(sB, paquete);
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/otra JAL/);
    // El ensayo fallido no tocó nada de B
    expect(await models.User.count({ where: { jal_id: B.id } })).toBe(1);
  });

  it('reabrir pide REABRIR y un motivo, y vuelve a emitir', async () => {
    const send = (body) => request(app).post('/v1/traslado/reabrir').set('Cookie', session.cookie).set('X-CSRF-Token', session.csrf).send(body);
    expect((await send({ confirmacion: 'REABRIR' })).status).toBe(400);
    expect((await send({ confirmacion: 'REABRIR', motivo: 'Se canceló el traslado de prueba' })).status).toBe(200);
    const res = await crearDocumento(session, h.uniq().slice(-9));
    expect(res.status).toBe(201);
    await esperarPdf(res.body.id || res.body.document?.id);
  });
});

// ── Entre dos instalaciones ─────────────────────────────

describe('Trasladar la JAL: a otro Gestor y de vuelta', () => {
  const url = new URL(process.env.DATABASE_URL);
  const nombre = `traslado_destino_${h.uniq().slice(-8)}`;
  const destinoUrl = Object.assign(new URL(url.href), { pathname: `/${nombre}` }).href;
  let pg;

  const cli = (dbUrl, ...args) => JSON.parse(execFileSync(process.execPath, [path.join(BACKEND, 'scripts', 'trasladar.js'), ...args], {
    cwd: BACKEND, env: { ...process.env, DATABASE_URL: dbUrl, DATABASE_URL_TEST: dbUrl, TRASLADO_CLAVE: CLAVE, NODE_ENV: 'test', DOC_COPIES_WORKER: 'off' }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  }));
  const enDestino = async (sql, params = []) => {
    const c = new Client({ connectionString: destinoUrl });
    await c.connect();
    try { return (await c.query(sql, params)).rows; } finally { await c.end(); }
  };

  beforeAll(async () => {
    pg = new Client({ connectionString: url.href });
    await pg.connect();
    await pg.query(`CREATE DATABASE ${nombre}`);
    const env = { ...process.env, DATABASE_URL: destinoUrl, DATABASE_URL_TEST: destinoUrl, NODE_ENV: 'test' };
    execFileSync('npx', ['sequelize-cli', 'db:migrate'], { cwd: BACKEND, env, stdio: 'ignore' });
    execFileSync('npx', ['sequelize-cli', 'db:seed:all'], { cwd: BACKEND, env, stdio: 'ignore' });
  }, 120000);

  afterAll(async () => {
    await pg.query(`DROP DATABASE IF EXISTS ${nombre} WITH (FORCE)`);
    await pg.end();
  });

  let origen;
  it('exporta desde el origen (que había reabierto) con el script', () => {
    origen = cli(process.env.DATABASE_URL, 'exportar', '--admin', admin.email, '--archivo', path.join(tmp, 'p2.gjal'));
    expect(origen.conteos.documents).toBe(3);
    expect(origen.archivos).toBe(6); // DOCX y PDF de cada uno
    expect(origen.faltantes).toEqual([]);
  }, 60000);

  it('el ensayo informa y no cambia nada en el destino', async () => {
    const r = cli(destinoUrl, 'importar', '--admin', 'admin@jal.gov.co', '--archivo', path.join(tmp, 'p2.gjal'), '--ensayo');
    expect(r.ensayo).toBe(true);
    expect(r.conteos.documents).toBe(3);
    expect(r.usuarios_sin_2fa).toEqual(['Traslado edil']);
    expect((await enDestino('SELECT COUNT(*)::int AS n FROM documents'))[0].n).toBe(0);
    expect((await enDestino("SELECT COUNT(*)::int AS n FROM users WHERE email = 'admin@jal.gov.co'"))[0].n).toBe(1);
  }, 60000);

  it('carga todo en el destino: radicados, consecutivo, archivos, usuarios, firma y configuración', async () => {
    const r = cli(destinoUrl, 'importar', '--admin', 'admin@jal.gov.co', '--archivo', path.join(tmp, 'p2.gjal'), '--confirmar');
    expect(r.ensayo).toBe(false);
    const jalDestino = h.JAL_ID; // la JAL sembrada del destino recibe la de origen

    const origenDocs = await models.Document.findAll({ where: { jal_id: A.id }, order: [['numero_radicado', 'ASC']], paranoid: false });
    const destinoDocs = await enDestino('SELECT * FROM documents WHERE jal_id = $1 ORDER BY numero_radicado', [jalDestino]);
    expect(destinoDocs.map((d) => d.numero_radicado)).toEqual(origenDocs.map((d) => d.numero_radicado));
    for (const [i, d] of destinoDocs.entries()) {
      expect(d.id).toBe(origenDocs[i].id);
      expect(new Date(d.created_at).toISOString()).toBe(origenDocs[i].created_at.toISOString());
      expect(require('crypto').createHash('sha256').update(d.file_pdf).digest('hex')).toBe(d.pdf_sha256);
      expect(require('crypto').createHash('sha256').update(d.file_docx).digest('hex')).toBe(d.docx_sha256);
    }
    const [cont] = await enDestino('SELECT last_value FROM radicado_counters WHERE jal_id = $1', [jalDestino]);
    const [contOrigen] = await models.sequelize.query('SELECT last_value FROM radicado_counters WHERE jal_id = :j', { replacements: { j: A.id }, type: 'SELECT' });
    expect(cont.last_value).toBe(contOrigen.last_value);

    const usuarios = await enDestino('SELECT email, password_hash, totp_enabled, totp_secret, signature_data FROM users WHERE jal_id = $1 ORDER BY role', [jalDestino]);
    expect(usuarios.map((u) => u.email).sort()).toEqual((await models.User.findAll({ where: { jal_id: A.id } })).map((u) => u.email).sort());
    expect(usuarios.every((u) => !u.totp_enabled && !u.totp_secret)).toBe(true);
    const adminDestino = usuarios.find((u) => u.email === admin.email);
    expect(await bcrypt.compare(h.TEST_PASSWORD, adminDestino.password_hash)).toBe(true); // misma contraseña
    expect(adminDestino.signature_data).toBeTruthy();
    expect((await enDestino("SELECT COUNT(*)::int AS n FROM users WHERE email = 'admin@jal.gov.co'"))[0].n).toBe(0);

    const [jal] = await enDestino('SELECT name, config FROM jals WHERE id = $1', [jalDestino]);
    expect(jal.name).toBe('JAL de prueba del traslado');
    expect(jal.config.codigo_dependencia).toBe(A.codigo);
    expect(jal.config.traslado.solo_lectura).toBe(false);
    expect(jal.config.traslado.importado.paquete_id).toBe(r.paquete_id);
    expect(jal.config.drive_backup).toBeUndefined();

    const copias = await enDestino("SELECT COUNT(*)::int AS n FROM document_copies WHERE destination = 'drive' AND status = 'pendiente'");
    expect(copias[0].n).toBe(6); // irán a Drive cuando se conecte
    const tipos = await enDestino('SELECT name FROM doc_types WHERE jal_id = $1', [jalDestino]);
    expect(tipos.map((t) => t.name)).toEqual(['Certificado del traslado']);
  }, 60000);

  it('un Gestor que ya está en uso no recibe el paquete', () => {
    expect(() => cli(destinoUrl, 'importar', '--admin', admin.email, '--archivo', path.join(tmp, 'p2.gjal'), '--ensayo')).toThrow(/ya tiene 3 documento/);
  }, 60000);

  it('de vuelta al origen: el destino se cierra y el origen recibe lo nuevo sin perder nada', async () => {
    // Un documento hecho en el destino mientras era el oficial
    await enDestino(`INSERT INTO radicado_counters (jal_id, year, tipo_tramite, last_value, created_at, updated_at)
      SELECT jal_id, year, tipo_tramite, last_value + 1, NOW(), NOW() FROM radicado_counters WHERE jal_id = $1
      ON CONFLICT (jal_id, year, tipo_tramite) DO UPDATE SET last_value = EXCLUDED.last_value`, [h.JAL_ID]);
    const [ult] = await enDestino('SELECT * FROM documents WHERE jal_id = $1 ORDER BY numero_radicado DESC LIMIT 1', [h.JAL_ID]);
    const nuevoRadicado = ult.numero_radicado.replace(/\d{6}$/, (n) => String(Number(n) + 1).padStart(6, '0'));
    await enDestino(`INSERT INTO documents (id, jal_id, user_id, doc_type_id, doc_type_name, beneficiary_name, beneficiary_id, metadata, sync_status, created_at, updated_at, reviewed, tipo_tramite, numero_radicado)
      VALUES ($1, $2, $3, $4, 'Certificado del traslado', 'Hecho en el destino', '123', '{}', 'synced', NOW(), NOW(), false, 'salida', $5)`,
    [uuidv4(), h.JAL_ID, ult.user_id, ult.doc_type_id, nuevoRadicado]);

    const vuelta = cli(destinoUrl, 'exportar', '--admin', admin.email, '--archivo', path.join(tmp, 'p3.gjal'));
    expect(vuelta.conteos.documents).toBe(4);
    const [jalDestino] = await enDestino('SELECT config FROM jals WHERE id = $1', [h.JAL_ID]);
    expect(jalDestino.config.traslado.solo_lectura).toBe(true);

    // El origen sigue cerrado desde su exportación; recibe el paquete porque trae todo lo suyo
    const r = cli(process.env.DATABASE_URL, 'importar', '--admin', admin.email, '--archivo', path.join(tmp, 'p3.gjal'), '--confirmar');
    expect(r.reemplazo).toBe(3);
    expect(r.ultimo_radicado).toBe(nuevoRadicado);
    const jalA = await models.Jal.findByPk(A.id);
    expect(jalA.config.traslado.solo_lectura).toBe(false);
    expect(await models.Document.count({ where: { jal_id: A.id } })).toBe(4);
  }, 90000);

  it('un paquete viejo no puede pisar un Gestor que va más adelante', () => {
    // p2 tiene 3 documentos; el origen ya tiene 4 (y está abierto)
    expect(() => cli(process.env.DATABASE_URL, 'importar', '--admin', admin.email, '--archivo', path.join(tmp, 'p2.gjal'), '--ensayo')).toThrow(/ya tiene 4 documento/);
  }, 60000);
});
