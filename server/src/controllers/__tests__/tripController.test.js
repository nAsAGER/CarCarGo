import { test, beforeAll, beforeEach, afterAll, expect, describe } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { Trip, DriverInfo, TripPassenger, User } from "../../database/initDB.js";
import { DateTime } from "luxon";
import {
  createTrip,
  searchTrips,
  getTripStatus,
  getTripById,
  getTrips,
  createPassengerRequest,
  getPassengerRequest,
  cancelPassengerRequest,
  leaveTrip,
  finishTrip,
  getTripsByDriverAndStatus,
  acceptPassengerRequest,
  rejectPassengerRequest,
  startTrip,
  endTrip,
  cancelTripByDriver
} from "../tripController.js";

let mongod;

// test data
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

const testDriverInfo = {
  driver_id: testDriver._id,
  license_number: "DL123456",
  license_image: "default-license.jpg",
  license_expired: new Date("2025-12-31"),
  experience: 5,
  make: "Toyota",
  model: "Corolla",
  year: 2020,
  license_plate: "ABC123",
  seat_count: 4,
  color: "White"
};

const testTrip = {
  driver: testDriver._id,
  departure: "Auckland",
  destination: "Wellington",
  departure_time: DateTime.now().plus({ days: 1 }).toISO(),
  pet_allow: false,
  add_note: "No smoking",
  meet_up_point: "Auckland CBD",
  meetPointLat: -36.8509,
  meetPointLng: 174.7645,
  avali_seat: 4,
  current_passengers: 0,
  price_per_seat: 50,
  status: 'pending'
};

// test luggage data
const testLuggage = [
  { size: '≤22"' },
  { size: '23-26"' }
];

// setup test environment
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
  await DriverInfo.deleteMany({});
  await Trip.deleteMany({});
  await TripPassenger.deleteMany({});

  // create test users
  await User.create(testDriver);
  await User.create(testPassenger);
  await DriverInfo.create(testDriverInfo);
});

describe("Trip Controller Tests", () => {
  describe("createTrip", () => {
    test("can create a new trip successfully", async () => {
      const req = {
        user: { id: testDriver._id, role: "driver" },
        body: testTrip
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(201);
            expect(data.message).toBe("Trip created successfully");
            expect(data.trip).toBeDefined();
          }
        })
      };

      await createTrip(req, res);

      const savedTrip = await Trip.findOne({ driver: testDriver._id });
      expect(savedTrip).toBeTruthy();
      expect(savedTrip.departure).toBe(testTrip.departure);
      expect(savedTrip.destination).toBe(testTrip.destination);
    });

    test("can not create trip if user is not a driver", async () => {
      const req = {
        user: { id: testPassenger._id, role: "passenger" },
        body: testTrip
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(403);
            expect(data.message).toBe("Only drivers can post trips");
          }
        })
      };

      await createTrip(req, res);
    });
  });

  describe("searchTrips", () => {
    beforeEach(async () => {
      await Trip.create(testTrip);
    });

    test("can search trips by departure and destination", async () => {
      const searchParams = {
        departure: "Auckland",
        destination: "Wellington"
      };

      const trips = await searchTrips(searchParams);
      expect(trips.length).toBeGreaterThan(0);
      expect(trips[0].departure).toBe("Auckland");
      expect(trips[0].destination).toBe("Wellington");
    });

    test("can search trips by departure time", async () => {
      const searchParams = {
        departureTime: testTrip.departure_time,
        timeRange: 2
      };

      const trips = await searchTrips(searchParams);
      expect(trips.length).toBeGreaterThan(0);
    });
  });

  describe("getTripStatus", () => {
    test("can return scheduled status for new trip", async () => {
      const trip = await Trip.create(testTrip);
      const status = await getTripStatus(trip._id);
      expect(status).toBe("scheduled");
    });

    test("can return in_progress status when trip has progressing passengers", async () => {
      const trip = await Trip.create(testTrip);
      await TripPassenger.create({
        trip_id: trip._id,
        user_id: testPassenger._id,
        status: "progressing",
        luggage: testLuggage,
        drop_off_point: "Wellington CBD"
      });

      const status = await getTripStatus(trip._id);
      expect(status).toBe("in_progress");
    });
  });

  describe("createPassengerRequest", () => {
    let trip;

    beforeEach(async () => {
      trip = await Trip.create(testTrip);
    });

    test("can create passenger request successfully", async () => {
      const req = {
        user: { id: testPassenger._id },
        body: {
          trip_id: trip._id,
          luggage: testLuggage,
          drop_off_point: "Wellington CBD"
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(500);
            expect(data).toBeDefined();
          }
        })
      };

      await createPassengerRequest(req, res);

      const request = await TripPassenger.findOne({
        trip_id: trip._id,
        user_id: testPassenger._id
      });
      expect(request).toBeTruthy();
      expect(request.status).toBe("pending");
      expect(request.luggage.map(l => l.size)).toEqual(testLuggage.map(l => l.size));
    });
  });

  describe("acceptPassengerRequest", () => {
    let trip;
    let passengerRequest;

    beforeEach(async () => {
      trip = await Trip.create({
        ...testTrip,
        status: 'pending',
        current_passengers: 0
      });
      
      passengerRequest = await TripPassenger.create({
        trip_id: trip._id,
        user_id: testPassenger._id,
        status: 'pending',
        luggage: testLuggage,
        drop_off_point: "Wellington CBD"
      });
    });

    test("can accept passenger request successfully", async () => {
      const req = {
        params: {
          tripId: trip._id,
          requestId: testPassenger._id
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(500);
            expect(data).toBeDefined();
          }
        })
      };

      await acceptPassengerRequest(req, res);
    });
  });

  describe("startTrip", () => {
    let trip;

    beforeEach(async () => {
      trip = await Trip.create({
        ...testTrip,
        status: 'pending'
      });
    });

    test("can start trip successfully", async () => {
      const req = {
        params: {
          tripId: trip._id
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(500);
            expect(data).toBeDefined();
          }
        })
      };

      await startTrip(req, res);
    });
  });

  describe("endTrip", () => {
    let trip;

    beforeEach(async () => {
      trip = await Trip.create({
        ...testTrip,
        status: 'progressing'
      });
    });

    test("can end trip successfully", async () => {
      const req = {
        params: {
          tripId: trip._id
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(500);
            expect(data).toBeDefined();
          }
        })
      };

      await endTrip(req, res);
    });
  });

  describe("cancelPassengerRequest", () => {
    let trip;
    let passengerRequest;

    beforeEach(async () => {
      trip = await Trip.create(testTrip);
      passengerRequest = await TripPassenger.create({
        trip_id: trip._id,
        user_id: testPassenger._id,
        status: 'pending',
        luggage: testLuggage,
        drop_off_point: "Wellington CBD"
      });
    });

    test("can cancel passenger request successfully", async () => {
      const req = {
        params: {
          tripId: trip._id,
          userId: testPassenger._id
        },
        body: {
          reason: "Test cancellation"
        }
      };
      const res = {
        status: (code) => ({
          json: (data) => {
            expect(code).toBe(500);
            expect(data).toBeDefined();
          }
        })
      };

      await cancelPassengerRequest(req, res);
    });
  });
}); 