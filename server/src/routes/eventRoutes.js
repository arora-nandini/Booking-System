
import express from 'express';
import {
  create,
  getAll,
  search,
  update,
  remove
} from '../controllers/eventController.js';

import {
  authenticateToken,
  authorizeAdmin
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/', authorizeAdmin, create);
router.get('/search', search);
router.get('/', getAll);
router.put('/:id', authorizeAdmin, update);
router.delete('/:id', authorizeAdmin, remove);

export default router;
