const Trip = require('../models/Trip');
const mongoose = require('mongoose');

// Get trip details with requests
exports.getTripDetails = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId)
      .populate('driver', 'name email')
      .populate('requests.passenger', 'name email')
      .populate('passengers', 'name email');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if the user is the driver
    if (trip.driver._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this trip' });
    }

    // Update trip status
    await trip.updateStatus();

    res.json({
      trip: {
        _id: trip._id,
        startLocation: trip.startLocation,
        endLocation: trip.endLocation,
        departureTime: trip.departureTime,
        availableSeats: trip.availableSeats,
        status: trip.status,
        passengers: trip.passengers
      },
      requests: trip.requests
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Handle passenger request (accept/reject)
exports.handleRequest = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if the user is the driver
    if (trip.driver.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to handle requests for this trip' });
    }

    // Check if trip is locked
    if (trip.isLocked()) {
      return res.status(400).json({ message: 'Trip is locked' });
    }

    // Handle the request
    await trip.handleRequest(req.params.requestId, req.body.status);

    // Get updated trip with populated data
    const updatedTrip = await Trip.findById(req.params.tripId)
      .populate('requests.passenger', 'name email')
      .populate('passengers', 'name email');

    res.json({
      message: 'Request processed successfully',
      trip: updatedTrip
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// WebSocket handler for real-time updates
exports.handleWebSocket = (ws, req) => {
  const { tripId } = req.params;

  // Subscribe to trip updates
  const subscription = Trip.watch([{
    $match: {
      'fullDocument._id': mongoose.Types.ObjectId(tripId)
    }
  }], { fullDocument: 'updateLookup' });

  subscription.on('change', (change) => {
    ws.send(JSON.stringify({
      type: 'trip_update',
      data: change.fullDocument
    }));
  });

  ws.on('close', () => {
    subscription.close();
  });
}; 