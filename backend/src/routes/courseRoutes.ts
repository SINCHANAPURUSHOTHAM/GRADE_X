import { Router } from 'express';
import { body } from 'express-validator';
import {
  createCourse,
  getAllCourses,
  getCourse,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin', 'Faculty', 'Student'), getAllCourses)
  .post(
    restrictTo('Admin'),
    [
      body('code').notEmpty().withMessage('Course code is required'),
      body('name').notEmpty().withMessage('Course name is required'),
      body('credits').isNumeric().withMessage('Credits must be a number'),
      body('departmentId').isMongoId().withMessage('Valid Department ID is required'),
      body('semesterId').isMongoId().withMessage('Valid Semester ID is required'),
    ],
    validateRequest,
    createCourse
  );

router
  .route('/:id')
  .get(restrictTo('Admin', 'Faculty', 'Student'), getCourse)
  .put(
    restrictTo('Admin'),
    [
      body('credits').optional().isNumeric().withMessage('Credits must be a number'),
    ],
    validateRequest,
    updateCourse
  )
  .delete(restrictTo('Admin'), deleteCourse);

export default router;
