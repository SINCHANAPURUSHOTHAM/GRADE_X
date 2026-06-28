import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import type { Semester, GradingRule } from '../../types';
import { Plus, ToggleLeft, ToggleRight, CheckCircle, Search, Edit2 } from 'lucide-react';

const ManageSemesters: React.FC = () => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'grading'>('details');

  // Local grading scale copy for editing
  const [rules, setRules] = useState<GradingRule[]>([
    { grade: 'O', minMarks: 90, maxMarks: 100, gradePoints: 10 },
    { grade: 'A+', minMarks: 80, maxMarks: 89.99, gradePoints: 9 },
    { grade: 'A', minMarks: 70, maxMarks: 79.99, gradePoints: 8 },
    { grade: 'B+', minMarks: 60, maxMarks: 69.99, gradePoints: 7 },
    { grade: 'B', minMarks: 50, maxMarks: 59.99, gradePoints: 6 },
    { grade: 'C', minMarks: 45, maxMarks: 49.99, gradePoints: 5 },
    { grade: 'P', minMarks: 40, maxMarks: 44.99, gradePoints: 4 },
    { grade: 'F', minMarks: 0, maxMarks: 39.99, gradePoints: 0 },
  ]);

  const fetchSemesters = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/semesters?search=${search}`);
      if (res.data.success) {
        setSemesters(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters();
  }, [search]);

  const handleActivate = async (id: string) => {
    try {
      const res = await api.put(`/semesters/${id}/activate`);
      if (res.data.success) {
        fetchSemesters();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRuleChange = (idx: number, field: keyof GradingRule, val: any) => {
    const updated = [...rules];
    if (field === 'grade') {
      updated[idx].grade = val as string;
    } else {
      updated[idx][field] = Number(val);
    }
    setRules(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !year) return;

    try {
      await api.post('/semesters', {
        name,
        year,
        gradingRules: rules,
      });
      setName('');
      setYear(new Date().getFullYear());
      setModalOpen(false);
      fetchSemesters();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="manage-sems-container">
      <div className="section-header">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search semesters..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={18} />
          <span>New Semester</span>
        </button>
      </div>

      {loading ? (
        <div className="spinner-container">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="table-container glass-panel">
          <table className="table-premium">
            <thead>
              <tr>
                <th>Year</th>
                <th>Semester Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {semesters.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                    No semesters created.
                  </td>
                </tr>
              ) : (
                semesters.map((sem) => (
                  <tr key={sem._id}>
                    <td>{sem.year}</td>
                    <td>{sem.name}</td>
                    <td>
                      <span className={`badge ${sem.status === 'Active' ? 'badge-success' : 'badge-warning'}`}>
                        {sem.status}
                      </span>
                    </td>
                    <td>
                      {sem.status === 'Inactive' ? (
                        <button
                          onClick={() => handleActivate(sem._id)}
                          className="btn-activate-link"
                          title="Set as Active Semester"
                        >
                          <ToggleLeft size={28} className="toggle-icon text-muted" />
                          <span>Activate</span>
                        </button>
                      ) : (
                        <div className="active-sem-marker">
                          <ToggleRight size={28} className="toggle-icon text-success" />
                          <span>Active</span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Dialog */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content glass-panel modal-wide" onClick={(e) => e.stopPropagation()}>
            <h3>Configure New Semester</h3>
            
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                Semester Details
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'grading' ? 'active' : ''}`}
                onClick={() => setActiveTab('grading')}
              >
                Grading Rules
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {activeTab === 'details' ? (
                <div className="tab-pane">
                  <div className="form-group" style={{ marginBottom: 16 }}>
                    <label className="input-label">Semester Name</label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. Spring 2026"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 24 }}>
                    <label className="input-label">Calendar Year</label>
                    <input
                      type="number"
                      className="input-field"
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>
              ) : (
                <div className="tab-pane grading-rules-editor">
                  <p className="description">Adjust min/max boundary scores for standard letter grades.</p>
                  <div className="rules-grid">
                    <div className="rule-row headers">
                      <span>Grade</span>
                      <span>Min Score</span>
                      <span>Max Score</span>
                      <span>Points</span>
                    </div>
                    {rules.map((rule, idx) => (
                      <div className="rule-row" key={idx}>
                        <span className="badge badge-info">{rule.grade}</span>
                        <input
                          type="number"
                          step="0.01"
                          className="input-field rule-input"
                          value={rule.minMarks}
                          onChange={(e) => handleRuleChange(idx, 'minMarks', e.target.value)}
                        />
                        <input
                          type="number"
                          step="0.01"
                          className="input-field rule-input"
                          value={rule.maxMarks}
                          onChange={(e) => handleRuleChange(idx, 'maxMarks', e.target.value)}
                        />
                        <span className="points-label">{rule.gradePoints}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="modal-actions" style={{ marginTop: 24 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Semester
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .manage-sems-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }
        .search-bar {
          position: relative;
          display: flex;
          align-items: center;
          width: 320px;
        }
        .search-icon {
          position: absolute;
          left: 14px;
          color: var(--text-dim);
        }
        .search-bar input {
          width: 100%;
          padding: 10px 16px 10px 42px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          outline: none;
        }
        
        .btn-activate-link, .active-sem-marker {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-weight: 500;
          cursor: pointer;
          font-family: var(--font-family);
        }
        
        .active-sem-marker {
          color: var(--success);
          cursor: default;
        }
        
        /* Modal Tabs */
        .tabs {
          display: flex;
          border-bottom: 1px solid var(--glass-border);
          margin-top: 20px;
          margin-bottom: 20px;
          gap: 16px;
        }
        .tab-btn {
          padding: 8px 16px;
          background: transparent;
          border: none;
          border-bottom: 2px solid transparent;
          color: var(--text-muted);
          font-family: var(--font-family);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .tab-btn:hover {
          color: var(--text-primary);
        }
        .tab-btn.active {
          color: var(--primary);
          border-color: var(--primary);
        }
        
        .modal-wide {
          width: 500px;
        }
        
        .grading-rules-editor .description {
          font-size: 0.85rem;
          margin-bottom: 16px;
        }
        .rules-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
          max-height: 280px;
          overflow-y: auto;
          padding-right: 8px;
        }
        .rule-row {
          display: grid;
          grid-template-columns: 60px 1fr 1fr 60px;
          align-items: center;
          gap: 12px;
        }
        .rule-row.headers {
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
          color: var(--text-muted);
          border-bottom: 1px solid var(--glass-border);
          padding-bottom: 6px;
        }
        .rule-input {
          padding: 6px 12px;
          font-size: 0.85rem;
          text-align: center;
        }
        .points-label {
          text-align: center;
          font-weight: 600;
          color: var(--text-primary);
        }
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(6px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .modal-content {
          background: rgba(13, 18, 30, 0.9) !important;
        }
        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
      `}</style>
    </div>
  );
};

export default ManageSemesters;
