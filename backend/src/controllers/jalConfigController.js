'use strict';
const { getIp } = require('../utils/request');
const { Op } = require('sequelize');
const { Jal } = require('../models');
const audit = require('../services/auditService');
const { INSTITUCION_KEYS, institucionDe } = require('../utils/institucion');
// Schema en src/validations/jalConfig.js — validate middleware aplicado en routes/admin.js

const DEFAULT_FEATURES = {
  backup:        true,
  reports:       true,
  notifications: true,
  doc_types:     true,
  audit_logs:    true,
};

function serialize(jal) {
  return {
    id:                 jal.id,
    name:               jal.name,
    logo_url:           jal.logo_url || null,
    codigo_dependencia: jal.config?.codigo_dependencia || '',
    institucion:        institucionDe(jal),
    features:           { ...DEFAULT_FEATURES, ...(jal.features || {}) },
  };
}

async function getConfig(req, res, next) {
  try {
    const jal = await Jal.findByPk(req.user.jal_id);
    if (!jal) return res.status(404).json({ error: true, message: 'JAL no encontrada' });

    res.json(serialize(jal));
  } catch (err) { next(err); }
}

async function codigoEnUso(codigo, jalId) {
  const otra = await Jal.findOne({
    where: {
      id: { [Op.ne]: jalId },
      [Op.and]: Jal.sequelize.where(Jal.sequelize.fn('UPPER', Jal.sequelize.literal("config->>'codigo_dependencia'")), codigo),
    },
    attributes: ['id'],
  });
  return !!otra;
}

async function updateConfig(req, res, next) {
  try {
    // req.body ya validado por validate(jalConfigSchemas.update) en la ruta
    const value = req.body;

    const jal = await Jal.findByPk(req.user.jal_id);
    if (!jal) return res.status(404).json({ error: true, message: 'JAL no encontrada' });

    const updates = {};
    if (value.name)     updates.name     = value.name;
    if ('logo_url' in value) updates.logo_url = value.logo_url || null;
    if (value.features) updates.features = { ...(jal.features || {}), ...value.features };
    if ('codigo_dependencia' in value || value.institucion) {
      updates.config = { ...(jal.config || {}) };
      if ('codigo_dependencia' in value) {
        // Se guarda como sale en el radicado (mayúsculas). Dos JAL en la misma base no
        // pueden compartir código: sus radicados serían indistinguibles.
        const codigo = value.codigo_dependencia ? String(value.codigo_dependencia).toUpperCase() : null;
        if (codigo && await codigoEnUso(codigo, jal.id)) {
          return res.status(409).json({ error: true, message: `El código ${codigo} ya lo usa otra JAL. Use uno propio, por ejemplo JALC más el número de la comuna.` });
        }
        updates.config.codigo_dependencia = codigo;
      }
      if (value.institucion) {
        updates.config.institucion = { ...(jal.config?.institucion || {}) };
        for (const k of INSTITUCION_KEYS) {
          if (k in value.institucion) updates.config.institucion[k] = value.institucion[k] || null;
        }
      }
    }

    await jal.update(updates);

    await audit.log({
      userId: req.user.sub,
      action: 'jal.config.update',
      resource: `jals/${jal.id}`,
      result: 'success',
      ip: getIp(req),
      metadata: { changes: Object.keys(updates) },
    });

    res.json(serialize(jal));
  } catch (err) { next(err); }
}

module.exports = { getConfig, updateConfig };
