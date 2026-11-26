'use strict';
const { getIp } = require('../utils/request');
const { User, AuditLog } = require('../models');
const totpService = require('../services/totpService');
const authService = require('../services/authService');
const { setAuthCookies } = require('../utils/authCookies');
const E = require('../config/errorCodes');

// Auditoría 2026-11-26 (M-5): activar o quitar la verificación en dos pasos pide la
// contraseña. Sin ella, quien tuviera una sesión abierta ajena podía activarla con su
// propio celular y dejar fuera al dueño, o quitarla.
async function checkPassword(req, res, userId) {
  const pwd = req.body?.current_password;
  if (!pwd) {
    res.status(400).json({ error: true, code: 'PASSWORD_REQUIRED', message: 'Escribe tu contraseña actual.' });
    return false;
  }
  const u = await User.scope('withPassword').findByPk(userId);
  if (!u || !(await authService.comparePassword(pwd, u.password_hash))) {
    res.status(401).json({ error: true, code: E.AUTH_WRONG_PASSWORD, message: 'Contraseña actual incorrecta' });
    return false;
  }
  return true;
}

// POST /auth/2fa/setup — genera secreto y QR (no lo activa aún)
async function setup(req, res, next) {
  try {
    const user = await User.scope('withTotp').findByPk(req.user.sub);
    if (!user) return res.status(404).json({ error: true, message: 'Usuario no encontrado' });
    if (user.totp_enabled) return res.status(400).json({ error: true, message: '2FA ya está activado' });
    if (!(await checkPassword(req, res, user.id))) return;

    const secret = totpService.generateSecret(user.email);
    await user.update({ totp_secret: totpService.sealSecret(secret.base32), totp_last_step: null });

    const qrDataUrl = await totpService.generateQRDataURL(secret.otpauth_url);

    res.json({
      secret: secret.base32,
      qrCode: qrDataUrl,
      manualCode: secret.base32,
    });
  } catch (err) { next(err); }
}

// POST /auth/2fa/enable — confirma con el código y activa 2FA
async function enable(req, res, next) {
  try {
    const user = await User.scope('withTotp').findByPk(req.user.sub);
    if (!user) return res.status(404).json({ error: true, message: 'Usuario no encontrado' });
    if (user.totp_enabled) return res.status(400).json({ error: true, message: '2FA ya está activado' });
    if (!user.totp_secret) return res.status(400).json({ error: true, message: 'Primero genera el código QR' });

    const check = totpService.verifyFresh(user.totp_secret, req.body.token, user.totp_last_step);
    if (!check.ok) return res.status(401).json({ error: true, message: 'Código incorrecto. Intenta de nuevo.' });

    await user.update({ totp_enabled: true, totp_last_step: check.step });
    await AuditLog.create({ user_id: user.id, action: 'auth.2fa.enabled', result: 'success', ip: getIp(req) });

    res.json({ message: '2FA activado correctamente' });
  } catch (err) { next(err); }
}

// POST /auth/2fa/disable — desactiva 2FA (requiere contraseña y código actual)
async function disable(req, res, next) {
  try {
    const user = await User.scope('withTotp').findByPk(req.user.sub);
    if (!user) return res.status(404).json({ error: true, message: 'Usuario no encontrado' });
    if (!user.totp_enabled) return res.status(400).json({ error: true, message: '2FA no está activado' });
    if (!(await checkPassword(req, res, user.id))) return;

    const check = totpService.verifyFresh(user.totp_secret, req.body.token, user.totp_last_step);
    if (!check.ok) return res.status(401).json({ error: true, message: 'Código incorrecto' });

    await user.update({ totp_enabled: false, totp_secret: null, totp_last_step: null });
    await AuditLog.create({ user_id: user.id, action: 'auth.2fa.disabled', result: 'success', ip: getIp(req) });

    res.json({ message: '2FA desactivado' });
  } catch (err) { next(err); }
}

// POST /auth/2fa/validate — segunda fase del login
async function validate(req, res, next) {
  try {
    const { tempToken, token } = req.body;

    let payload;
    try {
      payload = authService.verifyToken(tempToken);
    } catch {
      return res.status(401).json({ error: true, message: 'Sesión expirada. Inicia sesión de nuevo.' });
    }

    if (payload.type !== '2fa_pending') {
      return res.status(401).json({ error: true, message: 'Token inválido' });
    }

    const user = await User.scope('withTotp').findByPk(payload.sub);
    if (!user || !user.active) return res.status(401).json({ error: true, message: 'Usuario no encontrado' });

    // Los fallos de código cuentan para el bloqueo de la cuenta, igual que los de la
    // contraseña (auditoría 2026-11-26, M-5): sin esto, quien supiera la contraseña podía
    // probar códigos sin límite por cuenta.
    if (user.locked_until && new Date() < new Date(user.locked_until)) {
      const remainingMin = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
      return res.status(423).json({ error: true, code: E.AUTH_ACCOUNT_LOCKED, message: `Cuenta bloqueada. Intente de nuevo en ${remainingMin} minuto(s).` });
    }

    const check = totpService.verifyFresh(user.totp_secret, token, user.totp_last_step);
    if (!check.ok) {
      const attempts = (user.failed_attempts || 0) + 1;
      const updates = { failed_attempts: attempts };
      if (attempts >= authService.MAX_2FA_FAILED_ATTEMPTS) {
        updates.locked_until = new Date(Date.now() + authService.LOCK_DURATION_MS);
        updates.failed_attempts = 0;
      }
      await user.update(updates);
      await AuditLog.create({ user_id: user.id, action: 'auth.2fa.failed', result: 'fail', ip: getIp(req), metadata: { attempt: attempts, ...(check.reused && { reason: 'code_reused' }) } });
      return res.status(401).json({ error: true, message: 'Código incorrecto' });
    }

    await user.update({ totp_last_step: check.step, failed_attempts: 0, locked_until: null });

    const accessToken  = authService.issueAccessToken({ sub: user.id, jal_id: user.jal_id, role: user.role, name: user.name });
    const refreshToken = await authService.issueRefreshToken({ sub: user.id });

    await AuditLog.create({
      user_id: user.id, action: 'auth.login.2fa', result: 'success', ip: getIp(req),
      ...(payload.method && { metadata: { method: payload.method } }),
    });

    setAuthCookies(req, res, { accessToken, refreshToken, rememberMe: true });

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, jal_id: user.jal_id, consent_accepted_at: user.consent_accepted_at || null, must_change_password: !!user.must_change_password },
    });
  } catch (err) { next(err); }
}

module.exports = { setup, enable, disable, validate };
