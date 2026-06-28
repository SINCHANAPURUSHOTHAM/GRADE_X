import { Router } from 'express';
import { body } from 'express-validator';
import {
  recordAttendance,
  bulkRecordAttendance,
  getAttendanceSheet,
  getStudentAttendanceSummary,
} from '../controllers/attendanceController';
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
    body('date').notEmpty().withMessage('Date is required'),
    body('status').isIn(['Present', 'Absent']).withMessage('Status must be Present or Absent'),
  ],
  validateRequest,
  recordAttendance
);

router.post(
  '/bulk',
  restrictTo('Admin', 'Faculty'),
  [
    body('courseId').isMongoId().withMessage('Valid Course ID is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('attendanceRecords').isArray().withMessage('Attendance records must be an array'),
  ],
  validateRequest,
  bulkRecordAttendance
);

router.get('/sheet', restrictTo('Admin', 'Faculty'), getAttendanceSheet);

router.get('/student/:studentId', restrictTo('Admin', 'Faculty', 'Student'), getStudentAttendanceSummary);

export default router;
