
import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Event from '../../src/models/Event.js';

jest.setTimeout(30000);

let mongoServer;

const validEvent = {
  eventCode: 'EVT001',
  name: 'Tech Conference 2027',
  venue: 'Bhopal Convention Centre',
  category: 'conference',
  date: new Date('2027-06-15T10:00:00.000Z'),
  ticketPrice: 1500,
  seatsAvailable: 200
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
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

describe('Event Model', () => {
  test('should create an event with valid details', async () => {
    const event = await Event.create(validEvent);

    expect(event._id).toBeDefined();
    expect(event.eventCode).toBe('EVT001');
    expect(event.name).toBe('Tech Conference 2027');
    expect(event.venue).toBe('Bhopal Convention Centre');
    expect(event.category).toBe('conference');
    expect(event.ticketPrice).toBe(1500);
    expect(event.seatsAvailable).toBe(200);
  });

  test('should require an event code', async () => {
    const event = new Event({
      ...validEvent,
      eventCode: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should require an event name', async () => {
    const event = new Event({
      ...validEvent,
      name: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should require a venue', async () => {
    const event = new Event({
      ...validEvent,
      venue: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should require a category', async () => {
    const event = new Event({
      ...validEvent,
      category: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should require an event date and time', async () => {
    const event = new Event({
      ...validEvent,
      date: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should require a ticket price', async () => {
    const event = new Event({
      ...validEvent,
      ticketPrice: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should require available seats', async () => {
    const event = new Event({
      ...validEvent,
      seatsAvailable: undefined
    });

    await expect(event.validate()).rejects.toThrow();
  });

  test('should reject duplicate event codes', async () => {
    await Event.create(validEvent);

    await expect(
      Event.create({
        ...validEvent,
        name: 'Another Conference'
      })
    ).rejects.toThrow();
  });
});
