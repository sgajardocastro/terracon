const express = require('express');
const router = express.Router();
const irlController = require('../controllers/irlController');

// Endpoints API JSON
router.get('/catalogo', irlController.catalogo);
router.get('/procesos', irlController.listar);
router.get('/kardex-cobertura', irlController.kardexCobertura);
router.post('/iniciar', irlController.iniciar);
router.post('/evento-gatillo', irlController.registrarEventoGatillo);
router.get('/datos-firma/:token', irlController.datosFirma);
router.post('/firmar', irlController.firmarEmpleado);
router.post('/aprobar', irlController.aprobarPrevencionista);

// Vistas Web Zero-Install (Magic Links desde correo)
router.get('/firmar', irlController.renderFirmaEmpleado);
router.get('/aprobar', irlController.renderAprobacionPrev);

module.exports = router;
