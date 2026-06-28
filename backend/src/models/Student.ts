import mongoose, { Schema, Document } from 'mongoose';

export interface ISgpaRecord {
  semester: mongoose.Types.ObjectId;
  sgpa: number;
}

export interface IStudent extends Document {
  user: mongoose.Types.ObjectId;
  rollNumber: string;
  department: mongoose.Types.ObjectId;
  currentSemester: mongoose.Types.ObjectId;
  sgpaHistory: ISgpaRecord[];
  cgpa: number;
  createdAt: Date;
  updatedAt: Date;
}

const SgpaRecordSchema: Schema = new Schema({
  semester: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
  sgpa: { type: Number, required: true, default: 0 },
});

const StudentSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rollNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    currentSemester: { type: Schema.Types.ObjectId, ref: 'Semester', required: true },
    sgpaHistory: { type: [SgpaRecordSchema], default: [] },
    cgpa: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model<IStudent>('Student', StudentSchema);
