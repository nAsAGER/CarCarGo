import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import express from 'express';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import authRoutes from '../authRoutes.js';
import { User } from '../../database/initDB.js';

dotenv.config();

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

beforeEach(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/carcargo_test');

  await User.deleteMany({});

  const hashedPassword = await bcrypt.hash('testpassword123', 10);
  await User.create({
    email: 'testuser@example.com',
    password: 'testpassword123',
    password_hash: hashedPassword,
    name: 'Test User',
    role: 'passenger',
    phone_number: '1234567890',
    avatar: 'default-avatar.jpg'
  });
});

afterEach(async () => {
  await mongoose.connection.close();
});

describe('Auth Routes', () => {
  describe('POST /api/auth/register/passenger', () => {
    it('should register a new passenger successfully', async () => {
      const newUser = {
        username: 'newpassenger',
        email: 'newpassenger@example.com',
        password: 'Password123!',
        phoneNumber: '9876543210'
      };
      
      const response = await request(app)
        .post('/api/auth/register/passenger')
        .send(newUser)
        .expect(201);
      
      expect(response.body.message).toContain('Registration successful');
      
      // verify if user is created
      const user = await User.findOne({ email: newUser.email });
      expect(user).not.toBeNull();
      expect(user.name).toBe(newUser.username);
      expect(user.role).toBe('passenger');
    });
    
    it('should return error for existing email', async () => {
      const existingUser = {
        username: 'existinguser',
        email: 'testuser@example.com',
        password: 'Password123!',
        phoneNumber: '9876543210'
      };
      
      const response = await request(app)
        .post('/api/auth/register/passenger')
        .send(existingUser)
        .expect(400);
      
      expect(response.body.message).toContain('Email already exists');
    });
    
    it('should validate input fields', async () => {
      const invalidUser = {
        username: 'invalid',
        password: 'short', 
      };
      
      const response = await request(app)
        .post('/api/auth/register/passenger')
        .send(invalidUser)
        .expect(400);
      
      expect(response.body.message).toBeDefined();
    });
  });
  
  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const credentials = {
        email: 'testuser@example.com',
        password: 'testpassword123'
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(credentials)
        .expect(200);
      
      expect(response.body.token).toBeDefined();
      expect(response.body.userId).toBeDefined();
      expect(response.body.username).toBe('Test User');
      expect(response.body.userType).toBe('passenger');
    });
    
    it('should return error for incorrect password', async () => {
      const credentials = {
        email: 'testuser@example.com',
        password: 'wrongpassword'
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(credentials)
        .expect(400);
      
      expect(response.body.message).toContain('incorrect');
    });
    
    it('should return error for non-existent email', async () => {
      const credentials = {
        email: 'nonexistent@example.com',
        password: 'testpassword123'
      };
      
      const response = await request(app)
        .post('/api/auth/login')
        .send(credentials)
        .expect(400);
      
      expect(response.body.message).toContain('incorrect');
    });
  });
  
  describe('POST /api/auth/forgot-password', () => {
    it('should generate reset token for valid email', async () => {
      vi.mock('nodemailer', async () => {
        return {
            default: {
            createTransport: vi.fn().mockReturnValue({
                sendMail: vi.fn().mockResolvedValue(true),
            }),
            },
        };
        });
      
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'testuser@example.com' })
        .expect(200);
      
      expect(response.body.message).toContain('Password reset link sent');
      
      const user = await User.findOne({ email: 'testuser@example.com' });
      expect(user.resetPasswordToken).toBeDefined();
      expect(user.resetPasswordExpires).toBeDefined();
    });
    
    it('should return success even for non-existent email for security', async () => {
      const response = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' })
        .expect(200);
      
      expect(response.body.message).toContain('Password reset link sent');
    });
  });
  
  describe('POST /api/auth/reset-password/:token', () => {
    it('should reset password with valid token', async () => {
      const token = 'validresettoken123';
      const expires = new Date(Date.now() + 3600000);
      
      await User.findOneAndUpdate(
        { email: 'testuser@example.com' },
        { 
          resetPasswordToken: token,
          resetPasswordExpires: expires
        }
      );
      
      const response = await request(app)
        .post(`/api/auth/reset-password/${token}`)
        .send({ password: 'newpassword123' })
        .expect(200);
      
      expect(response.body.message).toContain('Password has been reset');
      
      const user = await User.findOne({ email: 'testuser@example.com' });
      expect(user.resetPasswordToken).toBeUndefined();
      expect(user.resetPasswordExpires).toBeUndefined();
      
      const isMatch = await bcrypt.compare('newpassword123', user.password_hash);
      expect(isMatch).toBe(true);
    });
    
    it('should return error for invalid token', async () => {
      const response = await request(app)
        .post('/api/auth/reset-password/invalidtoken')
        .send({ password: 'newpassword123' })
        .expect(400);
      
      expect(response.body.message).toContain('token is invalid or has expired');
    });
  });
});