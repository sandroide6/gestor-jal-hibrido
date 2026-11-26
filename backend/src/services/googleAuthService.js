'use strict';
// Verificación del comprobante (ID token) que entrega el botón "Continuar con Google"
// (Google Identity Services). El navegador solo reenvía el comprobante; el que decide
// si es válido es este servidor, con la librería oficial de Google: comprueba la firma
// contra las llaves públicas de Google, el emisor, el vencimiento y que el comprobante
// se haya emitido para NUESTRO cliente (audience). Nunca se confía en datos del cliente.
//
// No se guarda nada de Google: del comprobante solo se usa el correo verificado para
// buscar la cuenta del Gestor. El comprobante no se persiste ni se registra en logs.
const { OAuth2Client } = require('google-auth-library');

let client = null;

function getClientId() {
  const id = (process.env.GOOGLE_LOGIN_CLIENT_ID || '').trim();
  return id || null;
}

function isEnabled() {
  return getClientId() !== null;
}

function getClient() {
  if (!client) client = new OAuth2Client();
  return client;
}

const VALID_ISSUERS = new Set(['accounts.google.com', 'https://accounts.google.com']);

// Devuelve { email, emailVerified } o lanza un error con `reason` (para la auditoría).
async function verifyCredential(credential) {
  const clientId = getClientId();
  if (!clientId) {
    throw Object.assign(new Error('El ingreso con Google no está activado'), { reason: 'google_disabled' });
  }

  let payload;
  try {
    const ticket = await getClient().verifyIdToken({ idToken: credential, audience: clientId });
    payload = ticket.getPayload();
  } catch {
    throw Object.assign(new Error('Comprobante de Google inválido o vencido'), { reason: 'google_token_invalid' });
  }

  // verifyIdToken ya valida el emisor; se repite explícitamente como defensa en
  // profundidad (si una versión futura de la librería relajara el chequeo).
  if (!payload || !VALID_ISSUERS.has(payload.iss) || payload.aud !== clientId) {
    throw Object.assign(new Error('Comprobante de Google inválido'), { reason: 'google_token_invalid' });
  }
  if (!payload.email || payload.email_verified !== true) {
    throw Object.assign(new Error('El correo de Google no está verificado'), { reason: 'google_email_unverified' });
  }

  return { email: String(payload.email).trim().toLowerCase() };
}

// Solo para pruebas: permite inyectar un cliente falso.
function _setClientForTests(fake) {
  client = fake;
}

module.exports = { isEnabled, getClientId, verifyCredential, _setClientForTests };
