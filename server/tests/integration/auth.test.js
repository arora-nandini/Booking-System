
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app.js';
import { jest } from '@jest/globals';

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
});
