const express = require('express');
const router = express.Router();
const { getDriver } = require('../controllers/driverController');

// 获取司机信息
router.get('/:driverId', getDriver);

module.exports = router; 