
import {
  bookTickets,
  getMyBookings,
  cancelBooking,
  addSeats
} from '../services/bookingService.js';

const handleError = (res, error) => {
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode
      ? error.message
      : 'Internal server error'
  });
};

// POST /api/events/:id/book
const book = async (req, res) => {
  try {
    const booking = await bookTickets(
      req.params.id,
      req.user.id,
      req.body.tickets
    );

    return res.status(201).json({
      success: true,
      message: 'Tickets booked successfully',
      booking
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET /api/bookings/me
const getMyBookingsController = async (req, res) => {
  try {
    const bookings = await getMyBookings(req.user.id);

    return res.status(200).json({
      success: true,
      bookings
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/bookings/:id/cancel
const cancel = async (req, res) => {
  try {
    const booking = await cancelBooking(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// POST /api/events/:id/add-seats
const addSeatsController = async (req, res) => {
  try {
    const event = await addSeats(
      req.params.id,
      req.body.seats
    );

    return res.status(200).json({
      success: true,
      message: 'Seats added successfully',
      event
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export {
  book,
  getMyBookingsController,
  cancel,
  addSeatsController
};
