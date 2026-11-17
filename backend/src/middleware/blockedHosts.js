'use strict';
// Direcciones retiradas que todavía reenvían al backend (revisión del 17/11/2026).
//
// El proyecto de Vercel se borró, pero gestor-jal-frontend-navy.vercel.app sigue viva en
// otra cuenta y reenvía /v1 a Render con X-Forwarded-Host de Vercel. Como isSameOrigin()
// acepta un Origin igual a ese host, quitarla de ALLOWED_ORIGINS no basta: la petición
// parece del mismo sitio. Aquí se rechaza cualquier petición que llegue por esos hosts.
// BLOCKED_HOSTS (separados por coma) reemplaza la lista por defecto; vacío la desactiva.

const DEFAULT_BLOCKED = 'gestor-jal-frontend-navy.vercel.app';

function parseHosts(value) {
  return String(value)
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

function hostOf(value) {
  if (!value) return null;
  try {
    return new URL(value).host.toLowerCase();
  } catch {
    return String(value).split(',')[0].trim().toLowerCase() || null;
  }
}

function blockedHosts(env = process.env) {
  const list = parseHosts(env.BLOCKED_HOSTS === undefined ? DEFAULT_BLOCKED : env.BLOCKED_HOSTS);
  return function blockRetiredHosts(req, res, next) {
    if (list.length === 0) return next();
    const candidates = [
      hostOf(req.headers['x-forwarded-host']),
      hostOf(req.headers.origin),
      hostOf(req.headers.referer),
    ];
    if (candidates.some((h) => h && list.includes(h))) {
      return res.status(403).json({
        error: true,
        code: 'HOST_RETIRADO',
        message: 'Esta dirección ya no se usa. Entra por https://gestor-jal.pages.dev',
      });
    }
    return next();
  };
}

module.exports = { blockedHosts, DEFAULT_BLOCKED };
