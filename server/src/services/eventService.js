
import mongoose from 'mongoose';
import Event from '../models/Event.js';

const createEvent = async (eventData) => {
  return Event.create(eventData);
};

const getUpcomingEvents = async () => {
  return Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
};

const searchEvents = async (filters) => {
  const query = {
    date: { $gt: new Date() }
  };

  if (filters.name) {
    query.name = { $regex: filters.name, $options: 'i' };
  }

  if (filters.venue) {
    query.venue = { $regex: filters.venue, $options: 'i' };
  }

  if (filters.category) {
    query.category = filters.category.toLowerCase();
  }

  if (filters.startDate || filters.endDate) {
    query.date = {};

    if (filters.startDate) {
      query.date.$gte = new Date(filters.startDate);
    } else {
      query.date.$gt = new Date();
    }

    if (filters.endDate) {
      query.date.$lte = new Date(filters.endDate);
    }
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.ticketPrice = {};

    if (filters.minPrice !== undefined) {
      query.ticketPrice.$gte = Number(filters.minPrice);
    }

    if (filters.maxPrice !== undefined) {
      query.ticketPrice.$lte = Number(filters.maxPrice);
    }
  }

  return Event.find(query).sort({ date: 1 });
};

const updateEvent = async (eventId, updates) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    updates,
    { new: true, runValidators: true }
  );

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  return event;
};

const deleteEvent = async (eventId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  const event = await Event.findByIdAndDelete(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  return event;
};

export {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent
};
