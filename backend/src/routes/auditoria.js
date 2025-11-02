const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Obtener logs de auditoría
router.get('/logs', async (req, res) => {
  try {
    const { tipo, usuario_id, fecha_inicio, fecha_fin, limit = 100 } = req.query;
    
    let query = 'SELECT * FROM auditoria WHERE 1=1';
    const params = [];
    let paramCount = 1;
    
    if (tipo) {
      query += ` AND tipo = $${paramCount}`;
      params.push(tipo);
      paramCount++;
    }
    
    if (usuario_id) {
      query += ` AND usuario_id = $${paramCount}`;
      params.push(usuario_id);
      paramCount++;
    }
    
    if (fecha_inicio) {
      query += ` AND created_at >= $${paramCount}`;
      params.push(fecha_inicio);
      paramCount++;
    }
    
    if (fecha_fin) {
      query += ` AND created_at <= $${paramCount}`;
      params.push(fecha_fin);
      paramCount++;
    }
    
    query += ` ORDER BY created_at DESC LIMIT $${paramCount}`;
    params.push(limit);
    
    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener logs:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener logs'
    });
  }
});

// Obtener estadísticas de auditoría
router.get('/estadisticas', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        tipo,
        accion,
        COUNT(*) as total,
        DATE(created_at) as fecha
      FROM auditoria
      WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
      GROUP BY tipo, accion, DATE(created_at)
      ORDER BY fecha DESC, total DESC
    `);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas'
    });
  }
});

// Obtener actividad por usuario
router.get('/usuario/:usuario_id', async (req, res) => {
  try {
    const { usuario_id } = req.params;
    const { limit = 50 } = req.query;
    
    const result = await pool.query(
      `SELECT * FROM auditoria 
       WHERE usuario_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2`,
      [usuario_id, limit]
    );
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener actividad:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener actividad'
    });
  }
});

module.exports = router;