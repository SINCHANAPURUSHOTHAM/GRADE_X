import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Faculty from '../models/Faculty';
import Department from '../models/Department';
import { AppError } from '../middlewares/errorMiddleware';
import mongoose from 'mongoose';

export const createFaculty = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { name, email, password, employeeId, departmentId, designation } = req.body;

    if (!name || !email || !password || !employeeId || !departmentId || !designation) {
      return next(new AppError('Please provide all required faculty details', 400));
    }

    const dept = await Department.findById(departmentId);
    if (!dept) {
      return next(new AppError('Department not found', 404));
    }

    // 1. Create User
    const userArray = await User.create(
      [
        {
          name,
          email,
          password,
          role: 'Faculty',
        },
      ],
      { session }
    );
    const user = userArray[0];

    // 2. Create Faculty profile
    const facultyArray = await Faculty.create(
      [
        {
          user: user._id,
          employeeId,
          department: departmentId,
          designation,
        },
      ],
      { session }
    );
    const faculty = facultyArray[0];

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      data: {
        id: faculty._id,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        employeeId: faculty.employeeId,
        department: dept,
        designation: faculty.designation,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const getAllFaculty = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, department, page = '1', limit = '10' } = req.query;

    const query: any = {};
    if (department) query.department = department;

    if (search) {
      const users = await User.find({
        role: 'Faculty',
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      });
      const userIds = users.map((u) => u._id);

      const searchCondition = {
        $or: [
          { employeeId: { $regex: search, $options: 'i' } },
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

    const faculties = await Faculty.find(query)
      .populate('user', '-password')
      .populate('department')
      .skip(skip)
      .limit(l);

    const total = await Faculty.countDocuments(query);

    res.status(200).json({
      success: true,
      count: faculties.length,
      total,
      pages: Math.ceil(total / l),
      currentPage: p,
      data: faculties,
    });
  } catch (error) {
    next(error);
  }
};

export const getFaculty = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const faculty = await Faculty.findById(req.params.id)
      .populate('user', '-password')
      .populate('department');

    if (!faculty) {
      return next(new AppError('Faculty not found', 404));
    }

    res.status(200).json({
      success: true,
      data: faculty,
    });
  } catch (error) {
    next(error);
  }
};

export const updateFaculty = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { name, email, employeeId, departmentId, designation } = req.body;

    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return next(new AppError('Faculty profile not found', 404));
    }

    // Update User record
    await User.findByIdAndUpdate(
      faculty.user,
      { name, email },
      { session, runValidators: true }
    );

    // Update Faculty record
    faculty.employeeId = employeeId || faculty.employeeId;
    faculty.designation = designation || faculty.designation;
    if (departmentId) faculty.department = departmentId;
    await faculty.save({ session });

    await session.commitTransaction();
    session.endSession();

    const updated = await Faculty.findById(req.params.id)
      .populate('user', '-password')
      .populate('department');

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

export const deleteFaculty = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) {
      return next(new AppError('Faculty not found', 404));
    }

    // Delete User
    await User.findByIdAndDelete(faculty.user, { session });
    // Delete Faculty profile
    await Faculty.findByIdAndDelete(req.params.id, { session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json({
      success: true,
      message: 'Faculty and related user account deleted successfully',
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};
