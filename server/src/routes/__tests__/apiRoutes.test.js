import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import apiRoutes from '../apiRoutes.js';
import { authenticateToken } from '../../middleware/auth.js';
import { User, Trip, TripPassenger } from '../../database/initDB.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use(authenticateToken);
app.use('/api', apiRoutes);

let testUser;
let testDriver;
let testTrip;
let testToken;
let driverToken;

beforeEach(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/carcargo_test');
  await User.deleteMany({});
  await Trip.deleteMany({});
  await TripPassenger.deleteMany({});
  testUser = await User.create({
    email: 'passenger@example.com',
    password: 'password123',
    password_hash: 'hashedpassword',
    name: 'Test Passenger',
    role: 'passenger',
    phone_number: '1234567890',
    avatar: 'default-avatar.jpg'
  });
  testDriver = await User.create({
    email: 'driver@example.com',
    password: 'password123',
    password_hash: 'hashedpassword',
    name: 'Test Driver',
    role: 'driver',
    phone_number: '0987654321',
    avatar: 'default-avatar.jpg'
  });
  testTrip = await Trip.create({
    driver: testDriver._id,
    departure: 'New York',
    destination: 'Boston',
    departure_time: new Date(Date.now() + 3600000),
    pet_allow: true,
    meet_up_point: 'Central Station',
    avali_seat: 3,
    current_passengers: 1,
    price_per_seat: 30,
    status: 'pending'
  });
  await TripPassenger.create({
    trip_id: testTrip._id,
    user_id: testUser._id,
    status: 'accepted',
    luggage: [{ size: '≤22"' }],
    drop_off_point: 'Downtown Boston'
  });
  testToken = jwt.sign(
    { id: testUser._id, role: testUser.role },
    process.env.JWT_SECRET || 'testsecret',
    { expiresIn: '1h' }
  );
  driverToken = jwt.sign(
    { id: testDriver._id, role: testDriver.role },
    process.env.JWT_SECRET || 'testsecret',
    { expiresIn: '1h' }
  );
  vi.mock('../../middleware/auth.js', () => ({
    authenticateToken: (req, res, next) => {
      if (!req.headers.authorization) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
      }
      const token = req.headers.authorization.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'testsecret');
        req.user = decoded;
        next();
      } catch (err) {
        res.status(400).json({ message: 'Invalid token' });
      }
    }
  }));
});

afterEach(async () => {
  await mongoose.connection.close();
});

describe('API Routes', () => {
  describe('GET /api/users/:id', () => {
    it('should return user information for valid user ID', async () => {
      const response = await request(app)
        .get(`/api/users/${testUser._id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);
      expect(response.body.email).toBe('passenger@example.com');
      expect(response.body.name).toBe('Test Passenger');
      expect(response.body.role).toBe('passenger');
      expect(response.body.password).toBeUndefined();
      expect(response.body.password_hash).toBeUndefined();
    });
    it('should prevent access to other user data', async () => {
      const response = await request(app)
        .get(`/api/users/${testDriver._id}`)
        .set('Authorization', `Bearer ${testToken}`)
        .expect(403);
      expect(response.body.message).toContain('Access denied');
    });
    it('should require authentication', async () => {
      const response = await request(app)
        .get(`/api/users/${testUser._id}`)
        .expect(401);
      expect(response.body.message).toContain('No token provided');
    });
  });
  describe('GET /api/trips/active', () => {
    it('should return active trip for passenger', async () => {
      await Trip.findByIdAndUpdate(testTrip._id, { status: 'progressing' });
      await TripPassenger.findOneAndUpdate(
        { trip_id: testTrip._id, user_id: testUser._id },
        { status: 'progressing' }
      );
      const response = await request(app)
        .get('/api/trips/active')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);
      expect(response.body.hasActiveTrip).toBe(true);
      expect(response.body.tripData).toBeDefined();
      expect(response.body.tripData.origin).toBe('New York');
      expect(response.body.tripData.destination).toBe('Boston');
      expect(response.body.tripData.userType).toBe('passenger');
      expect(response.body.tripData.status).toBe('progressing');
    });
    it('should return active trip for driver', async () => {
      await Trip.findByIdAndUpdate(testTrip._id, { status: 'progressing' });
      const response = await request(app)
        .get('/api/trips/active')
        .set('Authorization', `Bearer ${driverToken}`)
        .expect(200);
      expect(response.body.hasActiveTrip).toBe(true);
      expect(response.body.tripData).toBeDefined();
      expect(response.body.tripData.origin).toBe('New York');
      expect(response.body.tripData.destination).toBe('Boston');
      expect(response.body.tripData.userType).toBe('driver');
      expect(response.body.tripData.status).toBe('progressing');
    });
    it('should not return finished trips', async () => {
      await Trip.findByIdAndUpdate(testTrip._id, { status: 'finished' });
      await TripPassenger.findOneAndUpdate(
        { trip_id: testTrip._id, user_id: testUser._id },
        { status: 'finished' }
      );
      const response = await request(app)
        .get('/api/trips/active')
        .set('Authorization', `Bearer ${testToken}`)
        .expect(200);
      expect(response.body.hasActiveTrip).toBe(false);
    });
  });
});