import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  recipient?: mongoose.Types.ObjectId; // null/undefined for role-based broadcast
  recipientRole: 'Admin' | 'Faculty' | 'Student' | 'All';
  title: string;
  message: string;
  readBy: mongoose.Types.ObjectId[]; // Array of users who read it
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema: Schema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User' },
    recipientRole: {
      type: String,
      enum: ['Admin', 'Faculty', 'Student', 'All'],
      default: 'All',
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    readBy: { type: [{ type: Schema.Types.ObjectId, ref: 'User' }], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model<INotification>('Notification', NotificationSchema);
