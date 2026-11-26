'use strict';
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Sequelize } = require('sequelize');
const crypto = require('crypto');
const { User, AuditLog, RefreshToken } = require('../models');
const googleAuthService = require('./googleAuthService');
const E = require('../config/errorCodes');
const { tokenIssuedBefore } = require('../utils/tokenRevocation');
const { sendAlert } = require('./alertService');

const BCRYPT_ROUNDS = 12;
const JWT_EXPIRY = '8h';
const REFRESH_EXPIRY = '30d';
// Bloqueo de la CUENTA solo ante un ataque desde muchos orígenes (auditoría 2026-11-05,
// P3-2). Un solo equipo ya queda frenado antes por el límite de 10 fallos por IP de
// routes/auth.js (429); con el umbral anterior (10) ese mismo equipo alcanzaba también
// el bloqueo de la cuenta y dejaba fuera a su dueño en todos sus equipos. Con 30 hacen
// falta al menos 3 orígenes distintos en 15 minutos.
const MAX_FAILED_ATTEMPTS = 30;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutos
// Códigos de dos pasos fallidos seguidos antes de bloquear la cuenta (auditoría 2026-11-26, M-5)
const MAX_2FA_FAILED_ATTEMPTS = 10;

// En producción, las claves RS256 vienen de variables de entorno.
// En desarrollo sin clave configurada se usa HS256 como fallback seguro.
function getSignOptions() {
  const privateKey = process.env.JWT_PRIVATE_KEY;
  if (privateKey && privateKey !== 'CAMBIAR_EN_PRODUCCION') {
    return {
      algorithm: 'RS256',
      privateKey: privateKey.replace(/\\n/g, '\n'),
    };
  }
  // Fallback desarrollo: HS256 con secret
  return {
    algorithm: 'HS256',
    privateKey: process.env.JWT_SECRET || 'dev-secret-change-in-production',
  };
}

function getVerifyOptions() {
  const publicKey = process.env.JWT_PUBLIC_KEY;
  if (publicKey && publicKey !== 'CAMBIAR_EN_PRODUCCION') {
    return { key: publicKey.replace(/\\n/g, '\n'), algorithm: 'RS256' };
  }
  return { key: process.env.JWT_SECRET || 'dev-secret-change-in-production', algorithm: 'HS256' };
}

function issueToken(payload, expiresIn) {
  const { algorithm, privateKey } = getSignOptions();
  return jwt.sign(payload, privateKey, { algorithm, expiresIn });
}

// Restringe explícitamente el algoritmo aceptado: sin esto, un token firmado con
// HS256 usando la clave PÚBLICA de RS256 como secreto sería aceptado como válido
// (confusión de algoritmo — jsonwebtoken#438), permitiendo falsificar tokens.
function verifyToken(token) {
  const { key, algorithm } = getVerifyOptions();
  return jwt.verify(token, key, { algorithms: [algorithm] });
}

async function hashPassword(plain) {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

// Hash bcrypt de un valor fijo arbitrario — nunca corresponde a una contraseña real de
// nadie, solo se usa para que la rama "usuario no encontrado" tarde aproximadamente lo
// mismo que la rama "contraseña incorrecta" (que sí ejecuta bcrypt.compare) y así no se
// pueda distinguir por tiempo de respuesta si un correo existe o no.
const DUMMY_HASH = '$2a$12$vfReqfsKvKBBgpqC7O4QGOds9MD14.elegJ8dFCZCx3.yLlASLyOi';

async function login({ email, password, ip }) {
  // Buscar usuario incluyendo password_hash
  // Sin distinguir mayúsculas, igual que el ingreso con Google (auditoría 2026-11-26, M-3)
  const user = await User.scope('withPassword').findOne({
    where: Sequelize.where(Sequelize.fn('lower', Sequelize.col('email')), String(email).trim().toLowerCase()),
  });

  if (!user) {
    await comparePassword(password, DUMMY_HASH).catch(() => {});
    await AuditLog.create({
      action: 'auth.login',
      result: 'failure',
      ip,
      metadata: { reason: 'user_not_found', email },
    });
    throw Object.assign(new Error('Credenciales incorrectas'), { status: 401, code: E.AUTH_INVALID_CREDENTIALS });
  }

  const valid = await comparePassword(password, user.password_hash);

  // Auditoría 2026-11-26 (B-2): «bloqueada» y «desactivada» solo se le dicen a quien
  // escribió la contraseña correcta. Antes se respondían antes de comprobarla y le
  // confirmaban a cualquiera que ese correo tenía cuenta.
  const locked = user.locked_until && new Date() < new Date(user.locked_until);
  if (locked) {
    if (!valid) {
      throw Object.assign(new Error('Credenciales incorrectas'), { status: 401, code: E.AUTH_INVALID_CREDENTIALS });
    }
    const remainingMin = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
    throw Object.assign(
      new Error(`Cuenta bloqueada. Intente de nuevo en ${remainingMin} minuto(s).`),
      { status: 423, code: E.AUTH_ACCOUNT_LOCKED }
    );
  }

  if (valid && !user.active) {
    throw Object.assign(new Error('Cuenta desactivada. Contacte al administrador.'), {
      status: 403, code: E.FORBIDDEN,
    });
  }

  if (!valid) {
    const newAttempts = (user.failed_attempts || 0) + 1;
    const updates = { failed_attempts: newAttempts };

    if (newAttempts >= MAX_FAILED_ATTEMPTS) {
      updates.locked_until = new Date(Date.now() + LOCK_DURATION_MS);
      updates.failed_attempts = 0;
    }

    await user.update(updates);
    await AuditLog.create({
      user_id: user.id,
      action: 'auth.login',
      result: 'failure',
      ip,
      metadata: { reason: 'wrong_password', attempt: newAttempts },
    });
    throw Object.assign(new Error('Credenciales incorrectas'), { status: 401, code: E.AUTH_INVALID_CREDENTIALS });
  }

  // Contraseña temporal vencida (auditoría 2026-11-26, M-1). Se comprueba después de la
  // contraseña para no revelar nada de la cuenta a quien no la conoce.
  if (user.must_change_password && user.temp_password_expires_at && new Date() > new Date(user.temp_password_expires_at)) {
    await AuditLog.create({ user_id: user.id, action: 'auth.login', result: 'failure', ip, metadata: { reason: 'temp_password_expired' } });
    throw Object.assign(
      new Error('Tu contraseña temporal venció. Pide al administrador una nueva.'),
      { status: 401, code: E.AUTH_TEMP_PASSWORD_EXPIRED },
    );
  }

  // Login exitoso: resetear contador
  await user.update({ failed_attempts: 0, locked_until: null });

  return completeLogin(user, { ip, method: 'password' });
}

// Final común del ingreso, con clave o con Google: así los dos métodos aplican
// exactamente las mismas reglas (2FA, sesión, datos que vuelven al frontend).
// `method` queda en la auditoría solo cuando no es el ingreso con clave de siempre, para
// no cambiar el formato de los registros existentes.
async function completeLogin(user, { ip, method }) {
  const metadata = method === 'password' ? undefined : { method };

  // Si 2FA está activado, emitir token temporal de 5 minutos
  if (user.totp_enabled) {
    const tempToken = issueToken({ sub: user.id, type: '2fa_pending', ...(metadata && { method }) }, '5m');
    await AuditLog.create({ user_id: user.id, action: 'auth.login.2fa_required', result: 'success', ip, ...(metadata && { metadata }) });
    return { requires2fa: true, tempToken };
  }

  const tokenPayload = {
    sub: user.id,
    jal_id: user.jal_id,
    role: user.role,
    name: user.name,
  };

  const accessToken = issueToken(tokenPayload, JWT_EXPIRY);
  const refreshToken = await issueRefreshToken({ sub: user.id });

  await AuditLog.create({
    user_id: user.id,
    action: 'auth.login',
    result: 'success',
    ip,
    ...(metadata && { metadata }),
  });

  return {
    token: accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      jal_id: user.jal_id,
      consent_accepted_at: user.consent_accepted_at || null,
      must_change_password: !!user.must_change_password,
    },
  };
}

// Ingreso con Google (Google Identity Services). Google solo confirma el correo; el
// Gestor decide: entra únicamente quien YA tenga una cuenta activa con ese mismo correo
// (no se crean usuarios automáticamente — es una herramienta institucional y las
// cuentas las crea el administrador). Se aplican las mismas reglas que con clave:
// bloqueo, desactivación, 2FA, cambio de clave pendiente y Habeas Data (frontend).
async function loginWithGoogle({ credential, ip }) {
  let email;
  try {
    ({ email } = await googleAuthService.verifyCredential(credential));
  } catch (err) {
    await AuditLog.create({
      action: 'auth.login',
      result: 'failure',
      ip,
      metadata: { method: 'google', reason: err.reason || 'google_token_invalid' },
    });
    if (err.reason === 'google_disabled') {
      throw Object.assign(new Error('El ingreso con Google no está activado.'), { status: 404, code: E.NOT_FOUND });
    }
    if (err.reason === 'google_email_unverified') {
      throw Object.assign(new Error('Tu correo de Google no está verificado.'), { status: 401, code: E.AUTH_INVALID_CREDENTIALS });
    }
    throw Object.assign(new Error('No se pudo comprobar tu cuenta de Google. Intenta de nuevo.'), { status: 401, code: E.AUTH_INVALID_CREDENTIALS });
  }

  // Los correos se guardan tal como los escribió el administrador; se compara sin
  // distinguir mayúsculas (Pepito@Gmail.com = pepito@gmail.com).
  const user = await User.scope('withPassword').findOne({
    where: Sequelize.where(Sequelize.fn('lower', Sequelize.col('email')), email),
  });

  if (!user) {
    // Quien llega aquí demostró ante Google que es dueño de ese correo, así que decirle
    // que no tiene cuenta no filtra nada de terceros. El correo queda en la auditoría
    // para que el administrador sepa quién intentó entrar.
    await AuditLog.create({
      action: 'auth.login',
      result: 'failure',
      ip,
      metadata: { method: 'google', reason: 'user_not_found', email },
    });
    throw Object.assign(
      new Error('Este correo de Google no tiene acceso al Gestor JAL. Pide al administrador que te cree una cuenta con este correo.'),
      { status: 403, code: E.GOOGLE_ACCOUNT_NOT_LINKED },
    );
  }

  if (user.locked_until && new Date() < new Date(user.locked_until)) {
    const remainingMin = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
    throw Object.assign(
      new Error(`Cuenta bloqueada. Intente de nuevo en ${remainingMin} minuto(s).`),
      { status: 423, code: E.AUTH_ACCOUNT_LOCKED },
    );
  }

  if (!user.active) {
    await AuditLog.create({
      user_id: user.id,
      action: 'auth.login',
      result: 'failure',
      ip,
      metadata: { method: 'google', reason: 'user_inactive' },
    });
    throw Object.assign(new Error('Cuenta desactivada. Contacte al administrador.'), {
      status: 403, code: E.FORBIDDEN,
    });
  }

  // No se toca failed_attempts: esos intentos fallidos son de la CLAVE, y entrar con
  // Google no prueba que quien los hizo no siga intentando adivinarla.
  return completeLogin(user, { ip, method: 'google' });
}

async function refresh({ refreshToken, ip }) {
  let payload;
  try {
    payload = verifyToken(refreshToken);
  } catch {
    throw Object.assign(new Error('Token de renovación inválido o expirado'), { status: 401, code: E.AUTH_REFRESH_INVALID });
  }

  if (payload.type !== 'refresh') {
    throw Object.assign(new Error('Token inválido'), { status: 401, code: E.AUTH_REFRESH_INVALID });
  }

  const user = await User.findByPk(payload.sub);
  if (!user || !user.active) {
    throw Object.assign(new Error('Usuario no encontrado o desactivado'), { status: 401, code: E.UNAUTHENTICATED });
  }

  // Mismo chequeo que authenticate.js para access tokens: un cambio de contraseña o
  // "cerrar todas las sesiones" invalida también los refresh tokens ya emitidos.
  // Comparación en segundos: ver utils/tokenRevocation.js
  if (tokenIssuedBefore(payload, user.tokens_invalid_before)) {
    throw Object.assign(new Error('Sesión expirada. Inicie sesión nuevamente.'), { status: 401, code: E.AUTH_TOKEN_REVOKED });
  }

  const familyId = await consumeRefreshToken({ payload, refreshToken, user, ip });

  const tokenPayload = {
    sub: user.id,
    jal_id: user.jal_id,
    role: user.role,
    name: user.name,
  };

  const accessToken  = issueToken(tokenPayload, JWT_EXPIRY);
  // Rotación: cada renovación entrega un token nuevo de la misma sesión (familia)
  const newRefreshToken = await issueRefreshToken({ sub: user.id }, { familyId });
  await AuditLog.create({ user_id: user.id, action: 'auth.refresh', result: 'success', ip });

  return { token: accessToken, refreshToken: newRefreshToken };
}

// ── Tokens de renovación de un solo uso (auditoría 2026-11-26, M-4) ──────────
// Cada token queda anotado en refresh_tokens y sirve una vez. Si llega uno ya usado
// fuera del margen de carrera entre pestañas, alguien lo copió: se cierran todas las
// sesiones de la persona y se avisa al administrador técnico.
const REFRESH_REUSE_GRACE_MS = 30 * 1000;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function legacyJti(refreshToken) {
  return `legacy:${crypto.createHash('sha256').update(refreshToken).digest('hex').slice(0, 64)}`;
}

async function revokeAllSessions(user, ip, reason) {
  const now = new Date();
  await user.update({ tokens_invalid_before: now });
  await RefreshToken.update({ revoked_at: now }, { where: { user_id: user.id, revoked_at: null } });
  await AuditLog.create({ user_id: user.id, action: 'auth.refresh.reuse', result: 'failure', ip, metadata: { reason } });
  sendAlert('refresh_reuse', { summary: 'se reutilizó un token de renovación: se cerraron todas las sesiones de la cuenta' }).catch(() => {});
}

const revokedError = () => Object.assign(new Error('Sesión expirada. Inicie sesión nuevamente.'), { status: 401, code: E.AUTH_TOKEN_REVOKED });

// Marca el token como usado y devuelve la familia (sesión) a la que pertenece.
async function consumeRefreshToken({ payload, refreshToken, user, ip }) {
  const now = new Date();

  // Tokens emitidos antes de este cambio (sin jti): valen una sola vez más y luego se
  // reemplazan por uno anotado. Así nadie tiene que volver a entrar al publicar.
  if (!payload.jti) {
    const familyId = crypto.randomUUID();
    try {
      await RefreshToken.create({ jti: legacyJti(refreshToken), user_id: user.id, family_id: familyId, expires_at: new Date(now.getTime() + REFRESH_TTL_MS), used_at: now });
    } catch (err) {
      if (err?.name !== 'SequelizeUniqueConstraintError') throw err;
      const prev = await RefreshToken.findByPk(legacyJti(refreshToken));
      if (prev?.used_at && now - new Date(prev.used_at) < REFRESH_REUSE_GRACE_MS && !prev.revoked_at) return prev.family_id;
      await revokeAllSessions(user, ip, 'legacy_reused');
      throw revokedError();
    }
    return familyId;
  }

  const [updated] = await RefreshToken.update(
    { used_at: now },
    { where: { jti: payload.jti, user_id: user.id, used_at: null, revoked_at: null } },
  );
  const row = await RefreshToken.findByPk(payload.jti);
  if (updated === 1 && row) return row.family_id;

  if (!row || row.user_id !== user.id) {
    throw Object.assign(new Error('Token inválido'), { status: 401, code: E.AUTH_REFRESH_INVALID });
  }
  if (row.revoked_at) throw revokedError(); // sesión cerrada (logout): no es un robo
  if (row.used_at && now - new Date(row.used_at) < REFRESH_REUSE_GRACE_MS) {
    return row.family_id; // dos pestañas renovaron a la vez
  }
  await revokeAllSessions(user, ip, 'token_reused');
  throw revokedError();
}

// Cierra una sola sesión (la del token dado). No falla si el token no sirve.
async function revokeRefreshToken(refreshToken) {
  if (!refreshToken) return;
  let payload;
  try { payload = verifyToken(refreshToken); } catch { return; }
  if (payload.type !== 'refresh') return;
  const jti = payload.jti || legacyJti(refreshToken);
  const row = await RefreshToken.findByPk(jti);
  const now = new Date();
  if (row) {
    await RefreshToken.update({ revoked_at: now }, { where: { family_id: row.family_id, revoked_at: null } });
  } else if (!payload.jti) {
    await RefreshToken.create({ jti, user_id: payload.sub, family_id: crypto.randomUUID(), expires_at: new Date(now.getTime() + REFRESH_TTL_MS), used_at: now, revoked_at: now }).catch(() => {});
  }
}

function issueAccessToken(payload) {
  return issueToken(payload, JWT_EXPIRY);
}

async function issueRefreshToken(payload, { familyId } = {}) {
  const jti = crypto.randomUUID();
  const family = familyId || crypto.randomUUID();
  await RefreshToken.create({ jti, user_id: payload.sub, family_id: family, expires_at: new Date(Date.now() + REFRESH_TTL_MS) });
  // Limpieza de paso: los vencidos de esta persona ya no sirven para nada
  RefreshToken.destroy({ where: { user_id: payload.sub, expires_at: { [Sequelize.Op.lt]: new Date() } } }).catch(() => {});
  return issueToken({ ...payload, type: 'refresh', jti }, REFRESH_EXPIRY);
}

module.exports = { MAX_FAILED_ATTEMPTS, MAX_2FA_FAILED_ATTEMPTS, LOCK_DURATION_MS, login, loginWithGoogle, refresh, verifyToken, hashPassword, comparePassword, issueAccessToken, issueRefreshToken, revokeRefreshToken };
