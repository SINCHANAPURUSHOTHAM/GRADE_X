import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import type { Department } from '../../types';
import { Plus, Trash2, Edit2, Search } from 'lucide-react';

const ManageDepartments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/departments?search=${search}`);
      if (res.data.success) {
        setDepartments(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, [search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) return;

    try {
      if (editingId) {
        // Update
        await api.put(`/departments/${editingId}`, { name, code });
      } else {
        // Create
        await api.post('/departments', { name, code });
      }
      setName('');
      setCode('');
      setEditingId(null);
      setModalOpen(false);
      fetchDepartments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (dept: Department) => {
    setName(dept.name);
    setCode(dept.code);
    setEditingId(dept._id);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this department? This will affect courses linked to it.')) return;
    try {
      await api.delete(`/departments/${id}`);
      fetchDepartments();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="manage-depts-container">
      <div className="section-header">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by code or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setName('');
            setCode('');
            setEditingId(null);
            setModalOpen(true);
          }}
        >
          <Plus size={18} />
          <span>New Department</span>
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
                <th>Code</th>
                <th>Department Name</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                    No departments found.
                  </td>
                </tr>
              ) : (
                departments.map((dept) => (
                  <tr key={dept._id}>
                    <td>
                      <span className="badge badge-info">{dept.code}</span>
                    </td>
                    <td>{dept.name}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button onClick={() => handleEdit(dept)} className="btn-icon">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(dept._id)} className="btn-icon text-danger">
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
            <h3>{editingId ? 'Edit Department' : 'Create New Department'}</h3>
            <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="input-label">Department Code</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. CSE"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 24 }}>
                <label className="input-label">Department Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Computer Science Engineering"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .manage-depts-container {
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
        .search-bar input:focus {
          border-color: var(--primary);
        }
        .btn-icon {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          transition: color var(--transition-fast);
        }
        .btn-icon:hover {
          color: var(--text-primary);
        }
        .btn-icon.text-danger {
          color: var(--danger);
        }
        .btn-icon.text-danger:hover {
          color: #ef4444;
        }
        
        /* Modal Overlay and Window */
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
          width: 440px;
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

export default ManageDepartments;
