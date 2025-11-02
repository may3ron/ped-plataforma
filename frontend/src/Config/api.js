// Configuración de la API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

console.log('📡 API Base URL:', API_BASE_URL);

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Método genérico para hacer peticiones
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error en la petición');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // ============================================
  // 📚 CURSOS
  // ============================================
  async getCursos(estado = null) {
    const query = estado ? `?estado=${estado}` : '';
    return this.request(`/cursos${query}`);
  }

  async getCursoById(id) {
    return this.request(`/cursos/${id}`);
  }

  async getCursosByCatedratico(catedraticoId) {
  return this.request(`/cursos/catedratico/${catedraticoId}`);
  }

  async createCurso(cursoData) {
    return this.request('/cursos', {
      method: 'POST',
      body: JSON.stringify(cursoData),
    });
  }

  async updateCurso(id, cursoData) {
    return this.request(`/cursos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(cursoData),
    });
  }

  async deleteCurso(id) {
    return this.request(`/cursos/${id}`, {
      method: 'DELETE',
    });
  }

  

  // ============================================
  // 📝 INSCRIPCIONES
  // ============================================
  async getInscripciones() {
    return this.request('/inscripciones');
  }

  async getInscripcionesByEstudiante(estudianteId) {
    return this.request(`/inscripciones/estudiante/${estudianteId}`);
  }

  async getInscripcionesByCurso(cursoId) {
    return this.request(`/inscripciones/curso/${cursoId}`);
  }

  async createInscripcion(inscripcionData) {
    return this.request('/inscripciones', {
      method: 'POST',
      body: JSON.stringify(inscripcionData),
    });
  }

  async updateInscripcion(id, data) {
    return this.request(`/inscripciones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async cancelInscripcion(id) {
    return this.request(`/inscripciones/${id}`, {
      method: 'DELETE',
    });
  }

  // ============================================
  // 💰 PAGOS
  // ============================================
  async getPagos() {
    return this.request('/pagos');
  }

  async getPagosByEstudiante(estudianteId) {
    return this.request(`/pagos/estudiante/${estudianteId}`);
  }

  async getPagoById(id) {
    return this.request(`/pagos/${id}`);
  }

async procesarPago(pagoData) {
  // ⚠️ SIMULACIÓN TEMPORAL - Marca como completado
  console.warn('⚠️ Usando simulación temporal de pago (se marcará como completado)');
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: 'Pago procesado exitosamente.',
        data: {
          id: Date.now(),
          inscripcion_id: pagoData.inscripcion_id,
          estudiante_id: pagoData.estudiante_id,
          curso_id: pagoData.curso_id,
          monto: pagoData.monto,
          estado: 'completado',  // ✅ CAMBIAR A COMPLETADO
          metodo_pago: pagoData.metodo_pago || 'Simulado',
          referencia: pagoData.referencia,
          transaccion_id: 'TXN-' + Date.now(),
          fecha_pago: new Date().toISOString(),
          created_at: new Date().toISOString()
        }
      });
    }, 1000);
  });
  
  /* ⚠️ DESCOMENTAR CUANDO EL MICROSERVICIO ESTÉ LISTO:
  return this.request('/pagos/procesar', {
    method: 'POST',
    body: JSON.stringify(pagoData),
  });
  */
}

  // ============================================
  // 📊 CALIFICACIONES
  // ============================================
  async getCalificaciones() {
    return this.request('/calificaciones');
  }

  async getCalificacionesByEstudiante(estudianteId) {
    return this.request(`/calificaciones/estudiante/${estudianteId}`);
  }

  async getCalificacionesByCurso(cursoId) {
    return this.request(`/calificaciones/curso/${cursoId}`);
  }

  async createCalificacion(calificacionData) {
    return this.request('/calificaciones', {
      method: 'POST',
      body: JSON.stringify(calificacionData),
    });
  }

  async updateCalificacion(id, data) {
    return this.request(`/calificaciones/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getPromedioEstudiante(estudianteId, cursoId) {
    return this.request(`/calificaciones/promedio/${estudianteId}/${cursoId}`);
  }

  // ============================================
  // 📅 ASISTENCIAS
  // ============================================
  async getAsistenciasByCurso(cursoId, fecha = null) {
    const query = fecha ? `?fecha=${fecha}` : '';
    return this.request(`/asistencias/curso/${cursoId}${query}`);
  }

  async getAsistenciasByEstudiante(estudianteId) {
    return this.request(`/asistencias/estudiante/${estudianteId}`);
  }

  async registrarAsistencia(asistenciaData) {
    return this.request('/asistencias', {
      method: 'POST',
      body: JSON.stringify(asistenciaData),
    });
  }

  async getEstadisticasAsistencia(estudianteId, cursoId) {
    return this.request(`/asistencias/estadisticas/${estudianteId}/${cursoId}`);
  }

  // ============================================
  // 🔍 AUDITORÍA
  // ============================================
  async getLogs(filtros = {}) {
    const queryParams = new URLSearchParams(filtros).toString();
    return this.request(`/auditoria/logs?${queryParams}`);
  }

  async getEstadisticasAuditoria() {
    return this.request('/auditoria/estadisticas');
  }
}

export default new ApiService();