// apiRoutes.js
import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getUserInfo,
  getActiveTrip,
  createTestTrip,
  deleteTestTrip,
  createTestUser
} from '../controllers/apiController.js';

const router = express.Router();

// Get user profile
router.get('/users/:id', authenticateToken, getUserInfo);

// Get user active trip
router.get('/trips/active', authenticateToken, getActiveTrip);

// Create test trip
router.post('/trips/test-create', authenticateToken, createTestTrip);

// Delete test trip
router.delete('/trips/test-delete', authenticateToken, deleteTestTrip);

// Create test user
router.post('/users/test-create', authenticateToken, createTestUser);

export default router;
