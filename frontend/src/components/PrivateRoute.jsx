// src/components/PrivateRoute.jsx
import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import cognitoService from '../services/cognitoService';

const PrivateRoute = ({ children, allowedRoles = [] }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      console.log('🔒 PrivateRoute verificando autenticación...');
      
      // Verificar si está autenticado
      const isAuth = await cognitoService.isAuthenticated();
      
      if (!isAuth) {
        console.log('❌ No autenticado, redirigiendo al login');
        setLoading(false);
        return;
      }

      // Obtener información del usuario
      const userInfo = await cognitoService.getUserInfo();
      console.log('✅ Usuario autenticado:', userInfo);
      console.log('   Rol del usuario:', userInfo.rol);
      console.log('   Roles permitidos:', allowedRoles);
      
      setUser(userInfo);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error verificando autenticación:', error);
      setLoading(false);
    }
  };

  // Mostrar loading mientras verifica
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        background: '#f3f4f6'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '60px',
            height: '60px',
            border: '4px solid #e5e7eb',
            borderTop: '4px solid #667eea',
            borderRadius: '50%',
            margin: '0 auto 20px',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ color: '#666', fontSize: '14px' }}>Verificando acceso...</p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Si no hay usuario, redirigir al login
  if (!user) {
    console.log('❌ No hay usuario, redirigiendo al login');
    return <Navigate to="/" replace />;
  }

  // Si hay roles específicos permitidos, verificar
  if (allowedRoles.length > 0) {
    const userRole = user.rol || user.role || 'estudiante';
    
    if (!allowedRoles.includes(userRole)) {
      console.log('❌ Rol no permitido. Usuario:', userRole, '| Permitidos:', allowedRoles);
      
      return (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          minHeight: '100vh',
          background: '#f3f4f6'
        }}>
          <div style={{ 
            textAlign: 'center',
            background: 'white',
            padding: '40px',
            borderRadius: '20px',
            boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
            maxWidth: '400px'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#fbbf24',
              borderRadius: '50%',
              margin: '0 auto 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '30px'
            }}>
              🚫
            </div>
            <h2 style={{ 
              color: '#333', 
              marginBottom: '10px',
              fontSize: '24px',
              fontWeight: 'bold'
            }}>
              Acceso Denegado
            </h2>
            <p style={{ color: '#666', fontSize: '14px' }}>
              No tienes permisos para acceder a esta página.
            </p>
            <p style={{ 
              color: '#999', 
              fontSize: '12px',
              marginTop: '10px',
              padding: '10px',
              background: '#f9fafb',
              borderRadius: '8px'
            }}>
              Tu rol: <strong>{userRole}</strong><br />
              Roles permitidos: <strong>{allowedRoles.join(', ')}</strong>
            </p>
            <button
              onClick={() => {
                // Redirigir al dashboard correcto según el rol
                if (userRole === 'catedratico') {
                  navigate('/catedratico');
                } else if (userRole === 'administrador') {
                  navigate('/admin');
                } else {
                  navigate('/estudiante');
                }
              }}
              style={{
                marginTop: '20px',
                padding: '10px 30px',
                background: '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseOver={(e) => e.target.style.background = '#5568d3'}
              onMouseOut={(e) => e.target.style.background = '#667eea'}
            >
              Ir a Mi Dashboard
            </button>
          </div>
        </div>
      );
    }
  }

  // Usuario autenticado y con permisos correctos
  console.log('✅ Acceso permitido');
  return children;
};

export default PrivateRoute;