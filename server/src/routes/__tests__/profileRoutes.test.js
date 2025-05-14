import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import profileRoutes from "../profileRoutes.js";
import { User, DriverInfo, Trip, TripPassenger } from "../../database/initDB.js";
import path from "path";

let mongod;
let app;

// test data
const testUser = {
  _id: new mongoose.Types.ObjectId("000000000000000000000001"),
  name: "Test User",
  email: "test@example.com",
  role: "driver",
  avatar: "default.jpg",
  phone_number: 1234567890,
  password: "testpassword123",
  password_hash: "hashed_password_123"
};

const testDriverInfo = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
  driver_id: new mongoose.Types.ObjectId("000000000000000000000001"),
  license_plate: "ABC123",
  make: "Toyota",
  model: "Corolla",
  seat_count: 4,
  color: "White",
  year: 2020,
  experience: 5,
  license_expired: "2025-12-31",
  license_image: "license.jpg",
  license_number: "DL123456"
};

const testTrip = {
  _id: new mongoose.Types.ObjectId("000000000000000000000003"),
  driver: new mongoose.Types.ObjectId("000000000000000000000001"),
  departure: "Auckland",
  destination: "Wellington",
  departure_time: new Date("2024-04-01T10:00:00Z"),
  pet_allow: false,
  add_note: "No smoking",
  meet_up_point: "Auckland CBD",
  meetPointLat: -36.8509,
  meetPointLng: 174.7645,
  avali_seat: 4,
  current_passengers: 0,
  price_per_seat: 50,
  status: "pending"
};

// setup
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  app = express();
  app.use(express.json());
  app.use("/api/profile", profileRoutes);
});

// clean up database
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// reset database before each test
beforeEach(async () => {
  await User.deleteMany({});
  await DriverInfo.deleteMany({});
  await Trip.deleteMany({});
  await TripPassenger.deleteMany({});

  await User.create(testUser);
  await DriverInfo.create(testDriverInfo);
  await Trip.create(testTrip);
});

describe("GET /api/profile/:userId", () => {
  test("should return user profile with driver info", async () => {
    const response = await request(app)
      .get(`/api/profile/${testUser._id}`)
      .send()
      .expect(200);

    const data = response.body;
    expect(data.user._id).toBe(testUser._id.toString());
    expect(data.user.name).toBe("Test User");
    expect(data.Vehicle[0].license_plate).toBe("ABC123");
    expect(data.Trip[0].departure).toBe("Auckland");
  });

  test("should return 404 for non-existing user", async () => {
    await request(app)
      .get("/api/profile/000000000000000000000999")
      .send()
      .expect(500);
  });
});

describe("PUT /api/profile/:userId", () => {
  test("should update user profile", async () => {
    const updateData = {
      name: "Updated Name",
      email: "updated@example.com",
      phone_number: 1234567890
    };

    const response = await request(app)
      .put(`/api/profile/${testUser._id}`)
      .send(updateData)
      .expect(200);

    const updatedUser = response.body;
    expect(updatedUser.name).toBe("Updated Name");
    expect(updatedUser.email).toBe("updated@example.com");
    expect(updatedUser.phone_number).toBe(1234567890);
  });

  test("should return 404 for non-existing user", async () => {
    await request(app)
      .put("/api/profile/000000000000000000000999")
      .send({ name: "New Name" })
      .expect(404);
  });
});

describe("PUT /api/profile/:userId/Vehicle", () => {
  test("should update vehicle information", async () => {
    const updateData = {
      license_plate: "XYZ789",
      make: "Honda",
      model: "Civic",
      seat_count: 5
    };

    const response = await request(app)
      .put(`/api/profile/${testUser._id}/Vehicle`)
      .send(updateData)
      .expect(200);

    const updatedVehicle = response.body;
    expect(updatedVehicle.license_plate).toBe("XYZ789");
    expect(updatedVehicle.make).toBe("Honda");
    expect(updatedVehicle.model).toBe("Civic");
    expect(updatedVehicle.seat_count).toBe(5);
  });

  test("should return 404 for non-existing driver", async () => {
    await request(app)
      .put("/api/profile/000000000000000000000999/Vehicle")
      .send({ license_plate: "NEW123" })
      .expect(404);
  });
});
