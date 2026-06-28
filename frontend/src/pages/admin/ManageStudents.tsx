import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import type { Student, Department, Semester } from '../../types';
import { Plus, Trash2, Edit2, Search } from 'lucide-react';

const ManageStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [currentSemesterId, setCurrentSemesterId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/students?search=${search}`);
      if (res.data.success) {
        setStudents(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const [deptRes, semRes] = await Promise.all([
        api.get('/departments?limit=100'),
        api.get('/semesters?limit=100'),
      ]);
      if (deptRes.data.success) setDepartments(deptRes.data.data);
      if (semRes.data.success) setSemesters(semRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchFilters();
  }, [search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !rollNumber || !departmentId || !currentSemesterId) return;

    try {
      if (editingId) {
        // Update Student
        await api.put(`/students/${editingId}`, {
          name,
          email,
          rollNumber,
          departmentId,
          currentSemesterId,
        });
      } else {
        // Register Student
        await api.post('/students', {
          name,
          email,
          password: password || 'student123',
          rollNumber,
          departmentId,
          currentSemesterId,
        });
      }
      resetForm();
      setModalOpen(false);
      fetchStudents();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed. Check input details.');
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setRollNumber('');
    setDepartmentId('');
    setCurrentSemesterId('');
    setEditingId(null);
  };

  const handleEdit = (stud: Student) => {
    setName(stud.user.name);
    setEmail(stud.user.email);
    setPassword('');
    setRollNumber(stud.rollNumber);
    setDepartmentId(stud.department._id);
    setCurrentSemesterId(stud.currentSemester._id);
    setEditingId(stud._id);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete student record? This will permanently wipe academic history, registrations, marks, and attendance.')) return;
    try {
      await api.delete(`/students/${id}`);
      fetchStudents();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="manage-students-container">
      <div className="section-header">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by roll no, name, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
        >
          <Plus size={18} />
          <span>Add Student</span>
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
                <th>Roll Number</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Semester</th>
                <th>CGPA</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                    No students registered.
                  </td>
                </tr>
              ) : (
                students.map((stud) => (
                  <tr key={stud._id}>
                    <td>
                      <span className="badge badge-info">{stud.rollNumber}</span>
                    </td>
                    <td>{stud.user.name}</td>
                    <td>{stud.user.email}</td>
                    <td>{stud.department.name}</td>
                    <td>{stud.currentSemester.name}</td>
                    <td>
                      <span className="badge badge-success" style={{ fontWeight: 700 }}>
                        {stud.cgpa ? stud.cgpa.toFixed(2) : '0.00'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button onClick={() => handleEdit(stud)} className="btn-icon">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(stud._id)} className="btn-icon text-danger">
                          <Trash2 size={16} />
                        </button>
                      </div>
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
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <h3>{editingId ? 'Edit Student Registry' : 'Add New Student'}</h3>
            <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Student Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. David Lee"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="e.g. d.lee@gradex.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {!editingId && (
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label className="input-label">Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Defaults to student123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Roll Number</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. CSE-2026-001"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Department</label>
                <select
                  className="input-field"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  required
                  style={{ background: '#111827' }}
                >
                  <option value="">Select Department...</option>
                  {departments.map((dept) => (
                    <option key={dept._id} value={dept._id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 24 }}>
                <label className="input-label">Current Semester Context</label>
                <select
                  className="input-field"
                  value={currentSemesterId}
                  onChange={(e) => setCurrentSemesterId(e.target.value)}
                  required
                  style={{ background: '#111827' }}
                >
                  <option value="">Select Semester...</option>
                  {semesters.map((sem) => (
                    <option key={sem._id} value={sem._id}>
                      {sem.name} ({sem.year})
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .manage-students-container {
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
        .btn-icon {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
        }
        .btn-icon.text-danger {
          color: var(--danger);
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
          width: 460px;
          padding: 32px;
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

export default ManageStudents;
