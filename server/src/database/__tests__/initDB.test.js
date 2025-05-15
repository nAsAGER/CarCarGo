import { it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import initDB from "../initDB.js";

let mongod;

// test data
const user1 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000001"),
  email: 'driver1@example.com',
  password: '123456',
  password_hash: 'hashedpass1',
  name: 'Driver One',
  role: 'driver',
  phone_number: 1111111111,
  avatar: 'men1.jpg'
};

const user2 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
  email: 'passenger1@example.com',
  password: '123456',
  password_hash: 'hashedpass2',
  name: 'Passenger One',
  role: 'passenger',
  phone_number: 2222222222,
  avatar: 'women1.jpg'
};

const driverInfo1 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000003"),
  driver_id: user1._id,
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
};

const trip1 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000004"),
  driver: user1._id,
  departure: 'Auckland',
  destination: 'Hamilton',
  departure_time: new Date('2025-05-08T08:00:00Z'),
  pet_allow: true,
  add_note: 'No smoking',
  meet_up_point: 'Auckland CBD',
  avali_seat: 3,
  price_per_seat: 25,
  status: 'pending'
};

const tripPassenger1 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000005"),
  trip_id: trip1._id,
  user_id: user2._id,
  status: 'pending',
  luggage: [{ size: '≤22"' }],
  drop_off_point: 'Hamilton CBD'
};

const city1 = {
  _id: new mongoose.Types.ObjectId("000000000000000000000006"),
  name: 'Auckland'
};

/**
 * before all tests, create memory MongoDB instance
 */
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const connectionString = mongod.getUri();
  await mongoose.connect(connectionString);
});

/**
 * before each test, initialize database
 */
beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
  await initDB();
});

/**
 * after all tests, clean up resources
 */
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

it("get all users", async () => {
  const User = mongoose.model('User');
  const testUsers = [
    {
      email: 'test.driver1@example.com',
      password: '123456',
      password_hash: 'hashedpass1',
      name: 'Test Driver One',
      role: 'driver',
      phone_number: 1111111111,
      avatar: 'men1.jpg'
    },
    {
      email: 'test.passenger1@example.com',
      password: '123456',
      password_hash: 'hashedpass2',
      name: 'Test Passenger One',
      role: 'passenger',
      phone_number: 2222222222,
      avatar: 'women1.jpg'
    }
  ];
  await User.insertMany(testUsers);
  
  const users = await User.find();
  expect(users).toBeTruthy();
  expect(users.length).toBe(11); // seven initial users + two test users
  
  const testDriver = await User.findOne({ email: 'test.driver1@example.com' });
  expect(testDriver).toBeTruthy();
  expect(testDriver.role).toBe('driver');
  
  const testPassenger = await User.findOne({ email: 'test.passenger1@example.com' });
  expect(testPassenger).toBeTruthy();
  expect(testPassenger.role).toBe('passenger');
});

it("get single user", async () => {
  const User = mongoose.model('User');
  const testUser = {
    email: 'test.single@example.com',
    password: '123456',
    password_hash: 'hashedpass',
    name: 'Test Single User',
    role: 'driver',
    phone_number: 3333333333,
    avatar: 'test.jpg'
  };
  const savedUser = await User.create(testUser);
  
  const user = await User.findById(savedUser._id);
  expect(user).toBeTruthy();
  expect(user.email).toBe('test.single@example.com');
  expect(user.role).toBe('driver');
});

it("add new user", async () => {
  const User = mongoose.model('User');
  const newUser = new User({
    email: 'test.newuser@example.com',
    password: '123456',
    password_hash: 'hashedpass',
    name: 'New Test User',
    role: 'passenger',
    phone_number: 4444444444,
    avatar: 'default.jpg'
  });

  await newUser.save();
  
  const fromDb = await User.findOne({ email: 'test.newuser@example.com' });
  expect(fromDb).toBeTruthy();
  expect(fromDb.email).toBe('test.newuser@example.com');
  expect(fromDb.role).toBe('passenger');
});

it("add driver info", async () => {
  const User = mongoose.model('User');
  const DriverInfo = mongoose.model('DriverInfo');
  
  // create a test driver first
  const testDriver = await User.create({
    email: 'test.driver.info@example.com',
    password: '123456',
    password_hash: 'hashedpass',
    name: 'Test Driver Info',
    role: 'driver',
    phone_number: 5555555555,
    avatar: 'test.jpg'
  });
  
  const newDriverInfo = new DriverInfo({
    driver_id: testDriver._id,
    license_number: 'DL999999',
    license_image: 'license999.jpg',
    license_expired: new Date('2025-12-31'),
    experience: 5,
    make: 'Toyota',
    model: 'Camry',
    color: 'Blue',
    year: 2020,
    license_plate: 'XYZ999',
    seat_count: 4
  });
  
  await newDriverInfo.save();
  
  const fromDb = await DriverInfo.findOne({ license_number: 'DL999999' });
  expect(fromDb).toBeTruthy();
  expect(fromDb.license_number).toBe('DL999999');
  expect(fromDb.make).toBe('Toyota');
});

it("add trip", async () => {
  const User = mongoose.model('User');
  const Trip = mongoose.model('Trip');
  
  // create a test driver first
  const testDriver = await User.create({
    email: 'test.driver.trip@example.com',
    password: '123456',
    password_hash: 'hashedpass',
    name: 'Test Driver Trip',
    role: 'driver',
    phone_number: 6666666666,
    avatar: 'test.jpg'
  });
  
  const newTrip = new Trip({
    driver: testDriver._id,
    departure: 'Auckland',
    destination: 'Hamilton',
    departure_time: new Date('2025-05-08T08:00:00Z'),
    pet_allow: true,
    add_note: 'No smoking',
    meet_up_point: 'Auckland CBD',
    avali_seat: 3,
    price_per_seat: 25
  });
  
  await newTrip.save();
  
  const fromDb = await Trip.findOne({ driver: testDriver._id });
  expect(fromDb).toBeTruthy();
  expect(fromDb.departure).toBe('Auckland');
  expect(fromDb.destination).toBe('Hamilton');
});

it("add trip passenger", async () => {
  const User = mongoose.model('User');
  const Trip = mongoose.model('Trip');
  const TripPassenger = mongoose.model('TripPassenger');
  
  // create a test driver and passenger first
  const testDriver = await User.create({
    email: 'test.driver.passenger@example.com',
    password: '123456',
    password_hash: 'hashedpass',
    name: 'Test Driver Passenger',
    role: 'driver',
    phone_number: 7777777777,
    avatar: 'test.jpg'
  });
  
  const testPassenger = await User.create({
    email: 'test.passenger@example.com',
    password: '123456',
    password_hash: 'hashedpass',
    name: 'Test Passenger',
    role: 'passenger',
    phone_number: 8888888888,
    avatar: 'test.jpg'
  });
  
  // create a test trip
  const testTrip = await Trip.create({
    driver: testDriver._id,
    departure: 'Auckland',
    destination: 'Hamilton',
    departure_time: new Date('2025-05-08T08:00:00Z'),
    pet_allow: true,
    add_note: 'No smoking',
    meet_up_point: 'Auckland CBD',
    avali_seat: 3,
    price_per_seat: 25
  });
  
  const newTripPassenger = new TripPassenger({
    trip_id: testTrip._id,
    user_id: testPassenger._id,
    status: 'pending',
    luggage: [{ size: '≤22"' }],
    drop_off_point: 'Hamilton CBD'
  });
  
  await newTripPassenger.save();
  
  const fromDb = await TripPassenger.findOne({ 
    trip_id: testTrip._id, 
    user_id: testPassenger._id 
  });
  expect(fromDb).toBeTruthy();
  expect(fromDb.status).toBe('pending');
  expect(fromDb.luggage[0].size).toBe('≤22"');
});

it("add city", async () => {
  const City = mongoose.model('City');
  const newCity = new City(city1);
  
  await newCity.save();
  
  const fromDb = await City.findOne({ name: 'Auckland' });
  expect(fromDb).toBeTruthy();
  expect(fromDb.name).toBe('Auckland');
});

// validation test
it("user role validation failed", () => {
  const User = mongoose.model('User');
  const user = new User({
    ...user1,
    role: 'invalid_role'
  });

  return expect(user.save()).rejects.toThrow();
});

it("driver info required field validation failed", () => {
  const DriverInfo = mongoose.model('DriverInfo');
  const driverInfo = new DriverInfo({
    driver_id: user1._id
  });

  return expect(driverInfo.save()).rejects.toThrow();
});

it("trip status validation failed", () => {
  const Trip = mongoose.model('Trip');
  const trip = new Trip({
    ...trip1,
    status: 'invalid_status'
  });

  return expect(trip.save()).rejects.toThrow();
});

it("trip passenger luggage size validation failed", () => {
  const TripPassenger = mongoose.model('TripPassenger');
  const tripPassenger = new TripPassenger({
    ...tripPassenger1,
    luggage: [{ size: 'invalid_size' }]
  });

  return expect(tripPassenger.save()).rejects.toThrow();
});
