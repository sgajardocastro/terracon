const express = require('express');
const router = express.Router();
const tequEquipoController = require('../controllers/tequEquipoController.js');

router.get('/', tequEquipoController.getEquipos);
router.get('/:id', tequEquipoController.getEquipoById);
router.post('/', tequEquipoController.createEquipo);
router.put('/:id', tequEquipoController.updateEquipo);
router.delete('/:id', tequEquipoController.deleteEquipo);

module.exports = router;
