import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import tripRoutes from "../tripRoutes.js";
import { User, Trip, City, TripPassenger } from "../../database/initDB.js";

let mongod;
let app;

// test data
const testUser = {
  _id: new mongoose.Types.ObjectId("000000000000000000000001"),
  name: "Test Driver",
  email: "driver@example.com",
  role: "driver",
  phone_number: 1234567890,
  password: "testpassword123",
  password_hash: "hashed_password_123",
  avatar: "default.jpg"
};

const testTrip = {
  _id: new mongoose.Types.ObjectId("000000000000000000000002"),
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

const testCity = {
  _id: new mongoose.Types.ObjectId("000000000000000000000003"),
  name: "Auckland",
  country: "New Zealand"
};

// setup
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  app = express();
  app.use(express.json());
  app.use("/api/trips", tripRoutes);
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
  await City.deleteMany({});
  await TripPassenger.deleteMany({});

  await User.create(testUser);
  await Trip.create(testTrip);
  await City.create(testCity);
});

describe("GET /api/trips/cities", () => {
  test("should return all cities", async () => {
    const response = await request(app)
      .get("/api/trips/cities")
      .send()
      .expect(200);

    const cities = response.body;
    expect(cities.length).toBe(1);
    expect(cities[0].name).toBe("Auckland");
  });
});

describe("POST /api/trips/search", () => {
  test("should search trips with valid criteria", async () => {
    const searchCriteria = {
      departure: "Auckland",
      destination: "Wellington",
      departureTime: "2024-04-01T10:00:00Z"
    };

    const response = await request(app)
      .post("/api/trips/search")
      .send(searchCriteria)
      .expect(200);

    const trips = response.body;
    expect(trips.length).toBe(1);
    expect(trips[0].departure).toBe("Auckland");
    expect(trips[0].destination).toBe("Wellington");
  });

  test("should return empty array for no matching trips", async () => {
    const searchCriteria = {
      departure: "Christchurch",
      destination: "Dunedin",
      departureTime: "2024-04-01T10:00:00Z"
    };

    const response = await request(app)
      .post("/api/trips/search")
      .send(searchCriteria)
      .expect(200);

    expect(response.body.length).toBe(0);
  });
});

describe("GET /api/trips/:id", () => {
  test("should return trip by ID", async () => {
    const response = await request(app)
      .get(`/api/trips/${testTrip._id}`)
      .send()
      .expect(200);

    const trip = response.body;
    expect(trip._id).toBe(testTrip._id.toString());
    expect(trip.departure).toBe("Auckland");
    expect(trip.destination).toBe("Wellington");
  });

  test("should return 404 for non-existing trip", async () => {
    await request(app)
      .get("/api/trips/000000000000000000000999")
      .send()
      .expect(404);
  });
});
