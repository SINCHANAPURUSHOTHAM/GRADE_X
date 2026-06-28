import { Request, Response, NextFunction } from 'express';
import Semester from '../models/Semester';
import { AppError } from '../middlewares/errorMiddleware';

export const createSemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, year, gradingRules } = req.body;
    if (!name || !year) {
      return next(new AppError('Please provide semester name and year', 400));
    }

    const newSem = await Semester.create({
      name,
      year,
      gradingRules, // if undefined, schema default will trigger
    });

    res.status(201).json({
      success: true,
      data: newSem,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSemesters = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { search, page = '1', limit = '10', sort = '-year' } = req.query;

    const query: any = {};
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const p = parseInt(page as string, 10);
    const l = parseInt(limit as string, 10);
    const skip = (p - 1) * l;

    const semesters = await Semester.find(query)
      .sort(sort as string)
      .skip(skip)
      .limit(l);

    const total = await Semester.countDocuments(query);

    res.status(200).json({
      success: true,
      count: semesters.length,
      total,
      pages: Math.ceil(total / l),
      currentPage: p,
      data: semesters,
    });
  } catch (error) {
    next(error);
  }
};

export const getSemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sem = await Semester.findById(req.params.id);
    if (!sem) {
      return next(new AppError('Semester not found', 404));
    }
    res.status(200).json({
      success: true,
      data: sem,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { name, year, gradingRules, status } = req.body;
    const sem = await Semester.findByIdAndUpdate(
      req.params.id,
      { name, year, gradingRules, status },
      { new: true, runValidators: true }
    );

    if (!sem) {
      return next(new AppError('Semester not found', 404));
    }

    res.status(200).json({
      success: true,
      data: sem,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sem = await Semester.findByIdAndDelete(req.params.id);
    if (!sem) {
      return next(new AppError('Semester not found', 404));
    }
    res.status(200).json({
      success: true,
      message: 'Semester deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const activateSemester = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const semId = req.params.id;

    // Check if target semester exists
    const targetSem = await Semester.findById(semId);
    if (!targetSem) {
      return next(new AppError('Semester not found', 404));
    }

    // Set all semesters to Inactive
    await Semester.updateMany({}, { status: 'Inactive' });

    // Set target semester to Active
    targetSem.status = 'Active';
    await targetSem.save();

    res.status(200).json({
      success: true,
      message: `${targetSem.name} is now set as the active semester.`,
      data: targetSem,
    });
  } catch (error) {
    next(error);
  }
};
