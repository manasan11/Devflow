import { Router } from 'express';
import { getUsers, getUser, updateProfile, updateProfilePicture, deleteAccount } from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { uploadSingle } from '../middlewares/upload.js';

const router = Router();

router.get('/', protect, authorize('admin'), getUsers);
router.get('/:id', protect, getUser);
router.put('/profile', protect, updateProfile);
router.put('/profile/picture', protect, uploadSingle('profilePicture'), updateProfilePicture);
router.delete('/account', protect, deleteAccount);

export default router;
