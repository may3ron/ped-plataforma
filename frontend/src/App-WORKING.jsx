import React, { useState } from 'react';
import Login from './components/Login';
import AuthCallback from './components/AuthCallback';
import cognitoService from './services/cognitoService';

const AppNEW = ({ initialUser }) => {
  const [currentUser, setCurrentUser] = useState(initialUser);
  
  // Manejar callback
  if (window.location.pathname === '/auth/callback') {
    return <AuthCallback />;
  }
  
  // Si no hay usuario, mostrar login
  if (!currentUser) {
    return <Login />;
  }
  
  // Si hay usuario, mostrar mensaje de éxito
  return (
    <div style={{ 
      padding: '40px', 
      textAlign: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white'
    }}>
      <h1>✅ ¡Login Exitoso!</h1>
      <p>Bienvenido, {currentUser.nombre}</p>
      <p>Email: {currentUser.email}</p>
      <p>Rol: {currentUser.rol}</p>
      
      <button 
        onClick={async () => {
          await cognitoService.logout();
          localStorage.clear();
          window.location.reload();
        }}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: 'white',
          color: '#667eea',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        Cerrar Sesión
      </button>
    </div>
  );
};

export default AppNEW;