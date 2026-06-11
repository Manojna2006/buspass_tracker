import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Map, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  XCircle,
  TrendingUp,
  FileCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const toast = useToast();
  const [stats, setStats] = useState(null);
  const [recentApps, setRecentApps] = useState([]);
  const [routeDistribution, setRouteDistribution] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const data = await adminService.getDashboardStats();
        if (data.success) {
          setStats(data.stats);
          setRecentApps(data.recentApplications);
          setRouteDistribution(data.routeDistribution);
        }
      } catch (err) {
        console.error(err);
        toast.showError('Failed to fetch dashboard metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, [toast]);

  // Find max count to scale SVG bar charts
  const maxRouteCount = routeDistribution.reduce((max, item) => item.count > max ? item.count : max, 1);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Admin Dashboard</h1>
        <p style={styles.subtitle}>Overview of student registries, pending approvals, and route schedules.</p>
      </header>

      {loading ? (
        <div style={styles.loader}>Aggregating administration logs...</div>
      ) : (
        <div style={styles.content}>
          {/* Stats Cards */}
          <div style={styles.statsGrid}>
            <div style={{ ...styles.statsCard, borderLeft: '4px solid #3b82f6' }} className="glass-panel">
              <div style={styles.statsIconWrapper}><Users size={20} color="#3b82f6" /></div>
              <div>
                <span style={styles.statsLabel}>Total Students</span>
                <h3 style={styles.statsValue}>{stats?.totalStudents || 0}</h3>
              </div>
            </div>

            <div style={{ ...styles.statsCard, borderLeft: '4px solid #6366f1' }} className="glass-panel">
              <div style={styles.statsIconWrapper}><Map size={20} color="#6366f1" /></div>
              <div>
                <span style={styles.statsLabel}>Total Routes</span>
                <h3 style={styles.statsValue}>{stats?.totalRoutes || 0}</h3>
              </div>
            </div>

            <div style={{ ...styles.statsCard, borderLeft: '4px solid #f59e0b' }} className="glass-panel">
              <div style={styles.statsIconWrapper}><Clock size={20} color="#f59e0b" /></div>
              <div>
                <span style={styles.statsLabel}>Pending Applications</span>
                <h3 style={styles.statsValue}>{stats?.pendingApplications || 0}</h3>
              </div>
            </div>

            <div style={{ ...styles.statsCard, borderLeft: '4px solid #10b981' }} className="glass-panel">
              <div style={styles.statsIconWrapper}><CheckCircle2 size={20} color="#10b981" /></div>
              <div>
                <span style={styles.statsLabel}>Approved Active Passes</span>
                <h3 style={styles.statsValue}>{stats?.approvedPasses || 0}</h3>
              </div>
            </div>
          </div>

          <div style={styles.detailsGrid}>
            {/* Recent Applications Table */}
            <div style={styles.tableCard} className="glass-panel">
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}>Pending/Recent Applications</h3>
                <Link to="/admin/applications" style={styles.headerLink}>
                  View All <ArrowRight size={14} />
                </Link>
              </div>

              {recentApps.length === 0 ? (
                <div style={styles.emptyTable}>No recent applications.</div>
              ) : (
                <div style={styles.list}>
                  {recentApps.map((app) => (
                    <div key={app._id} style={styles.appRow}>
                      <div style={styles.studentMeta}>
                        <div style={styles.avatarMiniFallback}>
                          {app.studentId?.fullName?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{app.studentId?.fullName || 'Deleted Student'}</strong>
                          <span style={styles.rollMini}>{app.studentId?.rollNumber || 'No Roll'}</span>
                        </div>
                      </div>

                      <div style={styles.routeMeta}>
                        <span style={styles.routeNumLabel}>{app.selectedRoute?.routeNumber}</span>
                        <span style={styles.routeSourceDest}>{app.selectedRoute?.source} to {app.selectedRoute?.destination}</span>
                      </div>

                      <div style={styles.statusMeta}>
                        <span className={`badge badge-${app.status}`}>{app.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* SVG Visual Analytical Charts Card */}
            <div style={styles.analyticsCard} className="glass-panel">
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}>Active Passes Per Route</h3>
                <TrendingUp size={18} color="#a855f7" />
              </div>

              {routeDistribution.length === 0 ? (
                <div style={styles.emptyAnalytics}>No active pass distribution data available.</div>
              ) : (
                <div style={styles.chartWrapper}>
                  {routeDistribution.map((item, index) => {
                    const widthPercent = Math.max(10, (item.count / maxRouteCount) * 100);
                    return (
                      <div key={index} style={styles.chartRow}>
                        <div style={styles.chartLabelRow}>
                          <span style={styles.chartRouteNum}>{item.routeNumber}</span>
                          <span style={styles.chartCountVal}>{item.count} Passes</span>
                        </div>
                        <div style={styles.barTrack}>
                          <div
                            style={{
                              ...styles.barFill,
                              width: `${widthPercent}%`
                            }}
                          />
                        </div>
                        <span style={styles.chartRouteDetails}>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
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
    fontSize: '2rem',
    fontWeight: '800'
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '0.95rem',
    marginTop: '4px'
  },
  loader: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: '60px 0'
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '24px'
  },
  statsCard: {
    padding: '24px',
    display: 'flex',
    alignItems: 'center',
    gap: '18px'
  },
  statsIconWrapper: {
    width: '46px',
    height: '46px',
    borderRadius: '12px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border-color)',
    flexShrink: 0
  },
  statsLabel: {
    display: 'block',
    fontSize: '0.8rem',
    color: '#64748b',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  statsValue: {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: '#fff',
    lineHeight: '1.2'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '32px'
  },
  tableCard: {
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px'
  },
  panelTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#fff'
  },
  headerLink: {
    color: '#6366f1',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: '700',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px'
  },
  emptyTable: {
    textAlign: 'center',
    color: '#64748b',
    padding: '40px 0',
    fontSize: '0.9rem'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  appRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: '14px',
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    flexWrap: 'wrap',
    gap: '12px'
  },
  studentMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  avatarMiniFallback: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'rgba(99,102,241,0.1)',
    color: '#6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '0.85rem'
  },
  rollMini: {
    display: 'block',
    fontSize: '0.75rem',
    color: '#64748b'
  },
  routeMeta: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    lineHeight: '1.2'
  },
  routeNumLabel: {
    fontSize: '0.8rem',
    fontWeight: '800',
    color: '#6366f1',
    backgroundColor: 'rgba(99,102,241,0.08)',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  routeSourceDest: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '4px'
  },
  analyticsCard: {
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  emptyAnalytics: {
    textAlign: 'center',
    color: '#64748b',
    padding: '40px 0',
    fontSize: '0.9rem'
  },
  chartWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px'
  },
  chartRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  chartLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem'
  },
  chartRouteNum: {
    color: '#fff',
    fontWeight: '700'
  },
  chartCountVal: {
    color: '#10b981',
    fontWeight: '700'
  },
  barTrack: {
    height: '8px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: '4px',
    overflow: 'hidden',
    width: '100%'
  },
  barFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1 0%, #a855f7 100%)',
    borderRadius: '4px',
    transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  chartRouteDetails: {
    fontSize: '0.75rem',
    color: '#64748b'
  }
};

export default AdminDashboard;
