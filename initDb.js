const mongoose = require('mongoose');

//user info model
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  isDriver: { type: Boolean, required: true },
  phoneNumber: Number,
  profilePicture: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('User', userSchema);

//vehicle info model
const vehicleSchema = new mongoose.Schema({
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    make: String,
    model: String,
    licensePlate: { type: String, required: true, unique: true },
    seatCount: { type: Number, required: true },
    vehiclePhoto: String,
    createdAt: { type: Date, default: Date.now }
  }); 
module.exports = mongoose.model('Vehicle', vehicleSchema);
  
//trip info model
const tripSchema = new mongoose.Schema({
    driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle' },
    departure: { type: String, required: true },
    destination: { type: String, required: true },
    departureTime: { type: Date, required: true },
    status: { type: String, enum: ['open', 'locked', 'full', 'cancelled'], default: 'open' },
    maxPassengers: { type: Number, required: true },
    currentPassengers: { type: Number, default: 0 },
    pricePerSeat: { type: Number },
    createdAt: { type: Date, default: Date.now }
  });
  
  module.exports = mongoose.model('Trip', tripSchema);


//trip passenger model
  const tripPassengerSchema = new mongoose.Schema({
    tripId: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    joinedAt: { type: Date, default: Date.now }
  });
  
