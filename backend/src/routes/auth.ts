import { Router } from 'express';
import { AuthController } from '../controllers/authController';
import { validateRequest } from '../middleware/validateRequest';
import { authSchemas } from '../utils/validation';

const router = Router();
const authController = new AuthController();

// Authentication routes
router.post('/signup', validateRequest(authSchemas.signup), authController.signup);
router.post('/login', validateRequest(authSchemas.login), authController.login);
router.post('/verify-otp', validateRequest(authSchemas.verifyOtp), authController.verifyOtp);
router.post('/resend-otp', validateRequest(authSchemas.resendOtp), authController.resendOtp);
router.post('/logout', authController.logout);

// Protected routes
router.get('/me', authController.getProfile);

export default router;