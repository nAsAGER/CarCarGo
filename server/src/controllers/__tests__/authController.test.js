import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import express from "express";
import { registerPassenger, registerDriver, login, forgotPassword, resetPassword, verifyResetToken } from "../authController.js";
import { User, DriverInfo } from "../../database/initDB.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

let mongod;
let app;

// test data
const testPassenger = {
  username: "Test Passenger",
  email: "passenger@example.com",
  password: "testpassword123",
  phoneNumber: 1234567890,
  avatar: "default.jpg"
};

const testDriver = {
  username: "Test Driver",
  email: "driver@example.com",
  password: "testpassword123",
  phoneNumber: 1234567890,
  licenseNumber: "DL123456",
  expiryDate: "2025-12-31",
  experience: 5,
  vehicleMake: "Toyota",
  vehicleModel: "Corolla",
  vehicleYear: 2020,
  vehicleLicensePlate: "ABC123",
  vehicleColor: "White",
  vehicleSeats: 4,
  avatar: "default.jpg"
};

// setup test environment
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);

  app = express();
  app.use(express.json());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await DriverInfo.deleteMany({});
});

describe("Auth Controller Tests", () => {
  describe("registerPassenger", () => {
    test("can register a new passenger successfully", async () => {
      const req = {
        body: testPassenger
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(201);
            expect(data.message).toBe("Registration successful");
          }
        })
      };

      await registerPassenger(req, res);

      const savedUser = await User.findOne({ email: testPassenger.email });
      expect(savedUser).toBeTruthy();
      expect(savedUser.name).toBe(testPassenger.username);
      expect(savedUser.role).toBe("passenger");
    });

    test("can not register passenger with existing email", async () => {
      await User.create({
        email: testPassenger.email,
        name: "Existing User",
        role: "passenger",
        phone_number: 1234567890,
        password: "password",
        password_hash: "hashed_password",
        avatar: "default.jpg"
      });

      const req = {
        body: testPassenger
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(400);
            expect(data.message).toBe("Email already exists");
          }
        })
      };

      await registerPassenger(req, res);
    });
  });

  describe("registerDriver", () => {
    test("can register a new driver successfully", async () => {
      const req = {
        body: testDriver,
        file: { 
          path: "test-license.jpg",
          filename: "test-license.jpg"
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(201);
            expect(data.message).toBe("Driver registration successful");
          }
        })
      };

      await registerDriver(req, res);

      const savedUser = await User.findOne({ email: testDriver.email });
      const savedDriverInfo = await DriverInfo.findOne({ driver_id: savedUser._id });

      expect(savedUser).toBeTruthy();
      expect(savedUser.name).toBe(testDriver.username);
      expect(savedUser.role).toBe("driver");
      expect(savedDriverInfo).toBeTruthy();
      expect(savedDriverInfo.license_number).toBe(testDriver.licenseNumber);
    });

    test("can not register driver with existing email", async () => {
      await User.create({
        email: testDriver.email,
        name: "Existing Driver",
        role: "driver",
        phone_number: 1234567890,
        password: "password",
        password_hash: "hashed_password",
        avatar: "default.jpg"
      });

      const req = {
        body: testDriver,
        file: { 
          path: "test-license.jpg",
          filename: "test-license.jpg"
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(400);
            expect(data.message).toBe("Email already exists");
          }
        })
      };

      await registerDriver(req, res);
    });
  });

  describe("login", () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash(testPassenger.password, 10);
      await User.create({
        email: testPassenger.email,
        name: testPassenger.username,
        role: "passenger",
        phone_number: testPassenger.phoneNumber,
        password: testPassenger.password,
        password_hash: hashedPassword,
        avatar: "default.jpg"
      });
    });

    test("can login successfully with correct credentials", async () => {
      const req = {
        body: {
          email: testPassenger.email,
          password: testPassenger.password
        }
      };
      const res = {
        json: (data) => {
          expect(data.token).toBeDefined();
          expect(data.userId).toBeDefined();
          expect(data.username).toBe(testPassenger.username);
          expect(data.userType).toBe("passenger");
        }
      };

      await login(req, res);
    });

    test("can not login with incorrect password", async () => {
      const req = {
        body: {
          email: testPassenger.email,
          password: "wrongpassword"
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(400);
            expect(data.message).toBe("Email or password is incorrect");
          }
        })
      };

      await login(req, res);
    });
  });

  describe("forgotPassword", () => {
    test("can send reset link for existing email", async () => {
      const hashedPassword = await bcrypt.hash(testPassenger.password, 10);
      await User.create({
        email: testPassenger.email,
        name: testPassenger.username,
        role: "passenger",
        phone_number: testPassenger.phoneNumber,
        password: testPassenger.password,
        password_hash: hashedPassword,
        avatar: "default.jpg"
      });

      const req = {
        body: {
          email: testPassenger.email
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(200);
            expect(data.message).toBe("Password reset link sent to email");
          }
        })
      };

      await forgotPassword(req, res);

      const user = await User.findOne({ email: testPassenger.email });
      expect(user.resetPasswordToken).toBeDefined();
      expect(user.resetPasswordExpires).toBeDefined();
    });
  });

  describe("resetPassword", () => {
    test("can reset password with valid token", async () => {
      const hashedPassword = await bcrypt.hash(testPassenger.password, 10);
      const resetToken = "valid-token";
      const user = await User.create({
        email: testPassenger.email,
        name: testPassenger.username,
        role: "passenger",
        phone_number: testPassenger.phoneNumber,
        password: testPassenger.password,
        password_hash: hashedPassword,
        resetPasswordToken: resetToken,
        resetPasswordExpires: Date.now() + 3600000,
        avatar: "default.jpg"
      });

      const req = {
        params: {
          token: resetToken
        },
        body: {
          password: "newpassword123"
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(200);
            expect(data.message).toBe("Password has been reset");
          }
        })
      };

      await resetPassword(req, res);

      const updatedUser = await User.findById(user._id);
      expect(updatedUser.resetPasswordToken).toBeUndefined();
      expect(updatedUser.resetPasswordExpires).toBeUndefined();
    });
  });
}); 