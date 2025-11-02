import React, { useEffect } from 'react';
import cognitoService from '../services/cognitoService';

const AuthCallback = () => {
  useEffect(() => {
    const processCallback = async () => {
      try {
        await cognitoService.handleCallback();
        window.location.href = '/';
      } catch (err) {
        console.error('Error:', err);
      }
    };
    processCallback();
  }, []);

  return <div>Procesando...</div>;
};

export default AuthCallback;