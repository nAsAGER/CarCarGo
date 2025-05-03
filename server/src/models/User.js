import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const vehicleSchema = new mongoose.Schema({
  make: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, required: true },
  licensePlate: { type: String, required: true },
  color: { type: String, required: true },
  seats: { type: Number, required: true, min: 1, max: 8 }
});

const driverInfoSchema = new mongoose.Schema({
  licenseNumber: { type: String, required: true },
  licenseImage: { type: String }, 
  expiryDate: { type: Date, required: true },
  experience: { type: Number, default: 0 }, 
  vehicle: { type: vehicleSchema, required: true }
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  userType: { type: String, enum: ['passenger', 'driver'], required: true },
  driverInfo: { type: driverInfoSchema, required: function() { return this.userType === 'driver'; } },
  profilePicture: { type: String, default: '' },
  phoneNumber: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
  createdAt: { type: Date, default: Date.now }
});

const tripSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  passengers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  origin: { type: String, required: true },
  destination: { type: String, required: true },
  departureTime: { type: Date, required: true },
  availableSeats: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['scheduled', 'inProgress', 'completed', 'cancelled'], default: 'scheduled' },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export const User = mongoose.model("User", userSchema);
export const Trip = mongoose.model("Trip", tripSchema);