import { Request, Response, NextFunction } from 'express';
import Attendance from '../models/Attendance';
import Enrollment from '../models/Enrollment';
import Student from '../models/Student';
import { AppError } from '../middlewares/errorMiddleware';
import { AuthRequest } from '../middlewares/authMiddleware';

export const recordAttendance = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId, courseId, date, status, remarks } = req.body;

    if (!studentId || !courseId || !date || !status) {
      return next(new AppError('Please provide studentId, courseId, date, and status', 400));
    }

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0); // Normalize time to midnight

    const attendance = await Attendance.findOneAndUpdate(
      { student: studentId, course: courseId, date: attendanceDate },
      { status, remarks },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

export const bulkRecordAttendance = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { courseId, date, attendanceRecords } = req.body; // attendanceRecords: [{ studentId, status, remarks }]

    if (!courseId || !date || !attendanceRecords || !Array.isArray(attendanceRecords)) {
      return next(new AppError('Invalid input parameters', 400));
    }

    const attendanceDate = new Date(date);
    attendanceDate.setHours(0, 0, 0, 0);

    const bulkOperations = attendanceRecords.map((record: any) => ({
      updateOne: {
        filter: {
          student: record.studentId,
          course: courseId,
          date: attendanceDate,
        },
        update: {
          status: record.status,
          remarks: record.remarks || '',
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(bulkOperations);

    res.status(200).json({
      success: true,
      message: `Successfully recorded attendance for ${attendanceRecords.length} students.`,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttendanceSheet = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { courseId, date } = req.query;

    if (!courseId || !date) {
      return next(new AppError('Please provide courseId and date', 400));
    }

    const attendanceDate = new Date(date as string);
    attendanceDate.setHours(0, 0, 0, 0);

    const attendance = await Attendance.find({
      course: courseId,
      date: attendanceDate,
    }).populate({
      path: 'student',
      populate: { path: 'user', select: 'name email' },
    });

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentAttendanceSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId } = req.params;
    const { courseId } = req.query; // optional courseId filter

    // Security Check: Students can only view their own attendance summary
    if (req.user && req.user.role === 'Student') {
      const studentProfile = await Student.findOne({ user: req.user._id });
      if (!studentProfile || studentProfile._id.toString() !== studentId) {
        return next(new AppError('You do not have permission to access this attendance summary.', 403));
      }
    }

    const matchQuery: any = { student: studentId };
    if (courseId) {
      matchQuery.course = courseId;
    }

    const attendanceRecords = await Attendance.find(matchQuery).populate('course');

    // Group by course to calculate percentage per course
    const courseStats: {
      [key: string]: {
        courseCode: string;
        courseName: string;
        present: number;
        total: number;
      };
    } = {};

    attendanceRecords.forEach((att: any) => {
      const cId = att.course._id.toString();
      if (!courseStats[cId]) {
        courseStats[cId] = {
          courseCode: att.course.code,
          courseName: att.course.name,
          present: 0,
          total: 0,
        };
      }
      courseStats[cId].total++;
      if (att.status === 'Present') {
        courseStats[cId].present++;
      }
    });

    const summary = Object.keys(courseStats).map((cId) => {
      const stats = courseStats[cId];
      const percentage = stats.total > 0 ? (stats.present / stats.total) * 100 : 100;
      return {
        courseId: cId,
        courseCode: stats.courseCode,
        courseName: stats.courseName,
        present: stats.present,
        total: stats.total,
        percentage: Math.round(percentage * 100) / 100,
      };
    });

    // Calculate global percentage
    let totalClasses = 0;
    let totalPresent = 0;
    summary.forEach((item) => {
      totalClasses += item.total;
      totalPresent += item.present;
    });

    const globalPercentage = totalClasses > 0 ? (totalPresent / totalClasses) * 100 : 100;

    res.status(200).json({
      success: true,
      globalPercentage: Math.round(globalPercentage * 100) / 100,
      summary,
    });
  } catch (error) {
    next(error);
  }
};
