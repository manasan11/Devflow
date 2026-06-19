import { Router } from 'express';
import { getNotifications, markAsRead, deleteNotification, getUnreadCount } from '../controllers/notificationController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.get('/', protect, getNotifications);
router.get('/unread-count', protect, getUnreadCount);
router.put('/:id/read', protect, markAsRead);
router.delete('/:id', protect, deleteNotification);

export default router;
