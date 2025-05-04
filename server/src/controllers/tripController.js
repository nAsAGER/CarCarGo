const mongoose = require('mongoose');
const Trip = require('../models/Trip');

// 获取行程详情
const getTrip = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.tripId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid trip ID format'
      });
    }

    const trip = await Trip.findById(req.params.tripId)
      .populate('driverId', 'name avatar carModel licensePlate');
    
    if (!trip) {
      return res.status(404).json({ 
        success: false,
        message: 'Trip not found' 
      });
    }

    res.status(200).json({
      success: true,
      trip: {
        id: trip._id,
        startLocation: trip.startLocation,
        endLocation: trip.endLocation,
        date: trip.date,
        driverId: trip.driverId._id,
        driver: {
          name: trip.driverId.name,
          avatar: trip.driverId.avatar,
          carModel: trip.driverId.carModel,
          licensePlate: trip.driverId.licensePlate
        },
        status: trip.status,
        price: trip.price,
        seats: trip.seats,
        bookedSeats: trip.bookedSeats
      }
    });
  } catch (error) {
    console.error('Error in getTrip:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching trip information',
      error: error.message
    });
  }
};

module.exports = {
  getTrip
}; 