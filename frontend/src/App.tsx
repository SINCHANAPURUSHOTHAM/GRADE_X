import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

// Admin Pages
import ManageDepartments from './pages/admin/ManageDepartments';
import ManageSemesters from './pages/admin/ManageSemesters';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageStudents from './pages/admin/ManageStudents';
import ManageCourses from './pages/admin/ManageCourses';

// Faculty Pages
import RecordAttendance from './pages/faculty/RecordAttendance';
import EnterMarks from './pages/faculty/EnterMarks';

// Student Pages
import AcademicRecords from './pages/student/AcademicRecords';
import AttendanceSummary from './pages/student/AttendanceSummary';
import Notifications from './pages/student/Notifications';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Role-Based Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              {/* Default redirect to role dashboard */}
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />

              {/* Admin Only Routes */}
              <Route
                path="departments"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <ManageDepartments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="semesters"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <ManageSemesters />
                  </ProtectedRoute>
                }
              />
              <Route
                path="faculty"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <ManageFaculty />
                  </ProtectedRoute>
                }
              />
              <Route
                path="students"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <ManageStudents />
                  </ProtectedRoute>
                }
              />
              <Route
                path="courses"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <ManageCourses />
                  </ProtectedRoute>
                }
              />

              {/* Faculty Only Routes */}
              <Route
                path="attendance"
                element={
                  <ProtectedRoute allowedRoles={['Faculty', 'Admin']}>
                    <RecordAttendance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="marks"
                element={
                  <ProtectedRoute allowedRoles={['Faculty', 'Admin']}>
                    <EnterMarks />
                  </ProtectedRoute>
                }
              />

              {/* Student Only Routes */}
              <Route
                path="academics"
                element={
                  <ProtectedRoute allowedRoles={['Student']}>
                    <AcademicRecords />
                  </ProtectedRoute>
                }
              />
              <Route
                path="attendance-summary"
                element={
                  <ProtectedRoute allowedRoles={['Student']}>
                    <AttendanceSummary />
                  </ProtectedRoute>
                }
              />
              <Route
                path="notifications"
                element={
                  <ProtectedRoute allowedRoles={['Student']}>
                    <Notifications />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback Catch-All */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
