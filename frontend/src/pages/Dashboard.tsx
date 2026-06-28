import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import FacultyDashboard from './faculty/FacultyDashboard';
import StudentDashboard from './student/StudentDashboard';

const Dashboard: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case 'Admin':
      return <AdminDashboard />;
    case 'Faculty':
      return <FacultyDashboard />;
    case 'Student':
      return <StudentDashboard />;
    default:
      return (
        <div style={{ padding: 40, textAlign: 'center' }}>
          <h2>Invalid User Role</h2>
          <p>Please contact evaluation branch support.</p>
        </div>
      );
  }
};

export default Dashboard;
