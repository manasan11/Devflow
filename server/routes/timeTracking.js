import { Router } from 'express';
import { startTimer, stopTimer, getTimeEntries, addManualEntry } from '../controllers/timeTrackingController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.get('/:taskId', protect, getTimeEntries);
router.post('/:taskId/start', protect, startTimer);
router.post('/:taskId/stop', protect, stopTimer);
router.post('/:taskId/manual', protect, addManualEntry);

export default router;
