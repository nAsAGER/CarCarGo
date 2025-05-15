import { test, beforeAll, beforeEach, afterAll, afterEach, expect, describe, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import jwt from 'jsonwebtoken';
import { authenticateToken, authenticateToken_trip } from '../auth.js';
import { User } from '../../database/initDB.js';

// mock jwt and User module
vi.mock('jsonwebtoken', () => {
  return {
    default: {
      sign: vi.fn(),
      verify: vi.fn()
    },
    sign: vi.fn(),
    verify: vi.fn()
  };
});

vi.mock('../../database/initDB.js', () => ({
  User: {
    findById: vi.fn(),
    deleteMany: vi.fn().mockResolvedValue({}),
    create: vi.fn().mockImplementation((data) => Promise.resolve(data))
  }
}));

let mongod;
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

// setup
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  process.env.JWT_SECRET = 'test-secret';

  // Create auth token for testing
  authToken = jwt.sign(
    { id: testUser._id, role: testUser.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
});

// clean up database
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe('Auth Middleware Tests', () => {
  let mockReq;
  let mockRes;
  let nextFunction;

  // reset database before each test
  beforeEach(async () => {
    // reset all mocks
    vi.clearAllMocks();
    
    // set User mock return value
    User.findById.mockResolvedValue(testUser);
    User.deleteMany.mockResolvedValue({});
    User.create.mockResolvedValue(testUser);

    mockReq = {
      headers: {},
      user: null
    };
    mockRes = {
      status: vi.fn(() => mockRes),
      json: vi.fn()
    };
    nextFunction = vi.fn();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('authenticateToken', () => {
    test('should return 401 when no token is provided', () => {
      authenticateToken(mockReq, mockRes, nextFunction);
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Access denied. No token provided.' });
    });

    test('should return 400 when token is invalid', () => {
      mockReq.headers.authorization = 'Bearer invalid-token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      authenticateToken(mockReq, mockRes, nextFunction);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid token' });
    });

    test('should call next() when token is valid', () => {
      mockReq.headers.authorization = `Bearer ${authToken}`;
      jwt.verify.mockReturnValue({ id: testUser._id, role: testUser.role });

      authenticateToken(mockReq, mockRes, nextFunction);
      expect(mockReq.user).toEqual({ id: testUser._id, role: testUser.role });
      expect(nextFunction).toHaveBeenCalled();
    });
  });

  describe('authenticateToken_trip', () => {
    test('should return 401 when no token is provided', async () => {
      await authenticateToken_trip(mockReq, mockRes, nextFunction);
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'No token provided' });
    });

    test('should return 401 when user does not exist', async () => {
      mockReq.headers.authorization = `Bearer ${authToken}`;
      jwt.verify.mockReturnValue({ id: 'nonexistent-id' });
      User.findById.mockResolvedValue(null);

      await authenticateToken_trip(mockReq, mockRes, nextFunction);
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'User not found' });
    });

    test('should return 401 when token is invalid', async () => {
      mockReq.headers.authorization = 'Bearer invalid-token';
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await authenticateToken_trip(mockReq, mockRes, nextFunction);
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid token' });
    });

    test('should call next() when authentication is successful', async () => {
      mockReq.headers.authorization = `Bearer ${authToken}`;
      jwt.verify.mockReturnValue({ id: testUser._id });
      User.findById.mockResolvedValue(testUser);

      await authenticateToken_trip(mockReq, mockRes, nextFunction);
      expect(mockReq.user).toEqual({
        id: testUser._id,
        role: testUser.role
      });
      expect(nextFunction).toHaveBeenCalled();
    });
  });
}); 