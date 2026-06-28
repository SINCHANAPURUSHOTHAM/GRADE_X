import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const DashboardLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="layout-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Derive page titles based on routes
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/departments')) return 'Department Directory';
    if (path.includes('/semesters')) return 'Semester Controls';
    if (path.includes('/faculty')) return 'Faculty Management';
    if (path.includes('/students')) return 'Student Registry';
    if (path.includes('/courses')) return 'Course Catalog';
    if (path.includes('/attendance')) return 'Class Attendance Registry';
    if (path.includes('/marks')) return 'Marks Ledger';
    if (path.includes('/academics')) return 'Academic Performance';
    if (path.includes('/attendance-summary')) return 'Attendance Ledger';
    if (path.includes('/notifications')) return 'Campus Notifications';
    return `${user.role} Dashboard`;
  };

  return (
    <div className="layout-wrapper">
      {/* Desktop Sidebar */}
      <div className="desktop-sidebar-container">
        <Sidebar />
      </div>

      {/* Mobile Drawer Sidebar Overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)}>
          <div className="mobile-sidebar-container" onClick={(e) => e.stopPropagation()}>
            <Sidebar onCloseMobile={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="main-viewport">
        <Navbar title={getPageTitle()} onMenuClick={() => setMobileOpen(!mobileOpen)} />
        <main className="content-container fade-in">
          <Outlet />
        </main>
      </div>

      <style>{`
        .layout-loading {
          display: flex;
          height: 100vh;
          align-items: center;
          justify-content: center;
          background: var(--bg-obsidian);
        }
        .layout-wrapper {
          display: grid;
          grid-template-columns: 240px 1fr;
          min-height: 100vh;
        }
        .desktop-sidebar-container {
          display: block;
        }
        .main-viewport {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          overflow-y: auto;
          margin-left: 240px;
        }
        .content-container {
          flex: 1;
          padding: 32px;
        }
        
        /* Mobile Sidebar Overlay styles */
        .sidebar-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 200;
          display: flex;
        }
        .mobile-sidebar-container {
          width: 240px;
          height: 100%;
          animation: slideRight 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards;
        }
        
        @keyframes slideRight {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }

        @media (max-width: 768px) {
          .layout-wrapper {
            grid-template-columns: 1fr;
          }
          .desktop-sidebar-container {
            display: none;
          }
          .main-viewport {
            margin-left: 0;
          }
          .content-container {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
