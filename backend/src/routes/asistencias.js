const express = require('express');
const router = express.Router();
const asistenciasController = require('../controllers/asistenciasController');

// Obtener asistencias por curso
router.get('/curso/:curso_id', asistenciasController.getAsistenciasByCurso);

// Obtener asistencias por estudiante
router.get('/estudiante/:estudiante_id', asistenciasController.getAsistenciasByEstudiante);

// Obtener estadísticas de asistencia
router.get('/estadisticas/:estudiante_id/:curso_id', asistenciasController.getEstadisticasAsistencia);

// Registrar asistencia
router.post('/', asistenciasController.registrarAsistencia);

// Actualizar asistencia
router.put('/:id', asistenciasController.updateAsistencia);

module.exports = router;