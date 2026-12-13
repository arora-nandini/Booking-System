
import { jest } from '@jest/globals';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';

import app from '../../src/app.js';
import Event from '../../src/models/Event.js';
import Booking from '../../src/models/Booking.js';

dotenv.config();

jest.setTimeout(30000);

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing from server/.env');
}

let mongoServer;
let userToken;
let adminToken;
let event;



const testUserId = new mongoose.Types.ObjectId().toString();

const generateToken = () =>
  jwt.sign(
    { id: testUserId, role: 'user' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

const generateAdminToken = () =>
  jwt.sign(
    {
      id: new mongoose.Types.ObjectId().toString(),
      role: 'admin'
    },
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

const createAnotherUserToken = () => {
  const anotherUserId = new mongoose.Types.ObjectId().toString();

  return jwt.sign(
    { id: anotherUserId, role: 'user' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  userToken = generateToken();
  adminToken = generateAdminToken();
});

beforeEach(async () => {
  await Booking.deleteMany({});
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

// --------------------------------------------------
// TICKET BOOKING
// --------------------------------------------------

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

// --------------------------------------------------
// GET MY BOOKINGS
// --------------------------------------------------

describe('GET /api/bookings/me', () => {
  test('should reject requests without authentication', async () => {
    const response = await request(app)
      .get('/api/bookings/me');

    expect(response.status).toBe(401);
  });

  test('should return only bookings belonging to the logged-in user', async () => {
    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    const anotherUserToken = createAnotherUserToken();

    await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${anotherUserToken}`)
      .send({ tickets: 3 });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].tickets).toBe(2);
  });
});

// --------------------------------------------------
// CANCEL BOOKING


describe('POST /api/bookings/:id/cancel', () => {
  let bookingId;

  beforeEach(async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 2 });

    bookingId = response.body.booking?._id;
  });

  test('should reject cancellation without authentication', async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`);

    expect(response.status).toBe(401);
  });

  test('should successfully cancel an owned booking', async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.booking.status).toBe('cancelled');
  });

  test('should restore seats after cancellation', async () => {
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent.seatsAvailable).toBe(100);
  });

  test('should reject cancellation by another user', async () => {
    const anotherUserToken = createAnotherUserToken();

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${anotherUserToken}`);

    expect(response.status).toBe(403);
  });

  test('should reject cancellation of an already cancelled booking', async () => {
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });

  test('should reject cancellation after the event has started', async () => {
    await Event.findByIdAndUpdate(event._id, {
      date: new Date(Date.now() - 60 * 1000)
    });

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });
});

// --------------------------------------------------
// ADD SEATS 


describe('POST /api/events/:id/add-seats', () => {
  test('should reject requests without authentication', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .send({ seats: 50 });

    expect(response.status).toBe(401);
  });

  test('should reject seat additions by regular users', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  test('should allow admins to add seats', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.event.seatsAvailable).toBe(150);
  });

  test('should reject zero or negative seat additions', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(response.status).toBe(400);

    const unchangedEvent = await Event.findById(event._id);
    expect(unchangedEvent.seatsAvailable).toBe(100);
  });

  test('should reject decimal seat additions', async () => {
    const response = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 2.5 });

    expect(response.status).toBe(400);
  });
});
