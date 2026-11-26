'use strict';
// Las pruebas unitarias no tienen base: la tabla refresh_tokens se simula en memoria.
const models = require('../../models');

function mockRefreshTokens() {
  const rows = new Map();
  const matches = (row, where = {}) => Object.entries(where).every(([k, v]) => {
    if (v && typeof v === 'object' && !(v instanceof Date)) return true; // operadores: no se usan aquí
    return (row[k] ?? null) === v;
  });
  vi.spyOn(models.RefreshToken, 'create').mockImplementation(async (data) => {
    if (rows.has(data.jti)) throw Object.assign(new Error('dup'), { name: 'SequelizeUniqueConstraintError' });
    const row = { used_at: null, revoked_at: null, ...data };
    rows.set(data.jti, row);
    return row;
  });
  vi.spyOn(models.RefreshToken, 'findByPk').mockImplementation(async (jti) => rows.get(jti) || null);
  vi.spyOn(models.RefreshToken, 'update').mockImplementation(async (changes, { where }) => {
    let n = 0;
    for (const row of rows.values()) if (matches(row, where)) { Object.assign(row, changes); n += 1; }
    return [n];
  });
  vi.spyOn(models.RefreshToken, 'destroy').mockResolvedValue(0);
  return rows;
}

module.exports = { mockRefreshTokens };
