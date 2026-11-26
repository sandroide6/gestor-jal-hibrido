'use strict';
const { Router } = require('express');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const syncController = require('../controllers/syncController');
const syncSchemas = require('../validations/sync');
const { documentQuota } = require('../middleware/documentQuota');

// Cada documento del lote cuenta para el límite por usuario (auditoría 2026-11-26, M-7)
const documentosDelLote = (req) => (req.body.operations || [])
  .filter((op) => op.operation === 'create' && op.payload?.resource === 'documents').length;

const router = Router();
router.use(authenticate);

router.post('/batch', validate(syncSchemas.batch), documentQuota(documentosDelLote), syncController.batch);
router.get('/status', syncController.status);

module.exports = router;
