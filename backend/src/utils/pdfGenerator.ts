import PDFDocument from 'pdfkit';
import { Response } from 'express';

interface CourseRecord {
  code: string;
  name: string;
  credits: number;
  grade: string;
  gradePoints: number;
}

interface SemesterRecord {
  semesterName: string;
  sgpa: number;
  courses: CourseRecord[];
}

interface StudentInfo {
  name: string;
  rollNumber: string;
  department: string;
  cgpa: number;
  totalCredits: number;
}

export const generateTranscriptPDF = (
  student: StudentInfo,
  semesters: SemesterRecord[],
  res: Response
): void => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  // Pipe to response
  doc.pipe(res);

  // Colors
  const primaryColor = '#4f46e5'; // Indigo
  const textColor = '#1f2937'; // Slate
  const lightTextColor = '#4b5563';
  const tableHeaderBg = '#f3f4f6';
  const borderLight = '#e5e7eb';

  // --- HEADER SECTION ---
  doc
    .fillColor(primaryColor)
    .font('Helvetica-Bold')
    .fontSize(26)
    .text('GRADEX UNIVERSITY', { align: 'center' });

  doc
    .fillColor(lightTextColor)
    .font('Helvetica')
    .fontSize(10)
    .text('123 Education Drive, Academic City, GX 90210', { align: 'center' })
    .moveDown(0.2);

  doc
    .fillColor(primaryColor)
    .font('Helvetica-Bold')
    .fontSize(14)
    .text('OFFICIAL ACADEMIC TRANSCRIPT', { align: 'center', characterSpacing: 1 })
    .moveDown(1);

  // Divider Line
  doc
    .strokeColor(primaryColor)
    .lineWidth(2)
    .moveTo(50, 105)
    .lineTo(545, 105)
    .stroke();

  // --- STUDENT DETAILS ---
  doc.moveDown(1.5);
  const startY = doc.y;

  // Student Details Block Left
  doc
    .fillColor(textColor)
    .font('Helvetica-Bold')
    .fontSize(10)
    .text('STUDENT INFORMATION', 50, startY)
    .font('Helvetica')
    .moveDown(0.5);

  doc
    .text(`Name: ${student.name}`)
    .moveDown(0.3)
    .text(`Roll Number: ${student.rollNumber}`)
    .moveDown(0.3)
    .text(`Department: ${student.department}`);

  // Student Details Block Right
  doc
    .font('Helvetica-Bold')
    .text('ACADEMIC SUMMARY', 320, startY)
    .font('Helvetica')
    .moveDown(0.5);

  doc
    .text(`Date of Issue: ${new Date().toLocaleDateString()}`, 320)
    .moveDown(0.3)
    .text(`Total Credits Earned: ${student.totalCredits}`, 320)
    .moveDown(0.3)
    .font('Helvetica-Bold')
    .fillColor(primaryColor)
    .text(`Cumulative CGPA: ${student.cgpa.toFixed(2)}`, 320);

  // Border around student details
  doc
    .strokeColor(borderLight)
    .lineWidth(1)
    .rect(45, startY - 5, 505, doc.y - startY + 15)
    .stroke();

  doc.moveDown(2.5);

  // Reset text color
  doc.fillColor(textColor);

  // --- SEMESTER DETAILS ---
  let pageIndex = 1;

  for (const sem of semesters) {
    // Check space left, if less than 150pt, add new page
    if (doc.y > 680) {
      doc.addPage();
      pageIndex++;
      // Draw header on new page
      doc
        .fillColor(primaryColor)
        .font('Helvetica-Bold')
        .fontSize(12)
        .text('GRADEX UNIVERSITY - TRANSCRIPT CONTINUED', 50, 40)
        .strokeColor(borderLight)
        .lineWidth(1)
        .moveTo(50, 55)
        .lineTo(545, 55)
        .stroke()
        .moveDown(2);
    }

    doc
      .fillColor(primaryColor)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text(sem.semesterName.toUpperCase(), 50, doc.y)
      .moveDown(0.5);

    // Table Header
    const tableHeaderY = doc.y;
    doc
      .rect(50, tableHeaderY, 495, 20)
      .fill(tableHeaderBg);

    doc
      .fillColor(textColor)
      .font('Helvetica-Bold')
      .fontSize(9)
      .text('Course Code', 55, tableHeaderY + 6, { width: 80 })
      .text('Course Title', 140, tableHeaderY + 6, { width: 220 })
      .text('Credits', 370, tableHeaderY + 6, { width: 50, align: 'center' })
      .text('Grade', 430, tableHeaderY + 6, { width: 50, align: 'center' })
      .text('Points', 490, tableHeaderY + 6, { width: 50, align: 'center' });

    doc.moveDown(0.8);
    let rowY = tableHeaderY + 20;

    // Table Rows
    doc.font('Helvetica').fontSize(9).fillColor(textColor);
    for (const course of sem.courses) {
      doc
        .text(course.code, 55, rowY + 5, { width: 80 })
        .text(course.name, 140, rowY + 5, { width: 220 })
        .text(course.credits.toString(), 370, rowY + 5, { width: 50, align: 'center' })
        .text(course.grade, 430, rowY + 5, { width: 50, align: 'center' })
        .text(course.gradePoints.toString(), 490, rowY + 5, { width: 50, align: 'center' });

      rowY += 18;
      
      // Draw sub-border line
      doc
        .strokeColor(borderLight)
        .lineWidth(0.5)
        .moveTo(50, rowY)
        .lineTo(545, rowY)
        .stroke();
    }

    // Semester summary line
    doc.y = rowY;
    doc.moveDown(0.3);
    doc
      .font('Helvetica-Bold')
      .fillColor(lightTextColor)
      .text(`SGPA for ${sem.semesterName}: ${sem.sgpa.toFixed(2)}`, 50, doc.y, { align: 'right', width: 495 })
      .moveDown(1.5);
  }

  // Check if we need new page for signatures
  if (doc.y > 700) {
    doc.addPage();
  }

  // --- SIGNATURE SECTION ---
  const signatureY = 720;
  doc
    .strokeColor(textColor)
    .lineWidth(0.5)
    .moveTo(380, signatureY)
    .lineTo(520, signatureY)
    .stroke();

  doc
    .fillColor(textColor)
    .font('Helvetica-Bold')
    .fontSize(9)
    .text('Registrar (Evaluation)', 380, signatureY + 5, { align: 'center', width: 140 })
    .font('Helvetica')
    .fontSize(8)
    .fillColor(lightTextColor)
    .text('Gradex University Examination Branch', 380, signatureY + 18, { align: 'center', width: 140 });

  // Bottom transcript notice
  doc
    .fontSize(8)
    .text('This transcript is secure and electronically generated. Validation can be checked at the university portal.', 50, 770, { align: 'center', width: 495 });

  // End PDF document
  doc.end();
};
