import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import type { Course, Department, Semester, Faculty } from '../../types';
import { Plus, Trash2, Edit2, Search } from 'lucide-react';

const ManageCourses: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form Fields
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [credits, setCredits] = useState<number>(4);
  const [departmentId, setDepartmentId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/courses?search=${search}`);
      if (res.data.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilters = async () => {
    try {
      const [deptRes, semRes, facRes] = await Promise.all([
        api.get('/departments?limit=100'),
        api.get('/semesters?limit=100'),
        api.get('/faculty?limit=100'),
      ]);
      if (deptRes.data.success) setDepartments(deptRes.data.data);
      if (semRes.data.success) setSemesters(semRes.data.data);
      if (facRes.data.success) setFaculties(facRes.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCourses();
    fetchFilters();
  }, [search]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name || !credits || !departmentId || !semesterId) return;

    try {
      const body = {
        code,
        name,
        credits,
        departmentId,
        semesterId,
        facultyId: facultyId || null, // handle unassigned courses
      };

      if (editingId) {
        await api.put(`/courses/${editingId}`, body);
      } else {
        await api.post('/courses', body);
      }
      resetForm();
      setModalOpen(false);
      fetchCourses();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to complete course action.');
    }
  };

  const resetForm = () => {
    setCode('');
    setName('');
    setCredits(4);
    setDepartmentId('');
    setSemesterId('');
    setFacultyId('');
    setEditingId(null);
  };

  const handleEdit = (course: Course) => {
    setCode(course.code);
    setName(course.name);
    setCredits(course.credits);
    setDepartmentId(course.department._id);
    setSemesterId(course.semester._id);
    setFacultyId(course.faculty?._id || '');
    setEditingId(course._id);
    setModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this course? This will remove all associated marks and registrations.')) return;
    try {
      await api.delete(`/courses/${id}`);
      fetchCourses();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="manage-courses-container">
      <div className="section-header">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by code or title..."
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
          <span>New Course</span>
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
                <th>Course Name</th>
                <th>Credits</th>
                <th>Department</th>
                <th>Semester</th>
                <th>Assigned Instructor</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-dim)' }}>
                    No courses available.
                  </td>
                </tr>
              ) : (
                courses.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <span className="badge badge-info">{c.code}</span>
                    </td>
                    <td>{c.name}</td>
                    <td>
                      <span className="badge badge-success">{c.credits} Credits</span>
                    </td>
                    <td>{c.department.name}</td>
                    <td>{c.semester.name}</td>
                    <td>{c.faculty ? c.faculty.user.name : <em style={{ color: 'var(--text-dim)' }}>Unassigned</em>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button onClick={() => handleEdit(c)} className="btn-icon">
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(c._id)} className="btn-icon text-danger">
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
            <h3>{editingId ? 'Edit Course Settings' : 'Create Course'}</h3>
            <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Course Code</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. CS101"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Course Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Data Structures and Algorithms"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Credits</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  className="input-field"
                  value={credits}
                  onChange={(e) => setCredits(Number(e.target.value))}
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

              <div className="form-group" style={{ marginBottom: 12 }}>
                <label className="input-label">Semester</label>
                <select
                  className="input-field"
                  value={semesterId}
                  onChange={(e) => setSemesterId(e.target.value)}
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

              <div className="form-group" style={{ marginBottom: 24 }}>
                <label className="input-label">Assign Faculty (Optional)</label>
                <select
                  className="input-field"
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  style={{ background: '#111827' }}
                >
                  <option value="">Unassigned</option>
                  {faculties.map((fac) => (
                    <option key={fac._id} value={fac._id}>
                      {fac.user.name} ({fac.employeeId})
                    </option>
                  ))}
                </select>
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
        .manage-courses-container {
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

export default ManageCourses;
