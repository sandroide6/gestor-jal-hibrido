'use strict';
// Botón «Trasladar la JAL» (services/trasladoService.js).
const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const traslado = require('../services/trasladoService');
const logger = require('../config/logger');
const { getIp } = require('../utils/request');

const router = Router();
router.use(authenticate);

// Para el aviso de «solo lectura» en todas las pantallas (cualquier rol)
router.get('/estado', async (req, res, next) => {
  try {
    const cerrada = await traslado.estaEnSoloLectura(req.user.jal_id);
    res.json({ solo_lectura: !!cerrada, cerrado_at: cerrada ? cerrada.cerrado_at : null });
  } catch (err) { next(err); }
});

router.use(authorize('administrador'));

router.get('/resumen', async (req, res, next) => {
  try { res.json(await traslado.resumen(req.user.jal_id)); } catch (err) { next(err); }
});

// Cierra la emisión y descarga el paquete. La clave va en el cuerpo, nunca en la URL.
router.post('/exportar', async (req, res, next) => {
  const { clave, confirmacion } = req.body || {};
  if (confirmacion !== 'CERRAR') {
    return res.status(400).json({ error: true, message: 'Escriba CERRAR para confirmar que este Gestor deja de emitir.' });
  }
  try {
    require('../utils/paqueteTraslado').validarClave(clave);
  } catch (err) { return next(err); }

  let empezado = false;
  const escribir = (buf) => new Promise((resolve, reject) => {
    if (res.destroyed) return reject(new Error('la descarga se interrumpió'));
    if (!empezado) {
      empezado = true;
      const fecha = new Date().toISOString().slice(0, 10);
      res.status(200);
      res.setHeader('Content-Type', 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="traslado_jal_${fecha}.gjal"`);
      res.setHeader('Cache-Control', 'no-store');
    }
    if (res.write(buf)) resolve();
    else res.once('drain', resolve);
  });
  try {
    await traslado.exportar({ jalId: req.user.jal_id, userId: req.user.sub, clave, escribir, ip: getIp(req) });
    res.end();
  } catch (err) {
    logger.error('traslado.exportar: falló', { error: err.message });
    if (!empezado) return next(err);
    res.destroy(err); // el paquete queda sin cierre: ningún Gestor lo acepta
  }
});

// Sube el paquete (cuerpo binario). ?ensayo=1 revisa todo y no cambia nada.
router.post('/importar', async (req, res, next) => {
  try {
    const ensayo = req.query.ensayo === '1';
    if (!ensayo && req.get('x-confirmacion') !== 'CARGAR') {
      return res.status(400).json({ error: true, message: 'Escriba CARGAR para confirmar que se reemplazan los datos de este Gestor.' });
    }
    const raw = req.get('x-clave-traslado') || '';
    const clave = Buffer.from(raw, 'base64url').toString('utf8');
    const informe = await traslado.importar({ jalId: req.user.jal_id, userId: req.user.sub, clave, stream: req, ensayo, ip: getIp(req) });
    res.json(informe);
  } catch (err) {
    // Si se cortó la lectura a mitad, se descarta el resto del cuerpo para poder responder
    req.resume();
    next(err);
  }
});

router.post('/reabrir', async (req, res, next) => {
  try {
    const { confirmacion, motivo } = req.body || {};
    if (confirmacion !== 'REABRIR') return res.status(400).json({ error: true, message: 'Escriba REABRIR para confirmar.' });
    const m = String(motivo || '').trim().slice(0, 500);
    if (m.length < 10) return res.status(400).json({ error: true, message: 'Escriba el motivo (al menos 10 caracteres). Queda en la auditoría.' });
    res.json(await traslado.reabrir({ jalId: req.user.jal_id, userId: req.user.sub, motivo: m, ip: getIp(req) }));
  } catch (err) { next(err); }
});

module.exports = router;
