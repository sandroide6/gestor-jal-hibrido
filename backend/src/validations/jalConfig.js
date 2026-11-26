'use strict';
const Joi = require('joi');

// Datos institucionales que llenan las variables {jal_*} de las plantillas y el texto
// de los documentos sin plantilla. Todos opcionales: cada JAL los completa desde
// «Configuración» o con scripts/configurar-jal.js (ver docs/14_CONFIGURACION_INSTITUCIONAL).
const texto = (max) => Joi.string().trim().max(max).allow('', null).optional();
const institucion = Joi.object({
  nombre_corto: texto(100),
  ciudad:       texto(100),
  direccion:    texto(200),
  telefono:     texto(100),
  correo:       Joi.string().trim().email().max(254).allow('', null).optional(),
  sitio_web:    Joi.string().trim().uri({ scheme: ['http', 'https'] }).max(300).allow('', null).optional(),
});

const update = Joi.object({
  name:              Joi.string().min(2).max(200).optional(),
  logo_url:          Joi.string().uri({ scheme: ['https'] }).max(500).allow('', null).optional()
    .messages({ 'string.uriCustomScheme': 'El enlace del logo debe empezar por https://', 'string.uri': 'El enlace del logo debe empezar por https://' }),
  codigo_dependencia: Joi.string().max(20).pattern(/^[a-zA-Z0-9]*$/).allow('', null).optional(),
  institucion: institucion.optional(),
  features: Joi.object({
    backup:        Joi.boolean().optional(),
    reports:       Joi.boolean().optional(),
    notifications: Joi.boolean().optional(),
    doc_types:     Joi.boolean().optional(),
    audit_logs:    Joi.boolean().optional(),
  }).optional(),
}).min(1);

module.exports = { update, institucion };
