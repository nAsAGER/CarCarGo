import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { User, Trip, TripPassenger, DriverInfo } from "../../database/initDB.js";
import {
  getUserInfo,
  getActiveTrip
} from "../apiController.js";

let mongod;

// 测试数据
const testDriver = {
  _id: new mongoose.Types.ObjectId(),
  name: "Test Driver",
  email: "driver@example.com",
  role: "driver",
  phone_number: 1234567890,
  password: "testpassword123",
  password_hash: "hashed_password_123",
  avatar: "default.jpg"
};

const testPassenger = {
  _id: new mongoose.Types.ObjectId(),
  name: "Test Passenger",
  email: "passenger@example.com",
  role: "passenger",
  phone_number: 1234567890,
  password: "testpassword123",
  password_hash: "hashed_password_123",
  avatar: "default.jpg"
};

const testTrip = {
  _id: new mongoose.Types.ObjectId(),
  driver: testDriver._id,
  departure: "Auckland",
  destination: "Wellington",
  departure_time: new Date(Date.now() + 3600000),
  pet_allow: false,
  add_note: "No smoking",
  meet_up_point: "Auckland CBD",
  avali_seat: 4,
  current_passengers: 0,
  price_per_seat: 50,
  status: "progressing"
};

// 设置
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
  await Trip.deleteMany({});
  await TripPassenger.deleteMany({});
  await DriverInfo.deleteMany({});

  // 创建测试用户
  await User.create(testDriver);
  await User.create(testPassenger);
});

describe("API Controller Tests", () => {
  describe("getUserInfo", () => {
    test("should get user info successfully", async () => {
      const req = {
        user: { id: testDriver._id },
        params: { id: testDriver._id }
      };
      const res = {
        json: (data) => {
          expect(data._id.toString()).toBe(testDriver._id.toString());
          expect(data.name).toBe(testDriver.name);
          expect(data.email).toBe(testDriver.email);
          expect(data.password).toBeUndefined();
          expect(data.password_hash).toBeUndefined();
        }
      };

      await getUserInfo(req, res);
    });

    test("should not allow access to other user's info", async () => {
      const req = {
        user: { id: testPassenger._id },
        params: { id: testDriver._id }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(403);
            expect(data.message).toBe("Access denied");
          }
        })
      };

      await getUserInfo(req, res);
    });
  });

  describe("getActiveTrip", () => {
    beforeEach(async () => {
      await Trip.create(testTrip);
    });

    test("should get active trip for driver", async () => {
      const req = {
        user: { id: testDriver._id }
      };
      const res = {
        json: (data) => {
          expect(data.hasActiveTrip).toBe(true);
          expect(data.tripData).toBeDefined();
          expect(data.tripData.origin).toBe(testTrip.departure);
          expect(data.tripData.destination).toBe(testTrip.destination);
          expect(data.tripData.userType).toBe("driver");
        }
      };

      await getActiveTrip(req, res);
    });

    test("should return no active trip for passenger", async () => {
      const req = {
        user: { id: testPassenger._id }
      };
      const res = {
        json: (data) => {
          expect(data.hasActiveTrip).toBe(false);
        }
      };

      await getActiveTrip(req, res);
    });
  });
}); 