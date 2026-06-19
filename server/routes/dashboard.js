import { Router } from 'express';
import { getDashboard, getAnalytics } from '../controllers/dashboardController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.get('/', protect, getDashboard);
router.get('/analytics', protect, getAnalytics);

export default router;
