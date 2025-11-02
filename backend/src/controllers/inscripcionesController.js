const pool = require('../config/database');
const auditoriaService = require('../services/auditoriaService');

// Obtener todas las inscripciones
const getAllInscripciones = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT i.*, c.nombre as curso_nombre, c.precio as curso_precio
      FROM inscripciones i
      JOIN cursos c ON i.curso_id = c.id
      ORDER BY i.fecha_inscripcion DESC
    `);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener inscripciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener inscripciones'
    });
  }
};

// Obtener inscripciones por estudiante
const getInscripcionesByEstudiante = async (req, res) => {
  try {
    const { estudiante_id } = req.params;
    
    const result = await pool.query(`
      SELECT i.*, c.nombre as curso_nombre, c.descripcion, c.modalidad, 
             c.precio, c.sede, c.horario, c.duracion, c.imagen_url
      FROM inscripciones i
      JOIN cursos c ON i.curso_id = c.id
      WHERE i.estudiante_id = $1
      ORDER BY i.fecha_inscripcion DESC
    `, [estudiante_id]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener inscripciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener inscripciones'
    });
  }
};

// Obtener inscripciones por curso
const getInscripcionesByCurso = async (req, res) => {
  try {
    const { curso_id } = req.params;
    
    const result = await pool.query(`
      SELECT i.*, c.nombre as curso_nombre
      FROM inscripciones i
      JOIN cursos c ON i.curso_id = c.id
      WHERE i.curso_id = $1
      ORDER BY i.estudiante_nombre
    `, [curso_id]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener inscripciones:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener inscripciones'
    });
  }
};

// Crear inscripción
const createInscripcion = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const {
      estudiante_id,
      estudiante_nombre,
      estudiante_email,
      curso_id
    } = req.body;
    
    // Verificar que el curso existe y tiene cupos
    const cursoResult = await client.query(
      'SELECT * FROM cursos WHERE id = $1',
      [curso_id]
    );
    
    if (cursoResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        error: 'Curso no encontrado'
      });
    }
    
    const curso = cursoResult.rows[0];
    
    if (curso.inscritos >= curso.cupos) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        error: 'No hay cupos disponibles'
      });
    }
    
    // Verificar que el estudiante no esté ya inscrito
    const existeInscripcion = await client.query(
      'SELECT * FROM inscripciones WHERE estudiante_id = $1 AND curso_id = $2',
      [estudiante_id, curso_id]
    );
    
    if (existeInscripcion.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        error: 'Ya estás inscrito en este curso'
      });
    }
    
    // Crear inscripción
    const inscripcionResult = await client.query(
      `INSERT INTO inscripciones 
       (estudiante_id, estudiante_nombre, estudiante_email, curso_id, estado) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [estudiante_id, estudiante_nombre, estudiante_email, curso_id, 'pendiente_pago']
    );
    
    // Actualizar contador de inscritos
    await client.query(
      'UPDATE cursos SET inscritos = inscritos + 1 WHERE id = $1',
      [curso_id]
    );
    
    // Crear registro de pago pendiente
    await client.query(
      `INSERT INTO pagos 
       (inscripcion_id, estudiante_id, curso_id, monto, estado) 
       VALUES ($1, $2, $3, $4, $5)`,
      [inscripcionResult.rows[0].id, estudiante_id, curso_id, curso.precio, 'pendiente']
    );
    
    // Registrar en auditoría
    await client.query('COMMIT');
    
    // ✅ Enviar evento a auditoría social (asíncrono, no bloquea)
    auditoriaService.registrarInscripcion({
      inscripcion_id: inscripcionResult.rows[0].id,
      estudiante_id,
      estudiante_nombre,
      estudiante_email,
      curso_id,
      curso_nombre: curso.nombre,
      estado: 'pendiente_pago',
      ip: req.ip
    }).catch(err => console.error('Error en auditoría:', err));
    
    res.status(201).json({
      success: true,
      message: 'Inscripción creada exitosamente. Procede al pago.',
      data: inscripcionResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al crear inscripción:', error);
    res.status(500).json({
      success: false,
      error: 'Error al crear inscripción'
    });
  } finally {
    client.release();
  }
};

// Actualizar estado de inscripción
const updateInscripcion = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, nota_final } = req.body;
    
    const result = await pool.query(
      `UPDATE inscripciones 
       SET estado = $1, nota_final = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [estado, nota_final, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Inscripción no encontrada'
      });
    }
    
    res.json({
      success: true,
      message: 'Inscripción actualizada exitosamente',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al actualizar inscripción:', error);
    res.status(500).json({
      success: false,
      error: 'Error al actualizar inscripción'
    });
  }
};

// Cancelar inscripción
const cancelInscripcion = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { id } = req.params;
    
    // Obtener inscripción
    const inscripcionResult = await client.query(
      'SELECT * FROM inscripciones WHERE id = $1',
      [id]
    );
    
    if (inscripcionResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        error: 'Inscripción no encontrada'
      });
    }
    
    // Actualizar estado
    await client.query(
      `UPDATE inscripciones SET estado = 'cancelado' WHERE id = $1`,
      [id]
    );
    
    // Decrementar contador de inscritos
    await client.query(
      'UPDATE cursos SET inscritos = inscritos - 1 WHERE id = $1',
      [inscripcionResult.rows[0].curso_id]
    );
    
    await client.query('COMMIT');

        // ✅ Registrar cancelación en auditoría
    const inscripcion = inscripcionResult.rows[0];
    auditoriaService.registrarCancelacion({
      inscripcion_id: id,
      estudiante_id: inscripcion.estudiante_id,
      estudiante_nombre: inscripcion.estudiante_nombre,
      estudiante_email: inscripcion.estudiante_email,
      curso_id: inscripcion.curso_id,
      curso_nombre: 'Curso',  // Puedes hacer un JOIN si necesitas el nombre
      ip: req.ip
    }).catch(err => console.error('Error en auditoría:', err));
    
    res.json({
      success: true,
      message: 'Inscripción cancelada exitosamente'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al cancelar inscripción:', error);
    res.status(500).json({
      success: false,
      error: 'Error al cancelar inscripción'
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getAllInscripciones,
  getInscripcionesByEstudiante,
  getInscripcionesByCurso,
  createInscripcion,
  updateInscripcion,
  cancelInscripcion
};