import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Building, Users, GraduationCap, BookOpen, Calendar, HelpCircle } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    departments: 0,
    faculty: 0,
    students: 0,
    courses: 0,
    semesters: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Call listing APIs with limit=1 to read 'total' field
        const [depts, facs, studs, crs, sems] = await Promise.all([
          api.get('/departments?limit=1'),
          api.get('/faculty?limit=1'),
          api.get('/students?limit=1'),
          api.get('/courses?limit=1'),
          api.get('/semesters?limit=1'),
        ]);

        setStats({
          departments: depts.data.total || 0,
          faculty: facs.data.total || 0,
          students: studs.data.total || 0,
          courses: crs.data.total || 0,
          semesters: sems.data.total || 0,
        });
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cardItems = [
    {
      title: 'Departments',
      value: stats.departments,
      icon: <Building size={28} />,
      color: 'hsl(190, 90%, 50%)',
      path: '/departments',
    },
    {
      title: 'Semesters',
      value: stats.semesters,
      icon: <Calendar size={28} />,
      color: 'hsl(142, 70%, 45%)',
      path: '/semesters',
    },
    {
      title: 'Faculty Instructors',
      value: stats.faculty,
      icon: <Users size={28} />,
      color: 'hsl(280, 80%, 60%)',
      path: '/faculty',
    },
    {
      title: 'Students Registered',
      value: stats.students,
      icon: <GraduationCap size={28} />,
      color: 'var(--primary)',
      path: '/students',
    },
    {
      title: 'Courses Offered',
      value: stats.courses,
      icon: <BookOpen size={28} />,
      color: 'hsl(37, 90%, 50%)',
      path: '/courses',
    },
  ];

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-container">
      <div className="welcome-banner glass-panel">
        <h1>Welcome Back, Administrator</h1>
        <p>Manage courses, configure active semesters, record faculty staff, and oversee student enrollments.</p>
      </div>

      <div className="card-grid">
        {cardItems.map((item) => (
          <div
            key={item.title}
            className="stat-card glass-panel glass-panel-interactive"
            onClick={() => navigate(item.path)}
            style={{ '--accent-color': item.color } as React.CSSProperties}
          >
            <div className="stat-icon-wrapper" style={{ backgroundColor: `rgba(${item.color === 'var(--primary)' ? '99,102,241' : '255,255,255'}, 0.05)`, color: item.color }}>
              {item.icon}
            </div>
            <div className="stat-details">
              <h3>{item.value}</h3>
              <p>{item.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-actions glass-panel">
        <h2>Quick Operations Panel</h2>
        <div className="actions-grid">
          <button className="btn btn-primary" onClick={() => navigate('/students?add=true')}>
            Add New Student
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/faculty?add=true')}>
            Add New Faculty
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/courses?add=true')}>
            Create Course
          </button>
          <button className="btn btn-secondary" onClick={() => navigate('/semesters?add=true')}>
            Configure Semester
          </button>
        </div>
      </div>

      <style>{`
        .welcome-banner {
          padding: 24px 32px;
          margin-bottom: 32px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.05), rgba(168, 85, 247, 0.05));
        }
        .welcome-banner h1 {
          font-size: 1.75rem;
          margin-bottom: 8px;
          background: linear-gradient(135deg, white, var(--primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .stat-card {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 24px;
          cursor: pointer;
        }
        .stat-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 56px;
          height: 56px;
          border-radius: var(--radius-sm);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .stat-details h3 {
          font-size: 1.85rem;
          font-weight: 800;
          color: var(--text-primary);
          line-height: 1.1;
        }
        .stat-details p {
          font-size: 0.9rem;
          color: var(--text-muted);
          margin-top: 4px;
        }
        .admin-actions {
          padding: 24px 32px;
        }
        .admin-actions h2 {
          font-size: 1.25rem;
          margin-bottom: 20px;
        }
        .actions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 16px;
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
