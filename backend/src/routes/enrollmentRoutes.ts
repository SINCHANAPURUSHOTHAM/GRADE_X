import { Router } from 'express';
import { body } from 'express-validator';
import {
  createEnrollment,
  getEnrollments,
  updateEnrollmentStatus,
  deleteEnrollment,
} from '../controllers/enrollmentController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin', 'Faculty', 'Student'), getEnrollments)
  .post(
    restrictTo('Admin'),
    [
      body('studentId').isMongoId().withMessage('Valid Student ID is required'),
      body('courseId').isMongoId().withMessage('Valid Course ID is required'),
      body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
    ],
    validateRequest,
    createEnrollment
  );

router
  .route('/:id')
  .put(
    restrictTo('Admin', 'Faculty'),
    [
      body('status').optional().isIn(['Enrolled', 'Completed', 'Dropped']).withMessage('Invalid enrollment status'),
    ],
    validateRequest,
    updateEnrollmentStatus
  )
  .delete(restrictTo('Admin'), deleteEnrollment);

export default router;
