
import express from 'express';
import {
  book,
  addSeatsController
} from '../controllers/bookingController.js';

import {
  authenticateToken,
  authorizeAdmin
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:id/book', authenticateToken, book);

router.post(
  '/:id/add-seats',
  authenticateToken,
  authorizeAdmin,
  addSeatsController
);

export default router;
