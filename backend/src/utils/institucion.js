'use strict';

// Datos institucionales de una JAL guardados en jals.config.institucion. Se exponen en
// «Configuración» y como variables {jal_*} de las plantillas, para que ninguna JAL dependa
// de textos fijos en el código (ver docs/14_CONFIGURACION_INSTITUCIONAL).
const INSTITUCION_KEYS = ['nombre_corto', 'ciudad', 'direccion', 'telefono', 'correo', 'sitio_web'];

// La ciudad es lo único que el código usaba fijo («Medellín, <fecha>»); se conserva como
// valor por defecto para no cambiar los documentos de la JAL actual.
const CIUDAD_POR_DEFECTO = 'Medellín';

// Variables que documentService llena solo, sin que el tipo de documento las pida. Las
// usan la revisión de plantillas del panel y scripts/configurar-jal.js.
const VARIABLES_AUTOMATICAS = [
  'beneficiary_name', 'beneficiary_id', 'jal_name', 'doc_type_name', 'fecha_expedicion',
  'nombre_encargado', 'cargo', 'firma_img', 'numero_radicado', 'fecha_hora_radicado',
  'jal_nombre_corto', 'jal_ciudad', 'jal_direccion', 'jal_telefono', 'jal_correo', 'jal_sitio_web',
];

// Siempre devuelve todas las claves (vacías si no se han configurado).
function institucionDe(jal) {
  const guardada = (jal && jal.config && jal.config.institucion) || {};
  return Object.fromEntries(INSTITUCION_KEYS.map((k) => [k, guardada[k] || '']));
}

// Variables para las plantillas: {jal_ciudad}, {jal_direccion}, {jal_telefono}, ...
function variablesInstitucionales(jal) {
  const inst = institucionDe(jal);
  return {
    jal_nombre_corto: inst.nombre_corto || (jal && jal.name) || '',
    jal_ciudad:       inst.ciudad || CIUDAD_POR_DEFECTO,
    jal_direccion:    inst.direccion,
    jal_telefono:     inst.telefono,
    jal_correo:       inst.correo,
    jal_sitio_web:    inst.sitio_web,
  };
}

module.exports = { INSTITUCION_KEYS, VARIABLES_AUTOMATICAS, CIUDAD_POR_DEFECTO, institucionDe, variablesInstitucionales };
