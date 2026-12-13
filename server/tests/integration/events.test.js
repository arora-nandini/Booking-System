
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app.js';
import Event from '../../src/models/Event.js';
import { jest } from '@jest/globals';
import dotenv from 'dotenv';

dotenv.config();
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing from server/.env');
}
jest.setTimeout(30000);

let mongoServer;
let adminToken;
let userToken;

const generateToken = (role) =>
  jwt.sign(
    {
      id: new mongoose.Types.ObjectId().toString(),
      role
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

const validEvent = {
  eventCode: 'EVT001',
  name: 'Tech Conference 2027',
  venue: 'Bhopal Convention Centre',
  category: 'conference',
  date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  ticketPrice: 1500,
  seatsAvailable: 200
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  adminToken = generateToken('admin');
  userToken = generateToken('user');
});

afterEach(async () => {
  await Event.deleteMany({});
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Event API', () => {
  describe('POST /api/events', () => {
    test('should reject requests without authentication', async () => {
      const response = await request(app)
        .post('/api/events')
        .send(validEvent);

      expect(response.status).toBe(401);
    });

    test('should reject event creation by regular users', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validEvent);

      expect(response.status).toBe(403);
    });

    test('should allow admins to create an event', async () => {
      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validEvent);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.event.eventCode).toBe('EVT001');
    });

    test('should reject duplicate event codes', async () => {
      await Event.create(validEvent);

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ...validEvent,
          name: 'Another Conference'
        });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/events', () => {
    test('should reject requests without authentication', async () => {
      const response = await request(app).get('/api/events');

      expect(response.status).toBe(401);
    });

    test('should return upcoming events to authenticated users', async () => {
      await Event.create(validEvent);

      const response = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.events).toHaveLength(1);
      expect(response.body.events[0].eventCode).toBe('EVT001');
    });
  });

  describe('GET /api/events/search', () => {
    test('should search events by category', async () => {
      await Event.create(validEvent);

      const response = await request(app)
        .get('/api/events/search?category=conference')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.events).toHaveLength(1);
    });
  });

  describe('PUT /api/events/:id', () => {
    test('should allow admins to update an event', async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 2000 });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.event.ticketPrice).toBe(2000);
    });

    test('should reject updates by regular users', async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .put(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ ticketPrice: 2000 });

      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /api/events/:id', () => {
    test('should allow admins to delete an event', async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedEvent = await Event.findById(event._id);
      expect(deletedEvent).toBeNull();
    });

    test('should reject deletion by regular users', async () => {
      const event = await Event.create(validEvent);

      const response = await request(app)
        .delete(`/api/events/${event._id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(403);
    });
  });
});
