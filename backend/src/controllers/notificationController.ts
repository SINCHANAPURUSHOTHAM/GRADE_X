import { Response, NextFunction } from 'express';
import Notification from '../models/Notification';
import { AuthRequest } from '../middlewares/authMiddleware';
import { AppError } from '../middlewares/errorMiddleware';

export const createNotification = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { title, message, recipientId, recipientRole } = req.body;

    if (!title || !message) {
      return next(new AppError('Please provide title and message', 400));
    }

    const notif = await Notification.create({
      title,
      message,
      recipient: recipientId || undefined,
      recipientRole: recipientRole || 'All',
    });

    res.status(201).json({
      success: true,
      data: notif,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyNotifications = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401));
    }

    const userId = req.user._id;
    const role = req.user.role;

    // Fetch notifications targeted directly to this user, or matching their role, or general broadcasts
    const notifications = await Notification.find({
      $or: [
        { recipient: userId },
        { recipientRole: role },
        { recipientRole: 'All' },
      ],
    }).sort('-createdAt');

    // Attach custom isRead flag per notification
    const mapped = notifications.map((n: any) => {
      const read = n.readBy.some((rId: any) => rId.toString() === userId.toString());
      return {
        _id: n._id,
        title: n.title,
        message: n.message,
        recipientRole: n.recipientRole,
        createdAt: n.createdAt,
        isRead: read,
      };
    });

    res.status(200).json({
      success: true,
      count: mapped.length,
      data: mapped,
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationAsRead = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError('Not authenticated', 401));
    }

    const userId = req.user._id;
    const notif = await Notification.findById(req.params.id);

    if (!notif) {
      return next(new AppError('Notification not found', 404));
    }

    // Add to readBy array if not already present
    const alreadyRead = notif.readBy.some((rId) => rId.toString() === userId.toString());
    if (!alreadyRead) {
      notif.readBy.push(userId);
      await notif.save();
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    next(error);
  }
};
