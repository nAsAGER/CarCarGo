import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  meetPoint: { type: String, required: true },
  departureTime: { type: Date, required: true },
  seats: { type: Number, required: true, min: 1 },
  luggage: { type: Number, required: true, min: 0 },
  petAllowed: { type: String, enum: ['yes', 'no'], required: true },
  price: { type: Number, required: true, min: 0 },
  note: { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Trip = mongoose.model('Trip', tripSchema);
export default Trip;
