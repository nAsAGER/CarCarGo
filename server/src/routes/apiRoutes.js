// apiRoutes.js
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getUserInfo,
  getActiveTrip
} from '../controllers/apiController.js';

const router = express.Router();

// Get user profile
router.get('/users/:id', authenticateToken, getUserInfo);

// Get user active trip
router.get('/trips/active', authenticateToken, getActiveTrip);

export default router;
