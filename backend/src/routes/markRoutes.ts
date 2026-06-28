import { Router } from 'express';
import { body } from 'express-validator';
import {
  enterMark,
  bulkEnterMarks,
  getCourseMarks,
  getStudentMarks,
  publishFinalGrades,
} from '../controllers/markController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router.post(
  '/',
  restrictTo('Admin', 'Faculty'),
  [
    body('studentId').isMongoId().withMessage('Valid Student ID is required'),
    body('courseId').isMongoId().withMessage('Valid Course ID is required'),
    body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
    body('component').isIn(['Internal', 'MidTerm', 'Practical', 'EndSem']).withMessage('Invalid mark component'),
    body('marksObtained').isNumeric().withMessage('Marks obtained must be a number'),
    body('maxMarks').isNumeric().withMessage('Max marks must be a number'),
    body('weightage').isNumeric().withMessage('Weightage must be a number'),
  ],
  validateRequest,
  enterMark
);

router.post(
  '/bulk',
  restrictTo('Admin', 'Faculty'),
  [
    body('courseId').isMongoId().withMessage('Valid Course ID is required'),
    body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
    body('component').isIn(['Internal', 'MidTerm', 'Practical', 'EndSem']).withMessage('Invalid component'),
    body('maxMarks').isNumeric().withMessage('Max marks must be a number'),
    body('weightage').isNumeric().withMessage('Weightage must be a number'),
    body('markRecords').isArray().withMessage('Mark records must be an array'),
  ],
  validateRequest,
  bulkEnterMarks
);

router.post(
  '/publish',
  restrictTo('Admin', 'Faculty'),
  [
    body('courseId').isMongoId().withMessage('Valid Course ID is required'),
    body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
  ],
  validateRequest,
  publishFinalGrades
);

router.get('/course', restrictTo('Admin', 'Faculty'), getCourseMarks);

router.get('/student/:studentId', restrictTo('Admin', 'Faculty', 'Student'), getStudentMarks);

export default router;
