import React, { useState, useEffect } from 'react';
import { Camera, BookOpen, Users, CreditCard, BarChart3, Settings, LogOut, Menu, X, Home, GraduationCap, FileText, Calendar, DollarSign, Award, Bell, Search, Filter, Download, Eye, Edit, Trash2, Plus, Check, AlertCircle, UserPlus, UserCheck, ClipboardList, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import cognitoService from './services/cognitoService';
import Login from './components/Login';
import AuthCallback from './components/AuthCallback';
import apiService from './config/api';

const App = () => {
  // ============================================
  // 🔐 ESTADO DE AUTENTICACIÓN
  // ============================================
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Estados globales - AHORA VACÍOS, SE LLENAN DESDE API
  const [cursos, setCursos] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [pagos, setPagos] = useState([]);
  useEffect(() => {
  console.log('🔄 Estado de pagos cambió:', pagos);
        }, [pagos]);
  const [calificaciones, setCalificaciones] = useState([]);
  const [estudiantes, setEstudiantes] = useState([]);
  const [catedraticos, setCatedraticos] = useState([]);
  const [asignacionesCatedratico, setAsignacionesCatedratico] = useState([]);
  const [loading, setLoading] = useState(true);  // ← NUEVO
  const [error, setError] = useState(null);      // ← NUEVO

  // Estados de UI
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState(null);
  const [selectedCurso, setSelectedCurso] = useState(null);
  const [selectedEstudiante, setSelectedEstudiante] = useState(null);

// ============================================
// 🔐 VERIFICAR AUTENTICACIÓN AL INICIAR
// ============================================
useEffect(() => {
  const verificarAuth = async () => {
    try {
      const isAuth = await cognitoService.isAuthenticated();
      
      if (!isAuth) {
        console.log('❌ No autenticado');
        setCurrentUser(null);
        setLoading(false);
        return;
      }
      
      const userInfo = await cognitoService.getUserInfo();
      console.log('✅ Usuario autenticado:', userInfo);
      console.log('🔍 Sub del usuario:', userInfo.sub);  
      console.log('🔍 Email del usuario:', userInfo.email); 
      setCurrentUser(userInfo);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error verificando autenticación:', error);
      setCurrentUser(null);
      setLoading(false);
    }
  };
  
  verificarAuth();
}, []);

// Inicializar datos de demostración
// ============================================
// 📡 CARGAR DATOS DESDE API
// ============================================
useEffect(() => {
  const cargarDatos = async () => {
    if (!currentUser) {
      console.log('⏭️ Saltando carga de datos - no hay usuario');
      return;
    }
    
    try {
      console.log('📡 Iniciando carga de datos para:', currentUser.email, 'rol:', currentUser.rol);
      setLoading(true);
      
      // ============================================
      // ESTUDIANTE
      // ============================================
      if (currentUser.rol === 'estudiante') {
        const cursosData = await apiService.getCursos();
        console.log('📚 Todos los cursos cargados:', cursosData.data?.length);
        setCursos(cursosData.data || []);
        
        const estudianteId = currentUser.sub || currentUser.email;
        console.log('👤 Cargando datos para estudiante:', estudianteId);
        
        const inscripcionesData = await apiService.getInscripcionesByEstudiante(estudianteId);
        console.log('📝 Inscripciones recibidas:', inscripcionesData.data?.length);
        setInscripciones(inscripcionesData.data || []);
        
        const pagosData = await apiService.getPagosByEstudiante(estudianteId);
        console.log('💰 Pagos recibidos:', pagosData.data?.length);
        setPagos(pagosData.data || []);
        
        const calificacionesData = await apiService.getCalificacionesByEstudiante(estudianteId);
        console.log('📊 Calificaciones recibidas:', calificacionesData.data?.length);
        setCalificaciones(calificacionesData.data || []);
      }
      
      // ============================================
      // CATEDRÁTICO
      // ============================================
      else if (currentUser.rol === 'catedratico') {
        console.log('👨‍🏫 Cargando datos para catedrático:', currentUser.email);
        
        const cursosDelCatedratico = await apiService.getCursosByCatedratico(currentUser.email);
        console.log('📚 Cursos del catedrático:', cursosDelCatedratico.data?.length);
        setCursos(cursosDelCatedratico.data || []);
        
        const todasInscripciones = await apiService.getInscripciones();
        console.log('📝 Total inscripciones en BD:', todasInscripciones.data?.length);
        
        const misCursosIds = (cursosDelCatedratico.data || []).map(c => c.id);
        console.log('🔑 IDs de mis cursos:', misCursosIds);
        
        const misInscripciones = (todasInscripciones.data || []).filter(i => 
          misCursosIds.includes(i.curso_id) && i.estado === 'activo'
        );
        console.log('✅ Inscripciones activas de mis cursos:', misInscripciones.length);
        console.log('📊 Detalle inscripciones:', misInscripciones);
        
        setInscripciones(misInscripciones);
      }
      
      // ============================================
      // ADMINISTRADOR
      // ============================================
      else if (currentUser.rol === 'administrador') {
        console.log('👑 Cargando datos para administrador');
        
        const cursosData = await apiService.getCursos();
        setCursos(cursosData.data || []);
        
        const inscripcionesData = await apiService.getInscripciones();
        setInscripciones(inscripcionesData.data || []);
        
        const pagosData = await apiService.getPagos();
        setPagos(pagosData.data || []);
      }
      
    } catch (err) {
      console.error('❌ Error al cargar datos:', err);
    } finally {
      setLoading(false);
    }
  };
  
  cargarDatos();
}, [currentUser]);
// ============================================
// 📝 FUNCIÓN PARA INSCRIBIRSE
// ============================================
const handleInscribirse = async (curso) => {
  if (!currentUser) {
    alert('Debes iniciar sesión para inscribirte');
    return;
  }
  
  if (currentUser.rol !== 'estudiante') {
    alert('Solo los estudiantes pueden inscribirse en cursos');
    return;
  }
  
  try {
    setLoading(true);
    
// Usar sub, o email como fallback si sub es null
const estudianteId = currentUser.sub || currentUser.email || currentUser.id;

console.log('📝 Datos de inscripción:', {
  currentUser,
  estudianteId,
  curso: curso.id
});

const inscripcionData = {
  estudiante_id: estudianteId,
  estudiante_nombre: currentUser.nombre || currentUser.email?.split('@')[0] || 'Usuario',
  estudiante_email: currentUser.email,
  curso_id: curso.id
};

console.log('📤 Enviando inscripción:', inscripcionData);

const result = await apiService.createInscripcion(inscripcionData);
    
    alert(result.message || 'Inscripción exitosa. Procede al pago.');
    
    // Recargar inscripciones
    const inscripcionesData = await apiService.getInscripcionesByEstudiante(currentUser.sub);
    setInscripciones(inscripcionesData.data || []);
    
    // Recargar pagos
    console.log('🔄 Recargando pagos para:', currentUser.sub);
    const pagosData = await apiService.getPagosByEstudiante(currentUser.sub);
    console.log('💳 Pagos después de inscripción:', pagosData);
    setPagos(pagosData.data || []);
    
    // Recargar cursos (para actualizar contador de inscritos)
    const cursosData = await apiService.getCursos();
    setCursos(cursosData.data || []);
    
    setLoading(false);
    
    // Cambiar a vista de pagos
    setCurrentView('mis-pagos');
    
  } catch (err) {
    console.error('Error al inscribirse:', err);
    alert(err.message || 'Error al procesar la inscripción');
    setLoading(false);
  }
};

  // ============================================
  // 🚪 CERRAR SESIÓN
  // ============================================
  const handleLogout = async () => {
    try {
      await cognitoService.logout();
      localStorage.clear();
      setCurrentUser(null);
      window.location.href = '/';
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      localStorage.clear();
      window.location.href = '/';
    }
  };

  // ============================================
  // 📊 COMPONENTE: Dashboard por Rol
  // ============================================
  const DashboardContent = () => {
    if (currentUser.rol === 'estudiante') {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Cursos Inscritos</p>
                <p className="text-3xl font-bold text-indigo-600">
                  {inscripciones.filter(i => i.estudianteId === currentUser.id).length}
                </p>
              </div>
              <BookOpen className="text-indigo-600" size={40} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Pagos Pendientes</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {pagos.filter(p => p.estudianteId === currentUser.id && p.estado === 'Pendiente').length}
                </p>
              </div>
              <DollarSign className="text-yellow-600" size={40} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Promedio General</p>
                <p className="text-3xl font-bold text-green-600">85</p>
              </div>
              <Award className="text-green-600" size={40} />
            </div>
          </div>
        </div>
      );
    }

if (currentUser.rol === 'catedratico') {
  // Filtrar cursos del catedrático actual por email
  const misCursos = cursos.filter(c => 
    c.catedratico_email === currentUser.email || 
    c.catedratico === currentUser.id ||
    c.catedratico === currentUser.sub
  );
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">Cursos Asignados</p>
            <p className="text-3xl font-bold text-indigo-600">
              {misCursos.length}
                </p>
              </div>
              <BookOpen className="text-indigo-600" size={40} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Total Estudiantes</p>
                <p className="text-3xl font-bold text-blue-600">
                {misCursos.reduce((sum, c) => sum + (c.inscritos || 0), 0)} 
                </p>
              </div>
              <Users className="text-blue-600" size={40} />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500">Calificaciones Pendientes</p>
                <p className="text-3xl font-bold text-yellow-600">5</p>
              </div>
              <ClipboardList className="text-yellow-600" size={40} />
            </div>
          </div>
        </div>
      );
    }

if (currentUser.rol === 'administrador') {
  // Calcular totales reales
  const totalInscripciones = inscripciones.length;
  const totalPagos = pagos.reduce((sum, p) => sum + (parseFloat(p.monto) || 0), 0);
  const pagosPendientes = pagos.filter(p => p.estado === 'pendiente').length;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">Total Cursos</p>
            <p className="text-3xl font-bold text-indigo-600">{cursos.length}</p>
          </div>
          <BookOpen className="text-indigo-600" size={40} />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">Total Inscripciones</p>
            <p className="text-3xl font-bold text-blue-600">{totalInscripciones}</p>
          </div>
          <Users className="text-blue-600" size={40} />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">Pagos Pendientes</p>
            <p className="text-3xl font-bold text-yellow-600">{pagosPendientes}</p>
          </div>
          <DollarSign className="text-yellow-600" size={40} />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">Ingresos Totales</p>
            <p className="text-3xl font-bold text-green-600">Q{totalPagos.toFixed(2)}</p>
          </div>
          <TrendingUp className="text-green-600" size={40} />
        </div>
      </div>
    </div>
  );
  }
  };

  // ============================================
  // 🎯 SIDEBAR
  // ============================================
  const Sidebar = () => {
    const menuItems = {
      administrador: [
        { id: 'dashboard', icon: Home, label: 'Dashboard' },
        { id: 'cursos', icon: BookOpen, label: 'Cursos' },
        { id: 'inscripciones', icon: UserPlus, label: 'Inscripciones' },
        { id: 'estudiantes', icon: Users, label: 'Estudiantes' },
        { id: 'catedraticos', icon: GraduationCap, label: 'Catedráticos' },
        { id: 'pagos', icon: CreditCard, label: 'Pagos' },
        { id: 'calificaciones', icon: FileText, label: 'Calificaciones' },
        { id: 'reportes', icon: BarChart3, label: 'Reportes' }
      ],
      estudiante: [
        { id: 'dashboard', icon: Home, label: 'Dashboard' },
        { id: 'mis-cursos', icon: BookOpen, label: 'Mis Cursos' },
        { id: 'inscripcion', icon: UserPlus, label: 'Inscribirse' },
        { id: 'mis-pagos', icon: CreditCard, label: 'Mis Pagos' },
        { id: 'mis-calificaciones', icon: FileText, label: 'Mis Calificaciones' }
      ],
      catedratico: [
        { id: 'dashboard', icon: Home, label: 'Dashboard' },
        { id: 'mis-cursos-catedratico', icon: BookOpen, label: 'Mis Cursos' },
        { id: 'estudiantes-cursos', icon: Users, label: 'Estudiantes' },
        { id: 'calificar', icon: Edit, label: 'Calificar' },
        { id: 'asistencia', icon: CheckCircle, label: 'Asistencia' }
      ]
    };

    const items = menuItems[currentUser.rol] || menuItems.estudiante;

    return (
      <div className={`bg-gradient-to-b from-indigo-800 to-indigo-900 text-white h-screen fixed left-0 top-0 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} shadow-xl z-50`}>
        <div className="p-4 flex items-center justify-between border-b border-indigo-700">
          <div className={`flex items-center gap-3 ${!sidebarOpen && 'justify-center'}`}>
            <Camera className="text-white" size={32} />
            {sidebarOpen && <span className="font-bold text-xl">PED</span>}
          </div>
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-white hover:bg-indigo-700 p-2 rounded-lg">
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <nav className="mt-6">
          {items.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-indigo-700 transition-colors ${
                  currentView === item.id ? 'bg-indigo-700 border-l-4 border-white' : ''
                } ${!sidebarOpen && 'justify-center'}`}
              >
                <Icon size={24} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full border-t border-indigo-700">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-4 hover:bg-red-600 transition-colors ${!sidebarOpen && 'justify-center'}`}
          >
            <LogOut size={24} />
            {sidebarOpen && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </div>
    );
  };

  // ============================================
  // 📋 VISTAS PRINCIPALES
  // ============================================
  const CursosView = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Cursos</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
          <Plus size={20} />
          Nuevo Curso
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Curso</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Modalidad</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cupos</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {cursos.map(curso => (
              <tr key={curso.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{curso.nombre}</div>
                  <div className="text-sm text-gray-500">{curso.duracion}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{curso.modalidad}</td>
                <td className="px-6 py-4 text-sm text-gray-900">Q{curso.precio}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{curso.inscritos}/{curso.cupos}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                    curso.estado === 'Activo' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {curso.estado}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button className="text-blue-600 hover:text-blue-800"><Eye size={18} /></button>
                    <button className="text-green-600 hover:text-green-800"><Edit size={18} /></button>
                    <button className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const EstudiantesView = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Estudiantes</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
          <Plus size={20} />
          Nuevo Estudiante
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {estudiantes.map(estudiante => (
              <tr key={estudiante.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{estudiante.nombre}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{estudiante.email}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{estudiante.telefono}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    {estudiante.estado}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button className="text-blue-600 hover:text-blue-800"><Eye size={18} /></button>
                    <button className="text-green-600 hover:text-green-800"><Edit size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const CatedraticosView = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Catedráticos</h2>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
          <Plus size={20} />
          Nuevo Catedrático
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Especialidad</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teléfono</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {catedraticos.map(catedratico => (
              <tr key={catedratico.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 font-medium text-gray-900">{catedratico.nombre}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{catedratico.email}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{catedratico.especialidad}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{catedratico.telefono}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button className="text-blue-600 hover:text-blue-800"><Eye size={18} /></button>
                    <button className="text-green-600 hover:text-green-800"><Edit size={18} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

// ============================================
  // 📄 RENDERIZAR CONTENIDO SEGÚN VISTA
  // ============================================
  const renderContent = () => {
    // Vistas de Administrador
    if (currentUser.rol === 'administrador') {
      switch (currentView) {
        case 'dashboard':
          return <DashboardContent />;
        case 'cursos':
          return <CursosView />;
        case 'estudiantes':
          return <EstudiantesView />;
        case 'catedraticos':
          return <CatedraticosView />;
case 'inscripciones':
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Gestión de Inscripciones</h2>
        <span className="text-sm text-gray-500">Total: {inscripciones.length}</span>
      </div>
      
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : inscripciones.length === 0 ? (
        <div className="text-center py-12">
          <UserPlus className="mx-auto text-gray-400 mb-4" size={64} />
          <p className="text-gray-600 text-lg">No hay inscripciones registradas.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Curso</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nota</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {inscripciones.map(inscripcion => {
                const curso = cursos.find(c => c.id === inscripcion.curso_id);
                return (
                  <tr key={inscripcion.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{inscripcion.estudiante_nombre}</div>
                      <div className="text-sm text-gray-500">{inscripcion.estudiante_email}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{curso?.nombre || 'N/A'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(inscripcion.created_at).toLocaleDateString('es-GT')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        inscripcion.estado === 'activo' ? 'bg-green-100 text-green-800' :
                        inscripcion.estado === 'pendiente_pago' ? 'bg-yellow-100 text-yellow-800' :
                        inscripcion.estado === 'completado' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {inscripcion.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold">
                      {inscripcion.nota_final ? (
                        <span className={inscripcion.nota_final >= 61 ? 'text-green-600' : 'text-red-600'}>
                          {inscripcion.nota_final}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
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
  );
          return <DashboardContent />;
      }
    }

    // ============================================
    // 👨‍🎓 VISTAS DE ESTUDIANTE
    // ============================================
    if (currentUser.rol === 'estudiante') {
      switch (currentView) {
        case 'dashboard':
          return <DashboardContent />;
          
        // ============================================
        // 📚 MIS CURSOS
        // ============================================
        case 'mis-cursos':
          return (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Mis Cursos</h2>
              
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
              ) : inscripciones.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="mx-auto text-gray-400 mb-4" size={64} />
                  <p className="text-gray-600 text-lg mb-2">No estás inscrito en ningún curso todavía.</p>
                  <p className="text-gray-500 text-sm mb-4">Explora nuestro catálogo y comienza tu aprendizaje.</p>
                  <button 
                    onClick={() => setCurrentView('inscripcion')}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Ver Cursos Disponibles
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {inscripciones.map(inscripcion => {
                    const curso = cursos.find(c => c.id === inscripcion.curso_id);
                    if (!curso) return null;
                    
                    return (
                      <div key={inscripcion.id} className="border rounded-lg p-5 hover:shadow-lg transition-shadow bg-white">
                        {/* Badge de estado */}
                        <div className="mb-3">
                          <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                            inscripcion.estado === 'activo' ? 'bg-green-100 text-green-800' :
                            inscripcion.estado === 'pendiente_pago' ? 'bg-yellow-100 text-yellow-800' :
                            inscripcion.estado === 'completado' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {inscripcion.estado === 'activo' ? '✓ Activo' :
                             inscripcion.estado === 'pendiente_pago' ? '⏳ Pendiente de Pago' :
                             inscripcion.estado === 'completado' ? '🎓 Completado' :
                             inscripcion.estado}
                          </span>
                        </div>
                        
                        {/* Información del curso */}
                        <h3 className="font-bold text-lg mb-2 text-gray-800">{curso.nombre}</h3>
                        <p className="text-gray-600 text-sm mb-2">📍 {curso.modalidad}</p>
                        <p className="text-gray-600 text-sm mb-2">⏱️ {curso.duracion}</p>
                        <p className="text-gray-600 text-sm mb-4">🕒 {curso.horario}</p>
                        
                        {/* Footer */}
                        <div className="border-t pt-4 mt-4">
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-indigo-600 font-semibold text-lg">Q {curso.precio}</span>
                            {inscripcion.nota_final && (
                              <span className="text-green-600 font-bold">Nota: {inscripcion.nota_final}</span>
                            )}
                          </div>
                          
                          {/* Botones según estado */}
                          {inscripcion.estado === 'pendiente_pago' ? (
                            <button 
                              onClick={() => setCurrentView('mis-pagos')}
                              className="w-full bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 font-semibold transition-colors"
                            >
                              💳 Realizar Pago
                            </button>
                          ) : inscripcion.estado === 'activo' ? (
                            <button className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-semibold transition-colors">
                              📖 Ver Contenido
                            </button>
                          ) : (
                            <button className="w-full bg-gray-400 text-white px-4 py-2 rounded-lg cursor-not-allowed" disabled>
                              Curso Finalizado
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );

        // ============================================
        // 📋 INSCRIPCIÓN
        // ============================================
        case 'inscripcion':
          return (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Cursos Disponibles</h2>
              
              {loading && cursos.length === 0 ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
                    <p className="text-gray-600">Cargando cursos...</p>
                  </div>
                </div>
              ) : cursos.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 text-lg">No hay cursos disponibles en este momento.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {cursos.map(curso => {
                    // Verificar si ya está inscrito
                    const yaInscrito = inscripciones.some(i => i.curso_id === curso.id);
                    
                    return (
                      <div key={curso.id} className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
                        <h3 className="font-bold text-lg mb-2">{curso.nombre}</h3>
                        <p className="text-gray-600 text-sm mb-2">Modalidad: {curso.modalidad}</p>
                        <p className="text-gray-600 text-sm mb-4">Duración: {curso.duracion}</p>
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-indigo-600 font-semibold">Q {curso.precio}</span>
                          <span className="text-sm text-gray-500">{curso.inscritos}/{curso.cupos} inscritos</span>
                        </div>
                        
                        <button 
                          onClick={() => handleInscribirse(curso)}
                          disabled={loading || curso.inscritos >= curso.cupos || yaInscrito}
                          className={`w-full px-4 py-2 rounded transition-colors font-semibold ${
                            yaInscrito 
                              ? 'bg-blue-100 text-blue-800 cursor-not-allowed' 
                              : curso.inscritos >= curso.cupos 
                              ? 'bg-gray-400 text-gray-700 cursor-not-allowed' 
                              : loading
                              ? 'bg-indigo-400 text-white cursor-wait'
                              : 'bg-green-600 text-white hover:bg-green-700'
                          }`}
                        >
                          {yaInscrito ? '✓ Ya Inscrito' : 
                           loading ? 'Procesando...' : 
                           curso.inscritos >= curso.cupos ? 'Sin Cupos' : 
                           'Inscribirse'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );

        // ============================================
        // 💰 MIS PAGOS
        // ============================================
        case 'mis-pagos':
          case 'mis-pagos':
          console.log('🎨 Renderizando Mis Pagos');
          console.log('📊 Estado pagos:', pagos);
          console.log('📊 Cantidad de pagos:', pagos.length);
          console.log('📊 Loading:', loading);
          return (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Mis Pagos</h2>
              
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
              ) : pagos.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="mx-auto text-gray-400 mb-4" size={64} />
                  <p className="text-gray-600 text-lg">No tienes pagos registrados.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pagos.map(pago => {
                    const inscripcion = inscripciones.find(i => i.id === pago.inscripcion_id);
                    const curso = cursos.find(c => c.id === pago.curso_id);
                    
                    return (
                      <div key={pago.id} className="border rounded-lg p-5 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <h3 className="font-bold text-lg text-gray-800">{curso?.nombre || 'Curso'}</h3>
                            <p className="text-sm text-gray-500">ID de Transacción: {pago.transaccion_id || 'Pendiente'}</p>
                            <p className="text-sm text-gray-500">Fecha: {new Date(pago.created_at).toLocaleDateString('es-GT')}</p>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-2xl font-bold text-indigo-600">Q {pago.monto}</p>
                            <span className={`inline-block px-3 py-1 text-xs font-semibold rounded-full mt-2 ${
                              pago.estado === 'completado' ? 'bg-green-100 text-green-800' :
                              pago.estado === 'pendiente' ? 'bg-yellow-100 text-yellow-800' :
                              pago.estado === 'procesando' ? 'bg-blue-100 text-blue-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {pago.estado === 'completado' ? '✓ Pagado' :
                               pago.estado === 'pendiente' ? '⏳ Pendiente' :
                               pago.estado === 'procesando' ? '⚡ Procesando' :
                               '✗ ' + pago.estado}
                            </span>
                          </div>
                        </div>
                        
{pago.estado === 'pendiente' && (
  <div className="border-t pt-4">
    <button 
      onClick={async () => {
        try {
          setLoading(true);
          
          const datosPago = {
            inscripcion_id: pago.inscripcion_id,
            estudiante_id: currentUser.sub || currentUser.email,
            estudiante_nombre: currentUser.nombre,
            estudiante_email: currentUser.email,
            curso_id: pago.curso_id,
            curso_nombre: curso?.nombre,
            monto: parseFloat(pago.monto),
            descripcion: `Pago de inscripción - ${curso?.nombre || 'curso'}`,
            moneda: 'GTQ',
            referencia: 'PAG-' + Date.now(),
            callback_url: window.location.origin + '/pagos/confirmacion'
          };
          
          console.log('💰 Enviando solicitud de pago al microservicio:', datosPago);
          
          const result = await apiService.procesarPago(datosPago);
          
          if (result.success) {
            alert('✅ Pago procesado exitosamente');
            
            // Recargar datos
            const pagosData = await apiService.getPagosByEstudiante(currentUser.sub || currentUser.email);
            setPagos(pagosData.data || []);
            
            const inscripcionesData = await apiService.getInscripcionesByEstudiante(currentUser.sub || currentUser.email);
            setInscripciones(inscripcionesData.data || []);
          } else {
            alert('❌ Error: ' + (result.message || 'No se pudo procesar el pago'));
          }
          
          setLoading(false);
        } catch (err) {
          console.error('❌ Error al procesar pago:', err);
          alert('❌ Error al procesar pago: ' + err.message);
          setLoading(false);
        }
      }}
      disabled={loading}
      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 font-bold text-lg disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl"
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          Procesando...
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          💳 Proceder al Pago
        </span>
      )}
    </button>
    <p className="text-xs text-gray-500 text-center mt-2">
      Serás redirigido a la pasarela de pagos segura
    </p>
  </div>
)}
{/* PAGOS EN PROCESAMIENTO */}
{pago.estado === 'procesando' && (
  <div className="border-t pt-4 bg-blue-50 p-4 rounded-lg">
    <div className="flex items-center gap-2 text-blue-800 mb-2">
      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
      <p className="font-semibold">Pago en proceso</p>
    </div>
    <p className="text-sm text-blue-600">
      Tu pago está siendo procesado por la pasarela de pagos. Recibirás pronto una confirmación.
    </p>
  </div>
)}
                        
                        {pago.estado === 'completado' && pago.metodo_pago && (
                          <div className="border-t pt-4">
                            <p className="text-sm text-gray-600">
                              <strong>Método:</strong> {pago.metodo_pago}
                              {pago.referencia && ` | Referencia: ${pago.referencia}`}
                            </p>
                            {pago.fecha_pago && (
                              <p className="text-sm text-gray-600">
                                <strong>Fecha de pago:</strong> {new Date(pago.fecha_pago).toLocaleString('es-GT')}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );

        // ============================================
        // 📊 MIS CALIFICACIONES
        // ============================================
        case 'mis-calificaciones':
          return (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Mis Calificaciones</h2>
              
              {loading ? (
                <div className="flex justify-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
              ) : calificaciones.length === 0 ? (
                <div className="text-center py-12">
                  <Award className="mx-auto text-gray-400 mb-4" size={64} />
                  <p className="text-gray-600 text-lg">Aún no tienes calificaciones registradas.</p>
                  <p className="text-gray-500 text-sm mt-2">Las calificaciones aparecerán aquí cuando tus catedráticos las registren.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {inscripciones.filter(i => i.estado !== 'cancelado').map(inscripcion => {
                    const curso = cursos.find(c => c.id === inscripcion.curso_id);
                    const calificacionesCurso = calificaciones.filter(cal => cal.curso_id === inscripcion.curso_id);
                    
                    if (!curso) return null;
                    
                    return (
                      <div key={inscripcion.id} className="border rounded-lg p-5">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-lg text-gray-800">{curso.nombre}</h3>
                            <p className="text-sm text-gray-500">{curso.modalidad} • {curso.duracion}</p>
                          </div>
                          {inscripcion.nota_final && (
                            <div className="text-center">
                              <p className="text-sm text-gray-500 mb-1">Nota Final</p>
                              <p className={`text-3xl font-bold ${
                                inscripcion.nota_final >= 61 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {inscripcion.nota_final}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                {inscripcion.nota_final >= 61 ? '✓ Aprobado' : '✗ Reprobado'}
                              </p>
                            </div>
                          )}
                        </div>
                        
                        {calificacionesCurso.length > 0 ? (
                          <div className="border-t pt-4">
                            <h4 className="font-semibold text-gray-700 mb-3">Detalle de Calificaciones:</h4>
                            <div className="space-y-2">
                              {calificacionesCurso.map(cal => (
                                <div key={cal.id} className="flex justify-between items-center bg-gray-50 p-3 rounded">
                                  <div>
                                    <p className="font-medium text-gray-800 capitalize">{cal.tipo}</p>
                                    {cal.observaciones && (
                                      <p className="text-sm text-gray-500">{cal.observaciones}</p>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <p className={`text-xl font-bold ${
                                      cal.nota >= 61 ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                      {cal.nota}
                                    </p>
                                    {cal.peso && (
                                      <p className="text-xs text-gray-500">Peso: {cal.peso}%</p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="border-t pt-4 text-center">
                            <p className="text-gray-500 text-sm">No hay calificaciones parciales registradas</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
          
        default:
          return <DashboardContent />;
      }
    }

    // ============================================
    // 👨‍🏫 VISTAS DE CATEDRÁTICO
    // ============================================
    if (currentUser.rol === 'catedratico') {
      switch (currentView) {
        case 'dashboard':
          return <DashboardContent />;
        case 'mis-cursos-catedratico':
          return (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Mis Cursos Asignados</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cursos.filter(c => c.catedratico === currentUser.id).map(curso => (
                  <div key={curso.id} className="border rounded-lg p-6 hover:shadow-lg transition-shadow">
                    <h3 className="font-bold text-xl mb-3">{curso.nombre}</h3>
                    <div className="space-y-2 text-gray-600">
                      <p><strong>Modalidad:</strong> {curso.modalidad}</p>
                      <p><strong>Estudiantes:</strong> {curso.inscritos}/{curso.cupos}</p>
                      <p><strong>Duración:</strong> {curso.duracion}</p>
                      <p><strong>Inicio:</strong> {curso.fechaInicio}</p>
                    </div>
                    <button className="mt-4 w-full bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
                      Ver Detalles
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
case 'estudiantes-cursos':
  const misCursosCatedratico = cursos.filter(c => 
    c.catedratico_email === currentUser.email || 
    c.catedratico === currentUser.id ||
    c.catedratico === currentUser.sub
  );
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Estudiantes en Mis Cursos</h2>
      
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : misCursosCatedratico.length === 0 ? (
        <div className="text-center py-12">
          <Users className="mx-auto text-gray-400 mb-4" size={64} />
          <p className="text-gray-600 text-lg">No tienes cursos asignados todavía.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {misCursosCatedratico.map(curso => {
            // Obtener inscripciones de este curso
            const inscripcionesCurso = inscripciones.filter(i => i.curso_id === curso.id);
            
            return (
              <div key={curso.id} className="border rounded-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h3 className="font-bold text-xl text-gray-800">{curso.nombre}</h3>
                    <p className="text-sm text-gray-500">{curso.modalidad} • {curso.duracion}</p>
                  </div>
                  <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-semibold">
                    {inscripcionesCurso.length} estudiantes
                  </span>
                </div>
                
                {inscripcionesCurso.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">Aún no hay estudiantes inscritos en este curso.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Estudiante</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nota</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {inscripcionesCurso.map(inscripcion => (
                          <tr key={inscripcion.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 font-medium text-gray-900">
                              {inscripcion.estudiante_nombre || 'Estudiante'}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {inscripcion.estudiante_email}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                inscripcion.estado === 'activo' ? 'bg-green-100 text-green-800' :
                                inscripcion.estado === 'pendiente_pago' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {inscripcion.estado}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-semibold">
                              {inscripcion.nota_final ? (
                                <span className={inscripcion.nota_final >= 61 ? 'text-green-600' : 'text-red-600'}>
                                  {inscripcion.nota_final}
                                </span>
                              ) : (
                                <span className="text-gray-400">-</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
       return <DashboardContent />;
      }
    }

    return <DashboardContent />;
  };

  // ============================================
  // 🎨 HEADER
  // ============================================
  const Header = () => (
    <header className="bg-white shadow-md">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            {currentView === 'dashboard' ? 'Dashboard' : 
             currentView.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
          </h1>
          <p className="text-sm text-gray-600">
            Bienvenido, {currentUser.nombre} ({currentUser.rol})
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="relative p-2 text-gray-600 hover:text-indigo-600">
            <Bell size={24} />
            <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">3</span>
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
              {currentUser.nombre.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-sm">{currentUser.nombre}</p>
              <p className="text-xs text-gray-500">{currentUser.email}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );

  // ============================================
  // 🔀 ROUTING
  // ============================================
  // Manejar callback de Cognito
  if (window.location.pathname === '/auth/callback') {
    return <AuthCallback />;
  }

  // Si no hay usuario, mostrar login
  if (!currentUser) {
    return <Login />;
  }

  // ============================================
  // 🎨 RENDER PRINCIPAL
  // ============================================

  // Loading state cuando no hay usuario
  // Loading state
if (loading) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
        <p className="text-gray-600">Cargando...</p>
      </div>
    </div>
  );
  }

  // Return principal del componente
  return (
  <div className="flex min-h-screen bg-gray-100">
    <Sidebar />
    
    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
      <Header />
      
      <main className="p-6">
        {renderContent()}
      </main>
    </div>
  </div>
  );
};

export default App;
  