import express from 'express';
import {
  createPassengerRequest,
  getPassengerRequest,
  cancelPassengerRequest,
  leaveTrip,
  finishTrip
} from '../controllers/tripPassengerController.js';

const router = express.Router();

// 创建乘客请求
router.post('/', createPassengerRequest);

// 获取乘客请求状态
router.get('/:tripId/:userId', getPassengerRequest);

// 取消乘客请求
router.delete('/:tripId/:userId', cancelPassengerRequest);

// 离开行程
router.put('/:tripId/:userId/leave', leaveTrip);

// 完成行程
router.put('/:tripId/:userId/finish', finishTrip);

export default router; 