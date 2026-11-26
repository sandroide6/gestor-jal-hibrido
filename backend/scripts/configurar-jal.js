'use strict';
// Configura una JAL (datos institucionales, tipos de documento y usuarios) a partir de un
// archivo JSON privado, sin tocar el código. Sirve para dejar lista la instalación de la
// JAL actual y para replicar el aplicativo en otra JAL.
//
//   node scripts/configurar-jal.js --archivo <config.json>
//       Solo muestra el plan y revisa las plantillas. No cambia nada.
//   node scripts/configurar-jal.js --archivo <config.json> --aplicar [--respaldo <carpeta>]
//       Guarda antes un respaldo JSON de las filas que va a tocar, aplica todo en una sola
//       transacción y escribe las contraseñas temporales de los usuarios nuevos en un
//       archivo privado (permisos 600) dentro de la carpeta de respaldo.
//
// Reglas: nunca borra nada, nunca cambia la contraseña de un usuario existente, no crea
// tipos de documento y no deja la JAL sin administrador. El archivo de configuración real
// tiene datos personales: NO se sube a Git (config-jal/*.json está en .gitignore salvo
// el ejemplo). Guía: docs/14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { Op } = require('sequelize');
const cj = require('../src/utils/configuracionJal');

const TEMPLATES_ROOT = path.resolve(process.env.TEMPLATES_PATH || path.join(__dirname, '..', 'plantillas'));

function argumentos(argv) {
  const a = { aplicar: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--archivo') a.archivo = argv[++i];
    else if (argv[i] === '--respaldo') a.respaldo = argv[++i];
    else if (argv[i] === '--aplicar') a.aplicar = true;
    else throw new Error(`Opción desconocida: ${argv[i]}`);
  }
  if (!a.archivo) throw new Error('Uso: configurar-jal.js --archivo <config.json> [--aplicar] [--respaldo <carpeta>]');
  return a;
}

// Contraseña temporal aleatoria: el usuario debe cambiarla al primer ingreso
// (must_change_password). No se imprime en pantalla.
function contrasenaTemporal() {
  return `Jal-${crypto.randomBytes(9).toString('base64url')}`;
}

function sinSecretos(u) {
  const { password_hash, totp_secret, signature_data, ...resto } = u; // eslint-disable-line no-unused-vars
  return { ...resto, tiene_firma: !!(signature_data || u.signature_path), tiene_totp_secret: !!totp_secret };
}

async function cargarEstado(models, jalId) {
  const { Jal, DocType, User } = models;
  const jal = await Jal.findByPk(jalId);
  if (!jal) throw new Error('La JAL indicada en jal_id no existe en esta base');
  const tipos = await DocType.findAll({ where: { jal_id: jalId } });
  const usuarios = await User.unscoped().findAll({ where: { jal_id: jalId } });
  return {
    jal: jal.get({ plain: true }),
    tipos: tipos.map((t) => t.get({ plain: true })),
    usuarios: usuarios.map((u) => u.get({ plain: true })),
  };
}

function revisarPlantillas(tipos) {
  const filas = [];
  for (const t of tipos.filter((x) => x.active)) {
    let buffer = null;
    let origen = 'sin plantilla (documento generado por el sistema)';
    if (t.template_data) {
      const b64 = t.template_data.includes(',') ? t.template_data.split(',')[1] : t.template_data;
      buffer = Buffer.from(b64, 'base64');
      origen = 'subida desde el panel';
    } else if (t.template_path) {
      const archivo = path.join(TEMPLATES_ROOT, path.basename(t.template_path));
      origen = path.basename(t.template_path);
      if (!fs.existsSync(archivo)) { filas.push({ tipo: t.name, origen, error: 'el archivo no existe en el servidor' }); continue; }
      buffer = fs.readFileSync(archivo);
    }
    if (!buffer) { filas.push({ tipo: t.name, origen }); continue; }
    try {
      filas.push({ tipo: t.name, origen, ...cj.revisarPlantilla(buffer, t.fields || []) });
    } catch (err) {
      filas.push({ tipo: t.name, origen, error: `no se pudo leer: ${err.message}` });
    }
  }
  return filas;
}

function imprimirPlan(plan, revision) {
  const out = [];
  out.push('── Datos de la JAL');
  out.push(plan.jal ? `   cambia: ${Object.keys(plan.jal).join(', ')}${plan.jal.config ? ` (config: ${JSON.stringify(plan.jal.config.institucion || {})}, código ${plan.jal.config.codigo_dependencia ?? '—'})` : ''}` : '   sin cambios');
  out.push('── Tipos de documento');
  if (!plan.tipos.length) out.push('   sin cambios');
  for (const t of plan.tipos) out.push(`   «${t.nombre}»: ${JSON.stringify(t.cambios)}`);
  out.push('── Usuarios');
  if (!plan.usuarios.length) out.push('   sin cambios');
  for (const u of plan.usuarios) {
    const detalle = u.accion === 'crear'
      ? `rol ${u.datos.role}${u.datos.cargo_titulo ? `, cargo «${u.datos.cargo_titulo}»` : ''}${u.datos.active ? '' : ', inactivo'}`
      : Object.keys(u.cambios).map((k) => `${k}${k === 'name' ? '' : `=${u.cambios[k]}`}`).join(', ');
    out.push(`   ${u.accion} ${cj.enmascararCorreo(u.correo)}: ${detalle}`);
  }
  out.push('── Plantillas de los tipos activos');
  for (const r of revision) {
    if (r.error) { out.push(`   ✗ «${r.tipo}» (${r.origen}): ${r.error}`); continue; }
    if (!r.etiquetas) { out.push(`   · «${r.tipo}»: ${r.origen}`); continue; }
    const marca = r.faltantes.length ? '✗' : '✓';
    out.push(`   ${marca} «${r.tipo}» (${r.origen}): ${r.etiquetas.length} variables`
      + (r.faltantes.length ? `; FALTAN en el formulario: ${r.faltantes.join(', ')}` : '')
      + (r.sinUso.length ? `; el formulario pide y la plantilla no imprime: ${r.sinUso.join(', ')}` : '')
      + (r.imprimeRadicado ? '' : '; no imprime {numero_radicado}'));
  }
  for (const a of plan.advertencias) out.push(`   ! ${a}`);
  for (const e of plan.errores) out.push(`   ERROR: ${e}`);
  return out.join('\n');
}

async function aplicar(models, config, estado, plan, carpeta) {
  const { sequelize, Jal, DocType, User, AuditLog } = models;
  const { hashPassword } = require('../src/services/authService');
  const { tempPasswordExpiry } = require('../src/services/usersService');
  fs.mkdirSync(carpeta, { recursive: true, mode: 0o700 });
  const sello = new Date().toISOString().replace(/[:.]/g, '-');

  // 1. Respaldo de lo que se va a tocar (sin contraseñas, secretos ni firmas)
  const respaldo = {
    creado: new Date().toISOString(),
    jal: estado.jal,
    tipos: estado.tipos.map(({ template_data, ...t }) => ({ ...t, template_data_md5: template_data ? crypto.createHash('md5').update(template_data).digest('hex') : null })),
    usuarios: estado.usuarios.map(sinSecretos),
  };
  const archivoRespaldo = path.join(carpeta, `respaldo-antes-de-configurar-${sello}.json`);
  fs.writeFileSync(archivoRespaldo, JSON.stringify(respaldo, null, 2), { mode: 0o600 });

  // 2. Cambios en una sola transacción
  const credenciales = [];
  await sequelize.transaction(async (t) => {
    if (plan.jal) await Jal.update(plan.jal, { where: { id: config.jal_id }, transaction: t });
    for (const tipo of plan.tipos) {
      await DocType.update(tipo.cambios, { where: { id: tipo.id, jal_id: config.jal_id }, transaction: t });
    }
    for (const u of plan.usuarios) {
      if (u.accion === 'crear') {
        const clave = contrasenaTemporal();
        await User.create({
          id: uuidv4(), jal_id: config.jal_id, ...u.datos,
          password_hash: await hashPassword(clave), must_change_password: true,
          temp_password_expires_at: tempPasswordExpiry(),
        }, { transaction: t });
        credenciales.push(`${u.datos.name}\t${u.datos.email}\t${u.datos.role}\t${clave}`);
      } else {
        const cambios = { ...u.cambios };
        // Igual que usersController.update: un cambio de rol o una desactivación cierra
        // las sesiones abiertas de esa persona.
        if (cambios.role !== undefined || cambios.active === false) cambios.tokens_invalid_before = new Date();
        await User.update(cambios, { where: { id: u.id, jal_id: config.jal_id }, transaction: t });
      }
    }
    await AuditLog.create({
      user_id: null,
      action: 'jal.config.script',
      resource: `jals/${config.jal_id}`,
      result: 'success',
      metadata: {
        jal: plan.jal ? Object.keys(plan.jal) : [],
        tipos: plan.tipos.map((x) => ({ id: x.id, cambios: Object.keys(x.cambios) })),
        usuarios: plan.usuarios.map((x) => ({ accion: x.accion, id: x.id || null, cambios: Object.keys(x.cambios || x.datos) })),
      },
    }, { transaction: t });
  });

  let archivoCredenciales = null;
  if (credenciales.length) {
    archivoCredenciales = path.join(carpeta, `contrasenas-temporales-${sello}.txt`);
    fs.writeFileSync(archivoCredenciales,
      '# Entregar a cada persona por un canal privado y borrar este archivo después.\n'
      + '# Cada contraseña sirve una sola vez: el sistema obliga a cambiarla al entrar.\n'
      + `nombre\tcorreo\trol\tcontraseña temporal\n${credenciales.join('\n')}\n`, { mode: 0o600 });
  }
  return { archivoRespaldo, archivoCredenciales };
}

async function main() {
  const args = argumentos(process.argv.slice(2));
  const config = cj.validarConfiguracion(JSON.parse(fs.readFileSync(args.archivo, 'utf8').replace(/^\uFEFF/, '')));
  const models = require('../src/models');
  try {
    const estado = await cargarEstado(models, config.jal_id);
    const otros = await models.User.unscoped().findAll({
      where: { jal_id: { [Op.ne]: config.jal_id } }, attributes: ['email'], paranoid: false,
    });
    const plantillasDisponibles = fs.existsSync(TEMPLATES_ROOT)
      ? fs.readdirSync(TEMPLATES_ROOT).filter((f) => f.endsWith('.docx')) : [];
    const otrasJal = await models.Jal.findAll({ where: { id: { [Op.ne]: config.jal_id } }, attributes: ['config'] });
    const plan = cj.planificar(config, estado, {
      plantillasDisponibles,
      usuariosOtrasJal: otros.map((u) => u.email.toLowerCase()),
      codigosOtrasJal: otrasJal.map((j) => j.config?.codigo_dependencia).filter(Boolean),
    });

    // La revisión de plantillas se hace sobre el estado como quedaría tras aplicar
    const tiposFinales = estado.tipos.map((t) => ({ ...t, ...(plan.tipos.find((p) => p.id === t.id)?.cambios || {}) }));
    console.log(imprimirPlan(plan, revisarPlantillas(tiposFinales)));

    if (plan.errores.length) { process.exitCode = 1; console.log('\nNo se aplicó nada: corrija los errores.'); return; }
    if (!args.aplicar) { console.log('\nModo revisión: no se cambió nada. Agregue --aplicar para aplicar.'); return; }

    const carpeta = path.resolve(args.respaldo || path.join(process.cwd(), 'respaldos-configuracion'));
    const r = await aplicar(models, config, estado, plan, carpeta);
    console.log(`\nAplicado. Respaldo previo: ${r.archivoRespaldo}`);
    if (r.archivoCredenciales) console.log(`Contraseñas temporales (privado): ${r.archivoCredenciales}`);
  } finally {
    await models.sequelize.close();
  }
}

if (require.main === module) {
  main().catch((err) => { console.error(err.message); process.exit(1); });
}

module.exports = { main };
