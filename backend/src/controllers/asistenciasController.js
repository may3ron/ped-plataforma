const pool = require('../config/database');

// Obtener asistencias por curso
const getAsistenciasByCurso = async (req, res) => {
  try {
    const { curso_id } = req.params;
    const { fecha } = req.query;
    
    let query = `
      SELECT a.*, i.estudiante_nombre, i.estudiante_email
      FROM asistencias a
      JOIN inscripciones i ON a.inscripcion_id = i.id
      WHERE a.curso_id = $1
    `;
    const params = [curso_id];
    
    if (fecha) {
      query += ' AND a.fecha = $2';
      params.push(fecha);
    }
    
    query += ' ORDER BY a.fecha DESC, i.estudiante_nombre';
    
    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener asistencias:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener asistencias'
    });
  }
};

// Obtener asistencias por estudiante
const getAsistenciasByEstudiante = async (req, res) => {
  try {
    const { estudiante_id } = req.params;
    
    const result = await pool.query(`
      SELECT a.*, c.nombre as curso_nombre
      FROM asistencias a
      JOIN cursos c ON a.curso_id = c.id
      WHERE a.estudiante_id = $1
      ORDER BY a.fecha DESC
    `, [estudiante_id]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener asistencias:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener asistencias'
    });
  }
};

// Registrar asistencia
const registrarAsistencia = async (req, res) => {
  try {
    const {
      inscripcion_id,
      estudiante_id,
      curso_id,
      fecha,
      estado,
      observaciones
    } = req.body;
    
    // Verificar si ya existe registro para esta fecha
    const existe = await pool.query(
      'SELECT * FROM asistencias WHERE inscripcion_id = $1 AND fecha = $2',
      [inscripcion_id, fecha]
    );
    
    if (existe.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Ya existe un registro de asistencia para esta fecha'
      });
    }
    
    const result = await pool.query(
      `INSERT INTO asistencias 
       (inscripcion_id, estudiante_id, curso_id, fecha, estado, observaciones) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [inscripcion_id, estudiante_id, curso_id, fecha, estado, observaciones]
    );
    
    res.status(201).json({
      success: true,
      message: 'Asistencia registrada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al registrar asistencia:', error);
    res.status(500).json({
      success: false,
      error: 'Error al registrar asistencia'
    });
  }
};

// Actualizar asistencia
const updateAsistencia = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, observaciones } = req.body;
    
    const result = await pool.query(
      `UPDATE asistencias 
       SET estado = $1, observaciones = $2
       WHERE id = $3
       RETURNING *`,
      [estado, observaciones, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Asistencia no encontrada'
      });
    }
    
    res.json({
      success: true,
      message: 'Asistencia actualizada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar asistencia:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar asistencia'
    });
  }
};

// Obtener estadísticas de asistencia
const getEstadisticasAsistencia = async (req, res) => {
  try {
    const { estudiante_id, curso_id } = req.params;
    
    const result = await pool.query(`
      SELECT 
        COUNT(*) as total_clases,
        SUM(CASE WHEN estado = 'presente' THEN 1 ELSE 0 END) as presentes,
        SUM(CASE WHEN estado = 'ausente' THEN 1 ELSE 0 END) as ausentes,
        SUM(CASE WHEN estado = 'tardanza' THEN 1 ELSE 0 END) as tardanzas,
        SUM(CASE WHEN estado = 'justificado' THEN 1 ELSE 0 END) as justificados,
        ROUND((SUM(CASE WHEN estado = 'presente' THEN 1 ELSE 0 END)::numeric / 
               NULLIF(COUNT(*), 0)) * 100, 2) as porcentaje_asistencia
      FROM asistencias
      WHERE estudiante_id = $1 AND curso_id = $2
    `, [estudiante_id, curso_id]);
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener estadísticas'
    });
  }
};

module.exports = {
  getAsistenciasByCurso,
  getAsistenciasByEstudiante,
  registrarAsistencia,
  updateAsistencia,
  getEstadisticasAsistencia
};