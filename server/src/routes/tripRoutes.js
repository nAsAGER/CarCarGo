import express from "express";
import { Trip, City } from "../database/initDb.js";
import { searchTrips } from "../controllers/tripController.js";
import {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  createPassengerRequest,
  getPassengerRequest,
  cancelPassengerRequest,
  leaveTrip,
  finishTrip
} from '../controllers/tripController.js';

const router = express.Router();

// Apply auth middleware to all routes
//router.use(auth);

// Get trip details
//router.get('/:tripId', tripController.getTripDetails);

// Handle passenger request
//router.post('/:tripId/requests/:requestId/respond', tripController.handleRequest);

// WebSocket endpoint for real-time updates
//router.ws('/:tripId/ws', tripController.handleWebSocket);

// POST /api/tripSearch - search for trips
router.post("/search", async (req, res) => {
  try {
    console.log("Received trip search request:", req.body);
    const { departure, destination, departureTime, timeRange } = req.body;
    
    // 验证必要字段
    if (!departure || !destination || !departureTime) {
      return res.status(400).json({ 
        error: "Missing required fields",
        required: ["departure", "destination", "departureTime"]
      });
    }

    console.log("Received trip search request:", { 
      departure, 
      destination, 
      departureTime, 
      timeRange 
    });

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

// GET /api/cities - 获取所有城市
router.get("/cities", async (req, res) => {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (error) {
    console.error("Error fetching cities:", error);
    res.status(500).json({ error: "Failed to fetch cities" });
  }
});

// 行程相关路由
router.post('/', createTrip);
router.get('/', getTrips);
router.get('/:id', getTripById);
router.put('/:id', updateTrip);
router.delete('/:id', deleteTrip);

// 乘客相关路由
router.post('/passengers', createPassengerRequest);
router.get('/passengers/:tripId/:userId', getPassengerRequest);
router.delete('/passengers/:tripId/:userId', cancelPassengerRequest);
router.delete('/passengers/:tripId/:userId/leave', leaveTrip);
router.put('/passengers/:tripId/:userId/finish', finishTrip);

export default router;