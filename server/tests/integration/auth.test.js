
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app.js';
import { jest } from '@jest/globals';
import dotenv from 'dotenv';
dotenv.config();


let mongoServer;
jest.setTimeout(30000);
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterEach(async () => {
  for (const collection of Object.values(mongoose.connection.collections)) {
    await collection.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('POST /api/auth/register', () => {
  test('should register a user with valid details', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123'
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.user.email).toBe('test@example.com');
    expect(response.body.user.password).toBeUndefined();
  });

  test('should reject duplicate email addresses', async () => {
    const user = {
      name: 'Test User',
      email: 'duplicate@example.com',
      password: 'Password123'
    };

    await request(app).post('/api/auth/register').send(user);

    const response = await request(app)
      .post('/api/auth/register')
      .send(user);

    expect(response.status).toBe(409);
    expect(response.body.success).toBe(false);
  });

  test('should reject invalid email addresses', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'invalid-email',
        password: 'Password123'
      });

    expect(response.status).toBe(400);
  });

  test('should reject missing passwords', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com'
      });

    expect(response.status).toBe(400);
  });

  test('should reject passwords shorter than 8 characters', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'Pass12'
      });

    expect(response.status).toBe(400);
  });

test('should store a hashed password instead of plain text', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Security User',
      email: 'security@example.com',
      password: 'Password123'
    });

  const User = (await import('../../src/models/User.js')).default;
  const savedUser = await User.findOne({
    email: 'security@example.com'
  }).select('+password');

  expect(response.status).toBe(201);
  expect(savedUser.password).not.toBe('Password123');
  expect(savedUser.password).toMatch(/^\$2[aby]\$/);
});

test('should normalize email addresses to lowercase', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Email User',
      email: 'TEST@EXAMPLE.COM',
      password: 'Password123'
    });

  expect(response.status).toBe(201);
  expect(response.body.user.email).toBe('test@example.com');
});

test('should assign user role by default', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Normal User',
      email: 'normal@example.com',
      password: 'Password123'
    });

  expect(response.status).toBe(201);
  expect(response.body.user.role).toBe('user');
});

test('should not allow users to register as admin', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Admin Attempt',
      email: 'attempt@example.com',
      password: 'Password123',
      role: 'admin'
    });

  expect(response.status).toBe(201);
  expect(response.body.user.role).toBe('user');
});




});






describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    // Create a user through the registration API
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Login Test User',
        email: 'login@example.com',
        password: 'Password123'
      });
  });

  test('should login with valid credentials and return a JWT', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'Password123'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.token).toBeDefined();
    expect(typeof response.body.token).toBe('string');
  });

  test('should reject an incorrect password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'WrongPassword123'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('should reject an unregistered email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'unknown@example.com',
        password: 'Password123'
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test('should reject missing login credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com'
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
