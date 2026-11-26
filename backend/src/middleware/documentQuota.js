'use strict';
const E = require('../config/errorCodes');
const logger = require('../config/logger');
const { sendAlert } = require('../services/alertService');

// Auditoría 2026-11-26 (M-7): cada documento consume un radicado que no se puede borrar
// (solo anular) y una conversión de LibreOffice. Con solo el límite general (300
// peticiones por minuto) y lotes de 100, una cuenta comprometida podía emitir miles de
// radicados en minutos. Aquí se cuenta cada documento por usuario, en línea y en lotes.
//
// Ventana deslizante en memoria: el backend corre en una sola instancia. El valor por
// defecto (120 cada 10 minutos) está muy por encima del trabajo real de una oficina y deja
// pasar una cola sin conexión de un día entero en uno o dos lotes.
const WINDOW_MS = 10 * 60 * 1000;
const limit = () => parseInt(process.env.DOCS_PER_10_MIN || '120', 10);
const hits = new Map(); // userId -> [timestamps]

function recent(userId, now) {
  const list = (hits.get(userId) || []).filter((t) => now - t < WINDOW_MS);
  hits.set(userId, list);
  return list;
}

function documentQuota(cost = () => 1) {
  return (req, res, next) => {
    const userId = req.user?.sub;
    if (!userId) return next();
    const now = Date.now();
    const list = recent(userId, now);
    const n = Math.max(1, Number(cost(req)) || 1);
    if (list.length + n > limit()) {
      logger.warn('Límite de documentos por usuario alcanzado', { requestId: req.id, userId, pedidos: n, en_ventana: list.length });
      sendAlert('document_quota', { summary: 'un usuario alcanzó el límite de documentos por 10 minutos', requestId: req.id }).catch(() => {});
      res.set('Retry-After', String(Math.ceil((WINDOW_MS - (now - list[0])) / 1000)));
      return res.status(429).json({
        error: true,
        code: E.RATE_LIMITED,
        message: 'Se alcanzó el máximo de documentos por 10 minutos. Espere unos minutos e intente de nuevo.',
      });
    }
    for (let i = 0; i < n; i++) list.push(now);
    next();
  };
}

function _resetForTests() { hits.clear(); }

module.exports = { documentQuota, _resetForTests };
