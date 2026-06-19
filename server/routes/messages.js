import { Router } from 'express';
import { getMessages, sendMessage, deleteMessage, editMessage, pinMessage } from '../controllers/messageController.js';
import { protect } from '../middlewares/auth.js';
import { uploadSingle } from '../middlewares/upload.js';

const router = Router();

router.get('/:projectId', protect, getMessages);
router.post('/:projectId', protect, uploadSingle('attachment'), sendMessage);
router.delete('/:messageId', protect, deleteMessage);
router.put('/:messageId', protect, editMessage);
router.put('/:messageId/pin', protect, pinMessage);

export default router;
