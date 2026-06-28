import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Student from '../models/Student';
import Faculty from '../models/Faculty';
import { AppError } from '../middlewares/errorMiddleware';
import { AuthRequest } from '../middlewares/authMiddleware';

const signToken = (id: string): string => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretgradexkey', {
    expiresIn: (process.env.JWT_EXPIRES_IN || '7d') as any,
  });
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    // Find user and explicitly select password
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    // Sign JWT token
    const token = signToken((user._id as any).toString());

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401));
    }

    const userId = req.user._id;
    let detail: any = null;

    if (req.user.role === 'Student') {
      detail = await Student.findOne({ user: userId })
        .populate('department')
        .populate('currentSemester');
    } else if (req.user.role === 'Faculty') {
      detail = await Faculty.findOne({ user: userId }).populate('department');
    }

    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        detail,
      },
    });
  } catch (error) {
    next(error);
  }
};
