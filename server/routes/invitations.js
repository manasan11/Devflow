import { Router } from 'express';
import { acceptInvitation, declineInvitation } from '../controllers/invitationController.js';
import { protect } from '../middlewares/auth.js';

const router = Router();

router.post('/:token/accept', protect, acceptInvitation);
router.post('/:token/decline', protect, declineInvitation);

export default router;
