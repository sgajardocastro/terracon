const express = require('express');
const router = express.Router();
const { requireFiscalizadorDt } = require('../middlewares/authJwtMiddleware');
const ctrl = require('../controllers/fiscalizacionDtController');

// Acreditación pública del inspector DT (Letras a y b Ord. DT 428/2026)
router.post('/acceso', ctrl.accesoFiscalizador);

// Endpoints protegidos con sesión JWT de Fiscalizador DT
router.use(requireFiscalizadorDt);

router.get('/expedientes', ctrl.listarExpedientes);
router.get('/archivo/:id_doc', ctrl.verArchivoDt);
router.get('/trazabilidad/:id_doc', ctrl.trazabilidadDt);
router.post('/dossier-zip', ctrl.descargarDossierZip);
router.post('/ratificar', ctrl.ratificarDocumentoDt);

module.exports = router;
