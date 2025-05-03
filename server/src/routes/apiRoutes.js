import express from 'express';
import { User, Trip } from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// 获取用户行程
router.get('/trips/active', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 查找用户行程
    const trip = await Trip.findOne({
      $or: [
        { driver: userId, status: 'inProgress' },
        { passengers: userId, status: 'inProgress' }
      ]
    });
    
    if (trip) {
      // 驾驶员 ? 乘客
      const userType = trip.driver.toString() === userId ? 'driver' : 'passenger';
      
      res.json({ 
        hasActiveTrip: true, 
        tripData: {
          ...trip.toObject(),
          userType: userType
        }
      });
    } else {
      res.json({ hasActiveTrip: false });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 获取用户资料
router.get('/users/:id', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.id;
    
    if (userId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;