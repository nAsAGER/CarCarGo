const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const auth = require('../middleware/auth');
const WebSocket = require('ws');

// Apply auth middleware to all routes
router.use(auth);

// Get trip details
router.get('/:tripId', tripController.getTripDetails);

// Handle passenger request
router.post('/:tripId/requests/:requestId/respond', tripController.handleRequest);

// WebSocket endpoint for real-time updates
router.ws('/:tripId/ws', tripController.handleWebSocket);

module.exports = router; 