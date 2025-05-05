import express from 'express';
import { Trip } from '../database/initDb.js';
import { City } from '../database/initDb.js';

const router = express.Router();

// POST /api/trips
router.post('/', async (req, res) => {
  try {
    // 暂时模拟登录用户
    const userId = '6635f812c88e86c8f3d1a6dd'; // TODO: 替换成从 token 中获取的 req.user.id
    
    const {
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departure_time, avali_seat, pet_allow, price_per_seat, add_note
    } = req.body;

    const trip = new Trip({
      driver: userId,
      departure, destination, meet_up_point, meetPointLat, meetPointLng,
      departure_time, avali_seat, pet_allow, price_per_seat, add_note
    });

    await trip.save();
    res.status(201).json({ message: 'Trip created successfully !', trip });
  } catch (err) {
    console.error('❌Trip creation failed:', err);
    res.status(500).json({ message: 'Server error' });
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

export default router;
