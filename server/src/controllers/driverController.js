const mongoose = require('mongoose');
const Driver = require('../models/Driver');

// 获取司机信息
const getDriver = async (req, res) => {
  try {
    // 检查 driverId 是否是有效的 ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.driverId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid driver ID format'
      });
    }

    const driver = await Driver.findById(req.params.driverId);
    
    if (!driver) {
      return res.status(404).json({ 
        success: false,
        message: 'Driver not found' 
      });
    }

    res.status(200).json({
      success: true,
      driver: {
        id: driver._id,
        name: driver.name,
        avatar: driver.avatar,
        carModel: driver.carModel,
        licensePlate: driver.licensePlate
      }
    });
  } catch (error) {
    console.error('Error in getDriver:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching driver information',
      error: error.message
    });
  }
};

module.exports = {
  getDriver
}; 