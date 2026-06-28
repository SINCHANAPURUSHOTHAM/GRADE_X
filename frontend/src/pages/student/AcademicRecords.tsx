import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import type { Enrollment } from '../../types';
import { FileText, Download, Award, ShieldAlert } from 'lucide-react';

const AcademicRecords: React.FC = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const student = user?.detail;
  const studentId = student?._id;
  const rollNumber = student?.rollNumber;

  useEffect(() => {
    const fetchAcademicRecords = async () => {
      if (!studentId) return;
      try {
        setLoading(true);
        const res = await api.get(`/enrollments?student=${studentId}`);
        if (res.data.success) {
          setEnrollments(res.data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAcademicRecords();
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
    } catch (err) {
      alert('Could not download transcript. Ensure grades have been published.');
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

  // Filter completed enrollments
  const completed = enrollments.filter((e) => e.status === 'Completed');

  // Group completed courses by semester
  const semesterMap: { [semesterId: string]: { name: string; enrolls: Enrollment[] } } = {};
  completed.forEach((e) => {
    const semId = e.semester._id;
    if (!semesterMap[semId]) {
      semesterMap[semId] = {
        name: e.semester.name,
        enrolls: [],
      };
    }
    semesterMap[semId].enrolls.push(e);
  });

  return (
    <div className="academic-records-container">
      <div className="view-header">
        <h1>Your Academic Record Cards</h1>
        <button
          onClick={handleDownloadTranscript}
          disabled={downloading || completed.length === 0}
          className="btn btn-primary download-btn"
        >
          <Download size={16} />
          <span>{downloading ? 'Processing...' : 'Download Official Transcript'}</span>
        </button>
      </div>

      {completed.length === 0 ? (
        <div className="empty-records glass-panel">
          <ShieldAlert size={48} className="empty-icon" />
          <p>No completed semesters with published grades are recorded in your history.</p>
        </div>
      ) : (
        <div className="semesters-reports-list">
          {Object.keys(semesterMap).map((semId) => {
            const semGroup = semesterMap[semId];
            
            // Calculate SGPA for this group
            const courseGrades = semGroup.enrolls.map((e) => ({
              credits: e.course.credits,
              gradePoints: e.gradePoints || 0,
            }));
            
            let totalCredits = 0;
            let totalWeightedPoints = 0;
            courseGrades.forEach((g) => {
              totalCredits += g.credits;
              totalWeightedPoints += g.credits * g.gradePoints;
            });
            const sgpa = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;

            return (
              <div key={semId} className="semester-block glass-panel">
                <div className="sem-block-header">
                  <h3>{semGroup.name} Report</h3>
                  <div className="gpa-summary">
                    <span className="badge badge-success">SGPA: {sgpa.toFixed(2)}</span>
                    <span className="badge badge-info">Credits Earned: {totalCredits}</span>
                  </div>
                </div>

                <div className="table-container">
                  <table className="table-premium">
                    <thead>
                      <tr>
                        <th>Course Code</th>
                        <th>Course Title</th>
                        <th>Credits</th>
                        <th>Grade</th>
                        <th>Grade Points</th>
                      </tr>
                    </thead>
                    <tbody>
                      {semGroup.enrolls.map((enroll) => (
                        <tr key={enroll._id}>
                          <td>
                            <span className="badge badge-info">{enroll.course.code}</span>
                          </td>
                          <td>{enroll.course.name}</td>
                          <td>{enroll.course.credits}</td>
                          <td>
                            <span className={`badge ${enroll.finalGrade === 'F' ? 'badge-danger' : 'badge-success'}`}>
                              {enroll.finalGrade || 'F'}
                            </span>
                          </td>
                          <td>{enroll.gradePoints !== undefined ? enroll.gradePoints : 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .academic-records-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .view-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .view-header h1 {
          font-size: 1.5rem;
        }
        .download-btn {
          font-size: 0.85rem;
          padding: 8px 16px;
          height: 38px;
        }
        .empty-records {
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
        .semesters-reports-list {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .semester-block {
          padding: 24px;
        }
        .sem-block-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 12px;
        }
        .sem-block-header h3 {
          font-size: 1.15rem;
          color: var(--text-primary);
        }
        .gpa-summary {
          display: flex;
          gap: 10px;
        }
      `}</style>
    </div>
  );
};

export default AcademicRecords;
