// src/services/apiService.js

import cognitoService from './cognitoService';

// URLs de los servicios de otros grupos (ajustar según sea necesario)
const API_ENDPOINTS = {
  // Backend propio
  backend: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  
  // Servicio de Pagos Digitales
  pagosDigitales: import.meta.env.VITE_PAGOS_API_URL || 'http://localhost:3002/api/pagos',
  
  // Servicio de Auditoría Social
  auditoriaSocial: import.meta.env.VITE_AUDITORIA_API_URL || 'http://localhost:3003/api/auditoria',
};

// Log para verificar que las URLs se cargaron correctamente
console.log('🔧 Configuración de APIs:', {
  backend: API_ENDPOINTS.backend,
  pagosDigitales: API_ENDPOINTS.pagosDigitales,
  auditoriaSocial: API_ENDPOINTS.auditoriaSocial
});

class ApiService {
  /**
   * Realizar una petición HTTP con autenticación
   */
  async request(url, options = {}) {
    try {
      // Obtener headers con token de autenticación
      const authHeaders = await cognitoService.getApiHeaders();
      
      const config = {
        ...options,
        headers: {
          ...authHeaders,
          ...options.headers,
        },
      };

      console.log(`🌐 Petición a: ${url}`);
      const response = await fetch(url, config);

      // Verificar si la respuesta es exitosa
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || 
          `Error ${response.status}: ${response.statusText}`
        );
      }

      // Retornar los datos
      return await response.json();
    } catch (error) {
      console.error(`❌ Error en petición a ${url}:`, error);
      throw error;
    }
  }

  /**
   * GET request
   */
  async get(url, options = {}) {
    return this.request(url, {
      ...options,
      method: 'GET',
    });
  }

  /**
   * POST request
   */
  async post(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT request
   */
  async put(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   */
  async delete(url, options = {}) {
    return this.request(url, {
      ...options,
      method: 'DELETE',
    });
  }

  // ===========================================
  // MÉTODOS PARA PAGOS DIGITALES
  // ===========================================

  /**
   * Enviar solicitud de pago al grupo de Pagos Digitales
   * @param {Object} datosPago - Información del pago
   * @returns {Promise} Respuesta del servicio de pagos
   */
  async solicitarPago(datosPago) {
    try {
      console.log('💳 Enviando solicitud de pago...', datosPago);
      
      const payload = {
        // Información del estudiante
        estudianteId: datosPago.estudianteId,
        estudianteNombre: datosPago.estudianteNombre,
        estudianteEmail: datosPago.estudianteEmail,
        
        // Información del curso
        cursoId: datosPago.cursoId,
        cursoNombre: datosPago.cursoNombre,
        
        // Detalles del pago
        monto: datosPago.monto,
        descripcion: datosPago.descripcion || `Pago de curso: ${datosPago.cursoNombre}`,
        moneda: datosPago.moneda || 'GTQ',
        
        // Metadata adicional
        plataforma: 'PED-PLATAFORMA',
        timestamp: new Date().toISOString(),
      };

      const response = await this.post(
        `${API_ENDPOINTS.pagosDigitales}/solicitar`,
        payload
      );

      console.log('✅ Respuesta de Pagos Digitales:', response);
      return response;
    } catch (error) {
      console.error('❌ Error solicitando pago:', error);
      throw new Error('No se pudo procesar la solicitud de pago. Por favor, intenta de nuevo.');
    }
  }

  /**
   * Verificar estado de un pago
   * @param {string} pagoId - ID del pago
   * @returns {Promise} Estado del pago
   */
  async verificarEstadoPago(pagoId) {
    try {
      console.log('🔍 Verificando estado del pago:', pagoId);
      
      const response = await this.get(
        `${API_ENDPOINTS.pagosDigitales}/estado/${pagoId}`
      );

      console.log('✅ Estado del pago:', response);
      return response;
    } catch (error) {
      console.error('❌ Error verificando estado del pago:', error);
      throw new Error('No se pudo verificar el estado del pago.');
    }
  }

  /**
   * Webhook para recibir confirmación de pago
   * (Este método sería llamado por el servicio de pagos)
   */
  async confirmarPago(pagoId, datosConfirmacion) {
    try {
      console.log('✅ Confirmación de pago recibida:', pagoId, datosConfirmacion);
      
      // Aquí puedes actualizar el estado en tu base de datos
      // o notificar a otros componentes de la aplicación
      
      return {
        success: true,
        message: 'Pago confirmado exitosamente',
        pagoId,
        datosConfirmacion
      };
    } catch (error) {
      console.error('❌ Error confirmando pago:', error);
      throw error;
    }
  }

  // ===========================================
  // MÉTODOS PARA AUDITORÍA SOCIAL
  // ===========================================

  /**
   * Enviar evento de auditoría
   * @param {Object} eventoAuditoria - Datos del evento a auditar
   * @returns {Promise} Respuesta del servicio de auditoría
   */
  async registrarEventoAuditoria(eventoAuditoria) {
    try {
      console.log('📊 Registrando evento de auditoría...', eventoAuditoria);
      
      const payload = {
        // Información del evento
        tipo: eventoAuditoria.tipo, // Ej: 'pago', 'inscripcion', 'calificacion'
        accion: eventoAuditoria.accion, // Ej: 'crear', 'modificar', 'eliminar'
        
        // Usuario que realiza la acción
        usuarioId: eventoAuditoria.usuarioId,
        usuarioNombre: eventoAuditoria.usuarioNombre,
        usuarioRol: eventoAuditoria.usuarioRol,
        
        // Detalles del evento
        entidad: eventoAuditoria.entidad, // Ej: 'curso', 'estudiante', 'pago'
        entidadId: eventoAuditoria.entidadId,
        datosAnteriores: eventoAuditoria.datosAnteriores,
        datosNuevos: eventoAuditoria.datosNuevos,
        
        // Metadata
        descripcion: eventoAuditoria.descripcion,
        plataforma: 'PED-PLATAFORMA',
        timestamp: new Date().toISOString(),
        ip: eventoAuditoria.ip || 'N/A',
      };

      const response = await this.post(
        `${API_ENDPOINTS.auditoriaSocial}/evento`,
        payload
      );

      console.log('✅ Evento registrado en Auditoría Social:', response);
      return response;
    } catch (error) {
      console.error('❌ Error registrando evento de auditoría:', error);
      // No lanzar error para no bloquear la operación principal
      // La auditoría es importante pero no debe detener el flujo
      console.warn('⚠️ La auditoría falló, pero la operación continuó');
      return { success: false, error: error.message };
    }
  }

  /**
   * Reportar anomalía para auditoría
   * @param {Object} anomalia - Datos de la anomalía detectada
   * @returns {Promise} Respuesta del servicio de auditoría
   */
  async reportarAnomalia(anomalia) {
    try {
      console.log('⚠️ Reportando anomalía...', anomalia);
      
      const payload = {
        tipo: 'anomalia',
        severidad: anomalia.severidad || 'media', // 'baja', 'media', 'alta', 'critica'
        categoria: anomalia.categoria, // Ej: 'pago_sospechoso', 'acceso_no_autorizado'
        descripcion: anomalia.descripcion,
        
        // Contexto
        usuarioAfectado: anomalia.usuarioAfectado,
        entidadAfectada: anomalia.entidadAfectada,
        
        // Datos adicionales
        evidencia: anomalia.evidencia,
        plataforma: 'PED-PLATAFORMA',
        timestamp: new Date().toISOString(),
      };

      const response = await this.post(
        `${API_ENDPOINTS.auditoriaSocial}/anomalia`,
        payload
      );

      console.log('✅ Anomalía reportada:', response);
      return response;
    } catch (error) {
      console.error('❌ Error reportando anomalía:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Obtener reportes de auditoría
   * @param {Object} filtros - Filtros para los reportes
   * @returns {Promise} Reportes de auditoría
   */
  async obtenerReportesAuditoria(filtros = {}) {
    try {
      console.log('📋 Obteniendo reportes de auditoría...', filtros);
      
      const queryParams = new URLSearchParams(filtros).toString();
      const url = `${API_ENDPOINTS.auditoriaSocial}/reportes${queryParams ? `?${queryParams}` : ''}`;
      
      const response = await this.get(url);

      console.log('✅ Reportes obtenidos:', response);
      return response;
    } catch (error) {
      console.error('❌ Error obteniendo reportes:', error);
      throw new Error('No se pudieron obtener los reportes de auditoría.');
    }
  }

  // ===========================================
  // MÉTODOS DE UTILIDAD
  // ===========================================

  /**
   * Wrapper para operaciones que requieren auditoría automática
   * @param {Function} operation - Operación a ejecutar
   * @param {Object} auditData - Datos para la auditoría
   */
  async operacionConAuditoria(operation, auditData) {
    try {
      // Ejecutar la operación
      const result = await operation();

      // Registrar en auditoría (no bloquear si falla)
      this.registrarEventoAuditoria({
        ...auditData,
        resultado: 'exitoso',
        datosNuevos: result,
      }).catch(err => console.warn('Auditoría falló:', err));

      return result;
    } catch (error) {
      // Registrar error en auditoría
      this.registrarEventoAuditoria({
        ...auditData,
        resultado: 'fallido',
        error: error.message,
      }).catch(err => console.warn('Auditoría falló:', err));

      throw error;
    }
  }
}

export default new ApiService();