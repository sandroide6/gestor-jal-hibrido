'use strict';
const crypto = require('crypto');

// true si la petición pasó por el proxy de Cloudflare Pages (frontend/cloudflare/proxy.js),
// que la firma con PROXY_SHARED_SECRET. Comparación en tiempo constante.
function fromTrustedProxy(req) {
  const secret = process.env.PROXY_SHARED_SECRET;
  const given = req.headers?.['x-gestor-proxy'];
  if (!secret || typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// IP del cliente para la auditoría: la misma que usan los límites de peticiones (req.ip,
// calculada por Express con TRUST_PROXY_HOPS). Antes se tomaba el PRIMER valor de
// X-Forwarded-For, que cualquiera que llamara directo al backend podía inventar
// (auditoría 2026-11-26, A-2).
function getIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

module.exports = { getIp, fromTrustedProxy };
