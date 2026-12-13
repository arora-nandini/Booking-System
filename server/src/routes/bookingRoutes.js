import express from 'express';
import { book } from '../controllers/bookingController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/:id/book', authenticateToken, book);

export default router;
