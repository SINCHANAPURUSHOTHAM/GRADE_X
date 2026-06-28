import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';
import Student from '../models/Student';
import Faculty from '../models/Faculty';
import Department from '../models/Department';
import Semester from '../models/Semester';
import Course from '../models/Course';
import Enrollment from '../models/Enrollment';
import Attendance from '../models/Attendance';
import Mark from '../models/Mark';
import Notification from '../models/Notification';

dotenv.config();

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/gradex';

const seedDatabase = async () => {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log('Connected. Cleaning database collections...');

    // Delete existing records
    await User.deleteMany({});
    await Student.deleteMany({});
    await Faculty.deleteMany({});
    await Department.deleteMany({});
    await Semester.deleteMany({});
    await Course.deleteMany({});
    await Enrollment.deleteMany({});
    await Attendance.deleteMany({});
    await Mark.deleteMany({});
    await Notification.deleteMany({});

    console.log('Database cleaned. Seeding departments...');

    // 1. Seed Departments
    const deptCSE = await Department.create({
      name: 'Computer Science and Engineering',
      code: 'CSE',
    });

    const deptECE = await Department.create({
      name: 'Electronics and Communication Engineering',
      code: 'ECE',
    });

    const deptME = await Department.create({
      name: 'Mechanical Engineering',
      code: 'ME',
    });

    console.log('Seeding semesters...');

    // 2. Seed Semesters
    const semFall2025 = await Semester.create({
      name: 'Fall 2025',
      year: 2025,
      status: 'Inactive',
    });

    const semSpring2026 = await Semester.create({
      name: 'Spring 2026',
      year: 2026,
      status: 'Active',
    });

    console.log('Seeding users...');

    // 3. Seed Users (Admin, Faculty, Students)
    // Admin
    const adminUser = await User.create({
      name: 'Administrator',
      email: 'admin@gradex.edu',
      password: 'admin123',
      role: 'Admin',
    });

    // Faculty
    const facultyUser1 = await User.create({
      name: 'Dr. John Smith',
      email: 'prof.smith@gradex.edu',
      password: 'faculty123',
      role: 'Faculty',
    });

    const faculty1 = await Faculty.create({
      user: facultyUser1._id,
      employeeId: 'EMP-CSE-001',
      department: deptCSE._id,
      designation: 'Professor & Head',
    });

    const facultyUser2 = await User.create({
      name: 'Prof. Mary Doe',
      email: 'prof.doe@gradex.edu',
      password: 'faculty123',
      role: 'Faculty',
    });

    const faculty2 = await Faculty.create({
      user: facultyUser2._id,
      employeeId: 'EMP-ECE-002',
      department: deptECE._id,
      designation: 'Associate Professor',
    });

    // Students
    const studentUser1 = await User.create({
      name: 'David Lee',
      email: 'david.lee@gradex.edu',
      password: 'student123',
      role: 'Student',
    });

    const student1 = await Student.create({
      user: studentUser1._id,
      rollNumber: 'CSE-2026-001',
      department: deptCSE._id,
      currentSemester: semSpring2026._id,
    });

    const studentUser2 = await User.create({
      name: 'Jane Watson',
      email: 'jane.watson@gradex.edu',
      password: 'student123',
      role: 'Student',
    });

    const student2 = await Student.create({
      user: studentUser2._id,
      rollNumber: 'ECE-2026-002',
      department: deptECE._id,
      currentSemester: semSpring2026._id,
    });

    console.log('Seeding courses...');

    // 4. Seed Courses
    const courseDSA = await Course.create({
      code: 'CS101',
      name: 'Data Structures and Algorithms',
      credits: 4,
      department: deptCSE._id,
      semester: semSpring2026._id,
      faculty: faculty1._id,
    });

    const courseDBMS = await Course.create({
      code: 'CS102',
      name: 'Database Management Systems',
      credits: 3,
      department: deptCSE._id,
      semester: semSpring2026._id,
      faculty: faculty1._id,
    });

    const courseSignals = await Course.create({
      code: 'EC101',
      name: 'Signals and Systems',
      credits: 4,
      department: deptECE._id,
      semester: semSpring2026._id,
      faculty: faculty2._id,
    });

    // Fall 2025 completed course
    const coursePython = await Course.create({
      code: 'CS050',
      name: 'Introduction to Python',
      credits: 3,
      department: deptCSE._id,
      semester: semFall2025._id,
      faculty: faculty1._id,
    });

    console.log('Seeding enrollments...');

    // 5. Seed Enrollments
    // Spring 2026 enrollments
    await Enrollment.create({
      student: student1._id,
      course: courseDSA._id,
      semester: semSpring2026._id,
      status: 'Enrolled',
    });

    await Enrollment.create({
      student: student1._id,
      course: courseDBMS._id,
      semester: semSpring2026._id,
      status: 'Enrolled',
    });

    await Enrollment.create({
      student: student2._id,
      course: courseSignals._id,
      semester: semSpring2026._id,
      status: 'Enrolled',
    });

    // Fall 2025 completed course enrollment (so we have a CGPA calculation basis)
    await Enrollment.create({
      student: student1._id,
      course: coursePython._id,
      semester: semFall2025._id,
      status: 'Completed',
      finalGrade: 'A+',
      gradePoints: 9,
    });

    // Update student sgpa history for previous semester
    student1.sgpaHistory.push({
      semester: semFall2025._id,
      sgpa: 9.0,
    });
    student1.cgpa = 9.0;
    await student1.save();

    console.log('Seeding attendance...');

    // 6. Seed Attendance (David Lee in CS101)
    const dates = [
      new Date('2026-06-01T00:00:00.000Z'),
      new Date('2026-06-02T00:00:00.000Z'),
      new Date('2026-06-03T00:00:00.000Z'),
      new Date('2026-06-04T00:00:00.000Z'),
      new Date('2026-06-05T00:00:00.000Z'),
    ];

    for (let i = 0; i < dates.length; i++) {
      await Attendance.create({
        student: student1._id,
        course: courseDSA._id,
        date: dates[i],
        status: i === 3 ? 'Absent' : 'Present', // 1 absent, 4 present = 80% attendance
        remarks: i === 3 ? 'Sick leave' : '',
      });
    }

    console.log('Seeding marks...');

    // 7. Seed Marks for David Lee in DSA (ready for publishing)
    await Mark.create({
      student: student1._id,
      course: courseDSA._id,
      semester: semSpring2026._id,
      component: 'Internal',
      marksObtained: 18,
      maxMarks: 20,
      weightage: 20,
    });

    await Mark.create({
      student: student1._id,
      course: courseDSA._id,
      semester: semSpring2026._id,
      component: 'MidTerm',
      marksObtained: 26,
      maxMarks: 30,
      weightage: 30,
    });

    await Mark.create({
      student: student1._id,
      course: courseDSA._id,
      semester: semSpring2026._id,
      component: 'Practical',
      marksObtained: 19,
      maxMarks: 20,
      weightage: 20,
    });

    await Mark.create({
      student: student1._id,
      course: courseDSA._id,
      semester: semSpring2026._id,
      component: 'EndSem',
      marksObtained: 27,
      maxMarks: 30,
      weightage: 30,
    });

    console.log('Seeding notifications...');

    // 8. Seed Notifications
    await Notification.create({
      title: 'Welcome to Gradex!',
      message: 'Gradex University Grading Portal is now online. Log in to explore your dashboard.',
      recipientRole: 'All',
    });

    await Notification.create({
      title: 'Spring 2026 Grade Sheet open',
      message: 'Faculty members are requested to complete marks uploading by July 15th.',
      recipientRole: 'Faculty',
    });

    await Notification.create({
      title: 'Transcript Available',
      message: 'Your completed semesters official transcript is now available for download.',
      recipient: studentUser1._id,
      recipientRole: 'Student',
    });

    console.log('Seed process completed successfully.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error: any) {
    console.error('Seed process failed:', error.message);
    process.exit(1);
  }
};

seedDatabase();
