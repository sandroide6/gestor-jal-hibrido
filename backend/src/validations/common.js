'use strict';
const Joi = require('joi');

// Acepta cualquier versión de UUID (los seeders usan versión 0)
const uuidParam = Joi.object({
  id: Joi.string().uuid().required(),
});

// Contraseña nueva (auditoría 2026-11-26, B-7): mínimo 10 caracteres y no una de las más
// usadas ni la de ejemplo del seeder de desarrollo.
const COMUNES = new Set([
  'admin1234!', '1234567890', '12345678910', 'contraseña', 'contrasena', 'contraseña1',
  'password123', 'password1234', 'qwertyuiop', 'medellin123', 'colombia123', 'jal1234567',
  'gestorjal123', 'administrador', 'abc1234567', '0123456789', '1111111111', 'aaaaaaaaaa',
]);
const newPassword = () => Joi.string().min(10).max(128)
  .custom((v, helpers) => (COMUNES.has(v.toLowerCase()) ? helpers.error('password.common') : v))
  .messages({
    'string.min': 'La contraseña debe tener al menos 10 caracteres.',
    'password.common': 'Esa contraseña es demasiado común. Elige otra.',
  });

module.exports = { uuidParam, newPassword };
