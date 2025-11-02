// src/components/Login.jsx
import React from 'react';
import cognitoService from '../services/cognitoService';

const Login = () => {
  const handleLogin = async () => {
    try {
      await cognitoService.login();
    } catch (error) {
      console.error('Error en login:', error);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '20px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        textAlign: 'center',
        maxWidth: '400px'
      }}>
        <h1 style={{ marginBottom: '20px', color: '#333' }}>Plataforma PED</h1>
        <p style={{ marginBottom: '30px', color: '#666' }}>Educación Digital</p>
        <button
          onClick={handleLogin}
          style={{
            padding: '15px 30px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            cursor: 'pointer',
            width: '100%'
          }}
        >
          Iniciar Sesión con Cognito
        </button>
      </div>
    </div>
  );
};

export default Login;