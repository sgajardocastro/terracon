const express = require('express');
const router = express.Router();
const verificacionPublicaController = require('../controllers/verificacionPublicaController');

router.get('/marco-normativo', verificacionPublicaController.obtenerMarcoNormativo);
router.get('/verificar/:codigo/pdf', verificacionPublicaController.verPdfVerificado);
router.get('/verificar/:codigo', verificacionPublicaController.verificarDocumento);

module.exports = router;
