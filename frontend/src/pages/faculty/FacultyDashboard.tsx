import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import type { Course } from '../../types';
import { BookOpen, User, ClipboardList, Award, CheckCircle, AlertCircle } from 'lucide-react';

const FacultyDashboard: React.FC = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishStatus, setPublishStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const navigate = useNavigate();

  const facultyId = user?.detail?._id;

  const fetchAssignedCourses = async () => {
    if (!facultyId) return;
    try {
      setLoading(true);
      const res = await api.get(`/courses?faculty=${facultyId}`);
      if (res.data.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load courses', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedCourses();
  }, [facultyId]);

  const handlePublishGrades = async (courseId: string, semesterId: string) => {
    if (!window.confirm('Are you sure you want to finalize and publish grades for this course? This will automatically compute SGPAs/CGPAs and lock evaluations.')) {
      return;
    }

    try {
      setPublishStatus(null);
      const res = await api.post('/marks/publish', { courseId, semesterId });
      if (res.data.success) {
        setPublishStatus({
          type: 'success',
          message: res.data.message || 'Grades published and student academic history recalculated!',
        });
        // Refresh course list to pick up modifications if needed
        fetchAssignedCourses();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to publish grades. Please check components weightages (must sum to 100%).';
      setPublishStatus({
        type: 'error',
        message: msg,
      });
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="faculty-dashboard-container">
      {/* Profile summary card */}
      {user?.detail && (
        <div className="faculty-profile-card glass-panel">
          <div className="profile-badge">
            <User size={32} />
          </div>
          <div className="profile-details">
            <h1>{user.name}</h1>
            <p className="designation">{user.detail.designation} &bull; {user.detail.department.name}</p>
            <p className="employee-id">Employee ID: {user.detail.employeeId}</p>
          </div>
        </div>
      )}

      {publishStatus && (
        <div className={`alert-box alert-${publishStatus.type === 'success' ? 'success' : 'danger'}`}>
          {publishStatus.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{publishStatus.message}</span>
        </div>
      )}

      <div className="courses-section">
        <h2>Your Assigned Courses</h2>
        
        {courses.length === 0 ? (
          <div className="empty-state glass-panel">
            <BookOpen size={48} className="empty-icon" />
            <p>You are not currently assigned to instruct any courses this semester.</p>
          </div>
        ) : (
          <div className="courses-grid">
            {courses.map((course) => (
              <div key={course._id} className="course-card glass-panel">
                <div className="course-header">
                  <span className="course-code badge badge-info">{course.code}</span>
                  <span className="course-credits badge badge-success">{course.credits} Credits</span>
                </div>
                <h3>{course.name}</h3>
                <p className="course-semester">Semester: {course.semester.name}</p>
                
                <div className="course-actions">
                  <button
                    className="btn btn-secondary action-btn"
                    onClick={() => navigate(`/attendance?courseId=${course._id}`)}
                  >
                    <ClipboardList size={16} />
                    <span>Attendance</span>
                  </button>
                  
                  <button
                    className="btn btn-secondary action-btn"
                    onClick={() => navigate(`/marks?courseId=${course._id}`)}
                  >
                    <Award size={16} />
                    <span>Enter Marks</span>
                  </button>
                  
                  <button
                    className="btn btn-primary action-btn publish-btn"
                    onClick={() => handlePublishGrades(course._id, course.semester._id)}
                  >
                    <CheckCircle size={16} />
                    <span>Publish Grades</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .faculty-profile-card {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 32px;
          margin-bottom: 32px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(168, 85, 247, 0.05));
        }
        .profile-badge {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          color: var(--primary);
        }
        .profile-details h1 {
          font-size: 1.75rem;
          background: linear-gradient(135deg, white, var(--primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .designation {
          font-size: 0.95rem;
          color: var(--text-muted);
          margin-top: 4px;
        }
        .employee-id {
          font-size: 0.85rem;
          color: var(--text-dim);
          margin-top: 2px;
        }
        .courses-section h2 {
          font-size: 1.25rem;
          margin-bottom: 20px;
        }
        .courses-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 24px;
        }
        .course-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .course-header {
          display: flex;
          justify-content: space-between;
        }
        .course-card h3 {
          font-size: 1.2rem;
          color: var(--text-primary);
          line-height: 1.3;
        }
        .course-semester {
          font-size: 0.9rem;
          color: var(--text-muted);
        }
        .course-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 10px;
        }
        .action-btn {
          width: 100%;
          font-size: 0.85rem;
          padding: 10px;
          height: 40px;
        }
        .publish-btn {
          background: linear-gradient(135deg, var(--success), #047857);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.2);
        }
        .publish-btn:hover {
          box-shadow: 0 6px 16px rgba(16, 185, 129, 0.35);
        }
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
          text-align: center;
          gap: 16px;
        }
        .empty-icon {
          color: var(--text-dim);
        }
      `}</style>
    </div>
  );
};

export default FacultyDashboard;
