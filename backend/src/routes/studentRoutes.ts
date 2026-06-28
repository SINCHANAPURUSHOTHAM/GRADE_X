import { Router } from 'express';
import { body } from 'express-validator';
import {
  createStudent,
  getAllStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  getStudentTranscript,
} from '../controllers/studentController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin', 'Faculty'), getAllStudents)
  .post(
    restrictTo('Admin'),
    [
      body('name').notEmpty().withMessage('Student name is required'),
      body('email').isEmail().withMessage('Valid email is required'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
      body('rollNumber').notEmpty().withMessage('Roll number is required'),
      body('departmentId').isMongoId().withMessage('Valid Department ID is required'),
      body('currentSemesterId').isMongoId().withMessage('Valid Semester ID is required'),
    ],
    validateRequest,
    createStudent
  );

router
  .route('/:id')
  .get(restrictTo('Admin', 'Faculty', 'Student'), getStudent)
  .put(
    restrictTo('Admin'),
    [
      body('email').optional().isEmail().withMessage('Valid email required'),
    ],
    validateRequest,
    updateStudent
  )
  .delete(restrictTo('Admin'), deleteStudent);

router.get('/:id/transcript', restrictTo('Admin', 'Faculty', 'Student'), getStudentTranscript);

export default router;
