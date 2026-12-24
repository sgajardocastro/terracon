const express = require('express');
const router = express.Router();
const observacionesController = require('../controllers/observacionesController');

router.get('/', observacionesController.getObservaciones);
router.post('/', observacionesController.saveObservaciones);

module.exports = router;

