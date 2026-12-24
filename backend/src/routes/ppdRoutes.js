
const express = require('express');
const router = express.Router();
const ppdController = require('../controllers/ppdController');

router.get('/jornada', (req, res) => ppdController.getJornada(req, res));
router.get('/diario', (req, res) => ppdController.getDiario(req, res));
router.get('/resumen', (req, res) => ppdController.getResumen(req, res));
router.post('/actividad', (req, res) => ppdController.postActividad(req, res));
router.post('/firmar', (req, res) => ppdController.firmarPpd(req, res));
router.post('/reabrir', (req, res) => ppdController.reabrirPpd(req, res));
router.delete('/actividad', (req, res) => ppdController.deleteActividad(req, res));
router.delete('/actividad/:id_ppd_detalle', (req, res) => ppdController.deleteActividad(req, res));

module.exports = router;

