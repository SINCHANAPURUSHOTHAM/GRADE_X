import { Router } from 'express';
import { body } from 'express-validator';
import {
  createNotification,
  getMyNotifications,
  markNotificationAsRead,
} from '../controllers/notificationController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getMyNotifications)
  .post(
    restrictTo('Admin', 'Faculty'),
    [
      body('title').notEmpty().withMessage('Title is required'),
      body('message').notEmpty().withMessage('Message is required'),
    ],
    validateRequest,
    createNotification
  );

router.put('/:id/read', markNotificationAsRead);

export default router;
