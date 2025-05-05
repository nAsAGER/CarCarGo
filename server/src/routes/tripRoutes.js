const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const auth = require('../middleware/auth');
const WebSocket = require('ws');
import { createTrip, getCityList } from '../controllers/tripController';// @minyi

// Apply auth middleware to all routes
router.use(auth);

// Driver trip routes
router.get('/driver/trips/:tripId', tripController.getTripDetails);
router.post('/driver/trips/:tripId/requests/:requestId/respond', tripController.handleRequest);
router.ws('/driver/trips/:tripId/ws', tripController.handleWebSocket);
router.post('/', createTrip);           // @minyi
router.get('/cities', getCityList);     // @minyi

// Passenger trip routes
router.get('/passenger/trips/:tripId', tripController.getTripDetails);

module.exports = router; 