import { Router } from 'express';
import { getMe, login, register } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireDatabase } from '../middleware/dbMiddleware.js';

const router = Router();

router.use(requireDatabase);

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);

export default router;
