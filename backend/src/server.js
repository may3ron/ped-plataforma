const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/cursos', require('./routes/cursos'));
app.use('/api/inscripciones', require('./routes/inscripciones'));
app.use('/api/pagos', require('./routes/pagos'));
app.use('/api/calificaciones', require('./routes/calificaciones'));
app.use('/api/asistencias', require('./routes/asistencias'));
app.use('/api/auditoria', require('./routes/auditoria'));
app.use('/api/departamento', require('./routes/departamento')); //para el microservicio de auditoria social 
app.use('/api/pagos-digitales', require('./routes/pagosDigitales'));//pra microservicios de pagos digitales

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'PED Platform API is running',
    timestamp: new Date().toISOString()
  });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend funcionando correctamente',
    cognito: 'Listo para integración',
    database: 'PostgreSQL conectado'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor'
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});