import { Router } from 'express';
import { body } from 'express-validator';
import {
  createFaculty,
  getAllFaculty,
  getFaculty,
  updateFaculty,
  deleteFaculty,
} from '../controllers/facultyController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin'), getAllFaculty)
  .post(
    restrictTo('Admin'),
    [
      body('name').notEmpty().withMessage('Faculty name is required'),
      body('email').isEmail().withMessage('Valid email is required'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
      body('employeeId').notEmpty().withMessage('Employee ID is required'),
      body('departmentId').isMongoId().withMessage('Valid Department ID is required'),
      body('designation').notEmpty().withMessage('Designation is required'),
    ],
    validateRequest,
    createFaculty
  );

router
  .route('/:id')
  .get(restrictTo('Admin', 'Faculty'), getFaculty)
  .put(
    restrictTo('Admin'),
    [
      body('email').optional().isEmail().withMessage('Valid email required'),
    ],
    validateRequest,
    updateFaculty
  )
  .delete(restrictTo('Admin'), deleteFaculty);

export default router;
