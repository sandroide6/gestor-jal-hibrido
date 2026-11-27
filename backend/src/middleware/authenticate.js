'use strict';
const { verifyToken } = require('../services/authService');
const { User } = require('../models');
const E = require('../config/errorCodes');
const { tokenIssuedBefore } = require('../utils/tokenRevocation');

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// Con must_change_password=true (contraseña inicial o asignada por un administrador)
// solo se permite esto hasta que el usuario elija su propia contraseña.
const ALLOWED_WHILE_PASSWORD_CHANGE = new Set([
  'PATCH /v1/auth/change-password',
  'POST /v1/auth/logout',
  'POST /v1/auth/logout-all',
  'POST /v1/auth/consent',
  'GET /v1/users/me',
]);

const PERMITIDO_EN_SOLO_LECTURA = /^\/v1\/(auth|traslado|notifications)(\/|$)/;

// Prioriza un header Authorization explícito (clientes que gestionan su propio token,
// ej. un futuro cliente móvil o scripts) sobre la cookie httpOnly (flujo normal del
// navegador). Solo la vía cookie está expuesta a CSRF (el navegador la adjunta sola
// en cualquier sitio); un header Authorization armado a mano por el propio cliente no
// lo está.
function extractToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return { token: header.slice(7), fromCookie: false };
  }
  if (req.cookies?.access_token) {
    return { token: req.cookies.access_token, fromCookie: true };
  }
  return { token: null, fromCookie: false };
}

// Patrón "double-submit cookie": login/refresh dejan un csrf_token en una cookie
// LEGIBLE por JS (a diferencia de access_token/refresh_token, httpOnly). El frontend
// debe leerla y reenviarla como header X-CSRF-Token en cada mutación. Un sitio
// atacante puede lograr que el navegador de la víctima mande las cookies httpOnly
// automáticamente, pero no puede leer csrf_token de este origen para reenviarla como
// header — sin igualdad cookie=header, se rechaza.
function csrfValid(req) {
  const cookieToken = req.cookies?.csrf_token;
  const headerToken = req.headers['x-csrf-token'];
  return !!cookieToken && !!headerToken && cookieToken === headerToken;
}

async function authenticate(req, res, next) {
  const { token, fromCookie } = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: true, code: E.UNAUTHENTICATED, message: 'Token de acceso requerido' });
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (err) {
    const expired = err.name === 'TokenExpiredError';
    return res.status(401).json({
      error: true,
      code: expired ? E.AUTH_TOKEN_EXPIRED : E.AUTH_TOKEN_INVALID,
      message: expired ? 'Token expirado' : 'Token inválido',
    });
  }

  // Solo los access tokens carecen de `type`. Un refresh token o, peor, el token
  // temporal '2fa_pending' (emitido tras la contraseña pero ANTES del código TOTP) no
  // deben servir como sesión: permitirían saltarse el segundo factor.
  if (payload.type) {
    return res.status(401).json({ error: true, code: E.AUTH_TOKEN_INVALID, message: 'Token inválido' });
  }

  if (fromCookie && MUTATING_METHODS.has(req.method) && !csrfValid(req)) {
    return res.status(403).json({ error: true, code: E.FORBIDDEN, message: 'Token CSRF inválido o ausente' });
  }

  // Verificar que el usuario sigue activo y el token no fue invalidado
  try {
    const user = await User.findByPk(payload.sub, {
      attributes: ['id', 'jal_id', 'active', 'tokens_invalid_before', 'must_change_password'],
    });

    if (!user || !user.active) {
      return res.status(401).json({ error: true, code: E.UNAUTHENTICATED, message: 'Usuario inactivo o no encontrado' });
    }

    // Token emitido antes de la fecha de invalidación → rechazar
    if (user.tokens_invalid_before) {
      // iat va en segundos enteros (JWT): se compara en segundos. Comparar en
      // milisegundos revocaba también los tokens emitidos en el MISMO segundo que el
      // cambio, como los que se reemiten justo al cambiar la contraseña.
      if (tokenIssuedBefore(payload, user.tokens_invalid_before)) {
        return res.status(401).json({ error: true, code: E.AUTH_TOKEN_REVOKED, message: 'Sesión expirada. Inicie sesión nuevamente.' });
      }
    }

    // JAL trasladada a otro Gestor: aquí solo se consulta (trasladoService). Se permite
    // salir, cambiar la propia contraseña y la pantalla de traslado (reabrir, volver a
    // descargar el paquete).
    if (MUTATING_METHODS.has(req.method) && user.jal_id && !PERMITIDO_EN_SOLO_LECTURA.test(req.baseUrl + req.path)) {
      const traslado = require('../services/trasladoService');
      const cerrada = await traslado.estaEnSoloLectura(user.jal_id);
      if (cerrada) {
        const e = traslado.errorSoloLectura(cerrada.cerrado_at);
        return res.status(423).json({ error: true, code: e.code, message: e.message });
      }
    }

    if (user.must_change_password) {
      const route = `${req.method} ${(req.baseUrl + req.path).replace(/\/$/, '')}`;
      if (!ALLOWED_WHILE_PASSWORD_CHANGE.has(route)) {
        return res.status(403).json({
          error: true,
          code: E.PASSWORD_CHANGE_REQUIRED,
          message: 'Debes cambiar tu contraseña antes de continuar.',
        });
      }
    }
  } catch (err) {
    // Auditoría 2026-11-05 (P2-3): antes se confiaba en el token si la base no respondía,
    // lo que dejaba pasar a usuarios desactivados, sesiones revocadas y contraseñas
    // pendientes de cambio. Ahora falla cerrado: errorHandler responde 503 DB_UNAVAILABLE
    // (con Retry-After) si es un error de conexión, o 500 si es otro.
    return next(err);
  }

  req.user = payload;
  next();
}

module.exports = authenticate;
module.exports.csrfValid = csrfValid; // reusado en /auth/refresh, que no pasa por este middleware
