'use strict';
const { fromTrustedProxy } = require('../utils/request');

// Auditoría 2026-11-26 (A-2): el backend de Render también responde en su dirección
// propia (*.onrender.com). Quien llamaba ahí, sin pasar por Cloudflare Pages, podía mandar
// un X-Forwarded-For inventado y saltarse los límites de intentos de ingreso y de
// verificación en dos pasos. Con PROXY_SHARED_SECRET definido, en producción solo se
// atiende lo que llega firmado por el proxy de Pages.
//
// Quedan abiertos: el chequeo de salud de Render (no lleva la firma), la API del programa
// de respaldo del equipo, que se autentica con su propia credencial, y el regreso de Google
// al conectar Drive, que llega a la dirección de Render y lo protege su `state` firmado.
const OPEN_PATHS = [
  /^\/health\/live\/?$/,
  /^\/v1\/backup\/agent(\/|$)/,
  /^\/v1\/backup\/drive\/callback\/?$/,
];

module.exports = function requireProxy(req, res, next) {
  if (process.env.NODE_ENV !== 'production' || !process.env.PROXY_SHARED_SECRET) return next();
  if (OPEN_PATHS.some((re) => re.test(req.path)) || fromTrustedProxy(req)) return next();
  return res.status(403).json({
    error: true,
    code: 'FORBIDDEN',
    message: 'Use la dirección oficial del Gestor JAL.',
  });
};
