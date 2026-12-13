
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'User is required'],
      ref: 'User'
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Event is required'],
      ref: 'Event'
    },
    tickets: {
      type: Number,
      required: [true, 'Ticket count is required'],
      min: [1, 'At least one ticket must be booked'],
      validate: {
        validator: Number.isInteger,
        message: 'Ticket count must be a whole number'
      }
    },
    totalPrice: {
      type: Number,
      required: [true, 'Total price is required'],
      min: [0, 'Total price cannot be negative']
    },
    bookingDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed'
    }
  },
  {
    timestamps: true
  }
);

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
