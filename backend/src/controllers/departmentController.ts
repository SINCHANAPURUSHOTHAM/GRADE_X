import { Request, Response, NextFunction } from 'express';
import Department from '../models/Department';
import { AppError } from '../middlewares/errorMiddleware';

export const createDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, code } = req.body;
    if (!name || !code) {
      return next(new AppError('Please provide department name and code', 400));
    }

    const newDept = await Department.create({ name, code });
    res.status(201).json({
      success: true,
      data: newDept,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllDepartments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, page = '1', limit = '10', sort = 'name' } = req.query;

    const query: any = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } },
      ];
    }

    const p = parseInt(page as string, 10);
    const l = parseInt(limit as string, 10);
    const skip = (p - 1) * l;

    const departments = await Department.find(query)
      .sort(sort as string)
      .skip(skip)
      .limit(l);

    const total = await Department.countDocuments(query);

    res.status(200).json({
      success: true,
      count: departments.length,
      total,
      pages: Math.ceil(total / l),
      currentPage: p,
      data: departments,
    });
  } catch (error) {
    next(error);
  }
};

export const getDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) {
      return next(new AppError('Department not found', 404));
    }
    res.status(200).json({
      success: true,
      data: dept,
    });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, code } = req.body;
    const dept = await Department.findByIdAndUpdate(
      req.params.id,
      { name, code },
      { new: true, runValidators: true }
    );

    if (!dept) {
      return next(new AppError('Department not found', 404));
    }

    res.status(200).json({
      success: true,
      data: dept,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) {
      return next(new AppError('Department not found', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Department deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
