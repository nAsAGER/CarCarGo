import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import Client from 'socket.io-client';
import http from 'http';
import { createServer } from 'node:http';
import dotenv from 'dotenv';
import { initializeSocket, notifyTripStatusChange } from '../../services/socketManager.js';
import { User, Trip, TripPassenger } from '../../database/initDB.js';

dotenv.config();

describe('Socket Manager', () => {
  let io, clientSocket, server;
  let testUser, testDriver, testTrip;

  beforeEach(async () => {
    server = createServer();
    io = new Server(server);
    initializeSocket(io);
    server.listen(3000);
    clientSocket = new Client('http://localhost:3000');
    await new Promise((resolve) => {
      clientSocket.on('connect', resolve);
    });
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
    global.io = io;
  });

  afterEach(async () => {
    clientSocket.disconnect();
    server.close();
    await mongoose.connection.close();
    delete global.io;
  });

  it('should send active trip notification when trip status changes to progressing', async () => {
    const activeTripPromise = new Promise((resolve) => {
      clientSocket.on('active_trip', (data) => {
        resolve(data);
      });
    });
    clientSocket.emit('authenticate', { userId: testUser._id.toString() });
    await new Promise(resolve => setTimeout(resolve, 100));
    await Trip.findByIdAndUpdate(testTrip._id, { status: 'progressing' });
    await TripPassenger.findOneAndUpdate(
      { trip_id: testTrip._id, user_id: testUser._id },
      { status: 'progressing' }
    );
    await notifyTripStatusChange(testTrip._id.toString(), 'progressing');
    const tripData = await activeTripPromise;
    expect(tripData).toBeDefined();
    expect(tripData.origin).toBe('New York');
    expect(tripData.destination).toBe('Boston');
    expect(tripData.status).toBe('progressing');
  });

  it('should send trip ended notification when trip status changes to finished', async () => {
    const tripEndedPromise = new Promise((resolve) => {
      clientSocket.on('trip_ended', (data) => {
        resolve(data);
      });
    });
    clientSocket.emit('authenticate', { userId: testUser._id.toString() });
    await new Promise(resolve => setTimeout(resolve, 100));
    await Trip.findByIdAndUpdate(testTrip._id, { status: 'finished' });
    await TripPassenger.findOneAndUpdate(
      { trip_id: testTrip._id, user_id: testUser._id },
      { status: 'finished' }
    );
    await notifyTripStatusChange(testTrip._id.toString(), 'finished');
    const data = await tripEndedPromise;
    expect(data).toBeDefined();
    expect(data.tripId).toBe(testTrip._id.toString());
  });
});