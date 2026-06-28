import { IGradingRule } from '../models/Semester';

interface CourseGradeInfo {
  credits: number;
  gradePoints: number;
}

/**
 * Determines the letter grade and grade points for a given overall score based on semester rules.
 */
export const calculateGradeAndPoints = (
  score: number,
  rules: IGradingRule[]
): { grade: string; gradePoints: number } => {
  // Sort rules descending by minMarks to make sure we check the highest range first
  const sortedRules = [...rules].sort((a, b) => b.minMarks - a.minMarks);

  for (const rule of sortedRules) {
    if (score >= rule.minMarks && score <= rule.maxMarks) {
      return { grade: rule.grade, gradePoints: rule.gradePoints };
    }
  }

  // Fallback to F
  return { grade: 'F', gradePoints: 0 };
};

/**
 * Calculates the SGPA (Semester Grade Point Average)
 * SGPA = Sum(Course Credits * Grade Points) / Sum(Course Credits)
 */
export const calculateSGPA = (courses: CourseGradeInfo[]): number => {
  if (courses.length === 0) return 0;

  let totalCredits = 0;
  let weightedPoints = 0;

  for (const course of courses) {
    totalCredits += course.credits;
    weightedPoints += course.credits * course.gradePoints;
  }

  if (totalCredits === 0) return 0;
  
  const sgpa = weightedPoints / totalCredits;
  return Math.round((sgpa + Number.EPSILON) * 100) / 100; // Round to 2 decimal places
};

/**
 * Calculates the CGPA (Cumulative Grade Point Average)
 * CGPA = Sum(SGPA) / Number of semesters
 * Or course-weighted across all semesters: Sum(All Semester Course Credits * Grade Points) / Sum(All Semester Course Credits)
 */
export const calculateCGPA = (
  allSemesterCourses: CourseGradeInfo[]
): number => {
  if (allSemesterCourses.length === 0) return 0;

  let totalCredits = 0;
  let weightedPoints = 0;

  for (const course of allSemesterCourses) {
    totalCredits += course.credits;
    weightedPoints += course.credits * course.gradePoints;
  }

  if (totalCredits === 0) return 0;

  const cgpa = weightedPoints / totalCredits;
  return Math.round((cgpa + Number.EPSILON) * 100) / 100;
};
