'use strict';
const { getIp } = require('../utils/request');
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
      if ('codigo_dependencia' in value) updates.config.codigo_dependencia = value.codigo_dependencia || null;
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
