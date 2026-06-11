import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bus, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <header style={styles.header} className="no-print">
      <div style={styles.leftContainer}>
        {user && (
          <button onClick={onToggleSidebar} style={styles.menuBtn} aria-label="Toggle Navigation Sidebar">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        )}
        <Link to="/" style={styles.logoLink}>
          <div style={styles.logoWrapper}>
            <Bus size={24} color="#6366f1" />
            <span style={styles.logoText}>Campus<span style={{ color: '#a855f7' }}>Pass</span></span>
          </div>
        </Link>
      </div>

      <nav style={styles.nav}>
        <Link to="/about" style={styles.navLink}>About</Link>
        <Link to="/contact" style={styles.navLink}>Contact</Link>
        
        {user ? (
          <div style={styles.profileSection}>
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user.fullName}</span>
              <span style={styles.userRole}>
                {user.role === 'admin' ? (
                  <span style={styles.adminBadge}>
                    <Shield size={10} style={{ marginRight: 2 }} /> Admin
                  </span>
                ) : 'Student'}
              </span>
            </div>
            {user.profilePhoto ? (
              <img
                src={user.profilePhoto.startsWith('/uploads') ? user.profilePhoto : `http://localhost:5000${user.profilePhoto}`}
                alt="Profile"
                style={styles.avatar}
              />
            ) : (
              <div style={styles.avatarFallback}>
                <UserIcon size={18} />
              </div>
            )}
            <button onClick={logout} style={styles.logoutBtn} title="Log Out">
              <LogOut size={18} />
            </button>
          </div>
        ) : (
          <div style={styles.authLinks}>
            <Link to="/login" style={styles.loginLink}>Log In</Link>
            <Link to="/register" style={styles.registerLink}>Register</Link>
          </div>
        )}
      </nav>
    </header>
  );
};

const styles = {
  header: {
    height: '70px',
    backgroundColor: 'rgba(10, 11, 16, 0.75)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 24px',
    position: 'sticky',
    top: 0,
    zIndex: 100
  },
  leftContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  menuBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    transition: 'all 0.2s ease'
  },
  logoLink: {
    textDecoration: 'none'
  },
  logoWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  logoText: {
    fontFamily: 'var(--font-heading)',
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: '-0.03em'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px'
  },
  navLink: {
    color: '#94a3b8',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
    transition: 'color 0.2s ease'
  },
  profileSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
    paddingLeft: '24px'
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    lineHeight: '1.2'
  },
  userName: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#f8fafc'
  },
  userRole: {
    fontSize: '0.75rem',
    color: '#94a3b8'
  },
  adminBadge: {
    color: '#a855f7',
    display: 'inline-flex',
    alignItems: 'center',
    fontWeight: '700'
  },
  avatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid #6366f1'
  },
  avatarFallback: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    color: '#6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #6366f1'
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '8px',
    borderRadius: '8px',
    transition: 'all 0.2s ease',
    backgroundColor: 'rgba(239, 68, 68, 0.08)'
  },
  authLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  loginLink: {
    color: '#f8fafc',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500'
  },
  registerLink: {
    backgroundColor: '#6366f1',
    color: '#fff',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
    padding: '8px 18px',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.25)',
    transition: 'all 0.2s ease'
  }
};

export default Navbar;
