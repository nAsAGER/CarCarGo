import express from 'express';
import { User, Trip } from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/test-create', authenticateToken, async (req, res) => {
    try {
      const userId = req.user.id;
      const user = await User.findById(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      let driverId, passengerIds;
      
      if (user.userType === 'passenger') {
        const randomDriver = await User.findOne({ userType: 'driver' });
        if (!randomDriver) {
          return res.status(404).json({ message: 'No driver found in the system. Please create a driver account first.' });
        }
        driverId = randomDriver._id;
        passengerIds = [userId];
      } else {
        driverId = userId;
        const randomPassenger = await User.findOne({ userType: 'passenger' });
        if (!randomPassenger) {
          return res.status(404).json({ message: 'No passenger found in the system. Please create a passenger account first.' });
        }
        passengerIds = [randomPassenger._id];
      }
      
      const cities = [
        'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
        'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose',
        'Austin', 'Jacksonville', 'Fort Worth', 'Columbus', 'San Francisco'
      ];
      
      const randomOrigin = cities[Math.floor(Math.random() * cities.length)];
      let randomDestination;
      do {
        randomDestination = cities[Math.floor(Math.random() * cities.length)];
      } while (randomDestination === randomOrigin);
      
      const newTrip = new Trip({
        driver: driverId,
        passengers: passengerIds,
        origin: randomOrigin,
        destination: randomDestination,
        departureTime: new Date(Date.now() + 60 * 60 * 1000), 
        availableSeats: Math.floor(Math.random() * 3) + 1, 
        price: Math.floor(Math.random() * 50) + 10, 
        status: 'inProgress' 
      });
      
      await newTrip.save();
      
      res.status(201).json({ 
        message: 'Test trip created successfully',
        tripData: newTrip
      });
      
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });
  
  router.delete('/test-delete', authenticateToken, async (req, res) => {
    try {
      const userId = req.user.id;
      
      const result = await Trip.deleteMany({
        $or: [
          { driver: userId, status: 'inProgress' },
          { passengers: userId, status: 'inProgress' }
        ]
      });
      
      if (result.deletedCount > 0) {
        res.json({ message: `${result.deletedCount} test trips deleted successfully` });
      } else {
        res.json({ message: 'No active trips found to delete' });
      }
      
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  });

  export default router;