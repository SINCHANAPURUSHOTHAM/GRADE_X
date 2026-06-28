import mongoose, { Schema, Document } from 'mongoose';

export interface IMark extends Document {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  semester: mongoose.Types.ObjectId;
  component: 'Internal' | 'MidTerm' | 'Practical' | 'EndSem';
  marksObtained: number;
  maxMarks: number;
  weightage: number; // percentage, e.g. 20 for 20%
  createdAt: Date;
  updatedAt: Date;
}

const MarkSchema: Schema = new Schema(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    semester: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    component: {
      type: String,
      enum: ['Internal', 'MidTerm', 'Practical', 'EndSem'],
      required: true,
    },
    marksObtained: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 1 },
    weightage: { type: Number, required: true, min: 0, max: 100 },
  },
  { timestamps: true }
);

// Enforce unique component mark entry per student per course
MarkSchema.index({ student: 1, course: 1, semester: 1, component: 1 }, { unique: true });

export default mongoose.model<IMark>('Mark', MarkSchema);
