import { Router } from 'express';
import {
  register, login, logout, refreshTokenHandler, verifyEmail,
  forgotPassword, resetPassword, changePassword, getMe,
} from '../controllers/authController.js';
import { protect } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import {
  registerValidation, loginValidation,
  forgotPasswordValidation, resetPasswordValidation, changePasswordValidation,
} from '../validators/auth.js';

const router = Router();

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.post('/logout', protect, logout);
router.post('/refresh-token', refreshTokenHandler);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', forgotPasswordValidation, validate, forgotPassword);
router.post('/reset-password', resetPasswordValidation, validate, resetPassword);
router.put('/change-password', protect, changePasswordValidation, validate, changePassword);
router.get('/me', protect, getMe);

export default router;
