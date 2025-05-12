import express from 'express';
import { User,Trip, City } from '../database/initDB.js';
import { searchTrips } from '../controllers/tripController.js'; // 假设你有一个搜索函数在 utils 中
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
  createPassengerRequest
} from '../controllers/tripController.js';

const router = express.Router();

//POST /api/trips/tripSearch - search for trips
router.post("/search", async (req, res) => {
  try {
    console.log("Received trip search request:", req.body);
    const { departure, destination, departureTime, timeRange } = req.body;
    
    // 验证必要字段
    //if (!departure || !destination || !departureTime) {
    //  return res.status(400).json({ 
    //    error: "Missing required fields",
    //    required: ["departure", "destination", "departureTime"]
    //  });
    //}
    //
    //console.log("Received trip search request:", { 
    //  departure, 
    //  destination, 
    //  departureTime, 
    //  timeRange 
    //});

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


// GET /api/trips/cities - 获取所有城市
router.get("/cities", async (req, res) => {
  try {
    const cities = await City.find();
    res.json(cities);
  } catch (error) {
    console.error("Error fetching cities:", error);
    res.status(500).json({ error: "Failed to fetch cities" });
  }
});

// 乘客相关路由
router.post('/trip-passengers', authenticateToken_trip, createPassengerRequest);
router.get('/:tripId/passengers/:userId', getPassengerRequest);
router.put('/:tripId/passengers/:userId/cancel', cancelPassengerRequest);
router.put('/:tripId/passengers/:userId/leave', leaveTrip);
router.put('/:tripId/passengers/:userId/finish', finishTrip);

// 行程相关路由
router.post('/', authenticateToken_trip, createTrip);
router.get('/', getTrips);
router.get('/:tripId', getTripsByDriverAndStatus);
router.get('/:id', getTripById);

// 司机相关路由
router.post('/:tripId/cancel', cancelTripByDriver);
router.post('/:tripId/end', endTrip);
router.post('/:tripId/start', startTrip);
router.post('/:tripId/passenger/:requestId/accept', acceptPassengerRequest);
router.post('/:tripId/passenger/:requestId/reject', rejectPassengerRequest);

router.get('/getuser/:userId', async (req, res) => {
  // console.log('get request !!!');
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
    // console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
