import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Student from '../models/Student';
import Enrollment from '../models/Enrollment';
import Course from '../models/Course';
import Semester from '../models/Semester';
import Department from '../models/Department';
import { AppError } from '../middlewares/errorMiddleware';
import { generateTranscriptPDF } from '../utils/pdfGenerator';
import { calculateSGPA, calculateCGPA } from '../utils/gradeCalculator';
import { AuthRequest } from '../middlewares/authMiddleware';
import mongoose from 'mongoose';

export const createStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { name, email, password, rollNumber, departmentId, currentSemesterId } = req.body;

    if (!name || !email || !password || !rollNumber || !departmentId || !currentSemesterId) {
      return next(new AppError('Please provide all required student details', 400));
    }

    // Verify department and semester exist
    const dept = await Department.findById(departmentId);
    if (!dept) {
      return next(new AppError('Department not found', 404));
    }

    const sem = await Semester.findById(currentSemesterId);
    if (!sem) {
      return next(new AppError('Semester not found', 404));
    }

    // 1. Create User
    const userArray = await User.create(
      [
        {
          name,
          email,
          password,
          role: 'Student',
        },
      ],
      { session }
    );
    const user = userArray[0];

    // 2. Create Student profile
    const studentArray = await Student.create(
      [
        {
          user: user._id,
          rollNumber,
          department: departmentId,
          currentSemester: currentSemesterId,
        },
      ],
      { session }
    );
    const student = studentArray[0];

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      data: {
        id: student._id,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        rollNumber: student.rollNumber,
        department: dept,
        currentSemester: sem,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const getAllStudents = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, department, semester, page = '1', limit = '10' } = req.query;

    const query: any = {};
    if (department) query.department = department;
    if (semester) query.currentSemester = semester;

    // Search matches Student rollNumber or User name/email
    let studentIds: mongoose.Types.ObjectId[] = [];
    if (search) {
      const users = await User.find({
        role: 'Student',
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      });
      const userIds = users.map((u) => u._id);

      const searchCondition = {
        $or: [
          { rollNumber: { $regex: search, $options: 'i' } },
          { user: { $in: userIds } },
        ],
      };

      if (Object.keys(query).length > 0) {
        query.$and = [JSON.parse(JSON.stringify(query)), searchCondition];
      } else {
        Object.assign(query, searchCondition);
      }
    }

    const p = parseInt(page as string, 10);
    const l = parseInt(limit as string, 10);
    const skip = (p - 1) * l;

    const students = await Student.find(query)
      .populate('user', '-password')
      .populate('department')
      .populate('currentSemester')
      .skip(skip)
      .limit(l);

    const total = await Student.countDocuments(query);

    res.status(200).json({
      success: true,
      count: students.length,
      total,
      pages: Math.ceil(total / l),
      currentPage: p,
      data: students,
    });
  } catch (error) {
    next(error);
  }
};

export const getStudent = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', '-password')
      .populate('department')
      .populate('currentSemester');

    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    // Role check: Student can only view their own profile
    if (req.user && req.user.role === 'Student' && student.user._id.toString() !== req.user._id.toString()) {
      return next(new AppError('You do not have permission to view this student profile.', 403));
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

export const updateStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { name, email, rollNumber, departmentId, currentSemesterId } = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return next(new AppError('Student profile not found', 404));
    }

    // Update User record
    await User.findByIdAndUpdate(
      student.user,
      { name, email },
      { session, runValidators: true }
    );

    // Update Student record
    student.rollNumber = rollNumber || student.rollNumber;
    if (departmentId) student.department = departmentId;
    if (currentSemesterId) student.currentSemester = currentSemesterId;
    await student.save({ session });

    await session.commitTransaction();
    session.endSession();

    const updated = await Student.findById(req.params.id)
      .populate('user', '-password')
      .populate('department')
      .populate('currentSemester');

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const deleteStudent = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    // Delete User
    await User.findByIdAndDelete(student.user, { session });
    // Delete Student profile
    await Student.findByIdAndDelete(req.params.id, { session });
    // Delete enrollments, marks, attendance
    await Enrollment.deleteMany({ student: student._id }, { session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      success: true,
      message: 'Student and related records deleted successfully',
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

/**
 * Calculates academic history and outputs official PDF transcript.
 */
export const getStudentTranscript = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const studentId = req.params.id;

    // Fetch Student Info
    const student = await Student.findById(studentId)
      .populate('user', '-password')
      .populate('department');

    if (!student) {
      return next(new AppError('Student not found', 404));
    }

    // Role check: Student can only view their own transcript
    if (req.user && req.user.role === 'Student' && student.user._id.toString() !== req.user._id.toString()) {
      return next(new AppError('You do not have permission to access this transcript.', 403));
    }

    // Fetch all completed enrollments
    const enrollments = await Enrollment.find({
      student: studentId,
      status: 'Completed',
    }).populate('course').populate('semester');

    if (enrollments.length === 0) {
      return next(new AppError('No completed academic record found for transcript.', 400));
    }

    // Group enrollments by semester
    const semestersMap: { [key: string]: { name: string; year: number; enrollments: any[] } } = {};

    enrollments.forEach((enroll: any) => {
      const semIdStr = enroll.semester._id.toString();
      if (!semestersMap[semIdStr]) {
        semestersMap[semIdStr] = {
          name: enroll.semester.name,
          year: enroll.semester.year,
          enrollments: [],
        };
      }
      semestersMap[semIdStr].enrollments.push(enroll);
    });

    // Form semester record arrays
    const semesterRecords: any[] = [];
    const allCoursesForCgpa: any[] = [];
    let totalCredits = 0;

    Object.keys(semestersMap).forEach((semId) => {
      const group = semestersMap[semId];
      const courseGrades = group.enrollments.map((e: any) => {
        const item = {
          code: e.course.code,
          name: e.course.name,
          credits: e.course.credits,
          grade: e.finalGrade || 'F',
          gradePoints: e.gradePoints || 0,
        };
        allCoursesForCgpa.push(item);
        totalCredits += e.course.credits;
        return item;
      });

      const sgpa = calculateSGPA(courseGrades);

      semesterRecords.push({
        semesterName: `${group.name} (${group.year})`,
        sgpa,
        courses: courseGrades,
      });
    });

    const cgpa = calculateCGPA(allCoursesForCgpa);

    // Update SGPA history and CGPA in DB
    student.cgpa = cgpa;
    
    const sgpaHistory = semesterRecords.map(rec => {
      const matchingEnroll = enrollments.find((e: any) => `${e.semester.name} (${e.semester.year})` === rec.semesterName) as any;
      return {
        semester: matchingEnroll ? matchingEnroll.semester._id : null,
        sgpa: rec.sgpa
      };
    }).filter(h => h.semester !== null) as any;
    
    student.sgpaHistory = sgpaHistory;
    await student.save();

    const studentInfo = {
      name: (student.user as any).name,
      rollNumber: student.rollNumber,
      department: (student.department as any).name,
      cgpa,
      totalCredits,
    };

    // Set Response Headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=transcript_${student.rollNumber}.pdf`
    );

    // Generate and pipe the PDF
    generateTranscriptPDF(studentInfo, semesterRecords, res);
  } catch (error) {
    next(error);
  }
};
