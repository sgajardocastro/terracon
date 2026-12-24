const express = require('express');
const router = express.Router();
const colectivaController = require('../controllers/colectivaController');

// Endpoints API
router.get('/catalogo', colectivaController.catalogo);
router.post('/iniciar', colectivaController.iniciar);
router.get('/estado/:id_survey', colectivaController.estado);
router.delete('/participante/:id_fes_colectiva', colectivaController.excluirParticipante);
router.post('/firmar', colectivaController.firmar);
router.post('/cerrar', colectivaController.cerrar);

// Vista web móvil directa para trabajadores (Zero-Install)
router.get('/firmar/:token', colectivaController.renderPaginaFirma);

module.exports = router;
