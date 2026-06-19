import { Router } from 'express';
import {
  createProject, getProjects, getProject, updateProject, deleteProject,
  addMember, removeMember, getProjectStats,
} from '../controllers/projectController.js';
import { protect } from '../middlewares/auth.js';
import { uploadSingle } from '../middlewares/upload.js';
import validate from '../middlewares/validate.js';
import { createProjectValidation } from '../validators/project.js';

const router = Router();

router.get('/', protect, getProjects);
router.get('/:id', protect, getProject);
router.get('/:id/stats', protect, getProjectStats);
router.post('/', protect, uploadSingle('image'), createProjectValidation, validate, createProject);
router.put('/:id', protect, uploadSingle('image'), updateProject);
router.delete('/:id', protect, deleteProject);
router.post('/:id/members', protect, addMember);
router.delete('/:id/members/:userId', protect, removeMember);

export default router;
