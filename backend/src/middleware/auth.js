const AWS = require('aws-sdk');
const jwt = require('jsonwebtoken');

const cognito = new AWS.CognitoIdentityServiceProvider({
  region: process.env.AWS_REGION
});

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verificar token con Cognito
    const decoded = jwt.decode(token, { complete: true });
    
    // Validar con Cognito
    const params = {
      AccessToken: token
    };

    await cognito.getUser(params).promise();
    
    // Adjuntar información del usuario al request
    req.user = decoded.payload;
    next();
    
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

const requireRole = (roles) => {
  return (req, res, next) => {
    const userRole = req.user['custom:rol'];
    
    if (!roles.includes(userRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

module.exports = { verifyToken, requireRole };