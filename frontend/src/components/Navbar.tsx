import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, Calendar, User as UserIcon } from 'lucide-react';
import api from '../services/api';
import type { Semester } from '../types';

interface NavbarProps {
  onMenuClick?: () => void;
  title: string;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick, title }) => {
  const { user } = useAuth();
  const [activeSem, setActiveSem] = useState<Semester | null>(null);

  useEffect(() => {
    const fetchActiveSemester = async () => {
      try {
        const res = await api.get('/semesters');
        if (res.data.success) {
          const active = res.data.data.find((s: Semester) => s.status === 'Active');
          if (active) setActiveSem(active);
        }
      } catch (err) {
        console.error('Error fetching semester context', err);
      }
    };
    if (user) fetchActiveSemester();
  }, [user]);

  return (
    <header className="navbar glass-panel">
      <div className="navbar-left">
        {onMenuClick && (
          <button onClick={onMenuClick} className="btn-mobile-menu">
            <Menu size={24} />
          </button>
        )}
        <h2 className="navbar-title">{title}</h2>
      </div>

      <div className="navbar-right">
        {activeSem && (
          <div className="semester-pill badge badge-success">
            <Calendar size={14} />
            <span>Active Semester: {activeSem.name}</span>
          </div>
        )}
        
        {user && (
          <div className="user-pill">
            <UserIcon size={14} className="pill-icon" />
            <span>{user.email}</span>
          </div>
        )}
      </div>

      <style>{`
        .navbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 32px;
          height: 70px;
          border-radius: 0 !important;
          border-right: none !important;
          border-top: none !important;
          border-left: none !important;
          background: rgba(10, 15, 30, 0.6) !important;
          backdrop-filter: blur(12px);
          position: sticky;
          top: 0;
          z-index: 90;
        }
        .navbar-left {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .btn-mobile-menu {
          background: transparent;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
          display: none;
        }
        .navbar-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        .navbar-right {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .semester-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          font-size: 0.85rem;
        }
        .user-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--glass-border);
          border-radius: 9999px;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .pill-icon {
          color: var(--primary);
        }
        @media (max-width: 768px) {
          .btn-mobile-menu {
            display: block;
          }
          .navbar {
            padding: 16px;
          }
          .user-pill {
            display: none;
          }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
