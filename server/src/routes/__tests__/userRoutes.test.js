import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import userRoutes from "../userRoutes.js";
import { User } from "../../database/initDB.js";

let mongod;
let app;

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

// setup
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  app = express();
  app.use(express.json());
  app.use("/api/users", userRoutes);
});

// clean up database
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// reset database before each test
beforeEach(async () => {
  await User.deleteMany({});
  await User.create(testUser);
});

describe("GET /api/users", () => {
  test("should return all users", async () => {
    const response = await request(app)
      .get("/api/users")
      .send()
      .expect(200);

    const users = response.body;
    expect(users.length).toBe(1);
    expect(users[0].name).toBe("Test User");
    expect(users[0].password_hash).toBeUndefined();
  });
});

describe("GET /api/users/:id", () => {
  test("should return user by ID", async () => {
    const response = await request(app)
      .get(`/api/users/${testUser._id}`)
      .send()
      .expect(200);

    const user = response.body;
    expect(user._id).toBe(testUser._id.toString());
    expect(user.name).toBe("Test User");
    expect(user.password_hash).toBeUndefined();
  });

  test("should return 404 for non-existing user", async () => {
    await request(app)
      .get("/api/users/000000000000000000000999")
      .send()
      .expect(404);
  });
});
