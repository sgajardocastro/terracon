// src/routes/conexionOperacionRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/conexionOperacionController');

router.get('/operacion', controller.listarOperacion);
router.get('/operacion/export', controller.exportarOperacion);
router.get('/operacion/:id_survey_padre/detalle', controller.obtenerDetalleOperacion);
router.get('/cargas', controller.listarCargas);

module.exports = router;

