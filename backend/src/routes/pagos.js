const express = require('express');
const router = express.Router();
const pagosController = require('../controllers/pagosController');

// Obtener todos los pagos (admin)
router.get('/', pagosController.getAllPagos);

// Obtener pagos por estudiante
router.get('/estudiante/:estudiante_id', pagosController.getPagosByEstudiante);

// Obtener un pago específico
router.get('/:id', pagosController.getPagoById);

// Procesar pago
router.post('/procesar', pagosController.procesarPago);

// Webhook para Pagos Digitales (microservicio)
router.post('/webhook', pagosController.webhookPago);

module.exports = router;