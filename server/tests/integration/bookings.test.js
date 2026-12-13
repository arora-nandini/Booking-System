
import { jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../../src/app.js';
import Event from '../../src/models/Event.js';

jest.setTimeout(30000);

process.env.JWT_SECRET = 'test-secret-for-integration-tests';

let mongoServer;
let userToken;
let event;

const generateToken = () =>
  jwt.sign(
    { id: 'test-user-id', role: 'user' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

const createEvent = async (overrides = {}) => {
  return Event.create({
    eventCode: 'EVT001',
    name: 'Tech Conference 2027',
    venue: 'Bhopal Convention Centre',
    category: 'conference',
    date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    ticketPrice: 1500,
    seatsAvailable: 100,
    ...overrides
  });
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  userToken = generateToken();
});

beforeEach(async () => {
  await Event.deleteMany({});
  event = await createEvent();
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('POST /api/events/:id/book', () => {
  test('should reject booking without authentication', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

  test('should successfully book tickets for an authenticated user', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.totalPrice).toBe(3000);
    expect(response.body.booking.status).toBe('confirmed');
  });

  test('should decrease available seats after booking', async () => {
    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent.seatsAvailable).toBe(97);
  });

  test('should reject a ticket count less than one', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(100);
  });

  test('should reject a decimal ticket count', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1.5 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(100);
  });

  test('should reject booking more tickets than available seats', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 101 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(100);
  });

  test('should reject booking for a past event', async () => {
    const pastEvent = await createEvent({
      eventCode: 'EVT002',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000)
    });

    const response = await request(app)
      .post(`/api/events/${pastEvent._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(pastEvent._id);
    expect(unchangedEvent.seatsAvailable).toBe(100);
  });

  test('should reject booking when ticket count is missing', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({});

    expect(response.status).toBe(400);
  });
});
