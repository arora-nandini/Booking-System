
import express from 'express';

import {
  getMyBookingsController,
  cancel
} from '../controllers/bookingController.js';

import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/me', getMyBookingsController);

router.post('/:id/cancel', cancel);

export default router;
