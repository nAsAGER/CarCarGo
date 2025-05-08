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

// 获取用户资料
router.get('/users/:id', authenticateToken, getUserInfo);

// 获取用户活动行程
router.get('/trips/active', authenticateToken, getActiveTrip);

// 创建测试行程
router.post('/trips/test-create', authenticateToken, createTestTrip);

// 删除测试行程
router.delete('/trips/test-delete', authenticateToken, deleteTestTrip);

// 创建测试用户
router.post('/users/test-create', authenticateToken, createTestUser);

export default router;
