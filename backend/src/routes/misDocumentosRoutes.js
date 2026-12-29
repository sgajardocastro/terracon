const express = require('express');
const router = express.Router();
const { requireAuthUser } = require('../middlewares/authJwtMiddleware');
const misDocumentosController = require('../controllers/misDocumentosController');

router.use(requireAuthUser);

router.get('/', misDocumentosController.listarMisDocumentos);
router.get('/:id_doc/archivo', misDocumentosController.verODescargarDocumento);
router.get('/:id_doc/trazabilidad', misDocumentosController.trazabilidadDocumentoPropio);

module.exports = router;
