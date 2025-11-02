const pool = require('../config/database');

// Obtener todos los cursos
const getAllCursos = async (req, res) => {
  try {
    const { estado } = req.query;
    
    let query = 'SELECT * FROM cursos';
    const params = [];
    
    if (estado) {
      query += ' WHERE estado = $1';
      params.push(estado);
    }
    
    query += ' ORDER BY fecha_inicio DESC';
    
    const result = await pool.query(query, params);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener cursos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener cursos'
    });
  }
};

// Obtener un curso por ID
const getCursoById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM cursos WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener curso'
    });
  }
};

// Crear nuevo curso
const createCurso = async (req, res) => {
  try {
    const {
      nombre,
      descripcion,
      modalidad,
      precio,
      cupos,
      sede,
      fecha_inicio,
      duracion,
      horario,
      imagen_url
    } = req.body;
    
    const result = await pool.query(
      `INSERT INTO cursos 
       (nombre, descripcion, modalidad, precio, cupos, sede, fecha_inicio, duracion, horario, imagen_url) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [nombre, descripcion, modalidad, precio, cupos, sede, fecha_inicio, duracion, horario, imagen_url]
    );
    
    // Registrar en auditoría
    await pool.query(
      `INSERT INTO auditoria (tipo, accion, usuario_id, usuario_rol, recurso, recurso_id, detalles)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      ['curso', 'crear', req.user?.sub || 'sistema', req.user?.rol || 'admin', 'cursos', result.rows[0].id, JSON.stringify(req.body)]
    );
    
    res.status(201).json({
      success: true,
      message: 'Curso creado exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al crear curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear curso'
    });
  }
};

// Actualizar curso
const updateCurso = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nombre,
      descripcion,
      modalidad,
      precio,
      cupos,
      catedratico_id,
      sede,
      fecha_inicio,
      duracion,
      horario,
      estado,
      imagen_url
    } = req.body;
    
    const result = await pool.query(
      `UPDATE cursos 
       SET nombre = $1, descripcion = $2, modalidad = $3, precio = $4, cupos = $5,
           catedratico_id = $6, sede = $7, fecha_inicio = $8, duracion = $9,
           horario = $10, estado = $11, imagen_url = $12, updated_at = CURRENT_TIMESTAMP
       WHERE id = $13
       RETURNING *`,
      [nombre, descripcion, modalidad, precio, cupos, catedratico_id, sede, fecha_inicio, duracion, horario, estado, imagen_url, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }
    
    // Registrar en auditoría
    await pool.query(
      `INSERT INTO auditoria (tipo, accion, usuario_id, usuario_rol, recurso, recurso_id, detalles)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      ['curso', 'actualizar', req.user?.sub || 'sistema', req.user?.rol || 'admin', 'cursos', id, JSON.stringify(req.body)]
    );
    
    res.json({
      success: true,
      message: 'Curso actualizado exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar curso'
    });
  }
};

// Eliminar curso
const deleteCurso = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      'DELETE FROM cursos WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }
    
    // Registrar en auditoría
    await pool.query(
      `INSERT INTO auditoria (tipo, accion, usuario_id, usuario_rol, recurso, recurso_id, detalles)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      ['curso', 'eliminar', req.user?.sub || 'sistema', req.user?.rol || 'admin', 'cursos', id, JSON.stringify(result.rows[0])]
    );
    
    res.json({
      success: true,
      message: 'Curso eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar curso:', error);
    res.status(500).json({
      success: false,
      error: 'Error al eliminar curso'
    });
  }
};

// Obtener cursos de un catedrático
const getCursosByCatedratico = async (req, res) => {
  try {
    const { catedratico_id } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM cursos WHERE catedratico_id = $1 ORDER BY fecha_inicio DESC',
      [catedratico_id]
    );
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener cursos del catedrático:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener cursos'
    });
  }
};

module.exports = {
  getAllCursos,
  getCursoById,
  createCurso,
  updateCurso,
  deleteCurso,
  getCursosByCatedratico
};