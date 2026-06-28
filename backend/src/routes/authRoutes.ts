import { Router } from 'express';
import { body } from 'express-validator';
import { login, getMe } from '../controllers/authController';
import { protect } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').notEmpty().withMessage('Password cannot be blank'),
  ],
  validateRequest,
  login
);

router.get('/me', protect, getMe);

export default router;
