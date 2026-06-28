import { Router } from 'express';
import { body } from 'express-validator';
import {
  createDepartment,
  getAllDepartments,
  getDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/departmentController';
import { protect, restrictTo } from '../middlewares/authMiddleware';
import { validateRequest } from '../middlewares/validateMiddleware';

const router = Router();

// Protect all routes
router.use(protect);

router
  .route('/')
  .get(restrictTo('Admin', 'Faculty', 'Student'), getAllDepartments)
  .post(
    restrictTo('Admin'),
    [
      body('name').notEmpty().withMessage('Department name is required'),
      body('code').notEmpty().withMessage('Department code is required'),
    ],
    validateRequest,
    createDepartment
  );

router
  .route('/:id')
  .get(restrictTo('Admin', 'Faculty'), getDepartment)
  .put(
    restrictTo('Admin'),
    [
      body('name').optional().notEmpty().withMessage('Name cannot be blank'),
      body('code').optional().notEmpty().withMessage('Code cannot be blank'),
    ],
    validateRequest,
    updateDepartment
  )
  .delete(restrictTo('Admin'), deleteDepartment);

export default router;
