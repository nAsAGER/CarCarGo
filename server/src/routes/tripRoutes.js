import express from 'express';
import Trip from '../models/Trip.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  try {
    const trip = new Trip({
      ...req.body,
      user: req.session.userId
    });
    await trip.save();
    res.status(201).json({ message: 'Trip created successfully', trip });
  } catch (err) {
    console.error('❌ Failed to create trip:', err);
    res.status(400).json({ error: 'Trip creation failed' });
  }
});

export default router;
