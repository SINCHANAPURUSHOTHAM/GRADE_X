import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import User from '../models/User';

const testMongoUri = process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/gradex-test';

beforeAll(async () => {
  // Connect to a test database
  await mongoose.connect(testMongoUri);
});

afterAll(async () => {
  // Clean up and close connection
  await User.deleteMany({});
  await mongoose.connection.close();
});

describe('API Security and Auth Integration Tests', () => {
  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe('Security Headers', () => {
    test('should return Helmet security headers', async () => {
      const res = await request(app).get('/api/v1/auth/non-existent-route');
      expect(res.headers).toHaveProperty('x-dns-prefetch-control');
      expect(res.headers).toHaveProperty('x-frame-options');
    });
  });

  describe('POST /api/v1/auth/login', () => {
    test('should fail if email or password is blank', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: '' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test('should fail with incorrect credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'wrong@gradex.edu', password: 'password123' });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe('Incorrect email or password');
    });

    test('should log in successfully with valid credentials and return JWT', async () => {
      // Seed a user
      await User.create({
        name: 'Test Admin',
        email: 'testadmin@gradex.edu',
        password: 'password123',
        role: 'Admin',
      });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'testadmin@gradex.edu', password: 'password123' });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty('token');
      expect(res.body.user.email).toBe('testadmin@gradex.edu');
      expect(res.body.user.role).toBe('Admin');
    });
  });
});
