
import mongoose from 'mongoose';
import Event from '../models/Event.js';

// Reusable error helper
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Validate event date
const validateFutureDate = (date) => {
  const eventDate = new Date(date);

  if (
    !date ||
    Number.isNaN(eventDate.getTime()) ||
    eventDate <= new Date()
  ) {
    throw createError(
      'Event date and time must be in the future.',
      400
    );
  }
};

// Create event
const createEvent = async (eventData) => {
  validateFutureDate(eventData.date);

  return Event.create(eventData);
};

// Get upcoming events
const getUpcomingEvents = async () => {
  return Event.find({
    date: { $gt: new Date() }
  }).sort({ date: 1 });
};

// Search events
const searchEvents = async (filters) => {
  const query = {
    date: { $gt: new Date() }
  };

  if (filters.name) {
    query.name = {
      $regex: filters.name,
      $options: 'i'
    };
  }

  if (filters.venue) {
    query.venue = {
      $regex: filters.venue,
      $options: 'i'
    };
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

  if (
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  ) {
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

// Update event
const updateEvent = async (eventId, updates) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw createError('Invalid event ID', 400);
  }

  // Validate the new date if supplied
  if (updates.date !== undefined) {
    validateFutureDate(updates.date);
  } else {
    // Prevent updating an already-started event
    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      throw createError('Event not found', 404);
    }

    validateFutureDate(existingEvent.date);
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    updates,
    {
      new: true,
      runValidators: true
    }
  );

  if (!event) {
    throw createError('Event not found', 404);
  }

  return event;
};

// Delete event
const deleteEvent = async (eventId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw createError('Invalid event ID', 400);
  }

  const event = await Event.findByIdAndDelete(eventId);

  if (!event) {
    throw createError('Event not found', 404);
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
