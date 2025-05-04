const express = require('express');
const router = express.Router();
const { getTrip } = require('../controllers/tripController');

// 获取行程详情
router.get('/:tripId', getTrip);

module.exports = router; 