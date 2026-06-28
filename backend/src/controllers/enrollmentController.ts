import { Request, Response, NextFunction } from 'express';
import Enrollment from '../models/Enrollment';
import Student from '../models/Student';
import Course from '../models/Course';
import { AppError } from '../middlewares/errorMiddleware';

export const createEnrollment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId, courseId, semesterId } = req.body;

    if (!studentId || !courseId || !semesterId) {
      return next(new AppError('Please provide studentId, courseId, and semesterId', 400));
    }

    // Verify student and course exist
    const student = await Student.findById(studentId);
    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    // Create Enrollment
    const enrollment = await Enrollment.create({
      student: studentId,
      course: courseId,
      semester: semesterId,
      status: 'Enrolled',
    });

    res.status(201).json({
      success: true,
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};

export const getEnrollments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { student, course, semester, status, page = '1', limit = '50' } = req.query;

    const query: any = {};
    if (student) query.student = student;
    if (course) query.course = course;
    if (semester) query.semester = semester;
    if (status) query.status = status;

    const p = parseInt(page as string, 10);
    const l = parseInt(limit as string, 10);
    const skip = (p - 1) * l;

    const enrollments = await Enrollment.find(query)
      .populate({
        path: 'student',
        populate: { path: 'user', select: 'name email' },
      })
      .populate('course')
      .populate('semester')
      .skip(skip)
      .limit(l);

    const total = await Enrollment.countDocuments(query);

    res.status(200).json({
      success: true,
      count: enrollments.length,
      total,
      data: enrollments,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEnrollmentStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { status, finalGrade, gradePoints } = req.body;
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return next(new AppError('Enrollment record not found', 404));
    }

    if (status) enrollment.status = status;
    if (finalGrade !== undefined) enrollment.finalGrade = finalGrade;
    if (gradePoints !== undefined) enrollment.gradePoints = gradePoints;

    await enrollment.save();

    res.status(200).json({
      success: true,
      data: enrollment,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEnrollment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
    if (!enrollment) {
      return next(new AppError('Enrollment record not found', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Enrollment removed successfully',
    });
  } catch (error) {
    next(error);
  }
};
