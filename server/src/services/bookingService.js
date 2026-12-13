
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Book tickets
const bookTickets = async (eventId, userId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw createError(
      'Ticket count must be a whole number of at least 1',
      400
    );
  }

  if (!mongoose.isValidObjectId(eventId)) {
    throw createError('Invalid event ID', 400);
  }

  if (!mongoose.isValidObjectId(userId)) {
    throw createError('Invalid user ID', 401);
  }

  const event = await Event.findOneAndUpdate(
    {
      _id: eventId,
      date: { $gt: new Date() },
      seatsAvailable: { $gte: tickets }
    },
    {
      $inc: { seatsAvailable: -tickets }
    },
    {
      returnDocument: 'after'
    }
  );

  if (!event) {
    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      throw createError('Event not found', 404);
    }

    if (existingEvent.date <= new Date()) {
      throw createError('Cannot book tickets for a past event', 400);
    }

    throw createError('Not enough seats available', 400);
  }

  try {
    return await Booking.create({
      user: userId,
      event: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets
    });
  } catch (error) {
    // Restore seats if booking creation fails.
    await Event.updateOne(
      { _id: eventId },
      { $inc: { seatsAvailable: tickets } }
    );

    throw error;
  }
};

// Get bookings of the logged-in user
const getMyBookings = async (userId) => {
  return Booking.find({ user: userId })
    .populate('event')
    .sort({ bookingDate: -1 });
};

// Cancel a booking
const cancelBooking = async (bookingId, userId) => {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw createError('Invalid booking ID', 400);
  }

  const booking = await Booking.findById(bookingId);

  if (!booking) {
    throw createError('Booking not found', 404);
  }

  if (booking.user.toString() !== userId) {
    throw createError('You are not authorized to cancel this booking', 403);
  }

  if (booking.status === 'cancelled') {
    throw createError('Booking has already been cancelled', 400);
  }

  const event = await Event.findById(booking.event);

  if (!event) {
    throw createError('Associated event not found', 404);
  }

  if (event.date <= new Date()) {
    throw createError('Cannot cancel booking after the event has started', 400);
  }

  // Update only a confirmed booking to prevent duplicate cancellations.
  const cancelledBooking = await Booking.findOneAndUpdate(
    {
      _id: bookingId,
      user: userId,
      status: 'confirmed'
    },
    {
      $set: { status: 'cancelled' }
    },
    {
      returnDocument: 'after'
    }
  );

  if (!cancelledBooking) {
    throw createError('Booking has already been cancelled', 400);
  }

  
  await Event.updateOne(
    { _id: booking.event },
    { $inc: { seatsAvailable: booking.tickets } }
  );

  return cancelledBooking;
};

// Add seats 
const addSeats = async (eventId, seats) => {
  if (!Number.isInteger(seats) || seats < 1) {
    throw createError(
      'Seats must be a whole number greater than zero',
      400
    );
  }

  if (!mongoose.isValidObjectId(eventId)) {
    throw createError('Invalid event ID', 400);
  }

  const event = await Event.findByIdAndUpdate(
    eventId,
    {
      $inc: { seatsAvailable: seats }
    },
    {
      returnDocument: 'after',
      runValidators: true
    }
  );

  if (!event) {
    throw createError('Event not found', 404);
  }

  return event;
};

export {
  bookTickets,
  getMyBookings,
  cancelBooking,
  addSeats
};
