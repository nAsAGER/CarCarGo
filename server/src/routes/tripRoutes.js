const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const auth = require('../middleware/auth');
const WebSocket = require('ws');

// Apply auth middleware to all routes
router.use(auth);

//May5 merge进trip routes
// Driver trip routes
router.get('/driver/trips/:tripId', tripController.getTripDetails);
router.post('/driver/trips/:tripId/requests/:requestId/respond', tripController.handleRequest);
router.ws('/driver/trips/:tripId/ws', tripController.handleWebSocket);

// Passenger trip routes
router.get('/passenger/trips/:tripId', tripController.getTripDetails);

module.exports = router; 