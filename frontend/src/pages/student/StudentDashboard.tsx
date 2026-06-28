import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { FileText, Download, Award, Calendar, BookOpen, AlertCircle, CheckCircle } from 'lucide-react';
import type { Enrollment } from '../../types';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [attendancePercent, setAttendancePercent] = useState<number | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [loading, setLoading] = useState(true);

  const student = user?.detail;
  const studentId = student?._id;
  const rollNumber = student?.rollNumber;

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!studentId) return;
      try {
        setLoading(true);
        // 1. Fetch completed and enrolled courses
        const enrollRes = await api.get(`/enrollments?student=${studentId}`);
        if (enrollRes.data.success) {
          setEnrollments(enrollRes.data.data);
        }

        // 2. Fetch attendance percentages
        const attendRes = await api.get(`/attendance/student/${studentId}`);
        if (attendRes.data.success) {
          setAttendancePercent(attendRes.data.globalPercentage);
        }
      } catch (err) {
        console.error('Failed to load student details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [studentId]);

  const handleDownloadTranscript = async () => {
    if (!studentId) return;
    try {
      setDownloading(true);
      const response = await api.get(`/students/${studentId}/transcript`, {
        responseType: 'blob',
      });
      
      const file = new Blob([response.data], { type: 'application/pdf' });
      const fileURL = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = fileURL;
      link.download = `transcript_${rollNumber || 'gradex'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(fileURL);
    } catch (err: any) {
      alert('Could not download transcript. Ensure you have completed at least one semester with published grades.');
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  // Helper calculations
  const totalCompletedCredits = enrollments
    .filter((e) => e.status === 'Completed')
    .reduce((sum, e) => sum + e.course.credits, 0);

  const currentEnrolledCourses = enrollments.filter((e) => e.status === 'Enrolled');

  return (
    <div className="student-dashboard-container">
      {/* Student Profile Block */}
      {student && (
        <div className="student-profile-card glass-panel">
          <div className="profile-details-grid">
            <div className="detail-column">
              <h1>{user?.name}</h1>
              <p className="roll-number">Roll Number: {student.rollNumber}</p>
              <p className="dept-name">Department: {student.department.name}</p>
            </div>
            <div className="detail-column right-aligned">
              <span className="badge badge-info sem-badge">Current: {student.currentSemester.name}</span>
            </div>
          </div>
        </div>
      )}

      {/* Overview stats */}
      <div className="card-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper cgpa-icon">
            <Award size={28} />
          </div>
          <div className="stat-details">
            <h3>{student?.cgpa ? student.cgpa.toFixed(2) : '0.00'}</h3>
            <p>Cumulative CGPA</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper credits-icon">
            <BookOpen size={28} />
          </div>
          <div className="stat-details">
            <h3>{totalCompletedCredits}</h3>
            <p>Completed Credits</p>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper attendance-icon">
            <Calendar size={28} />
          </div>
          <div className="stat-details">
            <h3 style={{ color: attendancePercent && attendancePercent < 75 ? 'var(--danger)' : 'var(--success)' }}>
              {attendancePercent !== null ? `${attendancePercent.toFixed(1)}%` : '100%'}
            </h3>
            <p>Global Attendance</p>
          </div>
        </div>
      </div>

      <div className="student-dashboard-grid">
        {/* Academic History Timeline */}
        <div className="academic-timeline glass-panel">
          <div className="section-header">
            <h2>Academic Semester Records</h2>
            <button
              onClick={handleDownloadTranscript}
              disabled={downloading}
              className="btn btn-primary download-btn"
            >
              <Download size={16} />
              <span>{downloading ? 'Generating...' : 'Download Transcript'}</span>
            </button>
          </div>

          {student?.sgpaHistory && student.sgpaHistory.length === 0 ? (
            <div className="empty-history">
              <p>No completed semesters recorded yet.</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table-premium">
                <thead>
                  <tr>
                    <th>Semester</th>
                    <th>SGPA</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {student?.sgpaHistory.map((historyItem: any, idx: number) => (
                    <tr key={idx}>
                      <td>Semester {idx + 1}</td>
                      <td>{historyItem.sgpa.toFixed(2)}</td>
                      <td>
                        <span className="badge badge-success">Completed</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Current Enrolled Courses */}
        <div className="current-courses glass-panel">
          <h2>Current Course Registrations</h2>
          {currentEnrolledCourses.length === 0 ? (
            <div className="empty-courses">
              <p>You are not currently enrolled in any courses for active sessions.</p>
            </div>
          ) : (
            <div className="courses-list">
              {currentEnrolledCourses.map((e) => (
                <div key={e._id} className="course-item glass-panel">
                  <div className="course-title-row">
                    <span className="badge badge-info">{e.course.code}</span>
                    <span className="credits-text">{e.course.credits} Credits</span>
                  </div>
                  <h4>{e.course.name}</h4>
                  <p className="instructor-text">
                    Instructor: {e.course.faculty ? (e.course.faculty as any).user?.name : 'Not Assigned'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .student-profile-card {
          padding: 32px;
          margin-bottom: 32px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(168, 85, 247, 0.05));
        }
        .profile-details-grid {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        .detail-column h1 {
          font-size: 1.75rem;
          background: linear-gradient(135deg, white, var(--primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .roll-number {
          font-size: 0.95rem;
          color: var(--text-muted);
          margin-top: 6px;
        }
        .dept-name {
          font-size: 0.9rem;
          color: var(--text-dim);
          margin-top: 2px;
        }
        .sem-badge {
          font-size: 0.85rem;
          padding: 6px 16px;
        }
        
        .cgpa-icon { color: var(--primary); }
        .credits-icon { color: hsl(37, 90%, 50%); }
        .attendance-icon { color: hsl(142, 70%, 45%); }
        
        .student-dashboard-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 24px;
        }
        
        .academic-timeline, .current-courses {
          padding: 24px;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .academic-timeline h2, .current-courses h2 {
          font-size: 1.2rem;
        }
        .download-btn {
          font-size: 0.85rem;
          padding: 8px 16px;
          height: 38px;
        }
        .empty-history, .empty-courses {
          padding: 40px;
          text-align: center;
          color: var(--text-dim);
          background: rgba(255, 255, 255, 0.01);
          border: 1px dashed var(--glass-border);
          border-radius: var(--radius-sm);
        }
        .courses-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .course-item {
          padding: 16px;
          background: rgba(255, 255, 255, 0.02) !important;
          border-color: rgba(255, 255, 255, 0.03) !important;
        }
        .course-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .credits-text {
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        .course-item h4 {
          font-size: 0.95rem;
          margin-bottom: 4px;
        }
        .instructor-text {
          font-size: 0.8rem;
          color: var(--text-dim);
        }
        @media (max-width: 992px) {
          .student-dashboard-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default StudentDashboard;
