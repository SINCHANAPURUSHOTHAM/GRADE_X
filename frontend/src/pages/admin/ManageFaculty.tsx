import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import type { Faculty, Department } from '../../types';
import { Plus, Trash2, Edit2, Search, Mail, UserPlus } from 'lucide-react';

const ManageFaculty: React.FC = () => {
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [designation, setDesignation] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchFaculty = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/faculty?search=${search}`);
      if (res.data.success) {
        setFaculties(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments?limit=100');
      if (res.data.success) {
        setDepartments(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchFaculty();
    fetchDepartments();
  }, [search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !employeeId || !departmentId || !designation) return;

    try {
      if (editingId) {
        // Update Faculty
        await api.put(`/faculty/${editingId}`, {
          name,
          email,
          employeeId,
          departmentId,
          designation,
        });
      } else {
        // Register Faculty
        await api.post('/faculty', {
          name,
          email,
          password: password || 'faculty123', // fallback default
          employeeId,
          departmentId,
          designation,
        });
      }
      resetForm();
      setModalOpen(false);
      fetchFaculty();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Action failed. Check fields.');
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setEmployeeId('');
    setDepartmentId('');
    setDesignation('');
    setEditingId(null);
  };

  const handleEdit = (fac: Faculty) => {
    setName(fac.user.name);
    setEmail(fac.user.email);
    setPassword(''); // don't fill password
    setEmployeeId(fac.employeeId);
    setDepartmentId(fac.department._id);
    setDesignation(fac.designation);
    setEditingId(fac._id);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this faculty instructor account? All linked course assignments will lose their instructor.')) return;
    try {
      await api.delete(`/faculty/${id}`);
      fetchFaculty();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="manage-faculty-container">
      <div className="section-header">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by ID, name, email..."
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
          <span>Add Faculty</span>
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
                <th>Employee ID</th>
                <th>Instructor Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {faculties.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                    No faculty instructors found.
                  </td>
                </tr>
              ) : (
                faculties.map((fac) => (
                  <tr key={fac._id}>
                    <td>
                      <span className="badge badge-info">{fac.employeeId}</span>
                    </td>
                    <td>{fac.user.name}</td>
                    <td>{fac.user.email}</td>
                    <td>{fac.department.name}</td>
                    <td>{fac.designation}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button onClick={() => handleEdit(fac)} className="btn-icon">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(fac._id)} className="btn-icon text-danger">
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
            <h3>{editingId ? 'Edit Faculty Instructor' : 'Add Faculty Instructor'}</h3>
            <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Dr. John Smith"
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
                  placeholder="e.g. j.smith@gradex.edu"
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
                    placeholder="Defaults to faculty123"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              )}

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Employee ID</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. EMP-CSE-001"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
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
                <label className="input-label">Designation</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Professor & Head"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  required
                />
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
        .manage-faculty-container {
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

export default ManageFaculty;
