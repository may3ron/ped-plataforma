const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// GET /api/pagos-digitales/estudiante/:estudiante_id
// Información de pagos para integración con PayPal
router.get('/estudiante/:estudiante_id', async (req, res) => {
  try {
    const { estudiante_id } = req.params;
    
    // Obtener información del estudiante
    const estudianteQuery = await pool.query(`
      SELECT DISTINCT 
        estudiante_id as matricula,
        estudiante_nombre as nombre,
        estudiante_email as correo_electronico
      FROM inscripciones
      WHERE estudiante_id = $1
      LIMIT 1
    `, [estudiante_id]);
    
    if (estudianteQuery.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Estudiante no encontrado'
      });
    }
    
    const estudiante = estudianteQuery.rows[0];
    
    // Separar nombre y apellidos
    const nombreCompleto = estudiante.nombre.split(' ');
    const nombre = nombreCompleto[0] || estudiante.nombre;
    const apellidos = nombreCompleto.slice(1).join(' ') || '';
    
    // Obtener pagos pendientes con información del curso
    const pagosQuery = await pool.query(`
      SELECT 
        p.id as pago_id,
        p.inscripcion_id,
        c.nombre as concepto,
        c.precio as precio_gtq,
        p.estado,
        i.fecha_inscripcion
      FROM pagos p
      JOIN inscripciones i ON p.inscripcion_id = i.id
      JOIN cursos c ON p.curso_id = c.id
      WHERE p.estudiante_id = $1 AND p.estado = 'pendiente'
      ORDER BY i.fecha_inscripcion DESC
    `, [estudiante_id]);
    
    // Convertir precios a USD (1 USD = ~8 GTQ, pero usar $1-2 como pidieron)
    const conceptos_pago = pagosQuery.rows.map(pago => ({
      pago_id: pago.pago_id,
      inscripcion_id: pago.inscripcion_id,
      concepto: `Inscripción - ${pago.concepto}`,
      tipo: 'Inscripción',
      precio_gtq: parseFloat(pago.precio_gtq),
      precio_usd: 1.00,  // Precio fijo en $1 USD como solicitaron
      estado: pago.estado,
      descripcion: `Pago de inscripción para el curso ${pago.concepto}`
    }));
    
    // Respuesta final
    res.json({
      success: true,
      estudiante: {
        matricula: estudiante.matricula,
        nombre: nombre,
        apellidos: apellidos,
        correo_electronico: estudiante.correo_electronico
      },
      conceptos_pago: conceptos_pago,
      total_pendiente_usd: conceptos_pago.reduce((sum, p) => sum + p.precio_usd, 0),
      total_pendiente_gtq: conceptos_pago.reduce((sum, p) => sum + p.precio_gtq, 0),
      moneda: "USD"
    });
    
  } catch (error) {
    console.error('Error al obtener información de pagos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener información de pagos'
    });
  }
});

// GET /api/pagos-digitales/tipos
// Tipos de pago disponibles
router.get('/tipos', (req, res) => {
  res.json({
    success: true,
    tipos_pago: [
      {
        tipo: "Inscripción",
        descripcion: "Pago de inscripción a curso",
        precio_usd: 1.00
      },
      {
        tipo: "Mensualidad",
        descripcion: "Pago mensual de curso",
        precio_usd: 1.00
      },
      {
        tipo: "Matrícula",
        descripcion: "Pago de matrícula (carnet)",
        precio_usd: 2.00
      }
    ]
  });
});

module.exports = router;