import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Course, Enrollment, Mark } from '../../types';
import { ChevronLeft, Save, CheckCircle, AlertCircle, Award } from 'lucide-react';

const EnterMarks: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const courseIdParam = searchParams.get('courseId') || '';

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState(courseIdParam);
  
  // Mark Parameters
  const [component, setComponent] = useState<'Internal' | 'MidTerm' | 'Practical' | 'EndSem'>('Internal');
  const [maxMarks, setMaxMarks] = useState<number>(20);
  const [weightage, setWeightage] = useState<number>(20);
  
  const [students, setStudents] = useState<any[]>([]);
  const [marksSheet, setMarksSheet] = useState<{ [studentId: string]: number }>({});
  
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

  // Adjust default max marks and weightage when component changes
  useEffect(() => {
    switch (component) {
      case 'Internal':
        setMaxMarks(20);
        setWeightage(20);
        break;
      case 'MidTerm':
        setMaxMarks(30);
        setWeightage(30);
        break;
      case 'Practical':
        setMaxMarks(20);
        setWeightage(20);
        break;
      case 'EndSem':
        setMaxMarks(30);
        setWeightage(30);
        break;
    }
  }, [component]);

  // 2. Fetch Enrolled Students & Existing Marks
  useEffect(() => {
    const fetchEnrollmentsAndExistingMarks = async () => {
      if (!selectedCourseId) return;
      try {
        setLoading(true);
        setStatus(null);

        // Fetch enrolled students
        const enrollRes = await api.get(`/enrollments?course=${selectedCourseId}`);
        const enrolledStudents = enrollRes.data.data.map((e: Enrollment) => e.student);
        setStudents(enrolledStudents);

        // Fetch existing marks for this component
        const marksRes = await api.get(`/marks/course?courseId=${selectedCourseId}&semesterId=${courses.find(c => c._id === selectedCourseId)?.semester._id || ''}&component=${component}`);
        const existingMarks: Mark[] = marksRes.data.data;

        // Map existing marks to state
        const initialMarks: { [studentId: string]: number } = {};
        enrolledStudents.forEach((student: any) => {
          const matchingMark = existingMarks.find((m) => m.student._id === student._id);
          initialMarks[student._id] = matchingMark ? matchingMark.marksObtained : 0;
        });

        setMarksSheet(initialMarks);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollmentsAndExistingMarks();
  }, [selectedCourseId, component, courses]);

  const handleMarkChange = (studentId: string, val: string) => {
    const score = val === '' ? 0 : Number(val);
    // Boundary check
    if (score > maxMarks) return;
    setMarksSheet((prev) => ({
      ...prev,
      [studentId]: score,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId || students.length === 0) return;

    const activeCourse = courses.find((c) => c._id === selectedCourseId);
    if (!activeCourse) return;

    try {
      setLoading(true);
      setStatus(null);

      const records = students.map((s) => ({
        studentId: s._id,
        marksObtained: marksSheet[s._id] || 0,
      }));

      const res = await api.post('/marks/bulk', {
        courseId: selectedCourseId,
        semesterId: activeCourse.semester._id,
        component,
        maxMarks,
        weightage,
        markRecords: records,
      });

      if (res.data.success) {
        setStatus({
          type: 'success',
          message: `Successfully updated ${component} marks ledger!`,
        });
      }
    } catch (err: any) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit marks ledger.',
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
    <div className="enter-marks-container">
      <div className="view-header">
        <button onClick={() => navigate('/dashboard')} className="btn-back">
          <ChevronLeft size={20} />
          <span>Dashboard</span>
        </button>
        <h1>Academic Marks Ledger</h1>
      </div>

      {status && (
        <div className={`alert-box alert-${status.type}`}>
          {status.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{status.message}</span>
        </div>
      )}

      {/* Select parameters */}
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
          <label className="input-label">Evaluation Component</label>
          <select
            className="input-field"
            value={component}
            onChange={(e) => setComponent(e.target.value as any)}
            style={{ background: '#111827' }}
          >
            <option value="Internal">Internal (Assignment/Quizzes)</option>
            <option value="MidTerm">Mid Term Examination</option>
            <option value="Practical">Practical Examination</option>
            <option value="EndSem">End Semester Examination</option>
          </select>
        </div>

        <div className="filter-group">
          <label className="input-label">Max Marks</label>
          <input
            type="number"
            className="input-field"
            value={maxMarks}
            onChange={(e) => setMaxMarks(Number(e.target.value))}
            min="1"
          />
        </div>

        <div className="filter-group">
          <label className="input-label">Weightage (%)</label>
          <input
            type="number"
            className="input-field"
            value={weightage}
            onChange={(e) => setWeightage(Number(e.target.value))}
            min="1"
            max="100"
          />
        </div>
      </div>

      {/* Student Marks Sheet */}
      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : students.length === 0 ? (
        <div className="empty-state glass-panel">
          <p>No students enrolled in this course.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="marks-form">
          <div className="table-container glass-panel">
            <table className="table-premium">
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Marks Obtained (Max: {maxMarks})</th>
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
                      <div className="score-input-wrapper">
                        <input
                          type="number"
                          step="0.1"
                          className="input-field table-input score-input"
                          value={marksSheet[student._id] !== undefined ? marksSheet[student._id] : 0}
                          onChange={(e) => handleMarkChange(student._id, e.target.value)}
                          min="0"
                          max={maxMarks}
                          required
                        />
                        <span className="score-denominator">/ {maxMarks}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
            <Save size={18} />
            <span>Save Marks Ledger</span>
          </button>
        </form>
      )}

      <style>{`
        .enter-marks-container {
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
          grid-template-columns: 2fr 2fr 1fr 1fr;
          gap: 16px;
        }
        .filter-group {
          display: flex;
          flex-direction: column;
        }
        
        .score-input-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .score-input {
          width: 80px;
          text-align: center;
        }
        .score-denominator {
          color: var(--text-muted);
          font-size: 0.9rem;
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
        
        @media (max-width: 992px) {
          .filters-panel {
            grid-template-columns: 1fr 1fr;
          }
        }
        @media (max-width: 576px) {
          .filters-panel {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default EnterMarks;
