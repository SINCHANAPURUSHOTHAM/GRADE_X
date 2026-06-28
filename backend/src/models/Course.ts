import mongoose, { Schema, Document } from 'mongoose';

export interface ICourse extends Document {
  code: string;
  name: string;
  credits: number;
  department: mongoose.Types.ObjectId;
  semester: mongoose.Types.ObjectId;
  faculty: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema: Schema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    credits: { type: Number, required: true, min: 1 },
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    semester: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    faculty: { type: Schema.Types.ObjectId, ref: 'Faculty' },
  },
  { timestamps: true }
);

export default mongoose.model<ICourse>('Course', CourseSchema);
