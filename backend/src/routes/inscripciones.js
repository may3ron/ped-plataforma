const express = require('express');
const router = express.Router();
const inscripcionesController = require('../controllers/inscripcionesController');

// Obtener todas las inscripciones (admin)
router.get('/', inscripcionesController.getAllInscripciones);

// Obtener inscripciones por estudiante
router.get('/estudiante/:estudiante_id', inscripcionesController.getInscripcionesByEstudiante);

// Obtener inscripciones por curso
router.get('/curso/:curso_id', inscripcionesController.getInscripcionesByCurso);

// Crear inscripción
router.post('/', inscripcionesController.createInscripcion);

// Actualizar inscripción
router.put('/:id', inscripcionesController.updateInscripcion);

// Cancelar inscripción
router.delete('/:id', inscripcionesController.cancelInscripcion);

module.exports = router;