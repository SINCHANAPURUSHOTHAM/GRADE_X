import mongoose, { Schema, Document } from 'mongoose';

export interface IFaculty extends Document {
  user: mongoose.Types.ObjectId;
  employeeId: string;
  department: mongoose.Types.ObjectId;
  designation: string;
  createdAt: Date;
  updatedAt: Date;
}

const FacultySchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    employeeId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    department: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    designation: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model<IFaculty>('Faculty', FacultySchema);
