import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import PassCard from '../components/PassCard';
import { 
  Bus, 
  Clock, 
  FileText, 
  User, 
  AlertCircle, 
  CheckCircle, 
  XCircle 
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await studentService.getPassHistory();
        if (data.success) {
          setHistory(data.applications);
        }
      } catch (error) {
        console.error(error);
        toast.showError('Failed to fetch pass applications');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, [toast]);

  // Find active approved pass
  const activePass = history.find(app => 
    app.status === 'approved' && new Date(app.expiryDate) > new Date()
  );

  // Find pending application
  const pendingApplication = history.find(app => app.status === 'pending');

  // Find most recent pass application (regardless of status) for status display
  const latestApplication = history[0];

  return (
    <div style={styles.container}>
      <header style={styles.header} className="no-print">
        <h1 style={styles.title}>Student Dashboard</h1>
        <p style={styles.subtitle}>Welcome back, {user?.fullName}. Here is your transit status.</p>
      </header>

      {loading ? (
        <div style={styles.loader} className="no-print">Loading transit logs...</div>
      ) : (
        <div style={styles.dashboardGrid}>
          {/* Quick Stats Panel */}
          <div style={styles.leftCol} className="no-print">
            <div style={styles.profileSummary} className="glass-panel">
              <div style={styles.avatarSection}>
                {user?.profilePhoto ? (
                  <img
                    src={user.profilePhoto.startsWith('/uploads') ? user.profilePhoto : `http://localhost:5000${user.profilePhoto}`}
                    alt="Profile"
                    style={styles.profileImg}
                  />
                ) : (
                  <div style={styles.avatarFallback}><User size={36} /></div>
                )}
                <h3 style={styles.profileName}>{user?.fullName}</h3>
                <span style={styles.profileRoll}>{user?.rollNumber || 'No Roll Number'}</span>
              </div>
              
              <div style={styles.profileInfoList}>
                <div style={styles.profileInfoItem}>
                  <strong>Dept:</strong> <span>{user?.department || 'N/A'}</span>
                </div>
                <div style={styles.profileInfoItem}>
                  <strong>Year:</strong> <span>{user?.year || '1st'} Year</span>
                </div>
              </div>
            </div>

            {/* Quick Actions Card */}
            <div style={styles.actionsCard} className="glass-panel">
              <h3 style={styles.cardHeader}>Quick Actions</h3>
              <div style={styles.actionButtons}>
                <Link
                  to="/student/apply"
                  className={`btn ${activePass || pendingApplication ? 'btn-secondary' : 'btn-primary'}`}
                  style={styles.actionBtn}
                  onClick={(e) => {
                    if (activePass || pendingApplication) {
                      e.preventDefault();
                      toast.showInfo('You already have an active pass or a pending application');
                    }
                  }}
                >
                  <FileText size={16} /> Apply New Pass
                </Link>
                <Link to="/student/profile" className="btn btn-secondary" style={styles.actionBtn}>
                  <User size={16} /> Edit Profile
                </Link>
                <Link to="/student/routes" className="btn btn-secondary" style={styles.actionBtn}>
                  <Bus size={16} /> Look up Timings
                </Link>
              </div>
            </div>
          </div>

          {/* Core Status / Pass display */}
          <div style={styles.rightCol}>
            {activePass ? (
              <div style={styles.activePassSection}>
                <div style={styles.statusBannerSuccess} className="glass-panel no-print">
                  <CheckCircle size={24} color="#10b981" />
                  <div>
                    <h3 style={styles.bannerTitle}>Active Bus Pass Approved</h3>
                    <p style={styles.bannerDesc}>
                      Your pass number is <strong>{activePass.passNumber}</strong>. 
                      You have <strong>{activePass.remainingDays} days</strong> of validity remaining.
                    </p>
                  </div>
                </div>
                
                {/* Print layout card */}
                <PassCard pass={activePass} currentUser={user} />
              </div>
            ) : pendingApplication ? (
              <div style={styles.statusBannerPending} className="glass-panel">
                <Clock size={28} color="#f59e0b" style={{ flexShrink: 0 }} />
                <div>
                  <h3 style={styles.bannerTitle}>Pass Application Pending</h3>
                  <p style={styles.bannerDesc}>
                    You submitted an application on {new Date(pendingApplication.applicationDate).toLocaleDateString()}. 
                    Administrators are currently reviewing your documents.
                  </p>
                  <div style={styles.appPreviewRow}>
                    <span><strong>Requested Route:</strong> {pendingApplication.selectedRoute?.routeNumber} ({pendingApplication.selectedRoute?.source} to {pendingApplication.selectedRoute?.destination})</span>
                  </div>
                </div>
              </div>
            ) : latestApplication && latestApplication.status === 'rejected' ? (
              <div style={styles.statusBannerRejected} className="glass-panel">
                <XCircle size={28} color="#ef4444" style={{ flexShrink: 0 }} />
                <div>
                  <h3 style={styles.bannerTitle}>Pass Application Rejected</h3>
                  <p style={styles.bannerDesc}>
                    Your application submitted on {new Date(latestApplication.applicationDate).toLocaleDateString()} was rejected by administration.
                  </p>
                  {latestApplication.remarks && (
                    <div style={styles.remarksBox}>
                      <strong>Remarks: </strong> {latestApplication.remarks}
                    </div>
                  )}
                  <Link to="/student/apply" className="btn btn-primary" style={{ marginTop: '14px', padding: '8px 18px', fontSize: '0.85rem' }}>
                    Re-Apply for Bus Pass
                  </Link>
                </div>
              </div>
            ) : (
              <div style={styles.noPassBox} className="glass-panel">
                <AlertCircle size={40} color="#64748b" />
                <h3 style={styles.noPassTitle}>No Active Bus Pass</h3>
                <p style={styles.noPassText}>
                  You do not have any active approved bus passes or pending requests. 
                  Apply for a pass to access university bus services.
                </p>
                <Link to="/student/apply" className="btn btn-primary" style={{ marginTop: '8px' }}>
                  Apply For Pass
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '32px 24px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  header: {
    marginBottom: '32px'
  },
  title: {
    fontSize: '2.2rem',
    fontWeight: '800'
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '1rem',
    marginTop: '4px'
  },
  loader: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: '60px 0'
  },
  dashboardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '32px',
    alignItems: 'flex-start'
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    maxWidth: '350px',
    width: '100%',
    margin: '0 auto'
  },
  profileSummary: {
    padding: '28px',
    textAlign: 'center'
  },
  avatarSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '20px'
  },
  profileImg: {
    width: '90px',
    height: '90px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid #6366f1'
  },
  avatarFallback: {
    width: '90px',
    height: '90px',
    borderRadius: '50%',
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    color: '#6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '3px solid #6366f1'
  },
  profileName: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: '#fff'
  },
  profileRoll: {
    fontSize: '0.8rem',
    color: '#64748b',
    fontWeight: '600'
  },
  profileInfoList: {
    paddingTop: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    fontSize: '0.9rem',
    textAlign: 'left'
  },
  profileInfoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    color: '#94a3b8'
  },
  actionsCard: {
    padding: '24px'
  },
  cardHeader: {
    fontSize: '1rem',
    color: '#fff',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '10px',
    marginBottom: '16px'
  },
  actionButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  actionBtn: {
    width: '100%',
    padding: '10px 16px',
    fontSize: '0.85rem',
    justifyContent: 'flex-start'
  },
  rightCol: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  activePassSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    alignItems: 'center',
    width: '100%'
  },
  statusBannerSuccess: {
    padding: '20px',
    display: 'flex',
    gap: '16px',
    alignItems: 'center',
    borderLeft: '4px solid #10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    width: '100%',
    maxWidth: '520px'
  },
  bannerTitle: {
    fontSize: '1rem',
    color: '#fff'
  },
  bannerDesc: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    marginTop: '2px'
  },
  statusBannerPending: {
    padding: '24px',
    display: 'flex',
    gap: '18px',
    borderLeft: '4px solid #f59e0b',
    backgroundColor: 'rgba(245, 158, 11, 0.05)'
  },
  appPreviewRow: {
    marginTop: '12px',
    fontSize: '0.85rem',
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: '10px 14px',
    borderRadius: '6px',
    color: '#94a3b8',
    display: 'inline-block'
  },
  statusBannerRejected: {
    padding: '24px',
    display: 'flex',
    gap: '18px',
    borderLeft: '4px solid #ef4444',
    backgroundColor: 'rgba(239, 68, 68, 0.05)'
  },
  remarksBox: {
    marginTop: '12px',
    fontSize: '0.85rem',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    padding: '12px',
    borderRadius: '6px',
    color: '#fca5a5',
    border: '1px solid rgba(239,68,68,0.15)'
  },
  noPassBox: {
    padding: '60px 40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px'
  },
  noPassTitle: {
    fontSize: '1.25rem',
    color: '#fff'
  },
  noPassText: {
    color: '#94a3b8',
    fontSize: '0.95rem',
    maxWidth: '450px',
    lineHeight: '1.5'
  }
};

export default StudentDashboard;
