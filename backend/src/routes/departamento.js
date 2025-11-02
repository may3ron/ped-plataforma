const express = require('express');
const router = express.Router();

// GET /api/departamento - Información del departamento de Educación
router.get('/', (req, res) => {
  res.json({
    id: 1,
    nombre: "Educación",
    modulos: [
      { id: 101, nombre: "Registro de Estudiante" },
      { id: 102, nombre: "Inscripción a Curso" },
      { id: 103, nombre: "Gestión de Cursos" },
      { id: 104, nombre: "Calificaciones" },
      { id: 105, nombre: "Asistencias" }
    ]
  });
});

module.exports = router;