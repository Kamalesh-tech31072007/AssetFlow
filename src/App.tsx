import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';

// Auth Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OtpPage from './pages/OtpPage';

// Layout
import DashboardLayout from './components/layout/DashboardLayout';

// Dashboard Pages
import Dashboard from './pages/dashboard/Dashboard';
import OrganizationSetup from './pages/dashboard/OrganizationSetup';
import AssetDirectory from './pages/dashboard/AssetDirectory';
import RegisterAsset from './pages/dashboard/RegisterAsset';
import AssetDetails from './pages/dashboard/AssetDetails';
import AssetAllocation from './pages/dashboard/AssetAllocation';
import ResourceBooking from './pages/dashboard/ResourceBooking';
import Maintenance from './pages/dashboard/Maintenance';
import Audit from './pages/dashboard/Audit';
import Reports from './pages/dashboard/Reports';
import NotificationsPage from './pages/dashboard/NotificationsPage';
import ActivityLogs from './pages/dashboard/ActivityLogs';
import Profile from './pages/dashboard/Profile';
import Settings from './pages/dashboard/Settings';

// Authentication Guard Component
const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useApp();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Role Access Guard Component
const RoleGuard: React.FC<{ children: React.ReactNode; allowedRoles: string[] }> = ({ children, allowedRoles }) => {
  const { currentUser } = useApp();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(currentUser.role)) {
    // Redirect unauthorized user back to main dashboard
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export const AppContent: React.FC = () => {
  return (
    <HashRouter>
      <Routes>
        {/* Landing and Auth flow */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/otp" element={<OtpPage />} />

        {/* Dashboard Shell layout wrapping sub-routes */}
        <Route
          path="/dashboard"
          element={
            <AuthGuard>
              <DashboardLayout>
                <Dashboard />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        <Route
          path="/dashboard/org-setup"
          element={
            <RoleGuard allowedRoles={['Administrator']}>
              <DashboardLayout>
                <OrganizationSetup />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/assets"
          element={
            <RoleGuard allowedRoles={['Administrator', 'Asset Manager', 'Department Head']}>
              <DashboardLayout>
                <AssetDirectory />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/assets/register"
          element={
            <RoleGuard allowedRoles={['Administrator', 'Asset Manager']}>
              <DashboardLayout>
                <RegisterAsset />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/assets/:id"
          element={
            <RoleGuard allowedRoles={['Administrator', 'Asset Manager', 'Department Head']}>
              <DashboardLayout>
                <AssetDetails />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/allocations"
          element={
            <AuthGuard>
              <DashboardLayout>
                <AssetAllocation />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        <Route
          path="/dashboard/bookings"
          element={
            <AuthGuard>
              <DashboardLayout>
                <ResourceBooking />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        <Route
          path="/dashboard/maintenance"
          element={
            <AuthGuard>
              <DashboardLayout>
                <Maintenance />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        <Route
          path="/dashboard/audit"
          element={
            <RoleGuard allowedRoles={['Administrator']}>
              <DashboardLayout>
                <Audit />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/reports"
          element={
            <RoleGuard allowedRoles={['Administrator', 'Asset Manager']}>
              <DashboardLayout>
                <Reports />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/notifications"
          element={
            <AuthGuard>
              <DashboardLayout>
                <NotificationsPage />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        <Route
          path="/dashboard/activity-logs"
          element={
            <RoleGuard allowedRoles={['Administrator']}>
              <DashboardLayout>
                <ActivityLogs />
              </DashboardLayout>
            </RoleGuard>
          }
        />

        <Route
          path="/dashboard/profile"
          element={
            <AuthGuard>
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        <Route
          path="/dashboard/settings"
          element={
            <AuthGuard>
              <DashboardLayout>
                <Settings />
              </DashboardLayout>
            </AuthGuard>
          }
        />

        {/* Fallback Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;
