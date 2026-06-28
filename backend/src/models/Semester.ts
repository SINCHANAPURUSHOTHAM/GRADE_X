import mongoose, { Schema, Document } from 'mongoose';

export interface IGradingRule {
  grade: string;
  minMarks: number;
  maxMarks: number;
  gradePoints: number;
}

export interface ISemester extends Document {
  name: string;
  year: number;
  status: 'Active' | 'Inactive';
  gradingRules: IGradingRule[];
  createdAt: Date;
  updatedAt: Date;
}

const GradingRuleSchema: Schema = new Schema({
  grade: { type: String, required: true },
  minMarks: { type: Number, required: true },
  maxMarks: { type: Number, required: true },
  gradePoints: { type: Number, required: true },
});

const SemesterSchema: Schema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Inactive' },
    gradingRules: {
      type: [GradingRuleSchema],
      default: [
        { grade: 'O', minMarks: 90, maxMarks: 100, gradePoints: 10 },
        { grade: 'A+', minMarks: 80, maxMarks: 89.99, gradePoints: 9 },
        { grade: 'A', minMarks: 70, maxMarks: 79.99, gradePoints: 8 },
        { grade: 'B+', minMarks: 60, maxMarks: 69.99, gradePoints: 7 },
        { grade: 'B', minMarks: 50, maxMarks: 59.99, gradePoints: 6 },
        { grade: 'C', minMarks: 45, maxMarks: 49.99, gradePoints: 5 },
        { grade: 'P', minMarks: 40, maxMarks: 44.99, gradePoints: 4 },
        { grade: 'F', minMarks: 0, maxMarks: 39.99, gradePoints: 0 },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.model<ISemester>('Semester', SemesterSchema);
