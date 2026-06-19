import { Router } from 'express';
import { getProjectActivity } from '../controllers/activityController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.get('/:projectId', protect, getProjectActivity);

export default router;
