import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { ShieldAlert, CheckCircle, AlertTriangle } from 'lucide-react';

interface AttendanceSummaryItem {
  courseId: string;
  courseCode: string;
  courseName: string;
  present: number;
  total: number;
  percentage: number;
}

const AttendanceSummary: React.FC = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<AttendanceSummaryItem[]>([]);
  const [globalPercent, setGlobalPercent] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const studentId = user?.detail?._id;

  useEffect(() => {
    const fetchAttendance = async () => {
      if (!studentId) return;
      try {
        setLoading(true);
        const res = await api.get(`/attendance/student/${studentId}`);
        if (res.data.success) {
          setSummary(res.data.summary);
          setGlobalPercent(res.data.globalPercentage);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, [studentId]);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="attendance-summary-container">
      <h1>Attendance Ledger Summary</h1>

      {summary.length === 0 ? (
        <div className="empty-attendance glass-panel">
          <ShieldAlert size={48} className="empty-icon" />
          <p>No attendance logs registered in this active semester yet.</p>
        </div>
      ) : (
        <div className="attendance-viewport">
          {/* Global percentage header card */}
          {globalPercent !== null && (
            <div className="global-attendance-card glass-panel">
              <div className="percent-display">
                <h2>{globalPercent.toFixed(1)}%</h2>
                <p>Overall Attendance Rate</p>
              </div>
              <div className="status-notice">
                {globalPercent >= 75 ? (
                  <div className="notice-box text-success">
                    <CheckCircle size={20} />
                    <span>Your academic attendance matches the university requirement (minimum 75%).</span>
                  </div>
                ) : (
                  <div className="notice-box text-danger animate-pulse">
                    <AlertTriangle size={20} />
                    <span>Attendance alert: You are below the 75% examination eligibility criteria!</span>
                  </div>
                )
              }
              </div>
            </div>
          )}

          {/* List of courses */}
          <div className="courses-attendance-list">
            {summary.map((item) => {
              const belowThreshold = item.percentage < 75;
              return (
                <div key={item.courseId} className="course-attendance-row glass-panel">
                  <div className="row-header">
                    <div className="course-identity">
                      <span className="badge badge-info">{item.courseCode}</span>
                      <h3>{item.courseName}</h3>
                    </div>
                    <div className="percentage-badge">
                      <span className={`badge ${belowThreshold ? 'badge-danger' : 'badge-success'}`}>
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Progress bar container */}
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: belowThreshold ? 'var(--danger)' : 'var(--success)',
                      }}
                    ></div>
                  </div>

                  <div className="row-footer">
                    <p>Classes Present: {item.present} &bull; Total Class Sessions: {item.total}</p>
                    {belowThreshold && (
                      <span className="warning-text text-danger">Needs Attendance Attention</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <style>{`
        .attendance-summary-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .attendance-summary-container h1 {
          font-size: 1.5rem;
        }
        .empty-attendance {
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
        .global-attendance-card {
          display: grid;
          grid-template-columns: 1fr 3fr;
          align-items: center;
          padding: 32px;
          margin-bottom: 32px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(168, 85, 247, 0.05));
          gap: 24px;
        }
        .percent-display h2 {
          font-size: 3rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        .percent-display p {
          font-size: 0.9rem;
          color: var(--text-muted);
          margin-top: 4px;
        }
        .notice-box {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 0.95rem;
          font-weight: 500;
        }
        .notice-box.text-success { color: var(--success); }
        .notice-box.text-danger { color: var(--danger); }
        
        .courses-attendance-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .course-attendance-row {
          padding: 24px;
        }
        .row-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .course-identity {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .course-identity h3 {
          font-size: 1.05rem;
        }
        .progress-bar-container {
          width: 100%;
          height: 10px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 9999px;
          overflow: hidden;
          margin-bottom: 12px;
        }
        .progress-bar {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.5s ease-in-out;
        }
        .row-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .warning-text {
          font-weight: 600;
        }
        
        @keyframes pulseGlow {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        .animate-pulse {
          animation: pulseGlow 2s infinite;
        }
        @media (max-width: 768px) {
          .global-attendance-card {
            grid-template-columns: 1fr;
            text-align: center;
          }
          .notice-box {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default AttendanceSummary;
