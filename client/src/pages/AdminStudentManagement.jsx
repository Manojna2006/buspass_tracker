import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Search, User, Mail, Phone, ShieldAlert, Bus } from 'lucide-react';

const AdminStudentManagement = () => {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await adminService.getStudents(searchQuery);
      if (data.success) {
        setStudents(data.students);
      }
    } catch (err) {
      console.error(err);
      toast.showError('Failed to load student records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [toast]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchStudents();
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Student Directory</h1>
        <p style={styles.subtitle}>Audit registered student profiles, verify phone records, and inspect active pass bindings.</p>
      </header>

      {/* Search form */}
      <div style={styles.searchBar} className="glass-panel">
        <Search size={18} color="#64748b" />
        <form onSubmit={handleSearchSubmit} style={{ width: '100%', display: 'flex', gap: '12px' }}>
          <input
            type="text"
            placeholder="Search student profile by name, email, roll number, department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          <button type="submit" className="btn btn-secondary" style={styles.searchBtn}>
            Query
          </button>
        </form>
      </div>

      {loading ? (
        <div style={styles.loader}>Searching student database...</div>
      ) : students.length === 0 ? (
        <div style={styles.empty} className="glass-panel">
          <User size={36} color="#64748b" />
          <h3>No Student Records</h3>
          <p>No student accounts match your filter details.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper} className="glass-panel">
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Student Profile</th>
                <th style={styles.th}>Roll Number</th>
                <th style={styles.th}>Academic Details</th>
                <th style={styles.th}>Contact Info</th>
                <th style={styles.th}>Active Pass Binding</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.studentCell}>
                      {student.profilePhoto ? (
                        <img
                          src={student.profilePhoto.startsWith('/uploads') ? student.profilePhoto : `http://localhost:5000${student.profilePhoto}`}
                          alt={student.fullName}
                          style={styles.avatarMini}
                        />
                      ) : (
                        <div style={styles.avatarMiniFallback}>
                          {student.fullName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <strong style={{ color: '#fff', fontSize: '0.9rem' }}>{student.fullName}</strong>
                        <span style={styles.emailText}><Mail size={10} style={{ marginRight: 2 }} /> {student.email}</span>
                      </div>
                    </div>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.rollBadge}>{student.rollNumber || 'N/A'}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ color: '#fff', fontWeight: '500' }}>{student.department || 'N/A'}</span>
                    <span style={styles.subtext}>{student.year ? `${student.year} Year` : 'N/A'}</span>
                  </td>
                  <td style={styles.td}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={12} color="#64748b" />
                      {student.phoneNumber || 'N/A'}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {student.activePass ? (
                      <div style={styles.passDetails}>
                        <div style={styles.passCodeRow}>
                          <Bus size={12} color="#6366f1" />
                          <span style={styles.passCodeText}>{student.activePass.passNumber}</span>
                        </div>
                        <span style={styles.passRouteText}>
                          Route {student.activePass.selectedRoute?.routeNumber} ({student.activePass.remainingDays} days left)
                        </span>
                      </div>
                    ) : (
                      <span style={styles.noPassText}>
                        <ShieldAlert size={12} style={{ marginRight: 4 }} /> No Active Pass
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 20px',
    marginBottom: '32px'
  },
  searchInput: {
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#fff',
    width: '100%',
    fontFamily: 'var(--font-body)',
    fontSize: '0.95rem'
  },
  searchBtn: {
    padding: '6px 16px',
    fontSize: '0.8rem'
  },
  loader: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: '60px 0'
  },
  empty: {
    padding: '60px 40px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px'
  },
  tableWrapper: {
    overflowX: 'auto',
    width: '100%'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  tableHeaderRow: {
    borderBottom: '1px solid var(--border-color)',
    backgroundColor: 'rgba(255,255,255,0.01)'
  },
  th: {
    padding: '16px 20px',
    fontSize: '0.75rem',
    fontWeight: '800',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  tr: {
    borderBottom: '1px solid var(--border-color)',
    transition: 'background-color 0.2s ease',
    ':hover': {
      backgroundColor: 'rgba(255,255,255,0.01)'
    }
  },
  td: {
    padding: '18px 20px',
    fontSize: '0.875rem',
    color: '#94a3b8',
    verticalAlign: 'middle'
  },
  studentCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  avatarMini: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid rgba(255, 255, 255, 0.1)'
  },
  avatarMiniFallback: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    color: '#6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '0.95rem'
  },
  emailText: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '2px'
  },
  rollBadge: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    color: '#94a3b8',
    padding: '3px 8px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    border: '1px solid rgba(255,255,255,0.04)',
    fontFamily: 'monospace'
  },
  subtext: {
    display: 'block',
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '2px'
  },
  passDetails: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.2'
  },
  passCodeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  passCodeText: {
    fontFamily: 'monospace',
    fontWeight: '700',
    color: '#6366f1',
    fontSize: '0.85rem'
  },
  passRouteText: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '4px'
  },
  noPassText: {
    color: '#e11d48',
    backgroundColor: 'rgba(225, 29, 72, 0.08)',
    border: '1px solid rgba(225, 29, 72, 0.15)',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '700',
    display: 'inline-flex',
    alignItems: 'center'
  }
};

export default AdminStudentManagement;
