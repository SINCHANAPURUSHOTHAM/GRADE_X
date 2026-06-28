import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Users,
  Calendar,
  Award,
  FileText,
  Bell,
  LogOut,
  CheckSquare,
  Building
} from 'lucide-react';

interface SidebarProps {
  onCloseMobile?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onCloseMobile }) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (onCloseMobile) onCloseMobile();
  };

  const adminLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/departments', label: 'Departments', icon: <Building size={20} /> },
    { to: '/semesters', label: 'Semesters', icon: <Calendar size={20} /> },
    { to: '/faculty', label: 'Faculty', icon: <Users size={20} /> },
    { to: '/students', label: 'Students', icon: <GraduationCap size={20} /> },
    { to: '/courses', label: 'Courses', icon: <BookOpen size={20} /> },
  ];

  const facultyLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/attendance', label: 'Record Attendance', icon: <CheckSquare size={20} /> },
    { to: '/marks', label: 'Marks Sheet', icon: <Award size={20} /> },
  ];

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/academics', label: 'Academic Record', icon: <FileText size={20} /> },
    { to: '/attendance-summary', label: 'Attendance', icon: <CheckSquare size={20} /> },
    { to: '/notifications', label: 'Notifications', icon: <Bell size={20} />, count: unreadCount },
  ];

  const links =
    user.role === 'Admin'
      ? adminLinks
      : user.role === 'Faculty'
      ? facultyLinks
      : studentLinks;

  const linkStyle = ({ isActive }: { isActive: boolean }) =>
    `sidebar-link ${isActive ? 'active' : ''}`;

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-brand">
        <GraduationCap className="brand-logo" size={32} />
        <span className="brand-text">GRADEX</span>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">{user.name.charAt(0)}</div>
        <div className="user-info">
          <p className="user-name">{user.name}</p>
          <span className="user-role badge badge-info">{user.role}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={linkStyle}
            onClick={onCloseMobile}
            end={link.to === '/dashboard'}
          >
            <span className="link-icon">{link.icon}</span>
            <span className="link-label">{link.label}</span>
            {link.count !== undefined && link.count > 0 && (
              <span className="link-badge">{link.count}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="btn-logout">
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>

      <style>{`
        .sidebar {
          display: flex;
          flex-direction: column;
          height: 100vh;
          width: 240px;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 100;
          border-radius: 0 !important;
          border-left: none !important;
          border-top: none !important;
          border-bottom: none !important;
          background: rgba(10, 15, 30, 0.8) !important;
        }
        .sidebar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 24px;
          border-bottom: 1px solid var(--glass-border);
        }
        .brand-logo {
          color: var(--primary);
          filter: drop-shadow(0 0 8px var(--primary));
        }
        .brand-text {
          font-size: 1.5rem;
          font-weight: 800;
          letter-spacing: 0.05em;
          background: linear-gradient(135deg, var(--text-primary), var(--primary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          border-bottom: 1px solid var(--glass-border);
        }
        .user-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.2rem;
          color: white;
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.2);
        }
        .user-info {
          overflow: hidden;
        }
        .user-name {
          font-size: 0.95rem;
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .user-role {
          font-size: 0.7rem;
          padding: 2px 8px;
          margin-top: 4px;
        }
        .sidebar-nav {
          flex: 1;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          overflow-y: auto;
        }
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          transition: all var(--transition-fast);
        }
        .sidebar-link:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.03);
          transform: translateX(4px);
        }
        .sidebar-link.active {
          color: white;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.25);
        }
        .link-icon {
          display: flex;
          align-items: center;
        }
        .link-badge {
          margin-left: auto;
          background: var(--danger);
          color: white;
          font-size: 0.7rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 9999px;
        }
        .sidebar-footer {
          padding: 24px 16px;
          border-top: 1px solid var(--glass-border);
        }
        .btn-logout {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: var(--radius-sm);
          color: var(--danger);
          background: transparent;
          border: 1px solid rgba(239, 68, 68, 0.15);
          font-family: var(--font-family);
          font-weight: 500;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        .btn-logout:hover {
          background: var(--danger);
          color: white;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.2);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
