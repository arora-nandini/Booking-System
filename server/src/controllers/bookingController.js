
import { bookTickets } from '../services/bookingService.js';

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
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : 'Internal server error'
    });
  }
};

export { book };
