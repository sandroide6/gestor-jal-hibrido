'use strict';
// Lógica pura (sin base de datos) de scripts/configurar-jal.js: valida el archivo de
// configuración de una JAL, calcula el plan de cambios contra el estado actual y revisa
// que cada plantilla .docx solo use variables que el sistema sabe llenar.
// Ver docs/14_CONFIGURACION_INSTITUCIONAL/CONFIGURACION_INSTITUCIONAL.md.
const Joi = require('joi');
const PizZip = require('pizzip');
const { ROLES, TIPOS_TRAMITE } = require('../config/constants');
const { institucion } = require('../validations/jalConfig');
const { INSTITUCION_KEYS, VARIABLES_AUTOMATICAS } = require('./institucion');


const esquema = Joi.object({
  jal_id: Joi.string().uuid().required(),
  jal: Joi.object({
    nombre: Joi.string().min(2).max(200).optional(),
    codigo_dependencia: Joi.string().max(20).pattern(/^[a-zA-Z0-9]*$/).allow('', null).optional(),
    logo_url: Joi.string().uri({ scheme: ['https'] }).max(500).allow('', null).optional(),
    institucion: institucion.optional(),
  }).optional(),
  tipos_documento: Joi.array().items(Joi.object({
    id: Joi.string().uuid().optional(),
    nombre_actual: Joi.string().max(200).optional(),
    nombre: Joi.string().min(2).max(200).optional(),
    activo: Joi.boolean().optional(),
    tipo_tramite: Joi.string().valid(...TIPOS_TRAMITE).optional(),
    plantilla: Joi.string().max(200).pattern(/^[^/\\]+\.docx$/).allow(null).optional(),
    nota: Joi.string().max(500).optional(),
  }).or('id', 'nombre_actual')).default([]),
  usuarios: Joi.array().items(Joi.object({
    nombre: Joi.string().min(2).max(200).required(),
    correo: Joi.string().email().max(254).required(),
    rol: Joi.string().valid(...ROLES).required(),
    cargo: Joi.string().trim().max(200).allow('', null).optional(),
    activo: Joi.boolean().default(true),
    nota: Joi.string().max(500).optional(),
  })).default([]),
  // Comentarios libres del archivo y registros que quedan pendientes (se ignoran)
  _leeme: Joi.any().optional(),
  _pendientes: Joi.any().optional(),
});

function validarConfiguracion(obj) {
  const { error, value } = esquema.validate(obj, { abortEarly: false });
  if (error) {
    throw new Error(`Archivo de configuración inválido:\n- ${error.details.map((d) => d.message).join('\n- ')}`);
  }
  const correos = value.usuarios.map((u) => u.correo.toLowerCase());
  const repetidos = correos.filter((c, i) => correos.indexOf(c) !== i);
  if (repetidos.length) throw new Error(`Correos repetidos en el archivo: ${[...new Set(repetidos)].map(enmascararCorreo).join(', ')}`);
  return value;
}

// a***@d***.com: la salida del script puede quedar en una terminal o un registro.
function enmascararCorreo(correo) {
  const [u, d = ''] = String(correo).split('@');
  const [dom, ...resto] = d.split('.');
  return `${u.slice(0, 1)}***@${dom.slice(0, 1)}***${resto.length ? '.' + resto.join('.') : ''}`;
}

const limpio = (v) => (v === undefined ? undefined : (v === null ? null : String(v).trim() || null));

/**
 * Calcula los cambios sin aplicarlos.
 * estado = { jal, tipos: [{ id, name, active, tipo_tramite, template_path, template_data? }],
 *            usuarios: [{ id, jal_id, name, email, role, active, cargo_titulo }] }
 * usuariosOtrasJal: correos (en minúscula) que ya existen en otra JAL.
 */
function planificar(config, estado, { plantillasDisponibles = [], usuariosOtrasJal = [], codigosOtrasJal = [] } = {}) {
  const plan = { jal: null, tipos: [], usuarios: [], advertencias: [], errores: [] };

  // ── JAL ──
  if (config.jal) {
    const j = config.jal;
    const cambios = {};
    if (j.nombre && j.nombre !== estado.jal.name) cambios.name = j.nombre;
    if ('logo_url' in j && (j.logo_url || null) !== (estado.jal.logo_url || null)) cambios.logo_url = j.logo_url || null;
    const cfg = { ...(estado.jal.config || {}) };
    let cfgCambio = false;
    if ('codigo_dependencia' in j && (j.codigo_dependencia || null) !== (cfg.codigo_dependencia || null)) {
      cfg.codigo_dependencia = j.codigo_dependencia || null;
      cfgCambio = true;
    }
    if (j.institucion) {
      const inst = { ...(cfg.institucion || {}) };
      for (const k of INSTITUCION_KEYS) {
        if (k in j.institucion && (limpio(j.institucion[k]) || null) !== (inst[k] || null)) {
          inst[k] = limpio(j.institucion[k]);
          cfgCambio = true;
        }
      }
      cfg.institucion = inst;
    }
    if (cfgCambio) cambios.config = cfg;
    if (cfg.codigo_dependencia) cfg.codigo_dependencia = String(cfg.codigo_dependencia).toUpperCase();
    if (cfg.codigo_dependencia && codigosOtrasJal.map((c) => String(c).toUpperCase()).includes(cfg.codigo_dependencia)) {
      plan.errores.push(`El código de dependencia ${cfg.codigo_dependencia} ya lo usa otra JAL de esta base: los radicados se confundirían.`);
    }
    if (Object.keys(cambios).length) plan.jal = cambios;
  }

  const codigoFinal = (plan.jal?.config?.codigo_dependencia ?? estado.jal.config?.codigo_dependencia) || null;
  if (!codigoFinal) {
    plan.advertencias.push('La JAL no tiene código de dependencia propio: los radicados saldrán con «JAL» (AÑO-JAL-SAL-000001). Para replicar en otra comuna, use uno propio, por ejemplo JALC12.');
  }

  // ── Tipos de documento ──
  for (const t of config.tipos_documento) {
    const actual = estado.tipos.find((x) => (t.id && x.id === t.id) || (!t.id && x.name === t.nombre_actual));
    const ref = t.id || t.nombre_actual;
    if (!actual) {
      plan.errores.push(`Tipo de documento «${ref}» no existe en esta JAL (el script no crea tipos: créelo desde «Tipos de documento»).`);
      continue;
    }
    const cambios = {};
    if (t.nombre && t.nombre !== actual.name) {
      if (estado.tipos.some((x) => x.id !== actual.id && x.name === t.nombre)) {
        plan.errores.push(`Ya existe otro tipo llamado «${t.nombre}».`);
        continue;
      }
      cambios.name = t.nombre;
    }
    if (t.activo !== undefined && t.activo !== actual.active) cambios.active = t.activo;
    if (t.tipo_tramite && t.tipo_tramite !== actual.tipo_tramite) cambios.tipo_tramite = t.tipo_tramite;
    if ('plantilla' in t) {
      const nueva = t.plantilla ? `plantillas/${t.plantilla}` : null;
      if (t.plantilla && !plantillasDisponibles.includes(t.plantilla)) {
        plan.errores.push(`La plantilla «${t.plantilla}» no está en la carpeta de plantillas del servidor.`);
        continue;
      }
      if (nueva !== (actual.template_path || null)) cambios.template_path = nueva;
      if (actual.template_data) {
        plan.advertencias.push(`«${actual.name}» tiene una plantilla subida desde el panel: esa tiene prioridad sobre «${t.plantilla}».`);
      }
    }
    if (Object.keys(cambios).length) plan.tipos.push({ id: actual.id, nombre: actual.name, cambios });
  }

  // ── Usuarios ──
  const porCorreo = new Map(estado.usuarios.map((u) => [u.email.toLowerCase(), u]));
  for (const u of config.usuarios) {
    const correo = u.correo.toLowerCase();
    if (usuariosOtrasJal.includes(correo)) {
      plan.errores.push(`El correo ${enmascararCorreo(correo)} ya pertenece a otra JAL.`);
      continue;
    }
    const actual = porCorreo.get(correo);
    const cargo = limpio(u.cargo);
    if (!actual) {
      plan.usuarios.push({ accion: 'crear', correo, datos: { name: u.nombre.trim(), email: correo, role: u.rol, active: u.activo, cargo_titulo: cargo ?? null } });
      continue;
    }
    const cambios = {};
    if (u.nombre.trim() !== actual.name) cambios.name = u.nombre.trim();
    if (u.rol !== actual.role) cambios.role = u.rol;
    if (u.activo !== actual.active) cambios.active = u.activo;
    if (cargo !== undefined && (cargo || null) !== (actual.cargo_titulo || null)) cambios.cargo_titulo = cargo;
    if (Object.keys(cambios).length) plan.usuarios.push({ accion: 'actualizar', id: actual.id, correo, cambios });
  }
  const listados = new Set(config.usuarios.map((u) => u.correo.toLowerCase()));
  for (const u of estado.usuarios) {
    if (u.active && !listados.has(u.email.toLowerCase())) {
      plan.advertencias.push(`El usuario activo ${enmascararCorreo(u.email)} (${u.role}) no está en el archivo: el script no lo cambia; revíselo a mano.`);
    }
  }

  // Nunca dejar la JAL sin administrador activo (misma regla que usersController.update)
  const adminsFinales = estado.usuarios.filter((u) => {
    const c = plan.usuarios.find((p) => p.id === u.id);
    const role = c?.cambios.role ?? u.role;
    const active = c?.cambios.active ?? u.active;
    return role === 'administrador' && active;
  }).length + plan.usuarios.filter((p) => p.accion === 'crear' && p.datos.role === 'administrador' && p.datos.active).length;
  if (adminsFinales < 1) plan.errores.push('La JAL quedaría sin ningún administrador activo.');

  return plan;
}

// ── Revisión de plantillas ───────────────────────────────

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Etiquetas {variable} del cuerpo, encabezados y pies de un .docx (las que Word parte en
// varios fragmentos se unen al leer el texto completo de cada parte).
function etiquetasDePlantilla(buffer) {
  const zip = new PizZip(buffer);
  const etiquetas = new Set();
  for (const nombre of Object.keys(zip.files)) {
    if (!/^word\/(document|header\d*|footer\d*)\.xml$/.test(nombre)) continue;
    const texto = zip.file(nombre).asText().replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '');
    for (const m of texto.matchAll(/\{([%#/^]?)([^{}\n]{1,60})\}/g)) etiquetas.add(m[2].trim());
  }
  return [...etiquetas].sort();
}

/**
 * Compara las etiquetas de la plantilla con los campos del tipo y las variables
 * automáticas. faltantes = harán fallar la generación (error 422); sinUso = campos que
 * el formulario pide pero la plantilla no imprime.
 */
function revisarPlantilla(buffer, fields = []) {
  const etiquetas = etiquetasDePlantilla(buffer);
  const conocidas = new Set([...fields.map((f) => norm(f.name)), ...VARIABLES_AUTOMATICAS.map(norm)]);
  const usadas = new Set(etiquetas.map(norm));
  return {
    etiquetas,
    faltantes: etiquetas.filter((e) => !conocidas.has(norm(e))),
    sinUso: fields.map((f) => f.name).filter((n) => !usadas.has(norm(n))),
    imprimeRadicado: usadas.has('numero_radicado'),
  };
}

module.exports = {
  VARIABLES_AUTOMATICAS,
  validarConfiguracion,
  planificar,
  enmascararCorreo,
  etiquetasDePlantilla,
  revisarPlantilla,
};
