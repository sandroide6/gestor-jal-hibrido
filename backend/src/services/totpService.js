'use strict';
// speakeasy y qrcode solo se usan al activar o validar 2FA: diferir su carga recorta el
// arranque del proceso.
function getSpeakeasy() {
  return require('speakeasy');
}
function getQRCode() {
  return require('qrcode');
}
const { encrypt, decrypt } = require('../utils/crypto');

const APP_NAME = 'Gestor JAL';
const STEP_S = 30;
const ENC_PREFIX = 'enc:';

function generateSecret(userEmail) {
  return getSpeakeasy().generateSecret({
    name:   `${APP_NAME} (${userEmail})`,
    issuer: APP_NAME,
    length: 20,
  });
}

async function generateQRDataURL(otpauthUrl) {
  return getQRCode().toDataURL(otpauthUrl);
}

// El secreto se guarda cifrado (auditoría 2026-11-26, M-5). Se aceptan también los
// guardados antes en texto plano.
function sealSecret(base32) {
  return `${ENC_PREFIX}${encrypt(base32)}`;
}

function openSecret(stored) {
  if (!stored) return null;
  return stored.startsWith(ENC_PREFIX) ? decrypt(stored.slice(ENC_PREFIX.length)) : stored;
}

// Devuelve el paso de 30 s al que corresponde el código (±1 de tolerancia de reloj), o
// null si no es válido.
function matchStep(storedSecret, token, now = Date.now()) {
  const secret = openSecret(storedSecret);
  if (!secret) return null;
  const res = getSpeakeasy().totp.verifyDelta({ secret, encoding: 'base32', token, window: 1 });
  if (!res) return null;
  return Math.floor(now / 1000 / STEP_S) + res.delta;
}

// true si el código es válido y no se usó antes (paso posterior al último aceptado).
function verifyFresh(storedSecret, token, lastStep) {
  const step = matchStep(storedSecret, token);
  if (step === null) return { ok: false, step: null };
  if (lastStep !== null && lastStep !== undefined && step <= Number(lastStep)) return { ok: false, step, reused: true };
  return { ok: true, step };
}

// Compatibilidad con el uso anterior (solo validez)
function verifyToken(storedSecret, token) {
  return matchStep(storedSecret, token) !== null;
}

module.exports = { generateSecret, generateQRDataURL, verifyToken, verifyFresh, sealSecret, openSecret };
