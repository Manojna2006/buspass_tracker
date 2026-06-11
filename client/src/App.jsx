import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import StudentProfile from './pages/StudentProfile';
import StudentRoutes from './pages/StudentRoutes';
import StudentApplyPass from './pages/StudentApplyPass';
import StudentPassHistory from './pages/StudentPassHistory';
import AdminDashboard from './pages/AdminDashboard';
import AdminRouteManagement from './pages/AdminRouteManagement';
import AdminApplicationManagement from './pages/AdminApplicationManagement';
import AdminStudentManagement from './pages/AdminStudentManagement';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Route Protection Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={styles.centerLoader}>Checking authentication...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect unauthorized roles to their respective dashboards or home
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }

  return children;
};

// Public Route Guard (Redirects away from Login/Register if already logged in)
const PublicRouteGuard = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={styles.centerLoader}>Checking session...</div>;
  }

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/student/dashboard'} replace />;
  }

  return children;
};

function App() {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div style={styles.appLayout}>
      <Navbar onToggleSidebar={toggleSidebar} />
      
      <div style={styles.mainLayout}>
        <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
        
        <main 
          style={{
            ...styles.mainContent,
            marginLeft: user ? '260px' : '0',
            width: user ? 'calc(100% - 260px)' : '100%'
          }}
          className="main-viewport-pane"
        >
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            
            {/* Auth Guards */}
            <Route path="/login" element={
              <PublicRouteGuard>
                <Login />
              </PublicRouteGuard>
            } />
            <Route path="/register" element={
              <PublicRouteGuard>
                <Register />
              </PublicRouteGuard>
            } />

            {/* Student Protected Routes */}
            <Route path="/student/dashboard" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="/student/profile" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentProfile />
              </ProtectedRoute>
            } />
            <Route path="/student/routes" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentRoutes />
              </ProtectedRoute>
            } />
            <Route path="/student/apply" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentApplyPass />
              </ProtectedRoute>
            } />
            <Route path="/student/history" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentPassHistory />
              </ProtectedRoute>
            } />

            {/* Admin Protected Routes */}
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/routes" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminRouteManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/applications" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminApplicationManagement />
              </ProtectedRoute>
            } />
            <Route path="/admin/students" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminStudentManagement />
              </ProtectedRoute>
            } />

            {/* Catch All Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

const styles = {
  appLayout: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: 'var(--bg-primary)'
  },
  mainLayout: {
    display: 'flex',
    flex: 1,
    position: 'relative'
  },
  mainContent: {
    flexGrow: 1,
    padding: '20px 0',
    transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    minHeight: 'calc(100vh - 70px)'
  },
  centerLoader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100vh',
    backgroundColor: '#0a0b10',
    color: '#94a3b8',
    fontFamily: 'var(--font-heading)',
    fontSize: '1.2rem',
    fontWeight: '700'
  }
};

export default App;
