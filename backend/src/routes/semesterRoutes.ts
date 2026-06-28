import { Router } from 'express';
import { body } from 'express-validator';
import {
  createSemester,
  getAllSemesters,
  getSemester,
  updateSemester,
  deleteSemester,
  activateSemester,
} from '../controllers/semesterController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin', 'Faculty', 'Student'), getAllSemesters)
  .post(
    restrictTo('Admin'),
    [
      body('name').notEmpty().withMessage('Semester name is required'),
      body('year').isNumeric().withMessage('Year must be a number'),
    ],
    validateRequest,
    createSemester
  );

router
  .route('/:id')
  .get(restrictTo('Admin', 'Faculty'), getSemester)
  .put(
    restrictTo('Admin'),
    [
      body('name').optional().notEmpty().withMessage('Name cannot be blank'),
      body('year').optional().isNumeric().withMessage('Year must be a number'),
    ],
    validateRequest,
    updateSemester
  )
  .delete(restrictTo('Admin'), deleteSemester);

router.put('/:id/activate', restrictTo('Admin'), activateSemester);

export default router;
