import {
  calculateGradeAndPoints,
  calculateSGPA,
  calculateCGPA,
} from '../utils/gradeCalculator';
import { IGradingRule } from '../models/Semester';

describe('Grade Calculator Tests', () => {
  const mockRules: IGradingRule[] = [
    { grade: 'O', minMarks: 90, maxMarks: 100, gradePoints: 10 },
    { grade: 'A+', minMarks: 80, maxMarks: 89.99, gradePoints: 9 },
    { grade: 'A', minMarks: 70, maxMarks: 79.99, gradePoints: 8 },
    { grade: 'B+', minMarks: 60, maxMarks: 69.99, gradePoints: 7 },
    { grade: 'B', minMarks: 50, maxMarks: 59.99, gradePoints: 6 },
    { grade: 'C', minMarks: 45, maxMarks: 49.99, gradePoints: 5 },
    { grade: 'P', minMarks: 40, maxMarks: 44.99, gradePoints: 4 },
    { grade: 'F', minMarks: 0, maxMarks: 39.99, gradePoints: 0 },
  ] as any;

  describe('calculateGradeAndPoints', () => {
    test('should calculate Outstanding grade for scores >= 90', () => {
      const result = calculateGradeAndPoints(95, mockRules);
      expect(result.grade).toBe('O');
      expect(result.gradePoints).toBe(10);
    });

    test('should calculate A+ grade for scores between 80 and 90', () => {
      const result = calculateGradeAndPoints(85.5, mockRules);
      expect(result.grade).toBe('A+');
      expect(result.gradePoints).toBe(9);
    });

    test('should calculate Fail grade for scores < 40', () => {
      const result = calculateGradeAndPoints(35, mockRules);
      expect(result.grade).toBe('F');
      expect(result.gradePoints).toBe(0);
    });
  });

  describe('calculateSGPA', () => {
    test('should return 0 when course list is empty', () => {
      expect(calculateSGPA([])).toBe(0);
    });

    test('should calculate weighted average accurately', () => {
      const courses = [
        { credits: 4, gradePoints: 10 }, // O
        { credits: 3, gradePoints: 8 },  // A
        { credits: 3, gradePoints: 9 },  // A+
      ];
      // Weighted score = (4*10 + 3*8 + 3*9) = 40 + 24 + 27 = 91
      // Total credits = 10
      // SGPA = 91 / 10 = 9.1
      expect(calculateSGPA(courses)).toBe(9.10);
    });

    test('should round to two decimal places', () => {
      const courses = [
        { credits: 4, gradePoints: 9 },
        { credits: 3, gradePoints: 8 },
        { credits: 4, gradePoints: 10 },
      ];
      // Weighted score = (4*9 + 3*8 + 4*10) = 36 + 24 + 40 = 100
      // Total credits = 11
      // SGPA = 100 / 11 = 9.0909... -> 9.09
      expect(calculateSGPA(courses)).toBe(9.09);
    });
  });

  describe('calculateCGPA', () => {
    test('should return 0 when course history list is empty', () => {
      expect(calculateCGPA([])).toBe(0);
    });

    test('should calculate cumulative average based on credits and points', () => {
      const completedCourses = [
        { credits: 4, gradePoints: 9 },
        { credits: 3, gradePoints: 8 },
        { credits: 3, gradePoints: 9 },
        { credits: 4, gradePoints: 10 },
      ];
      // Weighted score = 36 + 24 + 27 + 40 = 127
      // Total credits = 14
      // CGPA = 127 / 14 = 9.0714... -> 9.07
      expect(calculateCGPA(completedCourses)).toBe(9.07);
    });
  });
});
