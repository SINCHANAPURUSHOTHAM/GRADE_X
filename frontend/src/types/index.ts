export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Faculty' | 'Student';
  detail?: any;
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface GradingRule {
  grade: string;
  minMarks: number;
  maxMarks: number;
  gradePoints: number;
}

export interface Semester {
  _id: string;
  name: string;
  year: number;
  status: 'Active' | 'Inactive';
  gradingRules: GradingRule[];
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  _id: string;
  code: string;
  name: string;
  credits: number;
  department: Department;
  semester: Semester;
  faculty?: Faculty;
  createdAt: string;
  updatedAt: string;
}

export interface Student {
  _id: string;
  user: User;
  rollNumber: string;
  department: Department;
  currentSemester: Semester;
  sgpaHistory: { semester: string; sgpa: number }[];
  cgpa: number;
  createdAt: string;
  updatedAt: string;
}

export interface Faculty {
  _id: string;
  user: User;
  employeeId: string;
  department: Department;
  designation: string;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  _id: string;
  student: Student;
  course: Course;
  semester: Semester;
  status: 'Enrolled' | 'Completed' | 'Dropped';
  finalGrade?: string;
  gradePoints?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Attendance {
  _id: string;
  student: Student;
  course: Course;
  date: string;
  status: 'Present' | 'Absent';
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Mark {
  _id: string;
  student: Student;
  course: Course;
  semester: Semester;
  component: 'Internal' | 'MidTerm' | 'Practical' | 'EndSem';
  marksObtained: number;
  maxMarks: number;
  weightage: number;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  title: string;
  message: string;
  recipientRole: 'Admin' | 'Faculty' | 'Student' | 'All';
  createdAt: string;
  isRead: boolean;
}
