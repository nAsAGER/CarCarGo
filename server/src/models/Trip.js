const mongoose = require('mongoose');

const tripRequestSchema = new mongoose.Schema({
  passenger: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const tripSchema = new mongoose.Schema({
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startLocation: {
    address: String,
    lat: Number,
    lng: Number
  },
  endLocation: {
    address: String,
    lat: Number,
    lng: Number
  },
  departureTime: {
    type: Date,
    required: true
  },
  availableSeats: {
    type: Number,
    required: true,
    min: 1
  },
  status: {
    type: String,
    enum: ['pending', 'full', 'locked', 'completed', 'cancelled'],
    default: 'pending'
  },
  requests: [tripRequestSchema],
  passengers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Method to check if trip is locked (30 minutes before departure)
tripSchema.methods.isLocked = function() {
  const now = new Date();
  const departureTime = new Date(this.departureTime);
  const timeDiff = departureTime - now;
  return timeDiff <= 30 * 60 * 1000; // 30 minutes in milliseconds
};

// Method to check if trip is full
tripSchema.methods.isFull = function() {
  return this.passengers.length >= this.availableSeats;
};

// Method to update trip status
tripSchema.methods.updateStatus = function() {
  if (this.isLocked()) {
    this.status = 'locked';
  } else if (this.isFull()) {
    this.status = 'full';
  } else {
    this.status = 'pending';
  }
  return this.save();
};

// Method to handle passenger request
tripSchema.methods.handleRequest = async function(requestId, status) {
  const request = this.requests.id(requestId);
  if (!request) {
    throw new Error('Request not found');
  }

  if (request.status !== 'pending') {
    throw new Error('Request already processed');
  }

  request.status = status;
  if (status === 'accepted') {
    this.passengers.push(request.passenger);
    await this.updateStatus();
  }

  return this.save();
};

const Trip = mongoose.model('Trip', tripSchema);

module.exports = Trip; 