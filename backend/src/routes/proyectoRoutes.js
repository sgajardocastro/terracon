const express = require('express');
const router = express.Router();
const proyectoController = require('../controllers/proyectosController.js');

// Obtener todos los proyectos
router.get('/', proyectoController.getProyectos);

// Obtener un proyecto por ID
router.get('/:id', proyectoController.getProyectoById);

// Crear un nuevo proyecto
router.post('/', proyectoController.createProyecto);

// Actualizar un proyecto existente
router.put('/:id', proyectoController.updateProyecto);

// Eliminar un proyecto
router.delete('/:id', proyectoController.deleteProyecto);

router.post('/crearEquipoProyecto', proyectoController.crearEquipoProyecto);

module.exports = router;
