import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import Mark from '../models/Mark';
import Student from '../models/Student';
import Course from '../models/Course';
import Semester from '../models/Semester';
import Enrollment from '../models/Enrollment';
import { AppError } from '../middlewares/errorMiddleware';
import { calculateGradeAndPoints, calculateSGPA, calculateCGPA } from '../utils/gradeCalculator';

export const enterMark = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId, courseId, semesterId, component, marksObtained, maxMarks, weightage } = req.body;

    if (!studentId || !courseId || !semesterId || !component || marksObtained === undefined || !maxMarks || !weightage) {
      return next(new AppError('Please provide all mark details', 400));
    }

    const mark = await Mark.findOneAndUpdate(
      { student: studentId, course: courseId, semester: semesterId, component },
      { marksObtained, maxMarks, weightage },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: mark,
    });
  } catch (error) {
    next(error);
  }
};

export const bulkEnterMarks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { courseId, semesterId, component, maxMarks, weightage, markRecords } = req.body; // markRecords: [{ studentId, marksObtained }]

    if (!courseId || !semesterId || !component || !maxMarks || !weightage || !markRecords || !Array.isArray(markRecords)) {
      return next(new AppError('Invalid input parameters', 400));
    }

    const bulkOperations = markRecords.map((record: any) => ({
      updateOne: {
        filter: {
          student: record.studentId,
          course: courseId,
          semester: semesterId,
          component,
        },
        update: {
          marksObtained: record.marksObtained,
          maxMarks,
          weightage,
        },
        upsert: true,
      },
    }));

    await Mark.bulkWrite(bulkOperations);

    res.status(200).json({
      success: true,
      message: `Successfully uploaded ${component} marks for ${markRecords.length} students.`,
    });
  } catch (error) {
    next(error);
  }
};

export const getCourseMarks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { courseId, semesterId, component } = req.query;

    if (!courseId || !semesterId) {
      return next(new AppError('Please specify courseId and semesterId', 400));
    }

    const filterQuery: any = { course: courseId, semester: semesterId };
    if (component) {
      filterQuery.component = component;
    }

    const marks = await Mark.find(filterQuery).populate({
      path: 'student',
      populate: { path: 'user', select: 'name email' },
    });

    res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentMarks = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { studentId } = req.params;
    const { semesterId } = req.query;

    // Security Check: Students can only view their own marks
    if (req.user && req.user.role === 'Student') {
      const studentProfile = await Student.findOne({ user: req.user._id });
      if (!studentProfile || studentProfile._id.toString() !== studentId) {
        return next(new AppError('You do not have permission to view these marks.', 403));
      }
    }

    const query: any = { student: studentId };
    if (semesterId) {
      query.semester = semesterId;
    }

    const marks = await Mark.find(query).populate('course').populate('semester');

    res.status(200).json({
      success: true,
      data: marks,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Compiles all component marks for enrolled students in a course,
 * calculates final letter grades based on rules, updates enrollment status to Completed,
 * and updates student aggregates (SGPA and CGPA).
 */
export const publishFinalGrades = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { courseId, semesterId } = req.body;

    if (!courseId || !semesterId) {
      return next(new AppError('Please provide courseId and semesterId', 400));
    }

    // 1. Fetch Semester Grading Rules
    const semester = await Semester.findById(semesterId);
    if (!semester) {
      return next(new AppError('Semester not found', 404));
    }

    // 2. Fetch Course
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    // 3. Fetch All Enrollments in this Course
    const enrollments = await Enrollment.find({ course: courseId, semester: semesterId });
    if (enrollments.length === 0) {
      return next(new AppError('No students are enrolled in this course for this semester.', 404));
    }

    // 4. Process each student enrolled
    for (const enroll of enrollments) {
      const studentId = enroll.student;

      // Fetch all marks for this student, course, semester
      const studentMarks = await Mark.find({
        student: studentId,
        course: courseId,
        semester: semesterId,
      });

      // Calculate total score based on weights
      let totalWeightedScore = 0;
      let totalWeightEntered = 0;

      studentMarks.forEach((m) => {
        // e.g. (marksObtained / maxMarks) * weightage
        const componentScore = (m.marksObtained / m.maxMarks) * m.weightage;
        totalWeightedScore += componentScore;
        totalWeightEntered += m.weightage;
      });

      // Normalize if total weights don't sum to 100
      // (For example, if only 80% weight was entered, scale it to 100, or treat missing as 0)
      // Standard: treat missing weights as 0, so if weights add to 100, score is out of 100.
      const finalScore = totalWeightedScore;

      // Determine grade and grade points
      const { grade, gradePoints } = calculateGradeAndPoints(finalScore, semester.gradingRules);

      // Update enrollment
      enroll.finalGrade = grade;
      enroll.gradePoints = gradePoints;
      enroll.status = 'Completed';
      await enroll.save();

      // Recalculate Student SGPA & CGPA
      const student = await Student.findById(studentId);
      if (student) {
        // Fetch all completed enrollments for this student in this semester
        const semEnrollments = await Enrollment.find({
          student: studentId,
          semester: semesterId,
          status: 'Completed',
        }).populate('course');

        const semCourseGrades = semEnrollments.map((e: any) => ({
          credits: e.course.credits,
          gradePoints: e.gradePoints || 0,
        }));

        const sgpa = calculateSGPA(semCourseGrades);

        // Update sgpa history
        const historyIndex = student.sgpaHistory.findIndex(
          (h) => h.semester.toString() === semesterId
        );

        if (historyIndex >= 0) {
          student.sgpaHistory[historyIndex].sgpa = sgpa;
        } else {
          student.sgpaHistory.push({ semester: semesterId, sgpa });
        }

        // Fetch all completed courses across all semesters
        const allCompletedEnrollments = await Enrollment.find({
          student: studentId,
          status: 'Completed',
        }).populate('course');

        const allCourseGrades = allCompletedEnrollments.map((e: any) => ({
          credits: e.course.credits,
          gradePoints: e.gradePoints || 0,
        }));

        const cgpa = calculateCGPA(allCourseGrades);
        student.cgpa = cgpa;

        await student.save();
      }
    }

    res.status(200).json({
      success: true,
      message: `Successfully calculated and published grades for course ${course.code}.`,
    });
  } catch (error) {
    next(error);
  }
};
