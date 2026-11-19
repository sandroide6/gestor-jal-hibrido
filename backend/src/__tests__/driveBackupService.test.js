'use strict';
// driveBackupService — descifrado de los tokens OAuth de Drive.
// runBackup() se prueba en securityHardening.test.js (googleapis sustituido en caché).

process.env.NODE_ENV = 'test';

const { decryptTokens } = require('../services/driveBackupService');
const { encryptJSON } = require('../utils/crypto');

// ── decryptTokens() — cifrado en reposo de los tokens OAuth de Drive ───────────

describe('decryptTokens()', () => {
  it('descifra un valor cifrado con encryptJSON() y devuelve el objeto original', () => {
    const tokens = { access_token: 'at', refresh_token: 'rt' };
    expect(decryptTokens(encryptJSON(tokens))).toEqual(tokens);
  });

  it('devuelve null si no hay nada guardado', () => {
    expect(decryptTokens(null)).toBeNull();
    expect(decryptTokens(undefined)).toBeNull();
    expect(decryptTokens('')).toBeNull();
  });

  it('tolera registros previos a la migración a cifrado: objeto plano ya deserializado', () => {
    // Antes del fix, `tokens` se guardaba como objeto JS directo en el JSONB.
    const legacy = { access_token: 'legacy-at', refresh_token: 'legacy-rt' };
    expect(decryptTokens(legacy)).toEqual(legacy);
  });

  it('tolera registros previos a la migración a cifrado: JSON en texto plano', () => {
    const legacy = { access_token: 'legacy-at', refresh_token: 'legacy-rt' };
    expect(decryptTokens(JSON.stringify(legacy))).toEqual(legacy);
  });

  it('devuelve null ante un valor corrupto/irreconocible en vez de lanzar', () => {
    expect(decryptTokens('esto-no-es-ni-cifrado-ni-json-valido')).toBeNull();
  });
});
