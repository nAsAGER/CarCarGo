import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// === Schema Definitions ===
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  password_hash: { type: String, required: true },
  name: { type: String, required: true },
  role: { 
    type: String, 
    required: true,
    enum: ['passenger', 'driver']
  },
  phone_number: { type: Number, required: true },
  avartar: { type: String, required: true },
  created_time: { type: Date, default: Date.now },
  resetPasswordToken: { type: String },
  resetPasswordExpires: { type: Date },
});
const User = mongoose.model('User', userSchema);


const driverInfoSchema = new mongoose.Schema({
  driver_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  license_number: { type: String, required: true, unique: true },
  license_image: { type: String, required: true },
  license_expired: { type: Date, required: true },
  experience: { type: Number, required: true },
  make: { type: String, required: true },
  model: { type: String, required: true },
  license_plate: { type: String, required: true, unique: true },
  seat_count: { type: Number, required: true },
  year: { type: Number, required: true },
  color: { type: String, required: true },
  created_time: { type: Date, default: Date.now }
});
const DriverInfo = mongoose.model('DriverInfo', driverInfoSchema);

const tripSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  departure: { type: String, required: true },
  destination: { type: String, required: true },
  departure_time: { type: Date, required: true },
  pet_allow: { type: Boolean, default: false },
  add_note: { type: String, default: '' },
  meet_up_point: { type: String, default: '' },
  avali_seat: { type: Number, required: true },
  current_passengers: { type: Number, default: 0 },
  price_per_seat: { type: Number, required: true },
  created_time: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'finished','progressing','cancelled'], default: 'pending' }
});
const Trip = mongoose.model('Trip', tripSchema);

const tripPassengerSchema = new mongoose.Schema({
  trip_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'finished','progressing','rejected','cancelled'], default: 'pending' },
  cancel_reason: {
    type: String,
    enum: ['driver_cancelled', 'passenger_cancelled', null],
    default: null
  },
  luggage: [{
    size: { 
      type: String, 
      enum: ['less than 22 inches', '22-26 inches', 'more than 26 inches'],
      required: true 
    }
  }],
  drop_off_point: { type: String, default: '' },
  drop_off_coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  }
});
const TripPassenger = mongoose.model('TripPassenger', tripPassengerSchema);


const citySchema = new mongoose.Schema({
  name: { type: String, required: true }
});
const City = mongoose.model('City', citySchema);

// === Data Initialization Function ===
async function defineModel () {
  try {
    await mongoose.connection.db.dropDatabase();

    const users = await User.insertMany([
      {
        email: 'driver1@example.com',
        password: 'password1',
        password_hash: 'hashedpass1',
        name: 'Driver One',
        role: 'driver',
        phone_number: 1111111111,
        avartar: 'men1.jpg'
      },
      {
        email: 'driver2@example.com',
        password: 'password2',
        password_hash: 'hashedpass2',
        name: 'Driver Two',
        role: 'driver',
        phone_number: 2222222222,
        avartar: 'men2.jpg'
      },
      {
        email: 'passenger1@example.com',
        password: 'password3',
        password_hash: 'hashedpass3',
        name: 'Passenger One',
        role: 'passenger',
        phone_number: 3333333333,
        avartar: 'women1.jpg'
      },
      {
        email: 'passenger2@example.com',
        password: 'password4',
        password_hash: 'hashedpass4',
        name: 'Passenger Two',
        role: 'passenger',
        phone_number: 4444444444,
        avartar: 'women2.jpg'
      }
    ]);

    const driverInfos = await DriverInfo.insertMany([
      {
        driver_id: users[0]._id,
        license_number: 'DL123456',
        license_image: 'license1.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 5,
        make: 'Toyota',
        model: 'Camry',
        license_plate: 'ABC123',
        seat_count: 4,
        year: 2020,
        color: 'Silver'
      },
      {
        driver_id: users[1]._id,
        license_number: 'DL789012',
        license_image: 'license2.jpg',
        license_expired: new Date('2026-06-30'),
        experience: 3,
        make: 'Honda',
        model: 'Civic',
        license_plate: 'XYZ789',
        seat_count: 3,
        year: 2021,
        color: 'Blue'
      }
    ]);

    const trips = await Trip.insertMany([
      {
        driver: users[0]._id,
        departure: 'Auckland',
        destination: 'Hamilton',
        departure_time: new Date('2024-03-20T08:00:00Z'),
        pet_allow: true,
        add_note: 'No smoking',
        meet_up_point: 'Auckland CBD',
        avali_seat: 3,
        price_per_seat: 25
      },
      {
        driver: users[1]._id,
        departure: 'Wellington',
        destination: 'Palmerston North',
        departure_time: new Date('2024-03-21T08:00:00Z'),
        pet_allow: false,
        add_note: 'No pets allowed',
        meet_up_point: 'Wellington Station',
        avali_seat: 2,
        price_per_seat: 20
      }
    ]);

    const tripPassengers = await TripPassenger.insertMany([
      {
        trip_id: trips[0]._id,
        user_id: users[2]._id,
        status: 'pending',
        luggage: [
          { size: 'less than 22 inches' },
          { size: '22-26 inches' }
        ],
        drop_off_point: 'Hamilton CBD'
      },
      {
        trip_id: trips[0]._id,
        user_id: users[3]._id,
        status: 'accepted',
        luggage: [
          { size: 'less than 22 inches' }
        ],
        drop_off_point: 'Hamilton University'
      }
    ]);

    const cities = await City.insertMany([
      { name: 'Auckland' },
      { name: 'Hamilton' },
      { name: 'Tauranga' },
      { name: 'Rotorua' },
      { name: 'Taupō' },
      { name: 'Napier' },
      { name: 'Hastings' },
      { name: 'New Plymouth' },
      { name: 'Whanganui' },
      { name: 'Palmerston North' },
      { name: 'Wellington' },
      { name: 'Lower Hutt' },
      { name: 'Upper Hutt' },
      { name: 'Porirua' },
      { name: 'Whangārei' },
      { name: 'Kerikeri' },
      { name: 'Kaitaia' },
      { name: 'Masterton' },
      { name: 'Gisborne' },
      { name: 'Hokitika' },
      { name: 'Kapiti Coast' },
      { name: 'Cambridge' }
    ]);

    console.log('✅ Database initialized successfully');
  } catch (err) {
    console.error('❌ Error initializing database:', err);
  }
}

// ✅ 导出模型和初始化函数
export { User, DriverInfo, Trip, TripPassenger, City };
export default defineModel;