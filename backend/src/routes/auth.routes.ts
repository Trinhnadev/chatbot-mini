import { Router } from 'express';
import { register, login, getMe } from '../controllers/auth.controller';
import { validate, registerSchema, loginSchema } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.get('/me', authenticateToken, getMe);

export default router;
