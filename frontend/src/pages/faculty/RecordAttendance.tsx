import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Course, Enrollment, Attendance } from '../../types';
import { ChevronLeft, Save, CheckCircle, AlertCircle, Calendar } from 'lucide-react';

const RecordAttendance: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const courseIdParam = searchParams.get('courseId') || '';

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState(courseIdParam);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceSheet, setAttendanceSheet] = useState<{ [studentId: string]: 'Present' | 'Absent' }>({});
  const [remarksSheet, setRemarksSheet] = useState<{ [studentId: string]: string }>({});
  
  const [loading, setLoading] = useState(false);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const facultyId = user?.detail?._id;

  // 1. Fetch Assigned Courses
  useEffect(() => {
    const fetchCourses = async () => {
      if (!facultyId) return;
      try {
        setCoursesLoading(true);
        const res = await api.get(`/courses?faculty=${facultyId}`);
        if (res.data.success) {
          setCourses(res.data.data);
          if (!selectedCourseId && res.data.data.length > 0) {
            setSelectedCourseId(res.data.data[0]._id);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setCoursesLoading(false);
      }
    };
    fetchCourses();
  }, [facultyId]);

  // 2. Fetch Students enrolled & existing attendance
  useEffect(() => {
    const fetchEnrollmentsAndExisting = async () => {
      if (!selectedCourseId) return;
      try {
        setLoading(true);
        setStatus(null);

        // Fetch students enrolled in this course
        const enrollRes = await api.get(`/enrollments?course=${selectedCourseId}`);
        const enrolledStudents = enrollRes.data.data.map((e: Enrollment) => e.student);
        setStudents(enrolledStudents);

        // Fetch existing attendance logs for this date
        const attendRes = await api.get(`/attendance/sheet?courseId=${selectedCourseId}&date=${date}`);
        const existingLogs: Attendance[] = attendRes.data.data;

        // Map logs to states
        const initialAttendance: { [studentId: string]: 'Present' | 'Absent' } = {};
        const initialRemarks: { [studentId: string]: string } = {};

        enrolledStudents.forEach((student: any) => {
          const matchingLog = existingLogs.find((l) => l.student._id === student._id);
          initialAttendance[student._id] = matchingLog ? matchingLog.status : 'Present'; // default to Present
          initialRemarks[student._id] = matchingLog && matchingLog.remarks ? matchingLog.remarks : '';
        });

        setAttendanceSheet(initialAttendance);
        setRemarksSheet(initialRemarks);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollmentsAndExisting();
  }, [selectedCourseId, date]);

  const handleStatusToggle = (studentId: string) => {
    setAttendanceSheet((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === 'Present' ? 'Absent' : 'Present',
    }));
  };

  const handleRemarkChange = (studentId: string, val: string) => {
    setRemarksSheet((prev) => ({
      ...prev,
      [studentId]: val,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || students.length === 0) return;

    try {
      setLoading(true);
      setStatus(null);

      const records = students.map((s) => ({
        studentId: s._id,
        status: attendanceSheet[s._id] || 'Present',
        remarks: remarksSheet[s._id] || '',
      }));

      const res = await api.post('/attendance/bulk', {
        courseId: selectedCourseId,
        date,
        attendanceRecords: records,
      });

      if (res.data.success) {
        setStatus({
          type: 'success',
          message: 'Attendance sheet submitted successfully!',
        });
      }
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit attendance sheet.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (coursesLoading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="record-attendance-container">
      <div className="view-header">
        <button onClick={() => navigate('/dashboard')} className="btn-back">
          <ChevronLeft size={20} />
          <span>Dashboard</span>
        </button>
        <h1>Class Attendance Sheet</h1>
      </div>

      {status && (
        <div className={`alert-box alert-${status.type}`}>
          {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{status.message}</span>
        </div>
      )}

      {/* Select Course & Date panel */}
      <div className="filters-panel glass-panel">
        <div className="filter-group">
          <label className="input-label">Select Course</label>
          <select
            className="input-field"
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            style={{ background: '#111827' }}
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label className="input-label">Attendance Date</label>
          <div className="input-wrapper">
            <Calendar size={16} className="input-icon" />
            <input
              type="date"
              className="input-field with-icon"
              value={date}
              max={new Date().toISOString().split('T')[0]}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Student List Sheet */}
      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="empty-state glass-panel">
          <p>No students enrolled in this course.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="attendance-form">
          <div className="table-container glass-panel">
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Status</th>
                  <th>Remarks (Optional)</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <span className="badge badge-info">{student.rollNumber}</span>
                    </td>
                    <td>{student.user?.name || 'Loading name...'}</td>
                    <td>
                      <button
                        type="button"
                        className={`status-toggle-btn ${
                          attendanceSheet[student._id] === 'Present' ? 'present' : 'absent'
                        }`}
                        onClick={() => handleStatusToggle(student._id)}
                      >
                        {attendanceSheet[student._id]}
                      </button>
                    </td>
                    <td>
                      <input
                        type="text"
                        className="input-field table-input"
                        placeholder="e.g. Late, Sick"
                        value={remarksSheet[student._id] || ''}
                        onChange={(e) => handleRemarkChange(student._id, e.target.value)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            <Save size={18} />
            <span>Save Attendance Sheet</span>
          </button>
        </form>
      )}

      <style>{`
        .record-attendance-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .view-header {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .view-header h1 {
          font-size: 1.5rem;
        }
        .btn-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-weight: 500;
          cursor: pointer;
          font-family: var(--font-family);
        }
        .btn-back:hover {
          color: var(--text-primary);
        }
        .filters-panel {
          padding: 24px;
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 20px;
        }
        .filter-group {
          display: flex;
          flex-direction: column;
        }
        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-icon {
          position: absolute;
          left: 14px;
          color: var(--text-dim);
          pointer-events: none;
        }
        .input-field.with-icon {
          padding-left: 42px;
        }
        
        /* Attendance status toggle button styling */
        .status-toggle-btn {
          padding: 8px 16px;
          font-weight: 700;
          font-size: 0.8rem;
          border-radius: 9999px;
          cursor: pointer;
          border: none;
          min-width: 90px;
          text-align: center;
          transition: all var(--transition-fast);
        }
        
        .status-toggle-btn.present {
          background: rgba(16, 185, 129, 0.1);
          color: var(--success);
          border: 1px solid rgba(16, 185, 129, 0.2);
        }
        .status-toggle-btn.present:hover {
          background: rgba(16, 185, 129, 0.2);
        }
        
        .status-toggle-btn.absent {
          background: rgba(239, 68, 68, 0.1);
          color: var(--danger);
          border: 1px solid rgba(239, 68, 68, 0.2);
        }
        .status-toggle-btn.absent:hover {
          background: rgba(239, 68, 68, 0.2);
        }
        
        .table-input {
          padding: 6px 12px;
          font-size: 0.85rem;
          background: rgba(255, 255, 255, 0.01);
          border-color: rgba(255, 255, 255, 0.05);
        }
        
        .submit-btn {
          align-self: flex-end;
          height: 48px;
          margin-top: 10px;
        }
        
        .empty-state {
          padding: 40px;
          text-align: center;
          color: var(--text-dim);
        }
        
        @media (max-width: 768px) {
          .filters-panel {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default RecordAttendance;
