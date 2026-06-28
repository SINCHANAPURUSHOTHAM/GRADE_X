import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  semester: mongoose.Types.ObjectId;
  status: 'Enrolled' | 'Completed' | 'Dropped';
  finalGrade?: string;
  gradePoints?: number;
  createdAt: Date;
  updatedAt: Date;
}

const EnrollmentSchema: Schema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    status: { type: String, enum: ['Enrolled', 'Completed', 'Dropped'], default: 'Enrolled' },
    finalGrade: { type: String },
    gradePoints: { type: Number },
  },
  { timestamps: true }
);

// Enforce unique enrollment per student, course, and semester
EnrollmentSchema.index({ student: 1, course: 1, semester: 1 }, { unique: true });

export default mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
