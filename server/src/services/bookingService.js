
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';

const bookTickets = async (eventId, userId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    const error = new Error('Ticket count must be a whole number of at least 1');
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.isValidObjectId(eventId)) {
    const error = new Error('Invalid event ID');
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.isValidObjectId(userId)) {
    const error = new Error('Invalid user ID');
    error.statusCode = 401;
    throw error;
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
      new: true
    }
  );

  if (!event) {
    const existingEvent = await Event.findById(eventId);

    if (!existingEvent) {
      const error = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    if (existingEvent.date <= new Date()) {
      const error = new Error('Cannot book tickets for a past event');
      error.statusCode = 400;
      throw error;
    }

    const error = new Error('Not enough seats available');
    error.statusCode = 400;
    throw error;
  }

  try {
    const booking = await Booking.create({
      user: userId,
      event: event._id,
      tickets,
      totalPrice: event.ticketPrice * tickets
    });

    return booking;
  } catch (error) {
    await Event.updateOne(
      { _id: eventId },
      { $inc: { seatsAvailable: tickets } }
    );

    throw error;
  }
};

export { bookTickets };
