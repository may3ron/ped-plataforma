import React, { useState, useEffect } from 'react';
import { Camera, BookOpen, Users, CreditCard, BarChart3, Settings, LogOut, Menu, X, Home, GraduationCap, FileText, Calendar, DollarSign, Award, Bell, Search, Filter, Download, Eye, Edit, Trash2, Plus, Check, AlertCircle, UserPlus, UserCheck, ClipboardList, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import cognitoService from './services/cognitoService';
import apiService from './services/apiService';
import PrivateRoute from './components/PrivateRoute';
import AuthCallback from './components/AuthCallback';
import Login from './components/Login';

// Datos iniciales expandidos
const cursosIniciales = [
  { id: 1, nombre: 'Python Avanzado', modalidad: 'Virtual', precio: 2500, cupos: 30, inscritos: 0, catedratico: null, sede: 'Online', fechaInicio: '2025-11-01', duracion: '8 semanas', estado: 'Activo' },
  { id: 2, nombre: 'Base de Datos', modalidad: 'Presencial', precio: 3000, cupos: 25, inscritos: 0, catedratico: null, sede: 'Campus Central', fechaInicio: '2025-11-05', duracion: '10 semanas', estado: 'Activo' },
  { id: 3, nombre: 'Ciberseguridad', modalidad: 'Virtual', precio: 3500, cupos: 35, inscritos: 0, catedratico: null, sede: 'Online', fechaInicio: '2025-11-10', duracion: '12 semanas', estado: 'Activo' },
  { id: 4, nombre: 'Inteligencia Artificial', modalidad: 'Híbrido', precio: 4000, cupos: 20, inscritos: 0, catedratico: null, sede: 'Campus Central', fechaInicio: '2025-11-15', duracion: '16 semanas', estado: 'Activo' },
  { id: 5, nombre: 'Redes y Telecomunicaciones', modalidad: 'Presencial', precio: 2800, cupos: 28, inscritos: 0, catedratico: null, sede: 'Campus Norte', fechaInicio: '2025-11-20', duracion: '8 semanas', estado: 'Activo' },
  { id: 6, nombre: 'Desarrollo Web Full Stack', modalidad: 'Virtual', precio: 3200, cupos: 40, inscritos: 0, catedratico: null, sede: 'Online', fechaInicio: '2025-11-25', duracion: '14 semanas', estado: 'Activo' },
  { id: 7, nombre: 'Ingeniería Social', modalidad: 'Presencial', precio: 2200, cupos: 30, inscritos: 0, catedratico: null, sede: 'Campus Central', fechaInicio: '2025-11-28', duracion: '6 semanas', estado: 'Activo' },
  { id: 8, nombre: 'Electricidad Industrial', modalidad: 'Presencial', precio: 2700, cupos: 20, inscritos: 0, catedratico: null, sede: 'Campus Norte', fechaInicio: '2025-12-01', duracion: '10 semanas', estado: 'Activo' },
];

const App = () => {
  alert('useEffect corriendo');
   console.log('🎯 APP COMPONENTE CARGANDO');
  // ============================================
  // 🔐 ESTADO DE AUTENTICACIÓN CON COGNITO
  // ============================================
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  // Estados globales (igual que antes)
  const [cursos, setCursos] = useState(cursosIniciales);
  const [inscripciones, setInscripciones] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [calificaciones, setCalificaciones] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [catedraticos, setCatedraticos] = useState([]);
  const [asignacionesCatedratico, setAsignacionesCatedratico] = useState([]);
  
  // Estados de UI
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [selectedCurso, setSelectedCurso] = useState(null);
  const [selectedEstudiante, setSelectedEstudiante] = useState(null);

// ============================================
// 🔄 CARGAR USUARIO AL INICIAR
// ============================================
useEffect(() => {
  
  }, []);

  // ============================================
  // 🚪 CERRAR SESIÓN CON COGNITO
  // ============================================
  const handleLogout = async () => {
    try {
      // Registrar en auditoría antes de cerrar sesión
      await apiService.registrarEventoAuditoria({
        tipo: 'autenticacion',
        accion: 'cierre_sesion',
        usuarioId: currentUser.id,
        usuarioNombre: currentUser.nombre,
        usuarioRol: currentUser.rol,
        entidad: 'sesion',
        descripcion: 'Usuario cerró sesión en la plataforma'
      });

      // Cerrar sesión en Cognito
      await cognitoService.logout();
    } catch (error) {
      console.error('Error cerrando sesión:', error);
    }
  };

// ============================================
// 2️⃣ PROCESAR PAGO (ESTUDIANTE)
// ============================================
const handlePago = async (inscripcion, metodoPago = 'Tarjeta') => {
  try {
    console.log('💳 Iniciando proceso de pago...', inscripcion);
    
    // Preparar datos del pago para enviar a Pagos Digitales
    const datosPago = {
      estudianteId: currentUser.id,
      estudianteNombre: currentUser.nombre,
      estudianteEmail: currentUser.email,
      cursoId: inscripcion.cursoId,
      cursoNombre: inscripcion.cursoNombre,
      monto: inscripcion.precio,
      descripcion: `Pago de curso: ${inscripcion.cursoNombre}`,
      moneda: 'GTQ',
      metodoPago: metodoPago
    };

    // 🔗 Enviar solicitud al servicio de Pagos Digitales
    const respuestaPago = await apiService.solicitarPago(datosPago);
    
    console.log('✅ Respuesta de Pagos Digitales:', respuestaPago);

    // Verificar si el pago fue exitoso
    if (respuestaPago.success || respuestaPago.estado === 'aprobado' || respuestaPago.estado === 'completado') {
      // Crear registro de pago local
      const nuevoPago = {
        id: respuestaPago.pagoId || Date.now(),
        inscripcionId: inscripcion.id,
        estudianteId: inscripcion.estudianteId,
        estudianteNombre: inscripcion.estudianteNombre,
        cursoNombre: inscripcion.cursoNombre,
        monto: inscripcion.precio,
        metodoPago: respuestaPago.metodoPago || metodoPago,
        fecha: new Date().toISOString(),
        estado: 'Completado',
        numeroTransaccion: respuestaPago.referencia || respuestaPago.numeroTransaccion || `TXN-${Date.now()}`,
        plataformaPago: 'Pagos Digitales'
      };

      // Actualizar estado de pagos
      setPagos([...pagos, nuevoPago]);
      
      // Actualizar estado de la inscripción
      setInscripciones(inscripciones.map(i => 
        i.id === inscripcion.id 
          ? { ...i, estado: 'Pagado', estadoAcademico: 'Cursando' } 
          : i
      ));

      // Incrementar contador de inscritos en el curso
      setCursos(cursos.map(c => 
        c.id === inscripcion.cursoId 
          ? { ...c, inscritos: c.inscritos + 1 } 
          : c
      ));

      // 📊 Registrar en auditoría
      await apiService.registrarEventoAuditoria({
        tipo: 'pago',
        accion: 'crear',
        usuarioId: currentUser.id,
        usuarioNombre: currentUser.nombre,
        usuarioRol: currentUser.rol,
        entidad: 'pago',
        entidadId: nuevoPago.id,
        datosNuevos: nuevoPago,
        descripcion: `Pago exitoso de ${inscripcion.precio} GTQ para el curso ${inscripcion.cursoNombre}`
      }).catch(err => console.warn('Auditoría falló:', err));

      // Cerrar modal si está abierto
      setShowModal(false);
      
      alert(`✅ ¡Pago procesado exitosamente!\n\n📄 Transacción: ${nuevoPago.numeroTransaccion}\n💰 Monto: Q${inscripcion.precio}\n\nTu inscripción está confirmada.`);
    } else {
      throw new Error(respuestaPago.mensaje || respuestaPago.error || 'El pago fue rechazado por el sistema de pagos');
    }
  } catch (error) {
    console.error('❌ Error procesando pago:', error);
    
    // 🚨 Reportar anomalía en auditoría
    await apiService.reportarAnomalia({
      severidad: 'media',
      categoria: 'pago_fallido',
      descripcion: `Error procesando pago: ${error.message}`,
      usuarioAfectado: currentUser.id,
      entidadAfectada: inscripcion.cursoId,
      evidencia: { 
        error: error.message, 
        inscripcion,
        timestamp: new Date().toISOString()
      }
    }).catch(err => console.warn('Reporte de anomalía falló:', err));

    alert(`❌ Error procesando el pago\n\n${error.message}\n\nPor favor, intenta de nuevo o contacta a soporte.`);
  }
};


// ============================================
// 4️⃣ CATEDRÁTICO: ASIGNARSE A UN CURSO
// ============================================
const handleAsignarseACurso = async (curso) => {
  try {
    // Verificar si ya está asignado
    const yaAsignado = asignacionesCatedratico.find(
      a => a.cursoId === curso.id && a.catedraticoId === currentUser.id
    );
    
    if (yaAsignado) {
      alert('Ya estás asignado a este curso');
      return;
    }

    // Crear nueva asignación
    const nuevaAsignacion = {
      id: Date.now(),
      cursoId: curso.id,
      catedraticoId: currentUser.id,
      catedraticoNombre: currentUser.nombre,
      fecha: new Date().toISOString().split('T')[0]
    };

    // Actualizar estado
    setAsignacionesCatedratico([...asignacionesCatedratico, nuevaAsignacion]);
    
    // Actualizar el curso con el catedrático
    setCursos(cursos.map(c => 
      c.id === curso.id ? { ...c, catedratico: currentUser.nombre } : c
    ));

    // 📊 Registrar en auditoría
    await apiService.registrarEventoAuditoria({
      tipo: 'asignacion_curso',
      accion: 'crear',
      usuarioId: currentUser.id,
      usuarioNombre: currentUser.nombre,
      usuarioRol: currentUser.rol,
      entidad: 'curso',
      entidadId: curso.id,
      datosNuevos: nuevaAsignacion,
      descripcion: `Catedrático asignado al curso: ${curso.nombre}`
    }).catch(err => console.warn('Auditoría falló:', err));

    alert(`✅ Te has asignado exitosamente al curso: ${curso.nombre}`);
  } catch (error) {
    console.error('Error en asignación:', error);
    alert('Error al asignarte al curso. Por favor, intenta de nuevo.');
  }
};

// ============================================
// 1️⃣ INSCRIPCIÓN A CURSO (ESTUDIANTE)
// ============================================
const handleInscripcion = async (curso) => {
  try {
    // Validar que el curso tenga catedrático
    if (!curso.catedratico) {
      alert('Este curso aún no tiene un catedrático asignado');
      return;
    }

    // Validar que no esté ya inscrito
    const yaInscrito = inscripciones.find(
      i => i.cursoId === curso.id && i.estudianteId === currentUser.id
    );

    if (yaInscrito) {
      alert('Ya estás inscrito en este curso');
      return;
    }

    // Crear nueva inscripción
    const nuevaInscripcion = {
      id: Date.now(),
      cursoId: curso.id,
      cursoNombre: curso.nombre,
      estudianteId: currentUser.id,
      estudianteNombre: currentUser.nombre,
      catedratico: curso.catedratico,
      fecha: new Date().toISOString().split('T')[0],
      estado: 'Pendiente Pago',
      estadoAcademico: 'Inscrito',
      precio: curso.precio,
      modalidad: curso.modalidad
    };

    // Actualizar estado
    setInscripciones([...inscripciones, nuevaInscripcion]);

    // Registrar en auditoría
    await apiService.registrarEventoAuditoria({
      tipo: 'inscripcion',
      accion: 'crear',
      usuarioId: currentUser.id,
      usuarioNombre: currentUser.nombre,
      usuarioRol: currentUser.rol,
      entidad: 'inscripcion',
      entidadId: nuevaInscripcion.id,
      datosNuevos: nuevaInscripcion,
      descripcion: `Nueva inscripción al curso: ${curso.nombre}`
    }).catch(err => console.warn('Auditoría falló:', err));

    alert(`✅ Te has inscrito exitosamente a: ${curso.nombre}\n\n⚠️ Procede al pago para confirmar tu inscripción.`);
  } catch (error) {
    console.error('Error en inscripción:', error);
    alert('Error al procesar la inscripción. Por favor, intenta de nuevo.');
  }
};

  // PAGO: Procesar pago
  const handlePagoLocal = (inscripcion, metodoPago) => {
    const nuevoPago = {
      id: Date.now(),
      inscripcionId: inscripcion.id,
      estudianteId: inscripcion.estudianteId,
      estudianteNombre: inscripcion.estudianteNombre,
      cursoNombre: inscripcion.cursoNombre,
      monto: inscripcion.precio,
      metodoPago,
      fecha: new Date().toISOString(),
      estado: 'Completado',
      numeroTransaccion: `TXN-${Math.floor(Math.random() * 1000000)}`
    };

    setPagos([...pagos, nuevoPago]);
    
    setInscripciones(inscripciones.map(i => 
      i.id === inscripcion.id ? { ...i, estado: 'Pagado', estadoAcademico: 'Cursando' } : i
    ));
    
    setShowModal(false);
    alert('Pago procesado exitosamente');
  };

// ============================================
// 3️⃣ CALIFICAR ESTUDIANTE (CATEDRÁTICO)
// ============================================
const handleCalificar = async (inscripcion, nota, asistencia) => {
  try {
    // Validar datos
    if (!nota || !asistencia) {
      alert('Por favor ingresa la nota y asistencia');
      return;
    }

    const notaNum = parseFloat(nota);
    const asistenciaNum = parseInt(asistencia);

    if (notaNum < 0 || notaNum > 100) {
      alert('La nota debe estar entre 0 y 100');
      return;
    }

    if (asistenciaNum < 0 || asistenciaNum > 100) {
      alert('La asistencia debe estar entre 0 y 100%');
      return;
    }

    // Crear nueva calificación
    const nuevaCalificacion = {
      id: Date.now(),
      inscripcionId: inscripcion.id,
      estudianteId: inscripcion.estudianteId,
      estudianteNombre: inscripcion.estudianteNombre,
      cursoId: inscripcion.cursoId,
      cursoNombre: inscripcion.cursoNombre,
      nota: notaNum,
      asistencia: asistenciaNum,
      estado: notaNum >= 61 ? 'Aprobado' : 'Reprobado',
      fecha: new Date().toISOString().split('T')[0],
      catedraticoId: currentUser.id,
      catedraticoNombre: currentUser.nombre
    };

    // Actualizar estado de calificaciones
    setCalificaciones([...calificaciones, nuevaCalificacion]);
    
    // Actualizar estado académico de la inscripción
    setInscripciones(inscripciones.map(i => 
      i.id === inscripcion.id 
        ? { 
            ...i, 
            estadoAcademico: nuevaCalificacion.estado,
            notaFinal: notaNum,
            asistenciaFinal: asistenciaNum
          } 
        : i
    ));

    // 📊 Registrar en auditoría
    await apiService.registrarEventoAuditoria({
      tipo: 'calificacion',
      accion: 'crear',
      usuarioId: currentUser.id,
      usuarioNombre: currentUser.nombre,
      usuarioRol: currentUser.rol,
      entidad: 'calificacion',
      entidadId: nuevaCalificacion.id,
      datosNuevos: nuevaCalificacion,
      descripcion: `Calificación asignada: ${inscripcion.estudianteNombre} - Curso: ${inscripcion.cursoNombre} - Nota: ${notaNum}/100 - Estado: ${nuevaCalificacion.estado}`
    }).catch(err => console.warn('Auditoría falló:', err));

    // Cerrar modal
    setShowModal(false);

    alert(`✅ Calificación guardada exitosamente\n\nEstudiante: ${inscripcion.estudianteNombre}\nNota: ${notaNum}/100\nAsistencia: ${asistenciaNum}%\nEstado: ${nuevaCalificacion.estado}`);
  } catch (error) {
    console.error('Error calificando:', error);
    alert('Error al guardar la calificación. Por favor, intenta de nuevo.');
  }
};

// ============================================
// 5️⃣ ADMIN: ASIGNAR CATEDRÁTICO A CURSO
// ============================================
const handleAsignarCatedratico = async (cursoId, catedraticoId) => {
  try {
    const curso = cursos.find(c => c.id === cursoId);
    const catedratico = catedraticos.find(c => c.id === catedraticoId);

    if (!curso || !catedratico) {
      alert('Curso o catedrático no encontrado');
      return;
    }

    // Verificar si ya está asignado
    const yaAsignado = asignacionesCatedratico.find(
      a => a.cursoId === cursoId && a.catedraticoId === catedraticoId
    );

    if (yaAsignado) {
      alert('Este catedrático ya está asignado a este curso');
      return;
    }

    // Crear asignación
    const nuevaAsignacion = {
      id: Date.now(),
      cursoId: cursoId,
      catedraticoId: catedraticoId,
      catedraticoNombre: catedratico.nombre,
      fecha: new Date().toISOString().split('T')[0],
      asignadoPor: currentUser.id
    };

    // Actualizar estados
    setAsignacionesCatedratico([...asignacionesCatedratico, nuevaAsignacion]);
    
    setCursos(cursos.map(c => 
      c.id === cursoId ? { ...c, catedratico: catedratico.nombre } : c
    ));

    // 📊 Registrar en auditoría
    await apiService.registrarEventoAuditoria({
      tipo: 'asignacion_curso',
      accion: 'crear',
      usuarioId: currentUser.id,
      usuarioNombre: currentUser.nombre,
      usuarioRol: currentUser.rol,
      entidad: 'curso',
      entidadId: cursoId,
      datosNuevos: nuevaAsignacion,
      descripcion: `Administrador asignó a ${catedratico.nombre} al curso ${curso.nombre}`
    }).catch(err => console.warn('Auditoría falló:', err));

    setShowModal(false);
    alert(`✅ Catedrático ${catedratico.nombre} asignado exitosamente al curso ${curso.nombre}`);
  } catch (error) {
    console.error('Error asignando catedrático:', error);
    alert('Error al asignar catedrático. Por favor, intenta de nuevo.');
  }
};

  // Login View
  const LoginView = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-purple-900 p-4">
      <div className="absolute inset-0 bg-black opacity-20"></div>
      <div className="relative w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white text-center">
            <GraduationCap className="w-16 h-16 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">PED</h1>
            <p className="text-blue-100">Plataforma de Educación Digital</p>
          </div>
          
          <div className="p-8">
            {currentView === 'login' ? (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="tu@email.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contraseña
                  </label>
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  onClick={handleLogin}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105"
                >
                  Iniciar Sesión
                </button>

                <div className="text-center space-y-2">
                  <button
                    onClick={() => setCurrentView('register')}
                    className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                  >
                    ¿No tienes cuenta? Regístrate
                  </button>
                  <div>
                    <button className="text-gray-500 hover:text-gray-700 text-sm">
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Registro de Estudiante</h2>
                
                <input
                  type="text"
                  placeholder="Nombre completo"
                  value={registerForm.nombre}
                  onChange={(e) => setRegisterForm({...registerForm, nombre: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                
                <input
                  type="number"
                  placeholder="Edad"
                  value={registerForm.edad}
                  onChange={(e) => setRegisterForm({...registerForm, edad: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                
                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                
                <input
                  type="tel"
                  placeholder="Teléfono"
                  value={registerForm.telefono}
                  onChange={(e) => setRegisterForm({...registerForm, telefono: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                
                <input
                  type="text"
                  placeholder="Dirección"
                  value={registerForm.direccion}
                  onChange={(e) => setRegisterForm({...registerForm, direccion: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />

                <button
                  onClick={handleRegister}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700"
                >
                  Registrarse
                </button>

                <button
                  onClick={() => setCurrentView('login')}
                  className="w-full text-blue-600 hover:text-blue-800 font-medium"
                >
                  ← Volver al login
                </button>
              </div>
            )}

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <p className="text-xs text-gray-600 font-semibold mb-2">Usuarios de prueba:</p>
              <div className="text-xs text-gray-600 space-y-1">
                <p>Estudiante: estudiante@ped.edu / estudiante123</p>
                <p>Catedrático: catedratico@ped.edu / catedratico123</p>
                <p>Admin: admin@ped.edu / admin123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Sidebar
  const Sidebar = () => {
    const menuItems = {
      estudiante: [
        { icon: Home, label: 'Dashboard', view: 'dashboard' },
        { icon: BookOpen, label: 'Cursos Disponibles', view: 'cursos' },
        { icon: FileText, label: 'Mis Inscripciones', view: 'inscripciones' },
        { icon: CreditCard, label: 'Mis Pagos', view: 'pagos' },
        { icon: Award, label: 'Calificaciones', view: 'calificaciones' },
      ],
      catedratico: [
        { icon: Home, label: 'Dashboard', view: 'dashboard' },
        { icon: BookOpen, label: 'Cursos Disponibles', view: 'cursos-disponibles' },
        { icon: ClipboardList, label: 'Mis Cursos', view: 'mis-cursos' },
        { icon: Users, label: 'Mis Estudiantes', view: 'estudiantes' },
        { icon: Award, label: 'Calificar', view: 'calificar' },
        { icon: BarChart3, label: 'Reportes', view: 'reportes' },
      ],
      administrador: [
        { icon: Home, label: 'Dashboard', view: 'dashboard' },
        { icon: BookOpen, label: 'Gestión Cursos', view: 'gestion-cursos' },
        { icon: Users, label: 'Estudiantes', view: 'usuarios' },
        { icon: GraduationCap, label: 'Catedráticos', view: 'catedraticos' },
        { icon: CreditCard, label: 'Pagos', view: 'admin-pagos' },
        { icon: BarChart3, label: 'Reportes', view: 'admin-reportes' },
        { icon: Settings, label: 'Configuración', view: 'configuracion' },
      ]
    };

    const items = menuItems[currentUser?.rol] || [];

    return (
      <div className={`fixed left-0 top-0 h-full bg-gradient-to-b from-gray-900 to-gray-800 text-white transition-all duration-300 z-40 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-8 h-8 text-blue-400" />
                <span className="font-bold text-lg">PED</span>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-700 rounded-lg"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-180px)]">
          {items.map((item, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentView(item.view)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                currentView === item.view
                  ? 'bg-blue-600 text-white'
                  : 'hover:bg-gray-700 text-gray-300'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-red-600 transition-all text-gray-300"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </div>
    );
  };

  // Dashboard
  const Dashboard = () => {
    const stats = {
      estudiante: [
        { label: 'Cursos Inscritos', value: inscripciones.filter(i => i.estudianteId === currentUser.id).length, icon: BookOpen, color: 'blue' },
        { label: 'Pagos Pendientes', value: inscripciones.filter(i => i.estudianteId === currentUser.id && i.estado === 'Pendiente Pago').length, icon: CreditCard, color: 'red' },
        { label: 'Cursos Aprobados', value: inscripciones.filter(i => i.estudianteId === currentUser.id && i.estadoAcademico === 'Aprobado').length, icon: Award, color: 'green' },
        { label: 'Promedio General', value: calcularPromedioEstudiante(), icon: TrendingUp, color: 'purple' },
      ],
      catedratico: [
        { label: 'Cursos Asignados', value: asignacionesCatedratico.filter(a => a.catedraticoId === currentUser.id).length, icon: BookOpen, color: 'blue' },
        { label: 'Estudiantes Totales', value: contarEstudiantesCatedratico(), icon: Users, color: 'green' },
        { label: 'Calificaciones Pendientes', value: contarCalificacionesPendientes(), icon: FileText, color: 'yellow' },
        { label: 'Tasa Aprobación', value: calcularTasaAprobacion() + '%', icon: TrendingUp, color: 'purple' },
      ],
      administrador: [
        { label: 'Total Estudiantes', value: estudiantes.length, icon: Users, color: 'blue' },
        { label: 'Cursos Activos', value: cursos.filter(c => c.estado === 'Activo').length, icon: BookOpen, color: 'green' },
        { label: 'Ingresos del Mes', value: 'Q' + calcularIngresosMes(), icon: DollarSign, color: 'emerald' },
        { label: 'Pagos Pendientes', value: inscripciones.filter(i => i.estado === 'Pendiente Pago').length, icon: CreditCard, color: 'red' },
      ]
    };

    function calcularPromedioEstudiante() {
      const calif = calificaciones.filter(c => c.estudianteId === currentUser.id);
      if (calif.length === 0) return '0';
      const promedio = calif.reduce((sum, c) => sum + c.nota, 0) / calif.length;
      return promedio.toFixed(1);
    }

    function contarEstudiantesCatedratico() {
      const cursosAsignados = asignacionesCatedratico
        .filter(a => a.catedraticoId === currentUser.id)
        .map(a => a.cursoId);
      
      return inscripciones.filter(i => 
        cursosAsignados.includes(i.cursoId) && i.estado === 'Pagado'
      ).length;
    }

    function contarCalificacionesPendientes() {
      const cursosAsignados = asignacionesCatedratico
        .filter(a => a.catedraticoId === currentUser.id)
        .map(a => a.cursoId);
      
      const inscritosPagados = inscripciones.filter(i => 
        cursosAsignados.includes(i.cursoId) && i.estado === 'Pagado'
      );

      const calificados = calificaciones.filter(c => c.catedraticoId === currentUser.id);
      
      return inscritosPagados.length - calificados.length;
    }

    function calcularTasaAprobacion() {
      const calif = calificaciones.filter(c => c.catedraticoId === currentUser.id);
      if (calif.length === 0) return 0;
      const aprobados = calif.filter(c => c.estado === 'Aprobado').length;
      return ((aprobados / calif.length) * 100).toFixed(0);
    }

    function calcularIngresosMes() {
      const mesActual = new Date().getMonth();
      const ingresos = pagos
        .filter(p => new Date(p.fecha).getMonth() === mesActual)
        .reduce((sum, p) => sum + p.monto, 0);
      return ingresos.toLocaleString();
    }

    const currentStats = stats[currentUser?.rol] || [];

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
          <h1 className="text-3xl font-bold text-gray-800">
            Bienvenido, {currentUser?.nombre}
          </h1>
          <p className="text-gray-600 mt-2">
            {currentUser?.rol === 'estudiante' && 'Explora nuestros cursos y continúa tu formación académica'}
            {currentUser?.rol === 'catedratico' && 'Gestiona tus cursos y estudiantes'}
            {currentUser?.rol === 'administrador' && 'Panel de administración del sistema'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentStats.map((stat, idx) => (
            <div key={idx} className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
                </div>
                <div className={`p-4 bg-${stat.color}-100 rounded-full`}>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {currentUser?.rol === 'estudiante' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Mis Próximos Cursos</h3>
              <div className="space-y-3">
                {inscripciones
                  .filter(i => i.estudianteId === currentUser.id && i.estado === 'Pagado')
                  .slice(0, 3)
                  .map((insc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-800">{insc.cursoNombre}</p>
                        <p className="text-sm text-gray-600">Prof. {insc.catedratico}</p>
                      </div>
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Notificaciones</h3>
              <div className="space-y-3">
                {inscripciones.filter(i => i.estudianteId === currentUser.id && i.estado === 'Pendiente Pago').length > 0 && (
                  <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
                    <Bell className="w-5 h-5 text-yellow-600 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-800">Pago Pendiente</p>
                      <p className="text-sm text-gray-600">Tienes pagos pendientes por realizar</p>
                    </div>
                  </div>
                )}
                <div className="flex items-start space-x-3 p-4 bg-green-50 rounded-lg">
                  <Check className="w-5 h-5 text-green-600 mt-1" />
                  <div>
                    <p className="font-semibold text-gray-800">Sistema Actualizado</p>
                    <p className="text-sm text-gray-600">Nuevas funcionalidades disponibles</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Vista de Cursos (Estudiantes)
  const CursosView = () => {
    const [filtroModalidad, setFiltroModalidad] = useState('Todos');
    const [busqueda, setBusqueda] = useState('');

    const cursosFiltrados = cursos.filter(curso => {
      const matchModalidad = filtroModalidad === 'Todos' || curso.modalidad === filtroModalidad;
      const matchBusqueda = curso.nombre.toLowerCase().includes(busqueda.toLowerCase());
      return matchModalidad && matchBusqueda && curso.estado === 'Activo';
    });

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Catálogo de Cursos</h2>
          
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar cursos..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-2 flex-wrap">
              {['Todos', 'Virtual', 'Presencial', 'Híbrido'].map((modalidad) => (
                <button
                  key={modalidad}
                  onClick={() => setFiltroModalidad(modalidad)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    filtroModalidad === modalidad
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {modalidad}
                </button>
              ))}
            </div>
          </div>
        </div>

        {cursosFiltrados.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No se encontraron cursos</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cursosFiltrados.map((curso) => (
              <div key={curso.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all transform hover:-translate-y-1">
                <div className={`h-2 ${
                  curso.modalidad === 'Virtual' ? 'bg-blue-500' :
                  curso.modalidad === 'Presencial' ? 'bg-green-500' :
                  'bg-purple-500'
                }`}></div>
                
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-800">{curso.nombre}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      curso.modalidad === 'Virtual' ? 'bg-blue-100 text-blue-700' :
                      curso.modalidad === 'Presencial' ? 'bg-green-100 text-green-700' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {curso.modalidad}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {curso.catedratico ? (
                      <div className="flex items-center text-gray-600">
                        <Users className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium">{curso.catedratico}</span>
                      </div>
                    ) : (
                      <div className="flex items-center text-gray-400">
                        <AlertCircle className="w-4 h-4 mr-2" />
                        <span className="text-sm">Sin catedrático asignado</span>
                      </div>
                    )}
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm">Inicio: {curso.fechaInicio}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="text-sm">Duración: {curso.duracion}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <BookOpen className="w-4 h-4 mr-2" />
                      <span className="text-sm">Cupos: {curso.inscritos}/{curso.cupos}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <span className="text-2xl font-bold text-blue-600">Q{curso.precio}</span>
                    <button
                      onClick={() => {
                        if (currentUser?.rol === 'estudiante') {
                          handleInscripcion(curso);
                        } else {
                          alert('Solo los estudiantes pueden inscribirse');
                        }
                      }}
                      disabled={!curso.catedratico || curso.inscritos >= curso.cupos}
                      className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {curso.inscritos >= curso.cupos ? 'Lleno' : 'Inscribirse'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Vista Inscripciones del Estudiante
  const InscripcionesView = () => {
    const misInscripciones = inscripciones.filter(i => i.estudianteId === currentUser?.id);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Mis Inscripciones</h2>
          
          {misInscripciones.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No tienes inscripciones activas</p>
              <button
                onClick={() => setCurrentView('cursos')}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Explorar Cursos
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {misInscripciones.map((insc) => (
                <div key={insc.id} className="bg-gray-50 rounded-lg p-6 border-l-4 border-blue-500">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800">{insc.cursoNombre}</h3>
                      <div className="mt-2 space-y-1">
                        <p className="text-gray-600 text-sm">
                          <strong>Catedrático:</strong> {insc.catedratico}
                        </p>
                        <p className="text-gray-600 text-sm">
                          <strong>Modalidad:</strong> {insc.modalidad}
                        </p>
                        <p className="text-gray-600 text-sm">
                          <strong>Fecha de inscripción:</strong> {insc.fecha}
                        </p>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          insc.estado === 'Pagado' ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {insc.estado}
                        </span>
                        {insc.estadoAcademico && (
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            insc.estadoAcademico === 'Aprobado' ? 'bg-green-100 text-green-700' :
                            insc.estadoAcademico === 'Reprobado' ? 'bg-red-100 text-red-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {insc.estadoAcademico}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">Q{insc.precio}</p>
                      {insc.estado === 'Pendiente Pago' && (
                        <button
                          onClick={() => {
                            setModalContent({ tipo: 'pago', inscripcion: insc });
                            setShowModal(true);
                          }}
                          className="mt-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          Pagar Ahora
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Vista Pagos del Estudiante
  const PagosEstudianteView = () => {
    const misPagos = pagos.filter(p => p.estudianteId === currentUser?.id);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Historial de Pagos</h2>
          
          {misPagos.length === 0 ? (
            <div className="text-center py-12">
              <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No tienes pagos registrados</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Fecha</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Curso</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Método</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Monto</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">No. Transacción</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {misPagos.map((pago) => (
                    <tr key={pago.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {new Date(pago.fecha).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">{pago.cursoNombre}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{pago.metodoPago}</td>
                      <td className="px-6 py-4 text-sm font-bold text-green-600">Q{pago.monto}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-mono">{pago.numeroTransaccion}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                          {pago.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Vista Calificaciones del Estudiante
  const CalificacionesEstudianteView = () => {
    const misCalificaciones = calificaciones.filter(c => c.estudianteId === currentUser?.id);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Mis Calificaciones</h2>
          
          {misCalificaciones.length === 0 ? (
            <div className="text-center py-12">
              <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Aún no tienes calificaciones</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {misCalificaciones.map((calif) => (
                <div key={calif.id} className="bg-gray-50 rounded-lg p-6 border-l-4 border-blue-500">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800">{calif.cursoNombre}</h3>
                      <p className="text-gray-600 mt-1">Fecha: {calif.fecha}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Nota</p>
                          <p className={`text-3xl font-bold ${
                            calif.nota >= 61 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {calif.nota}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Asistencia</p>
                          <p className="text-2xl font-bold text-blue-600">{calif.asistencia}%</p>
                        </div>
                      </div>
                      <span className={`mt-2 inline-block px-4 py-1 rounded-full text-sm font-semibold ${
                        calif.estado === 'Aprobado' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {calif.estado}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Vista Cursos Disponibles para Catedrático
  const CursosDisponiblesCatedraticoView = () => {
    const [busqueda, setBusqueda] = useState('');
    
    const cursosDisponibles = cursos.filter(c => {
      const matchBusqueda = c.nombre.toLowerCase().includes(busqueda.toLowerCase());
      return matchBusqueda && c.estado === 'Activo';
    });

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Cursos Disponibles para Asignación</h2>
          
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar cursos..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cursosDisponibles.map((curso) => {
            const yaAsignado = asignacionesCatedratico.find(
              a => a.cursoId === curso.id && a.catedraticoId === currentUser.id
            );

            return (
              <div key={curso.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all">
                <div className={`h-2 ${yaAsignado ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">{curso.nombre}</h3>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm">Inicio: {curso.fechaInicio}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="text-sm">{curso.duracion}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="w-4 h-4 mr-2" />
                      <span className="text-sm">Cupos: {curso.cupos}</span>
                    </div>
                    {curso.catedratico && (
                      <div className="flex items-center text-blue-600">
                        <UserCheck className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium">{curso.catedratico}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleAsignarseACurso(curso)}
                    disabled={yaAsignado}
                    className={`w-full py-2 rounded-lg font-semibold transition-all ${
                      yaAsignado
                        ? 'bg-green-100 text-green-700 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                    }`}
                  >
                    {yaAsignado ? '✓ Ya Asignado' : 'Asignarme a este Curso'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Vista Mis Cursos del Catedrático
  const MisCursosView = () => {
    const misCursos = asignacionesCatedratico
      .filter(a => a.catedraticoId === currentUser.id)
      .map(a => cursos.find(c => c.id === a.cursoId))
      .filter(c => c);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Mis Cursos Asignados</h2>
          
          {misCursos.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No tienes cursos asignados</p>
              <button
                onClick={() => setCurrentView('cursos-disponibles')}
                className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Ver Cursos Disponibles
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {misCursos.map((curso) => {
                const estudiantesInscritos = inscripciones.filter(
                  i => i.cursoId === curso.id && i.estado === 'Pagado'
                );

                return (
                  <div key={curso.id} className="bg-gray-50 rounded-lg p-6 border-l-4 border-blue-500">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800">{curso.nombre}</h3>
                        <div className="mt-2 grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Modalidad</p>
                            <p className="font-semibold text-gray-800">{curso.modalidad}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Inicio</p>
                            <p className="font-semibold text-gray-800">{curso.fechaInicio}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Estudiantes</p>
                            <p className="font-semibold text-gray-800">{estudiantesInscritos.length}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Sede</p>
                            <p className="font-semibold text-gray-800">{curso.sede}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedCurso(curso);
                            setCurrentView('estudiantes');
                          }}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Ver Estudiantes
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Vista Estudiantes del Catedrático
  const EstudiantesCatedraticoView = () => {
    const cursosAsignados = asignacionesCatedratico
      .filter(a => a.catedraticoId === currentUser.id)
      .map(a => a.cursoId);
    
    const estudiantesInscritos = inscripciones.filter(i => 
      cursosAsignados.includes(i.cursoId) && i.estado === 'Pagado'
    );

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Mis Estudiantes</h2>
            {selectedCurso && (
              <button
                onClick={() => setSelectedCurso(null)}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Ver Todos
              </button>
            )}
          </div>
          
          {estudiantesInscritos.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No tienes estudiantes inscritos</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estudiante</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Curso</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Fecha Inscripción</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado Académico</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {estudiantesInscritos
                    .filter(e => !selectedCurso || e.cursoId === selectedCurso.id)
                    .map((inscripcion) => {
                      const calif = calificaciones.find(c => c.inscripcionId === inscripcion.id);
                      
                      return (
                        <tr key={inscripcion.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 text-sm font-medium text-gray-800">
                            {inscripcion.estudianteNombre}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-700">{inscripcion.cursoNombre}</td>
                          <td className="px-6 py-4 text-sm text-gray-600">{inscripcion.fecha}</td>
                          <td className="px-6 py-4">
                            {calif ? (
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                calif.estado === 'Aprobado' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                              }`}>
                                {calif.estado} ({calif.nota})
                              </span>
                            ) : (
                              <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                                Sin Calificar
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {!calif && (
                              <button
                                onClick={() => {
                                  setModalContent({ tipo: 'calificar', inscripcion });
                                  setShowModal(true);
                                }}
                                className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                              >
                                Calificar
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Vista Gestión de Cursos (Admin)
  const GestionCursosView = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Gestión de Cursos</h2>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Nuevo Curso
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Curso</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Catedrático</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Modalidad</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Inscritos</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Precio</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {cursos.map((curso) => (
                  <tr key={curso.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">{curso.nombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {curso.catedratico || (
                        <button
                          onClick={() => {
                            setModalContent({ tipo: 'asignar-catedratico', curso });
                            setShowModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Asignar →
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        curso.modalidad === 'Virtual' ? 'bg-blue-100 text-blue-700' :
                        curso.modalidad === 'Presencial' ? 'bg-green-100 text-green-700' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {curso.modalidad}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{curso.inscritos}/{curso.cupos}</td>
                    <td className="px-6 py-4 text-sm font-bold text-green-600">Q{curso.precio}</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 rounded">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Vista Usuarios (Admin)
  const UsuariosView = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Gestión de Estudiantes</h2>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Nuevo Estudiante
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Teléfono</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Edad</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Cursos</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {estudiantes.map((estudiante) => {
                  const cursosEstudiante = inscripciones.filter(i => i.estudianteId === estudiante.id).length;
                  
                  return (
                    <tr key={estudiante.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">{estudiante.nombre}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{estudiante.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{estudiante.telefono}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{estudiante.edad}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{cursosEstudiante}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          estudiante.estado === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {estudiante.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-red-600 hover:bg-red-50 rounded">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Vista Catedráticos (Admin)
  const CatedraticosView = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800">Gestión de Catedráticos</h2>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Nuevo Catedrático
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Especialidad</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Teléfono</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Cursos Asignados</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {catedraticos.map((catedratico) => {
                  const cursosAsignados = asignacionesCatedratico.filter(a => a.catedraticoId === catedratico.id).length;
                  
                  return (
                    <tr key={catedratico.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-800">{catedratico.nombre}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{catedratico.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{catedratico.especialidad}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{catedratico.telefono}</td>
                      <td className="px-6 py-4 text-sm text-gray-700">{cursosAsignados}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Vista Pagos Admin
  const PagosAdminView = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Gestión de Pagos</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Pagos Completados</p>
              <p className="text-2xl font-bold text-green-600">{pagos.length}</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Pagos Pendientes</p>
              <p className="text-2xl font-bold text-yellow-600">
                {inscripciones.filter(i => i.estado === 'Pendiente Pago').length}
              </p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Ingresos Totales</p>
              <p className="text-2xl font-bold text-blue-600">
                Q{pagos.reduce((sum, p) => sum + p.monto, 0).toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Fecha</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estudiante</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Curso</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Método</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Monto</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">No. Transacción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {pagos.map((pago) => (
                  <tr key={pago.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {new Date(pago.fecha).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-800">{pago.estudianteNombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{pago.cursoNombre}</td>
                    <td className="px-6 py-4 text-sm text-gray-700">{pago.metodoPago}</td>
                    <td className="px-6 py-4 text-sm font-bold text-green-600">Q{pago.monto}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                        {pago.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">{pago.numeroTransaccion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // Vista Reportes Catedrático
  const ReportesCatedraticoView = () => {
    const cursosAsignados = asignacionesCatedratico
      .filter(a => a.catedraticoId === currentUser.id)
      .map(a => cursos.find(c => c.id === a.cursoId))
      .filter(c => c);

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Reportes Académicos</h2>
          
          {cursosAsignados.map((curso) => {
            const estudiantesInscritos = inscripciones.filter(
              i => i.cursoId === curso.id && i.estado === 'Pagado'
            );
            const calificacionesCurso = calificaciones.filter(c => c.cursoId === curso.id);
            const aprobados = calificacionesCurso.filter(c => c.estado === 'Aprobado').length;
            const reprobados = calificacionesCurso.filter(c => c.estado === 'Reprobado').length;
            const promedioGeneral = calificacionesCurso.length > 0
              ? (calificacionesCurso.reduce((sum, c) => sum + c.nota, 0) / calificacionesCurso.length).toFixed(1)
              : 0;

            return (
              <div key={curso.id} className="mb-6 bg-gray-50 rounded-lg p-6 border-l-4 border-blue-500">
                <h3 className="text-xl font-bold text-gray-800 mb-4">{curso.nombre}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm text-gray-600">Estudiantes</p>
                    <p className="text-2xl font-bold text-blue-600">{estudiantesInscritos.length}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm text-gray-600">Aprobados</p>
                    <p className="text-2xl font-bold text-green-600">{aprobados}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm text-gray-600">Reprobados</p>
                    <p className="text-2xl font-bold text-red-600">{reprobados}</p>
                  </div>
                  <div className="bg-white rounded-lg p-4">
                    <p className="text-sm text-gray-600">Promedio General</p>
                    <p className="text-2xl font-bold text-purple-600">{promedioGeneral}</p>
                  </div>
                </div>

                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  Descargar Reporte PDF
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Vista Reportes Admin
  const ReportesAdminView = () => {
    const totalIngresos = pagos.reduce((sum, p) => sum + p.monto, 0);
    const inscripcionesTotales = inscripciones.length;
    const inscripcionesPagadas = inscripciones.filter(i => i.estado === 'Pagado').length;
    const tasaConversion = inscripcionesTotales > 0 
      ? ((inscripcionesPagadas / inscripcionesTotales) * 100).toFixed(1) 
      : 0;

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Reportes Ejecutivos</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6">
              <p className="text-sm opacity-90">Total Estudiantes</p>
              <p className="text-3xl font-bold mt-2">{estudiantes.length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6">
              <p className="text-sm opacity-90">Ingresos Totales</p>
              <p className="text-3xl font-bold mt-2">Q{totalIngresos.toLocaleString()}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6">
              <p className="text-sm opacity-90">Inscripciones</p>
              <p className="text-3xl font-bold mt-2">{inscripcionesTotales}</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-lg p-6">
              <p className="text-sm opacity-90">Tasa Conversión</p>
              <p className="text-3xl font-bold mt-2">{tasaConversion}%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Cursos Más Populares</h3>
              <div className="space-y-3">
                {cursos
                  .sort((a, b) => b.inscritos - a.inscritos)
                  .slice(0, 5)
                  .map((curso) => (
                    <div key={curso.id} className="flex items-center justify-between p-3 bg-white rounded">
                      <span className="font-medium text-gray-800">{curso.nombre}</span>
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                        {curso.inscritos} estudiantes
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Métodos de Pago</h3>
              <div className="space-y-3">
                {['Tarjeta de Crédito', 'NeoLink', 'Transferencia Bancaria'].map((metodo) => {
                  const count = pagos.filter(p => p.metodoPago === metodo).length;
                  const monto = pagos
                    .filter(p => p.metodoPago === metodo)
                    .reduce((sum, p) => sum + p.monto, 0);
                  
                  return (
                    <div key={metodo} className="flex items-center justify-between p-3 bg-white rounded">
                      <div>
                        <p className="font-medium text-gray-800">{metodo}</p>
                        <p className="text-sm text-gray-600">{count} transacciones</p>
                      </div>
                      <span className="text-lg font-bold text-green-600">Q{monto.toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Download className="w-5 h-5" />
              Descargar Reporte Completo
            </button>
            <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Exportar a Excel
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Vista Configuración
  const ConfiguracionView = () => {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Configuración del Sistema</h2>
          
          <div className="space-y-6">
            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Configuración de Pagos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mora por Retraso (Q)
                  </label>
                  <input
                    type="number"
                    defaultValue="100"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Días Hábiles para Mora
                  </label>
                  <input
                    type="number"
                    defaultValue="10"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-b pb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Configuración Académica</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nota Mínima de Aprobación
                  </label>
                  <input
                    type="number"
                    defaultValue="61"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Asistencia Mínima (%)
                  </label>
                  <input
                    type="number"
                    defaultValue="80"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Notificaciones</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                  <label className="ml-3 text-gray-700">Enviar notificaciones de pago</label>
                </div>
                <div className="flex items-center">
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                  <label className="ml-3 text-gray-700">Notificar inscripciones nuevas</label>
                </div>
                <div className="flex items-center">
                  <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600" />
                  <label className="ml-3 text-gray-700">Alertas de calificaciones</label>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700">
                Guardar Configuración
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Modal Component
  const Modal = () => {
    if (!showModal || !modalContent) return null;

    if (modalContent.tipo === 'pago') {
      const [metodoPago, setMetodoPago] = useState('');

      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Realizar Pago</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-600">Curso: <span className="font-semibold">{modalContent.inscripcion.cursoNombre}</span></p>
                <p className="text-2xl font-bold text-blue-600 mt-2">Q{modalContent.inscripcion.precio}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Método de Pago
                </label>
                <div className="space-y-2">
                  {['Tarjeta de Crédito', 'NeoLink', 'Transferencia Bancaria'].map((metodo) => (
                    <button
                      key={metodo}
                      onClick={() => setMetodoPago(metodo)}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                        metodoPago === metodo
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{metodo}</span>
                        {metodoPago === metodo && <Check className="w-5 h-5 text-blue-600" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => metodoPago && handlePago(modalContent.inscripcion, metodoPago)}
                disabled={!metodoPago}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (modalContent.tipo === 'calificar') {
      const [nota, setNota] = useState('');
      const [asistencia, setAsistencia] = useState('');

      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Calificar Estudiante</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-600">Estudiante: <span className="font-semibold">{modalContent.inscripcion.estudianteNombre}</span></p>
                <p className="text-gray-600">Curso: <span className="font-semibold">{modalContent.inscripcion.cursoNombre}</span></p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nota Final (0-100)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: 85"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Asistencia (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={asistencia}
                  onChange={(e) => setAsistencia(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Ej: 90"
                />
              </div>

              <button
                onClick={() => nota && asistencia && handleCalificar(modalContent.inscripcion, nota, asistencia)}
                disabled={!nota || !asistencia}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Guardar Calificación
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (modalContent.tipo === 'asignar-catedratico') {
      const [catedraticoSeleccionado, setCatedraticoSeleccionado] = useState('');

      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Asignar Catedrático</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-gray-600">Curso: <span className="font-semibold">{modalContent.curso.nombre}</span></p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seleccionar Catedrático
                </label>
                <div className="space-y-2">
                  {catedraticos.map((catedratico) => (
                    <button
                      key={catedratico.id}
                      onClick={() => setCatedraticoSeleccionado(catedratico.id)}
                      className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                        catedraticoSeleccionado === catedratico.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{catedratico.nombre}</p>
                          <p className="text-sm text-gray-600">{catedratico.especialidad}</p>
                        </div>
                        {catedraticoSeleccionado === catedratico.id && <Check className="w-5 h-5 text-blue-600" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => catedraticoSeleccionado && handleAsignarCatedratico(modalContent.curso.id, catedraticoSeleccionado)}
                disabled={!catedraticoSeleccionado}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Asignar Catedrático
              </button>
            </div>
          </div>
        </div>
      );
    }
  };

  // Main Render
    if (isLoadingUser) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      }}>
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '5px solid rgba(255,255,255,0.3)',
            borderTop: '5px solid white',
            borderRadius: '50%',
            margin: '0 auto 20px',
            animation: 'spin 1s linear infinite'
          }} />
          <p style={{ fontSize: '18px', fontWeight: '500' }}>
            Cargando usuario...
          </p>
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }
   // ============================================
  // ⏳ VERIFICAR SI ESTÁ CARGANDO
  // ============================================
  if (isLoadingUser) {
  }
  // ============================================
  // 🔐 VERIFICAR AUTENTICACIÓN
  // ============================================
  if (!currentUser) {
    return <Login />;
  }

  // ========== MAIN RENDER ==========
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <header className="bg-white shadow-md">
          <div className="px-6 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">
              {currentView === 'dashboard' && 'Dashboard'}
              {currentView === 'cursos' && 'Cursos Disponibles'}
              {currentView === 'inscripciones' && 'Mis Inscripciones'}
              {currentView === 'pagos' && 'Mis Pagos'}
              {currentView === 'calificaciones' && 'Mis Calificaciones'}
              {currentView === 'cursos-disponibles' && 'Cursos Disponibles'}
              {currentView === 'mis-cursos' && 'Mis Cursos'}
              {currentView === 'estudiantes' && 'Mis Estudiantes'}
              {currentView === 'calificar' && 'Calificar Estudiantes'}
              {currentView === 'reportes' && 'Reportes Académicos'}
              {currentView === 'gestion-cursos' && 'Gestión de Cursos'}
              {currentView === 'usuarios' && 'Gestión de Estudiantes'}
              {currentView === 'catedraticos' && 'Gestión de Catedráticos'}
              {currentView === 'admin-pagos' && 'Gestión de Pagos'}
              {currentView === 'admin-reportes' && 'Reportes del Sistema'}
              {currentView === 'configuracion' && 'Configuración'}
            </h1>
            <div className="flex items-center space-x-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg relative">
                <Bell className="w-6 h-6 text-gray-600" />
                <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {currentUser?.nombre?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{currentUser?.nombre}</p>
                  <p className="text-xs text-gray-500 capitalize">{currentUser?.rol}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'cursos' && <CursosView />}
          {currentView === 'inscripciones' && <InscripcionesView />}
          {currentView === 'pagos' && <PagosEstudianteView />}
          {currentView === 'calificaciones' && <CalificacionesEstudianteView />}
          {currentView === 'cursos-disponibles' && <CursosDisponiblesCatedraticoView />}
          {currentView === 'mis-cursos' && <MisCursosView />}
          {currentView === 'estudiantes' && <EstudiantesCatedraticoView />}
          {currentView === 'calificar' && <EstudiantesCatedraticoView />}
          {currentView === 'reportes' && <ReportesCatedraticoView />}
          {currentView === 'gestion-cursos' && <GestionCursosView />}
          {currentView === 'usuarios' && <UsuariosView />}
          {currentView === 'catedraticos' && <CatedraticosView />}
          {currentView === 'admin-pagos' && <PagosAdminView />}
          {currentView === 'admin-reportes' && <ReportesAdminView />}
          {currentView === 'configuracion' && <ConfiguracionView />}
        </main>
      </div>

      {showModal && <Modal />}
    </div>
  );
};

export default App;