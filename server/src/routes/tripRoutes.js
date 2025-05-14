import express from 'express';
import { User, Trip, City } from '../database/initDB.js';
import { searchTrips } from '../controllers/tripController.js';
import { authenticateToken_trip } from '../middleware/auth.js';
import {
  createTrip,
  getTrips,
  getTripById,
  getPassengerRequest,
  cancelPassengerRequest,
  leaveTrip,
  finishTrip,
  getTripsByDriverAndStatus,
  acceptPassengerRequest,
  rejectPassengerRequest,
  startTrip,
  endTrip,
  cancelTripByDriver,
  createPassengerRequest,
  semanticSearchTrips
} from '../controllers/tripController.js';

const router = express.Router();

router.post('/semantic-search', semanticSearchTrips);

/**
 * @route POST /api/trips/search
 * @desc Search for available trips based on criteria
 * @access Public
 * @param {Object} req.body
 * @param {string} req.body.departure - Departure city
 * @param {string} req.body.destination - Destination city
 * @param {string} req.body.departureTime - Departure time in ISO format
 * @param {number} req.body.timeRange - Time range in hours for flexible search
 * @returns {Array} List of matching trips with driver and vehicle information
 */
router.post("/search", async (req, res) => {
  try {
    const { departure, destination, departureTime, timeRange } = req.body;
    const trips = await searchTrips({ departure, destination, departureTime, timeRange });
    res.json(trips);
  } catch (err) {
    console.error("Trip search failed:", err);
    if (err.name === 'SyntaxError') {
      res.status(400).json({ error: "Invalid JSON format in request body" });
    } else {
      res.status(500).json({ error: "Internal server error" });
    }
  }
});

/**
 * @route GET /api/trips/cities
 * @desc Get list of all available cities
 * @access Public
 * @returns {Array} List of cities
 */
router.get("/cities", async (req, res) => {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (error) {
    console.error("Error fetching cities:", error);
    res.status(500).json({ error: "Failed to fetch cities" });
  }
});

// Passenger-related routes
/**
 * @route POST /api/trips/trip-passengers
 * @desc Create a new passenger request for a trip
 * @access Private (requires authentication)
 * @param {Object} req.body
 * @param {string} req.body.trip_id - ID of the trip
 * @param {Array} req.body.luggage - Array of luggage items
 * @param {string} req.body.drop_off_point - Drop-off location
 * @param {Object} req.body.drop_off_coordinates - Drop-off coordinates
 * @returns {Object} Created passenger request
 */
router.post('/trip-passengers', authenticateToken_trip, createPassengerRequest);

/**
 * @route GET /api/trips/:tripId/passengers/:userId
 * @desc Get passenger request status for a specific trip
 * @access Public
 * @param {string} tripId - ID of the trip
 * @param {string} userId - ID of the passenger
 * @returns {Object} Passenger request details with trip status
 */
router.get('/:tripId/passengers/:userId', getPassengerRequest);

/**
 * @route PUT /api/trips/:tripId/passengers/:userId/cancel
 * @desc Cancel a passenger request
 * @access Public
 * @param {string} tripId - ID of the trip
 * @param {string} userId - ID of the passenger
 * @returns {Object} Cancellation confirmation
 */
router.put('/:tripId/passengers/:userId/cancel', cancelPassengerRequest);

/**
 * @route PUT /api/trips/:tripId/passengers/:userId/leave
 * @desc Passenger leaves the trip
 * @access Public
 * @param {string} tripId - ID of the trip
 * @param {string} userId - ID of the passenger
 * @returns {Object} Updated passenger request
 */
router.put('/:tripId/passengers/:userId/leave', leaveTrip);

/**
 * @route PUT /api/trips/:tripId/passengers/:userId/finish
 * @desc Mark passenger's trip as finished
 * @access Public
 * @param {string} tripId - ID of the trip
 * @param {string} userId - ID of the passenger
 * @returns {Object} Updated passenger request
 */
router.put('/:tripId/passengers/:userId/finish', finishTrip);

// Trip-related routes
/**
 * @route POST /api/trips
 * @desc Create a new trip
 * @access Private (requires driver authentication)
 * @param {Object} req.body
 * @param {string} req.body.departure - Departure city
 * @param {string} req.body.destination - Destination city
 * @param {string} req.body.meet_up_point - Meeting point
 * @param {number} req.body.meetPointLat - Meeting point latitude
 * @param {number} req.body.meetPointLng - Meeting point longitude
 * @param {string} req.body.departure_time - Departure time
 * @param {number} req.body.avali_seat - Available seats
 * @param {boolean} req.body.pet_allow - Whether pets are allowed
 * @param {number} req.body.price_per_seat - Price per seat
 * @param {string} req.body.add_note - Additional notes
 * @returns {Object} Created trip details
 */
router.post('/', authenticateToken_trip, createTrip);

/**
 * @route GET /api/trips
 * @desc Get all trips with their statuses
 * @access Public
 * @returns {Array} List of all trips with status information
 */
router.get('/', getTrips);

/**
 * @route GET /api/trips/:tripId
 * @desc Get trip details with passenger information
 * @access Public
 * @param {string} tripId - ID of the trip
 * @returns {Object} Trip details with passenger list
 */
router.get('/:tripId', getTripsByDriverAndStatus);

/**
 * @route GET /api/trips/:id
 * @desc Get trip by ID with status and passenger information
 * @access Public
 * @param {string} id - ID of the trip
 * @returns {Object} Trip details with status and passenger information
 */
router.get('/:id', getTripById);

// Driver-related routes
/**
 * @route POST /api/trips/:tripId/cancel
 * @desc Cancel a trip by driver
 * @access Public
 * @param {string} tripId - ID of the trip
 * @returns {Object} Cancellation confirmation with updated trip and passenger status
 */
router.post('/:tripId/cancel', cancelTripByDriver);

/**
 * @route POST /api/trips/:tripId/end
 * @desc End a trip
 * @access Public
 * @param {string} tripId - ID of the trip
 * @returns {Object} Trip end confirmation with updated status
 */
router.post('/:tripId/end', endTrip);

/**
 * @route POST /api/trips/:tripId/start
 * @desc Start a trip
 * @access Public
 * @param {string} tripId - ID of the trip
 * @returns {Object} Trip start confirmation with updated status
 */
router.post('/:tripId/start', startTrip);

/**
 * @route POST /api/trips/:tripId/passenger/:requestId/accept
 * @desc Accept a passenger request
 * @access Public
 * @param {string} tripId - ID of the trip
 * @param {string} requestId - ID of the passenger request
 * @returns {Object} Acceptance confirmation with updated request
 */
router.post('/:tripId/passenger/:requestId/accept', acceptPassengerRequest);

/**
 * @route POST /api/trips/:tripId/passenger/:requestId/reject
 * @desc Reject a passenger request
 * @access Public
 * @param {string} tripId - ID of the trip
 * @param {string} requestId - ID of the passenger request
 * @returns {Object} Rejection confirmation with updated request
 */
router.post('/:tripId/passenger/:requestId/reject', rejectPassengerRequest);

/**
 * @route GET /api/trips/getuser/:userId
 * @desc Get user information
 * @access Public
 * @param {string} userId - ID of the user
 * @returns {Object} User information
 */
router.get('/getuser/:userId', async (req, res) => {
  try {
    const data = {};
    const { userId } = req.params;
    const user = await User.findOne({ _id: userId });
    data['user'] = user;
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(data);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
