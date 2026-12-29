const express = require('express');
const router = express.Router();
const templateController = require('../controllers/templateController');

// Catálogo y detalle solo lectura para Visor Tri-Vista (Mantenedores)
router.get('/catalogo-trivista', (req, res) => templateController.listarCatalogoTriVista(req, res));
router.get('/:id_template/detalle', (req, res) => templateController.obtenerDetalleTriVista(req, res));

// Actualizar atributos de un template
router.put('/:id_template', (req, res) => templateController.updateAttributes(req, res));

module.exports = router;
