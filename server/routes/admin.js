import { Router } from 'express';
import { getPlatformStats, getAdminUsers, toggleUserStatus } from '../controllers/adminController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = Router();

router.get('/stats', protect, authorize('admin'), getPlatformStats);
router.get('/users', protect, authorize('admin'), getAdminUsers);
router.put('/users/:id/toggle-status', protect, authorize('admin'), toggleUserStatus);

export default router;
