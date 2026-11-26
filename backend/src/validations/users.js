'use strict';
const Joi = require('joi');
const { ROLES } = require('../config/constants');
const { newPassword } = require('./common');

const list = Joi.object({
  page:  Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(200).default(50),
});

const create = Joi.object({
  name:     Joi.string().min(2).max(200).required(),
  email:    Joi.string().email().max(254).required(),
  password: newPassword().required(),
  role:     Joi.string().valid(...ROLES).required(),
  cargo_titulo: Joi.string().trim().max(200).allow('', null).optional(),
});

const update = Joi.object({
  name:   Joi.string().min(2).max(200).optional(),
  email:  Joi.string().email().max(254).optional(),
  role:   Joi.string().valid(...ROLES).optional(),
  active: Joi.boolean().optional(),
  // Cargo que sale debajo de la firma ({cargo}); el administrador lo deja listo al crear
  // la cuenta para que el documento no salga con el cargo genérico del rol.
  cargo_titulo: Joi.string().trim().max(200).allow('', null).optional(),
  // Nueva contraseña temporal puesta por el administrador (auditoría 2026-11-26, M-1):
  // la persona debe cambiarla al entrar y vence en 72 horas.
  password: newPassword().optional(),
}).min(1);

const updateMe = Joi.object({
  name:         Joi.string().min(2).max(200).optional(),
  email:        Joi.string().email().max(254).optional(),
  cargo_titulo: Joi.string().max(200).allow('', null).optional(),
  // Obligatoria solo si el correo cambia (lo comprueba el controlador): el correo también
  // decide con qué cuenta de Google se entra (auditoría 2026-11-26, A-1).
  current_password: Joi.string().min(1).max(128).optional(),
}).min(1);

module.exports = { list, create, update, updateMe };
