'use strict';
// Mantener despierto el backend en horario de uso (plan gratis de Render).
//
// Render duerme el servicio tras ~15 min sin tráfico de entrada. El monitor de GitHub
// Actions (keepalive.yml) debía evitarlo, pero GitHub ejecuta los cron programados con
// mucho retraso o los omite: del 5 al 17 de noviembre de 2026 corrió 6 veces en vez de
// ~100 al día, y el 16/11 el servidor se durmió a las 8:29 p. m. Aquí el propio servidor,
// mientras está despierto, se consulta por su URL pública (Render la da en
// RENDER_EXTERNAL_URL) cada pocos minutos, solo dentro del horario. Fuera del horario
// deja de hacerlo y Render lo duerme, para no gastar las 750 horas gratis del mes.
// No despierta un servidor dormido: la primera visita del día lo enciende.
const logger = require('../config/logger');

const TZ = 'America/Bogota';
const num = (name, def) => {
  const v = Number(process.env[name]);
  return Number.isFinite(v) && process.env[name] !== '' && process.env[name] !== undefined ? v : def;
};

// Hora local (0–23) en Colombia
function localHour(date = new Date()) {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(date));
}

// Horario despierto: desde KEEPALIVE_START_HOUR (incluida) hasta KEEPALIVE_END_HOUR
// (excluida). Por defecto de 6:00 a. m. a 11:00 p. m.
function withinHours(date = new Date()) {
  const start = num('KEEPALIVE_START_HOUR', 6);
  const end = num('KEEPALIVE_END_HOUR', 23);
  const h = localHour(date);
  return start <= end ? h >= start && h < end : h >= start || h < end;
}

async function pingOnce(baseUrl, fetchImpl = fetch) {
  if (!withinHours()) return false;
  try {
    await fetchImpl(`${baseUrl.replace(/\/$/, '')}/health/live`, { signal: AbortSignal.timeout(20000) });
    return true;
  } catch (err) {
    logger.warn('keepalive: la consulta a la URL pública falló', { error: err.message });
    return false;
  }
}

function start() {
  const baseUrl = process.env.KEEPALIVE_URL || process.env.RENDER_EXTERNAL_URL;
  if (!baseUrl || process.env.KEEPALIVE_DISABLED === 'true') return null;
  const minutes = num('KEEPALIVE_INTERVAL_MIN', 10);
  logger.info('keepalive propio activo', { url: baseUrl, cada_min: minutes, desde: num('KEEPALIVE_START_HOUR', 6), hasta: num('KEEPALIVE_END_HOUR', 23) });
  const timer = setInterval(() => { pingOnce(baseUrl); }, minutes * 60 * 1000);
  timer.unref?.();
  return timer;
}

module.exports = { start, pingOnce, withinHours, localHour };
