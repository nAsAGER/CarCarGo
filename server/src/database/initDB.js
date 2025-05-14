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
  avatar: { type: String, required: true },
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
  meetPointLat: { type: Number },
  meetPointLng: { type: Number },
  avali_seat: { type: Number, required: true },
  current_passengers: { type: Number, default: 0 },
  price_per_seat: { type: Number, required: true },
  created_time: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending', 'accepted', 'finished','progressing','rejected'], default: 'pending' },
  
  embedding: { type: [Number], index: true, sparse: true },
  description: { type: String, default: '' }
});
const Trip = mongoose.model('Trip', tripSchema);

const tripPassengerSchema = new mongoose.Schema({
  trip_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip', required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['pending', 'accepted', 'finished','progressing','rejected'], default: 'pending' },
  luggage: [{
    size: { 
      type: String, 
      enum: ['≤22"', '23-26"', '≥27"'],
      required: true 
    }
  }],
  drop_off_point: { type: String, default: '' }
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
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Driver One',
        role: 'driver',
        phone_number: 1111111111,
        avatar: 'men1.jpg'
      },
      {
        email: 'driver2@example.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Driver Two',
        role: 'driver',
        phone_number: 2222222222,
        avatar: 'men2.jpg'
      },
      {
        email: 'passenger1@example.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Passenger One',
        role: 'passenger',
        phone_number: 3333333333,
        avatar: 'women1.jpg'
      },
      {
        email: 'passenger2@example.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Passenger Two',
        role: 'passenger',
        phone_number: 4444444444,
        avatar: 'women2.jpg'
      },
      {
        email: 'driver3@test.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'John Driver',
        role: 'driver',
        phone_number: 5555555555,
        avatar: 'men1.jpg'
      },
      {
        email: 'driver4@test.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Sarah Driver',
        role: 'driver',
        phone_number: 6666666666,
        avatar: 'women1.jpg'
      },
      {
        email: 'driver5@test.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Mike Driver',
        role: 'driver',
        phone_number: 7777777777,
        avatar: 'men2.jpg'
      },
      {
        email: 'driver6@test.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Sarah Driver',
        role: 'driver',
        phone_number: 8888888888,
        avatar: 'women2.jpg'
      },
      {
        email: 'driver7@test.com',
        password: '123456',
        password_hash: '$2b$10$BAhZSc3IT9Ln1Wn6zrHDSeOuLNDo6BUrdxXFXa3f4crl4xrtcA6J6',
        name: 'Mike Driver',
        role: 'driver',
        phone_number: 9999999999,
        avatar: 'men1.jpg'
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
        color: 'Blue',
        year: 2020,
        license_plate: 'ABC123',
        seat_count: 4
      },
      {
        driver_id: users[1]._id,
        license_number: 'DL789012',
        license_image: 'license2.jpg',
        license_expired: new Date('2026-06-30'),
        experience: 3,
        make: 'Honda',
        model: 'Civic',
        color: 'Blue',
        year: 2020,
        license_plate: 'XYZ789',
        seat_count: 3
      },
      {
        driver_id: users[4]._id,
        license_number: 'DL345678',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 5,
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        license_plate: 'DEF123',
        seat_count: 4,
        color: 'Silver'
      },
      {
        driver_id: users[5]._id,
        license_number: 'DL456789',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 3,
        make: 'Honda',
        model: 'Civic',
        year: 2021,
        license_plate: 'GHI456',
        seat_count: 4,
        color: 'Blue'
      },
      {
        driver_id: users[6]._id,
        license_number: 'DL567890',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 7,
        make: 'Ford',
        model: 'Focus',
        year: 2019,
        license_plate: 'JKL789',
        seat_count: 4,
        color: 'Black'
      },
      {
        driver_id: users[7]._id,
        license_number: 'DL678901',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 7,
        make: 'Ford',
        model: 'Focus',
        year: 2019,
        license_plate: 'MNO789',
        seat_count: 4,
        color: 'Black'
      },
      {
        driver_id: users[8]._id,
        license_number: 'DL789012',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 3,
        make: 'Honda',
        model: 'Civic',
        year: 2020,
        license_plate: 'PQR789',
        seat_count: 3,
        color: 'Blue'
      },
      {
        driver_id: users[9]._id,
        license_number: 'DL890123',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 5,
        make: 'Toyota',
        model: 'Camry',
        year: 2020,
        license_plate: 'STU789',
        seat_count: 4,
        color: 'Silver'
      },
      {
        driver_id: users[10]._id,
        license_number: 'DL901234',
        license_image: 'default-license.jpg',
        license_expired: new Date('2025-12-31'),
        experience: 7,
        make: 'Ford',
        model: 'Focus',
        year: 2019,
        license_plate: 'VWX789',
        seat_count: 4,
        color: 'Black'
      }
    ]);

    const trips = await Trip.insertMany([
      {
        driver: users[0]._id,
        departure: 'Auckland',
        destination: 'Hamilton',
        departure_time: new Date('2025-05-08T08:00:00Z'),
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
      },
      {
        driver: users[4]._id,
        departure: 'Auckland',
        destination: 'Hamilton',
        departure_time: new Date('2025-05-08T10:00:00Z'),
        pet_allow: true,
        add_note: 'Early morning trip with lowest price',
        meet_up_point: 'Auckland CBD',
        avali_seat: 4,
        current_passengers: 0,
        price_per_seat: 50,
        status: 'pending'
      },
      {
        driver: users[5]._id,
        departure: 'Auckland',
        destination: 'Hamilton',
        departure_time: new Date('2025-05-08T12:00:00Z'),
        pet_allow: false,
        add_note: 'Mid-day trip with moderate price',
        meet_up_point: 'Auckland CBD',
        avali_seat: 3,
        current_passengers: 1,
        price_per_seat: 75,
        status: 'pending'
      },
      {
        driver: users[6]._id,
        departure: 'Auckland',
        destination: 'Hamilton',
        departure_time: new Date('2025-05-08T14:00:00Z'),
        pet_allow: true,
        add_note: 'Afternoon trip with premium price',
        meet_up_point: 'Auckland CBD',
        avali_seat: 2,
        current_passengers: 2,
        price_per_seat: 100,
        status: 'pending'
      },
      {
        driver: users[7]._id,
        departure: 'Auckland',
        destination: 'Wellington',
        departure_time: new Date('2025-06-15T09:30:00Z'),
        pet_allow: false,
        add_note: 'Early morning trip, no pets please',
        meet_up_point: 'Auckland Airport',
        avali_seat: 3,
        current_passengers: 1,
        price_per_seat: 150,
        status: 'pending'
      },
      {
        driver: users[8]._id,
        departure: 'Hamilton',
        destination: 'Auckland',
        departure_time: new Date('2025-06-20T16:00:00Z'),
        pet_allow: true,
        add_note: 'Weekend trip, flexible departure time',
        meet_up_point: 'Hamilton Central',
        avali_seat: 4,
        current_passengers: 0,
        price_per_seat: 80,
        status: 'pending'
      },
      {
        driver: users[9]._id,
        departure: 'Wellington',
        destination: 'Auckland',
        departure_time: new Date('2025-06-25T11:00:00Z'),
        pet_allow: false,
        add_note: 'Business trip, quiet ride preferred',
        meet_up_point: 'Wellington Railway Station',
        avali_seat: 2,
        current_passengers: 1,
        price_per_seat: 120,
        status: 'pending'
      },
      {
        driver: users[10]._id,
        departure: 'Auckland',
        destination: 'Rotorua',
        departure_time: new Date('2025-06-30T08:00:00Z'),
        pet_allow: true,
        add_note: 'Weekend getaway trip',
        meet_up_point: 'Auckland Central',
        avali_seat: 3,
        current_passengers: 0,
        price_per_seat: 90,
        status: 'pending'
      }
    ]);

    const tripPassengers = await TripPassenger.insertMany([
      {
        trip_id: trips[0]._id,
        user_id: users[2]._id,
        status: 'pending',
        luggage: [
          { size: '≤22"' },
          { size: '23-26"' }
        ],
        drop_off_point: 'Hamilton CBD'
      },
      {
        trip_id: trips[0]._id,
        user_id: users[3]._id,
        status: 'accepted',
        luggage: [
          { size: '≤22"' },
          { size: '23-26"' }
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