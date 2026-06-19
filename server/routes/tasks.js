import { Router } from 'express';
import {
  createTask, getTasks, getTask, updateTask, updateTaskStatus, deleteTask,
  addComment, getComments, reorderTasks, updateChecklist,
} from '../controllers/taskController.js';
import { protect } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { createTaskValidation } from '../validators/task.js';

const router = Router();

router.get('/', protect, getTasks);
router.get('/:id', protect, getTask);
router.post('/', protect, createTaskValidation, validate, createTask);
router.put('/:id', protect, updateTask);
router.put('/:id/status', protect, updateTaskStatus);
router.put('/:id/checklist', protect, updateChecklist);
router.delete('/:id', protect, deleteTask);
router.post('/reorder', protect, reorderTasks);
router.get('/:id/comments', protect, getComments);
router.post('/:id/comments', protect, addComment);

export default router;
