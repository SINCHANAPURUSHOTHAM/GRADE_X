import { Request, Response, NextFunction } from 'express';
import Course from '../models/Course';
import { AppError } from '../middlewares/errorMiddleware';

export const createCourse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { code, name, credits, departmentId, semesterId, facultyId } = req.body;

    if (!code || !name || !credits || !departmentId || !semesterId) {
      return next(new AppError('Please provide course code, name, credits, department, and semester', 400));
    }

    const newCourse = await Course.create({
      code,
      name,
      credits,
      department: departmentId,
      semester: semesterId,
      faculty: facultyId || undefined,
    });

    res.status(201).json({
      success: true,
      data: newCourse,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllCourses = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, department, semester, faculty, page = '1', limit = '10' } = req.query;

    const query: any = {};
    if (department) query.department = department;
    if (semester) query.semester = semester;
    if (faculty) query.faculty = faculty;

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const p = parseInt(page as string, 10);
    const l = parseInt(limit as string, 10);
    const skip = (p - 1) * l;

    const courses = await Course.find(query)
      .populate('department')
      .populate('semester')
      .populate({
        path: 'faculty',
        populate: { path: 'user', select: 'name email' },
      })
      .skip(skip)
      .limit(l);

    const total = await Course.countDocuments(query);

    res.status(200).json({
      success: true,
      count: courses.length,
      total,
      pages: Math.ceil(total / l),
      currentPage: p,
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

export const getCourse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('department')
      .populate('semester')
      .populate({
        path: 'faculty',
        populate: { path: 'user', select: 'name email' },
      });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCourse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { code, name, credits, departmentId, semesterId, facultyId } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    course.code = code || course.code;
    course.name = name || course.name;
    course.credits = credits || course.credits;
    if (departmentId) course.department = departmentId;
    if (semesterId) course.semester = semesterId;
    
    // Allow explicitly setting faculty to null or updating
    if (facultyId !== undefined) {
      course.faculty = facultyId;
    }

    await course.save();

    const updated = await Course.findById(req.params.id)
      .populate('department')
      .populate('semester')
      .populate({
        path: 'faculty',
        populate: { path: 'user', select: 'name email' },
      });

    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
