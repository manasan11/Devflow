import { Router } from 'express';
import { aiChat } from '../controllers/aiController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.post('/chat', protect, aiChat);

export default router;
