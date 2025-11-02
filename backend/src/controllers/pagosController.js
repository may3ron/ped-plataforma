const pool = require('../config/database');

// Obtener todos los pagos
const getAllPagos = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.nombre as curso_nombre, i.estudiante_nombre
      FROM pagos p
      JOIN cursos c ON p.curso_id = c.id
      LEFT JOIN inscripciones i ON p.inscripcion_id = i.id
      ORDER BY p.created_at DESC
    `);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener pagos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener pagos'
    });
  }
};

// Obtener pagos por estudiante
const getPagosByEstudiante = async (req, res) => {
  try {
    const { estudiante_id } = req.params;
    
    const result = await pool.query(`
      SELECT p.*, c.nombre as curso_nombre, c.modalidad
      FROM pagos p
      JOIN cursos c ON p.curso_id = c.id
      WHERE p.estudiante_id = $1
      ORDER BY p.created_at DESC
    `, [estudiante_id]);
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error al obtener pagos:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener pagos'
    });
  }
};

// Obtener un pago por ID
const getPagoById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(`
      SELECT p.*, c.nombre as curso_nombre, i.estudiante_nombre, i.estudiante_email
      FROM pagos p
      JOIN cursos c ON p.curso_id = c.id
      LEFT JOIN inscripciones i ON p.inscripcion_id = i.id
      WHERE p.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Pago no encontrado'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error al obtener pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error al obtener pago'
    });
  }
};

// Procesar pago (simulado)
const procesarPago = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const {
      inscripcion_id,
      metodo_pago,
      referencia,
      transaccion_id
    } = req.body;
    
    console.log('💳 Procesando pago para inscripción:', inscripcion_id);
    
    // Actualizar pago a completado
    const pagoResult = await client.query(
      `UPDATE pagos 
       SET estado = 'completado',
           metodo_pago = $1,
           referencia = $2,
           transaccion_id = $3,
           fecha_pago = CURRENT_TIMESTAMP
       WHERE inscripcion_id = $4
       RETURNING *`,
      [metodo_pago, referencia, transaccion_id || 'TXN-' + Date.now(), inscripcion_id]
    );
    
    if (pagoResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        error: 'Pago no encontrado'
      });
    }
    
    // ✅ ACTUALIZAR INSCRIPCIÓN A ACTIVO
    await client.query(
      `UPDATE inscripciones 
       SET estado = 'activo'
       WHERE id = $1`,
      [inscripcion_id]
    );
    
    console.log('✅ Inscripción activada:', inscripcion_id);

    // Registrar en auditoría
    await client.query(
      `INSERT INTO auditoria (tipo, accion, usuario_id, usuario_rol, recurso, recurso_id, detalles)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      ['pago', 'procesar', pagoResult.rows[0].estudiante_id, 'estudiante', 'pagos', pagoResult.rows[0].id, JSON.stringify(req.body)]
    );
    
    await client.query('COMMIT');
    
    res.json({
      success: true,
      message: 'Pago procesado exitosamente',
      data: pagoResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error al procesar pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar pago'
    });
  } finally {
    client.release();
  }
};

// Webhook para recibir confirmación de pago (desde microservicio Pagos Digitales)
const webhookPago = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const {
      transaccion_id,
      inscripcion_id,
      estado,
      metodo_pago,
      referencia
    } = req.body;
    
    // Actualizar pago
    await client.query(
      `UPDATE pagos 
       SET estado = $1, metodo_pago = $2, referencia = $3, 
           fecha_pago = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE inscripcion_id = $4`,
      [estado, metodo_pago, referencia, inscripcion_id]
    );
    
    // Si el pago fue exitoso, actualizar inscripción
    if (estado === 'completado') {
      await client.query(
        `UPDATE inscripciones SET estado = 'activo' WHERE id = $1`,
        [inscripcion_id]
      );
    }
    
    // Registrar en auditoría
    await client.query(
      `INSERT INTO auditoria (tipo, accion, usuario_id, usuario_rol, recurso, detalles)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      ['pago', 'webhook', 'pagos_digitales', 'sistema', 'pagos', JSON.stringify(req.body)]
    );
    
    await client.query('COMMIT');
    
    res.json({
      success: true,
      message: 'Pago actualizado desde webhook'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en webhook de pago:', error);
    res.status(500).json({
      success: false,
      error: 'Error al procesar webhook'
    });
  } finally {
    client.release();
  }
};

module.exports = {
  getAllPagos,
  getPagosByEstudiante,
  getPagoById,
  procesarPago,
  webhookPago
};