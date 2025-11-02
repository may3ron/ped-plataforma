const pool = require('../config/database');

// Obtener todas las calificaciones
const getAllCalificaciones = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ca.*, c.nombre as curso_nombre, i.estudiante_nombre
      FROM calificaciones ca
      JOIN inscripciones i ON ca.inscripcion_id = i.id
      JOIN cursos c ON ca.curso_id = c.id
      ORDER BY ca.fecha_calificacion DESC
    `);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener calificaciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener calificaciones'
    });
  }
};

// Obtener calificaciones por estudiante
const getCalificacionesByEstudiante = async (req, res) => {
  try {
    const { estudiante_id } = req.params;
    
    const result = await pool.query(`
      SELECT ca.*, c.nombre as curso_nombre, c.modalidad
      FROM calificaciones ca
      JOIN cursos c ON ca.curso_id = c.id
      WHERE ca.estudiante_id = $1
      ORDER BY ca.fecha_calificacion DESC
    `, [estudiante_id]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener calificaciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener calificaciones'
    });
  }
};

// Obtener calificaciones por curso
const getCalificacionesByCurso = async (req, res) => {
  try {
    const { curso_id } = req.params;
    
    const result = await pool.query(`
      SELECT ca.*, i.estudiante_nombre, i.estudiante_email
      FROM calificaciones ca
      JOIN inscripciones i ON ca.inscripcion_id = i.id
      WHERE ca.curso_id = $1
      ORDER BY i.estudiante_nombre
    `, [curso_id]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener calificaciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener calificaciones'
    });
  }
};

// Crear calificación
const createCalificacion = async (req, res) => {
  try {
    const {
      inscripcion_id,
      estudiante_id,
      curso_id,
      catedratico_id,
      tipo,
      nota,
      peso,
      observaciones
    } = req.body;
    
    // Validar que la nota esté entre 0 y 100
    if (nota < 0 || nota > 100) {
      return res.status(400).json({
        success: false,
        error: 'La nota debe estar entre 0 y 100'
      });
    }
    
    const result = await pool.query(
      `INSERT INTO calificaciones 
       (inscripcion_id, estudiante_id, curso_id, catedratico_id, tipo, nota, peso, observaciones) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [inscripcion_id, estudiante_id, curso_id, catedratico_id, tipo, nota, peso, observaciones]
    );
    
    // Si es calificación final, actualizar la inscripción
    if (tipo === 'final') {
      await pool.query(
        `UPDATE inscripciones SET nota_final = $1 WHERE id = $2`,
        [nota, inscripcion_id]
      );
    }
    
    // Registrar en auditoría
    await pool.query(
      `INSERT INTO auditoria (tipo, accion, usuario_id, usuario_rol, recurso, recurso_id, detalles)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      ['calificacion', 'crear', catedratico_id, 'catedratico', 'calificaciones', result.rows[0].id, JSON.stringify(req.body)]
    );
    
    res.status(201).json({
      success: true,
      message: 'Calificación creada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear calificación:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear calificación'
    });
  }
};

// Actualizar calificación
const updateCalificacion = async (req, res) => {
  try {
    const { id } = req.params;
    const { nota, observaciones } = req.body;
    
    // Validar que la nota esté entre 0 y 100
    if (nota < 0 || nota > 100) {
      return res.status(400).json({
        success: false,
        error: 'La nota debe estar entre 0 y 100'
      });
    }
    
    const result = await pool.query(
      `UPDATE calificaciones 
       SET nota = $1, observaciones = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [nota, observaciones, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Calificación no encontrada'
      });
    }
    
    res.json({
      success: true,
      message: 'Calificación actualizada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar calificación:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar calificación'
    });
  }
};

// Eliminar calificación
const deleteCalificacion = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM calificaciones WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Calificación no encontrada'
      });
    }
    
    res.json({
      success: true,
      message: 'Calificación eliminada exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar calificación:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar calificación'
    });
  }
};

// Calcular promedio de un estudiante en un curso
const getPromedioEstudiante = async (req, res) => {
  try {
    const { estudiante_id, curso_id } = req.params;
    
    const result = await pool.query(`
      SELECT 
        AVG(nota) as promedio,
        COUNT(*) as total_calificaciones,
        SUM(CASE WHEN peso IS NOT NULL THEN nota * peso ELSE nota END) / 
        NULLIF(SUM(CASE WHEN peso IS NOT NULL THEN peso ELSE 1 END), 0) as promedio_ponderado
      FROM calificaciones
      WHERE estudiante_id = $1 AND curso_id = $2
    `, [estudiante_id, curso_id]);
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al calcular promedio:', error);
    res.status(500).json({
      success: false,
      error: 'Error al calcular promedio'
    });
  }
};

module.exports = {
  getAllCalificaciones,
  getCalificacionesByEstudiante,
  getCalificacionesByCurso,
  createCalificacion,
  updateCalificacion,
  deleteCalificacion,
  getPromedioEstudiante
};