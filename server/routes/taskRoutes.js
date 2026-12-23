import express from 'express';
import {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Attach req.user when a Bearer token is supplied so tasks are scoped cleanly per account
router.use(optionalAuth);

// Register static /stats route before dynamic /:id route so "stats" is never treated as an ObjectId
router.get('/stats', getTaskStats);

router.route('/').get(getTasks).post(createTask);

router.route('/:id').get(getTaskById).put(updateTask).delete(deleteTask);

export default router;
