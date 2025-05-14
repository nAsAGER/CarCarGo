import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import apiRoutes from "../apiRoutes.js";
import { User, Trip } from "../../database/initDB.js";
import jwt from "jsonwebtoken";

let mongod;
let app;
let authToken;

// test data
const testUser = {
  _id: new mongoose.Types.ObjectId("000000000000000000000001"),
  name: "Test User",
  email: "test@example.com",
  role: "passenger",
  phone_number: 1234567890,
  password: "testpassword123",
  password_hash: "hashed_password_123",
  avatar: "default.jpg"
};

const testDriver = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
  name: "Test Driver",
  email: "driver@example.com",
  role: "driver",
  phone_number: 1234567890,
  password: "testpassword123",
  password_hash: "hashed_password_123",
  avatar: "default.jpg"
};

const testTrip = {
  _id: new mongoose.Types.ObjectId("000000000000000000000003"),
  driver: new mongoose.Types.ObjectId("000000000000000000000002"),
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
  app.use("/api", apiRoutes);

  // Create auth token for testing
  authToken = jwt.sign(
    { id: testUser._id, role: testUser.role },
    process.env.JWT_SECRET || "test_secret",
    { expiresIn: "1h" }
  );
});

// clean up database
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// reset database before each test
beforeEach(async () => {
  await User.deleteMany({});
  await Trip.deleteMany({});

  await User.create(testUser);
  await User.create(testDriver);
  await Trip.create(testTrip);
});

describe("GET /api/users/:id", () => {
  test("should return user info with valid token", async () => {
    const response = await request(app)
      .get(`/api/users/${testUser._id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send()
      .expect(200);

    const user = response.body;
    expect(user._id).toBe(testUser._id.toString());
    expect(user.name).toBe(testUser.name);
    expect(user.password_hash).toBeUndefined();
  });

  test("should return 401 without token", async () => {
    await request(app)
      .get(`/api/users/${testUser._id}`)
      .send()
      .expect(401);
  });
});

describe("GET /api/trips/active", () => {
  test("should return active trips with valid token", async () => {
    const response = await request(app)
      .get("/api/trips/active")
      .set("Authorization", `Bearer ${authToken}`)
      .send()
      .expect(200);

    const data = response.body;
    expect(data.hasActiveTrip).toBeDefined();
    expect(typeof data.hasActiveTrip).toBe("boolean");
    if (data.hasActiveTrip) {
      expect(data.tripData).toBeDefined();
      expect(data.tripData.origin).toBeDefined();
      expect(data.tripData.destination).toBeDefined();
      expect(data.tripData.departureTime).toBeDefined();
    }
  });

  test("should return 401 without token", async () => {
    await request(app)
      .get("/api/trips/active")
      .send()
      .expect(401);
  });
});

describe("POST /api/trips/test-create", () => {
  test("should create test trip with valid token", async () => {
    const testTripData = {
      departure: "Auckland",
      destination: "Hamilton",
      departure_time: new Date("2024-04-02T10:00:00Z"),
      avali_seat: 3,
      price_per_seat: 40
    };

    const response = await request(app)
      .post("/api/trips/test-create")
      .set("Authorization", `Bearer ${authToken}`)
      .send(testTripData)
      .expect(201);

    const trip = response.body.tripData;
    expect(trip).toBeDefined();
    expect(trip.origin).toBeDefined();
    expect(trip.destination).toBeDefined();
    expect(trip.departureTime).toBeDefined();
    expect(trip.price).toBeDefined();
    expect(trip.availableSeats).toBeDefined();
    expect(trip.userType).toBe("passenger");
    expect(trip.status).toBe("progressing");
    expect(trip.meetUpPoint).toBeDefined();
    expect(trip.petAllow).toBeDefined();
    expect(trip.note).toBeDefined();
  });

  test("should return 401 without token", async () => {
    await request(app)
      .post("/api/trips/test-create")
      .send({})
      .expect(401);
  });
});

describe("DELETE /api/trips/test-delete", () => {
  test("should delete test trip with valid token", async () => {
    await request(app)
      .delete("/api/trips/test-delete")
      .set("Authorization", `Bearer ${authToken}`)
      .send()
      .expect(200);
  });

  test("should return 401 without token", async () => {
    await request(app)
      .delete("/api/trips/test-delete")
      .send()
      .expect(401);
  });
});
