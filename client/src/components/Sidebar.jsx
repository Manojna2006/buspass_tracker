import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  User, 
  Map, 
  FileText, 
  Clock, 
  Users, 
  FileCheck, 
  X 
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  if (!user) return null;

  const getActiveStyle = ({ isActive }) => ({
    ...styles.link,
    ...(isActive ? styles.activeLink : {})
  });

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && <div onClick={onClose} style={styles.overlay} className="no-print" />}

      <aside 
        style={{
          ...styles.sidebar,
          left: isOpen ? '0' : '-280px'
        }}
        className="no-print"
      >
        <div style={styles.sidebarHeader}>
          <h3 style={styles.menuTitle}>Navigation Portal</h3>
          <button onClick={onClose} style={styles.closeBtn} aria-label="Close Navigation Sidebar">
            <X size={20} />
          </button>
        </div>

        <nav style={styles.navLinks}>
          {user.role === 'admin' ? (
            // Admin Links
            <>
              <NavLink to="/admin/dashboard" onClick={onClose} style={getActiveStyle}>
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
              
              <NavLink to="/admin/routes" onClick={onClose} style={getActiveStyle}>
                <Map size={18} />
                <span>Route Management</span>
              </NavLink>
              
              <NavLink to="/admin/applications" onClick={onClose} style={getActiveStyle}>
                <FileCheck size={18} />
                <span>Applications</span>
              </NavLink>
              
              <NavLink to="/admin/students" onClick={onClose} style={getActiveStyle}>
                <Users size={18} />
                <span>Student Directory</span>
              </NavLink>
            </>
          ) : (
            // Student Links
            <>
              <NavLink to="/student/dashboard" onClick={onClose} style={getActiveStyle}>
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>

              <NavLink to="/student/profile" onClick={onClose} style={getActiveStyle}>
                <User size={18} />
                <span>My Profile</span>
              </NavLink>

              <NavLink to="/student/routes" onClick={onClose} style={getActiveStyle}>
                <Map size={18} />
                <span>Bus Routes</span>
              </NavLink>

              <NavLink to="/student/apply" onClick={onClose} style={getActiveStyle}>
                <FileText size={18} />
                <span>Apply For Pass</span>
              </NavLink>

              <NavLink to="/student/history" onClick={onClose} style={getActiveStyle}>
                <Clock size={18} />
                <span>Pass History & Print</span>
              </NavLink>
            </>
          )}
        </nav>
      </aside>
    </>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(4px)',
    zIndex: 90,
    display: 'block'
  },
  sidebar: {
    position: 'fixed',
    top: '70px',
    bottom: 0,
    width: '260px',
    backgroundColor: '#12141f',
    borderRight: '1px solid rgba(255, 255, 255, 0.08)',
    padding: '24px 16px',
    zIndex: 95,
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    transition: 'left 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  sidebarHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '12px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
  },
  menuTitle: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.08em'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '4px',
    borderRadius: '4px',
    transition: 'color 0.2s ease'
  },
  navLinks: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '12px 16px',
    borderRadius: '8px',
    color: '#94a3b8',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '600',
    transition: 'all 0.25s ease'
  },
  activeLink: {
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    color: '#f8fafc',
    borderLeft: '4px solid #6366f1'
  }
};

export default Sidebar;
