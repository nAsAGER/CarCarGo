import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import authRoutes from "../authRoutes.js";
import { User } from "../../database/initDB.js";
import bcrypt from "bcryptjs";

let mongod;
let app;

// test data
const testPassenger = {
  name: "Test Passenger",
  email: "passenger@example.com",
  password: "testpassword123",
  phone_number: 1234567890,
  role: "passenger",
  avatar: "default.jpg",
  password_hash: "hashed_password_123"
};

const testDriver = {
  name: "Test Driver",
  email: "driver@example.com",
  password: "testpassword123",
  phone_number: 1234567890,
  role: "driver",
  license_number: "DL123456",
  license_expired: "2025-12-31",
  avatar: "default.jpg",
  password_hash: "hashed_password_123"
};

// setup
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
});

// clean up database
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// reset database before each test
beforeEach(async () => {
  await User.deleteMany({});
});

describe("POST /api/auth/register/passenger", () => {
  test("should register a new passenger", async () => {
    const response = await request(app)
      .post("/api/auth/register/passenger")
      .send({
        username: testPassenger.name,
        email: testPassenger.email,
        password: testPassenger.password,
        phoneNumber: testPassenger.phone_number
      })
      .expect(201);

    expect(response.body.message).toBe("Registration successful");
  });

  test("should not register passenger with existing email", async () => {
    await User.create(testPassenger);
    
    await request(app)
      .post("/api/auth/register/passenger")
      .send({
        username: testPassenger.name,
        email: testPassenger.email,
        password: testPassenger.password,
        phoneNumber: testPassenger.phone_number
      })
      .expect(400);
  });
});

describe("POST /api/auth/register/driver", () => {
  test("should register a new driver", async () => {
    const response = await request(app)
      .post("/api/auth/register/driver")
      .send({
        username: testDriver.name,
        email: testDriver.email,
        password: testDriver.password,
        phoneNumber: testDriver.phone_number,
        licenseNumber: testDriver.license_number,
        expiryDate: testDriver.license_expired,
        experience: 5,
        vehicleMake: "Toyota",
        vehicleModel: "Corolla",
        vehicleYear: 2020,
        vehicleLicensePlate: "ABC123",
        vehicleColor: "White",
        vehicleSeats: 4
      })
      .expect(201);

    expect(response.body.message).toBe("Driver registration successful");
  });

  test("should not register driver with existing email", async () => {
    await User.create(testDriver);
    
    await request(app)
      .post("/api/auth/register/driver")
      .send({
        username: testDriver.name,
        email: testDriver.email,
        password: testDriver.password,
        phoneNumber: testDriver.phone_number,
        licenseNumber: testDriver.license_number,
        expiryDate: testDriver.license_expired,
        experience: 5,
        vehicleMake: "Toyota",
        vehicleModel: "Corolla",
        vehicleYear: 2020,
        vehicleLicensePlate: "ABC123",
        vehicleColor: "White",
        vehicleSeats: 4
      })
      .expect(400);
  });
});

describe("POST /api/auth/login", () => {
  beforeEach(async () => {
    const hashedPassword = await bcrypt.hash(testPassenger.password, 10);
    await User.create({
      name: testPassenger.name,
      email: testPassenger.email,
      password: testPassenger.password,
      password_hash: hashedPassword,
      phone_number: testPassenger.phone_number,
      role: testPassenger.role,
      avatar: testPassenger.avatar
    });
  });

  test("should login with correct credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testPassenger.email,
        password: testPassenger.password
      })
      .expect(200);

    expect(response.body.token).toBeDefined();
    expect(response.body.userId).toBeDefined();
    expect(response.body.username).toBe(testPassenger.name);
    expect(response.body.userType).toBe("passenger");
  });

  test("should not login with incorrect password", async () => {
    await request(app)
      .post("/api/auth/login")
      .send({
        email: testPassenger.email,
        password: "wrongpassword"
      })
      .expect(400);
  });

  test("should not login with non-existing email", async () => {
    await request(app)
      .post("/api/auth/login")
      .send({
        email: "nonexisting@example.com",
        password: testPassenger.password
      })
      .expect(400);
  });
});
