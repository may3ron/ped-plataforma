const fetch = require('node-fetch');

const AUDITORIA_API_URL = process.env.AUDITORIA_API_URL || 'http://localhost:3003/api';

class AuditoriaService {
  
  // Registrar evento de auditoría
  async registrarEvento(evento) {
    try {
      console.log('📊 Registrando evento en auditoría:', evento);
      
      const response = await fetch(`${AUDITORIA_API_URL}/eventos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(evento)
      });
      
      if (!response.ok) {
        console.error('❌ Error al registrar evento:', response.status);
        return;
      }
      
      console.log('✅ Evento registrado exitosamente');
      
    } catch (error) {
      // No fallar la operación principal si auditoría falla
      console.error('⚠️ Error al enviar evento a auditoría:', error.message);
    }
  }
  
  // Evento: Inscripción creada
  async registrarInscripcion(data) {
    await this.registrarEvento({
      departamento_id: 1,
      departamento_nombre: "Educación",
      modulo_id: 102,
      modulo_nombre: "Inscripción a Curso",
      tipo: "inscripcion",
      accion: "crear",
      usuario_id: data.estudiante_id,
      usuario_email: data.estudiante_email,
      usuario_nombre: data.estudiante_nombre,
      recurso: "inscripciones",
      recurso_id: data.inscripcion_id,
      detalles: {
        curso_id: data.curso_id,
        curso_nombre: data.curso_nombre,
        estado: data.estado
      },
      timestamp: new Date().toISOString(),
      ip: data.ip || null
    });
  }
  
  // Evento: Pago procesado
  async registrarPago(data) {
    await this.registrarEvento({
      departamento_id: 1,
      departamento_nombre: "Educación",
      modulo_id: 102,
      modulo_nombre: "Inscripción a Curso",
      tipo: "pago",
      accion: "procesar",
      usuario_id: data.estudiante_id,
      usuario_email: data.estudiante_email,
      usuario_nombre: data.estudiante_nombre,
      recurso: "pagos",
      recurso_id: data.pago_id,
      detalles: {
        monto: data.monto,
        moneda: data.moneda || "GTQ",
        metodo_pago: data.metodo_pago,
        estado: data.estado,
        curso_nombre: data.curso_nombre
      },
      timestamp: new Date().toISOString(),
      ip: data.ip || null
    });
  }
  
  // Evento: Calificación registrada
  async registrarCalificacion(data) {
    await this.registrarEvento({
      departamento_id: 1,
      departamento_nombre: "Educación",
      modulo_id: 104,
      modulo_nombre: "Calificaciones",
      tipo: "calificacion",
      accion: "registrar",
      usuario_id: data.catedratico_id,
      usuario_email: data.catedratico_email,
      usuario_nombre: data.catedratico_nombre,
      recurso: "calificaciones",
      recurso_id: data.calificacion_id,
      detalles: {
        estudiante_id: data.estudiante_id,
        estudiante_nombre: data.estudiante_nombre,
        curso_nombre: data.curso_nombre,
        nota: data.nota,
        tipo_evaluacion: data.tipo_evaluacion
      },
      timestamp: new Date().toISOString(),
      ip: data.ip || null
    });
  }
  
  // Evento: Login
  async registrarLogin(data) {
    await this.registrarEvento({
      departamento_id: 1,
      departamento_nombre: "Educación",
      modulo_id: 101,
      modulo_nombre: "Registro de Estudiante",
      tipo: "autenticacion",
      accion: "login",
      usuario_id: data.usuario_id,
      usuario_email: data.usuario_email,
      usuario_nombre: data.usuario_nombre,
      recurso: "sesiones",
      recurso_id: data.session_id,
      detalles: {
        rol: data.rol,
        metodo: "AWS Cognito"
      },
      timestamp: new Date().toISOString(),
      ip: data.ip || null
    });
  }
}

module.exports = new AuditoriaService();