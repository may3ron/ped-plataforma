const express = require('express');
const router = express.Router();
const calificacionesController = require('../controllers/calificacionesController');

// Obtener todas las calificaciones (admin)
router.get('/', calificacionesController.getAllCalificaciones);

// Obtener calificaciones por estudiante
router.get('/estudiante/:estudiante_id', calificacionesController.getCalificacionesByEstudiante);

// Obtener calificaciones por curso
router.get('/curso/:curso_id', calificacionesController.getCalificacionesByCurso);

// Obtener promedio de estudiante en un curso
router.get('/promedio/:estudiante_id/:curso_id', calificacionesController.getPromedioEstudiante);

// Crear calificación (catedrático)
router.post('/', calificacionesController.createCalificacion);

// Actualizar calificación
router.put('/:id', calificacionesController.updateCalificacion);

// Eliminar calificación
router.delete('/:id', calificacionesController.deleteCalificacion);

module.exports = router;