/**
 * App.js - Root application component
 * Handles routing, auth protection, and global providers
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import InterviewSetupPage from './pages/InterviewSetupPage';
import InterviewPage from './pages/InterviewPage';
import ResultPage from './pages/ResultPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';

// Components
import Navbar from './components/ui/Navbar';
import LoadingScreen from './components/ui/LoadingScreen';

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Public Route (redirect authenticated users away from auth pages)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
};

// Layout wrapper with navbar
const AppLayout = ({ children, showNav = true }) => (
  <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
    {showNav && <Navbar />}
    <main style={{ flex: 1 }}>{children}</main>
  </div>
);

const AppRoutes = () => {
  const { loading } = useAuth();
  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<AppLayout showNav={false}><LandingPage /></AppLayout>} />
      <Route path="/login" element={<PublicRoute><AppLayout showNav={false}><LoginPage /></AppLayout></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><AppLayout showNav={false}><RegisterPage /></AppLayout></PublicRoute>} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<ProtectedRoute><AppLayout><DashboardPage /></AppLayout></ProtectedRoute>} />
      <Route path="/interview/setup" element={<ProtectedRoute><AppLayout><InterviewSetupPage /></AppLayout></ProtectedRoute>} />
      <Route path="/interview/:id" element={<ProtectedRoute><AppLayout showNav={false}><InterviewPage /></AppLayout></ProtectedRoute>} />
      <Route path="/result/:id" element={<ProtectedRoute><AppLayout><ResultPage /></AppLayout></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><AppLayout><HistoryPage /></AppLayout></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfilePage /></AppLayout></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => (
  <AuthProvider>
    <Router>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#0f0f1e',
            color: '#e8e8f4',
            border: '1px solid rgba(124, 106, 247, 0.3)',
            borderRadius: '12px',
            fontFamily: "'DM Sans', sans-serif",
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#6af7b9', secondary: '#0f0f1e' },
          },
          error: {
            iconTheme: { primary: '#f76a7c', secondary: '#0f0f1e' },
          },
        }}
      />
    </Router>
  </AuthProvider>
);

export default App;
