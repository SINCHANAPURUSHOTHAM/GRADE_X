import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles?: ('Admin' | 'Faculty' | 'Student')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="route-guard-loading">
        <div className="spinner"></div>
        <style>{`
          .route-guard-loading {
            display: flex;
            height: 100vh;
            align-items: center;
            justify-content: center;
            background: var(--bg-obsidian);
          }
        `}</style>
      </div>
    );
  }

  // 1. Not logged in -> redirect to login
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // 2. Role not authorized -> redirect to dashboard main (role dashboard)
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
