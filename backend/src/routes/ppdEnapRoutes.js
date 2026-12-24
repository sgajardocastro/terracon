const express = require('express');
const router = express.Router();
const c = require('../controllers/ppdEnapController');

router.get('/maestro', (req, res) => c.getMaestro(req, res));
router.get('/personas', (req, res) => c.getPersonas(req, res));
router.post('/personas', (req, res) => c.postPersona(req, res));
router.delete('/personas/:id_persona', (req, res) => c.deletePersona(req, res));
router.get('/partes', (req, res) => c.getPartes(req, res));
router.get('/parte', (req, res) => c.getParte(req, res));
router.put('/parte', (req, res) => c.putParte(req, res));
router.get('/validar', (req, res) => c.getValidacion(req, res));
router.post('/firmar', (req, res) => c.firmar(req, res));

module.exports = router;
