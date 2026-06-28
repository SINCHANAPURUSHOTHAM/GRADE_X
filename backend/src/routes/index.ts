import { Router } from 'express';
import authRoutes from './authRoutes';
import departmentRoutes from './departmentRoutes';
import semesterRoutes from './semesterRoutes';
import courseRoutes from './courseRoutes';
import studentRoutes from './studentRoutes';
import facultyRoutes from './facultyRoutes';
import enrollmentRoutes from './enrollmentRoutes';
import attendanceRoutes from './attendanceRoutes';
import markRoutes from './markRoutes';
import notificationRoutes from './notificationRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/departments', departmentRoutes);
router.use('/semesters', semesterRoutes);
router.use('/courses', courseRoutes);
router.use('/students', studentRoutes);
router.use('/faculty', facultyRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/marks', markRoutes);
router.use('/notifications', notificationRoutes);

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Gradex University Grading System API Gateway Online.',
  });
});

export default router;
