'use strict';
const Joi = require('joi');

const totpToken = Joi.object({
  token: Joi.string().length(6).pattern(/^\d+$/).required(),
  current_password: Joi.string().min(1).max(128).optional(),
});

// Generar el código QR pide la contraseña (auditoría 2026-11-26, M-5)
const setup = Joi.object({
  current_password: Joi.string().min(1).max(128).required(),
});

const validate2fa = Joi.object({
  tempToken: Joi.string().required(),
  token:     Joi.string().length(6).pattern(/^\d+$/).required(),
});

module.exports = { totpToken, validate2fa, setup };
