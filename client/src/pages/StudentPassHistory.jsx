import React, { useState, useEffect } from 'react';
import { studentService } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import PassCard from '../components/PassCard';
import { 
  Printer, 
  RefreshCw, 
  MapPin, 
  Calendar, 
  FileCheck, 
  AlertCircle,
  FileText,
  Upload
} from 'lucide-react';

const StudentPassHistory = () => {
  const toast = useToast();
  const [history, setHistory] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal control states
  const [selectedPass, setSelectedPass] = useState(null);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);
  const [renewTarget, setRenewTarget] = useState(null);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);

  // Renewal Form state
  const [selectedRoute, setSelectedRoute] = useState('');
  const [idProofFile, setIdProofFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [renewing, setRenewing] = useState(false);

  const fetchHistory = async () => {
    try {
      const data = await studentService.getPassHistory();
      if (data.success) {
        setHistory(data.applications);
      }
    } catch (err) {
      console.error(err);
      toast.showError('Failed to retrieve pass applications');
    }
  };

  useEffect(() => {
    const fetchHistoryAndRoutes = async () => {
      setLoading(true);
      await fetchHistory();
      try {
        const routesData = await studentService.getRoutes();
        if (routesData.success) {
          setRoutes(routesData.routes);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistoryAndRoutes();
  }, [toast]);

  const handleViewPass = (pass) => {
    setSelectedPass(pass);
    setIsPassModalOpen(true);
  };

  const handleOpenRenew = (pass) => {
    setRenewTarget(pass);
    setSelectedRoute(pass.selectedRoute?._id || '');
    setIdProofFile(null);
    setFileName('');
    setIsRenewModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.showWarning("ID Proof file size must be less than 5MB");
        return;
      }
      setIdProofFile(file);
      setFileName(file.name);
    }
  };

  const handleRenewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoute) {
      toast.showWarning('Please select a route for renewal');
      return;
    }

    setRenewing(true);
    const formData = new FormData();
    formData.append('selectedRoute', selectedRoute);
    if (idProofFile) {
      formData.append('studentIdProof', idProofFile);
    }

    try {
      const data = await studentService.renewPass(renewTarget._id, formData);
      if (data.success) {
        toast.showSuccess('Renewal application submitted successfully!');
        setIsRenewModalOpen(false);
        fetchHistory(); // Refresh history
      } else {
        toast.showError(data.message || 'Renewal failed');
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || 'Server error during renewal');
    } finally {
      setRenewing(false);
    }
  };

  const isExpired = (expiryDate) => {
    return expiryDate && new Date(expiryDate) < new Date();
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Pass Logs & History</h1>
        <p style={styles.subtitle}>Audit history of your applications, digital card access, and renewal triggers.</p>
      </header>

      {loading ? (
        <div style={styles.loader}>Consulting records...</div>
      ) : history.length === 0 ? (
        <div style={styles.empty} className="glass-panel">
          <FileText size={36} color="#64748b" />
          <h3>No Application Logs</h3>
          <p>You have not submitted any pass applications yet.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper} className="glass-panel">
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Date Applied</th>
                <th style={styles.th}>Bus Route</th>
                <th style={styles.th}>Pass Code</th>
                <th style={styles.th}>Valid Until</th>
                <th style={styles.th}>Approval Status</th>
                <th style={styles.th}>Remarks</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.map((app) => {
                const expired = isExpired(app.expiryDate);
                return (
                  <tr key={app._id} style={styles.tr}>
                    <td style={styles.td}>
                      {new Date(app.applicationDate).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td style={styles.td}>
                      <strong style={{ color: '#fff' }}>{app.selectedRoute?.routeNumber}</strong>
                      <span style={styles.routeDetailsText}>
                        {app.selectedRoute?.source} ➔ {app.selectedRoute?.destination}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {app.passNumber ? (
                        <span style={styles.passCodeBadge}>{app.passNumber}</span>
                      ) : (
                        <span style={{ color: '#64748b' }}>N/A</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      {app.expiryDate ? (
                        <span style={expired ? styles.expiredDate : styles.activeDate}>
                          {new Date(app.expiryDate).toLocaleDateString()}
                          {expired && ' (Expired)'}
                        </span>
                      ) : (
                        <span style={{ color: '#64748b' }}>N/A</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <span className={`badge badge-${expired ? 'rejected' : app.status}`}>
                        {expired ? 'Expired' : app.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <span style={styles.remarksText} title={app.remarks}>
                        {app.remarks || <span style={{ color: '#64748b' }}>None</span>}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actionCell}>
                        {app.status === 'approved' && !expired && (
                          <button
                            onClick={() => handleViewPass(app)}
                            className="btn btn-secondary"
                            style={styles.actionBtn}
                            title="Print digital card"
                          >
                            <Printer size={14} /> View Card
                          </button>
                        )}
                        {(expired || app.status === 'rejected') && (
                          <button
                            onClick={() => handleOpenRenew(app)}
                            className="btn btn-primary"
                            style={{ ...styles.actionBtn, backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', border: '1px solid rgba(99, 102, 241, 0.3)' }}
                          >
                            <RefreshCw size={14} /> Renew Pass
                          </button>
                        )}
                        {app.status === 'pending' && (
                          <span style={{ color: '#64748b', fontSize: '0.8rem', fontStyle: 'italic' }}>Reviewing...</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* View Pass Modal */}
      <Modal
        isOpen={isPassModalOpen}
        onClose={() => setIsPassModalOpen(false)}
        title="Official Transport Bus Pass"
      >
        {selectedPass && (
          <div style={styles.modalPassWrapper}>
            <PassCard pass={selectedPass} />
          </div>
        )}
      </Modal>

      {/* Renew Pass Modal */}
      <Modal
        isOpen={isRenewModalOpen}
        onClose={() => setIsRenewModalOpen(false)}
        title="Renew Bus Pass Application"
      >
        <form onSubmit={handleRenewSubmit} style={styles.renewForm}>
          <div style={styles.renewNotice}>
            <AlertCircle size={16} color="#f59e0b" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.8rem', color: '#f59e0b' }}>
              Renewing resets the application status to <strong>Pending</strong>. Previous pass numbers are cleared until new admin approval.
            </span>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="renewRoute">Select Route</label>
            <div style={styles.inputWrapper}>
              <MapPin size={16} color="#64748b" style={styles.inputIcon} />
              <select
                id="renewRoute"
                value={selectedRoute}
                onChange={(e) => setSelectedRoute(e.target.value)}
                required
                className="input-field"
                style={styles.selectInput}
              >
                {routes.map((route) => (
                  <option key={route._id} value={route._id}>
                    {route.routeNumber} ({route.source} ➔ {route.destination})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={styles.renewUpload}>
            <label className="input-label">Student ID Proof (Optional)</label>
            <p style={styles.uploadSub}>Leave blank to reuse the previous registrar ID document.</p>
            <div style={styles.uploadDrop}>
              <Upload size={24} color="#a855f7" />
              <input
                type="file"
                id="renewProof"
                accept="image/*,application/pdf"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <label htmlFor="renewProof" className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', cursor: 'pointer' }}>
                Upload New File
              </label>
              {fileName && <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '700' }}>Selected: {fileName}</span>}
            </div>
          </div>

          <div style={styles.formActions}>
            <button type="button" onClick={() => setIsRenewModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={renewing} className="btn btn-primary">
              {renewing ? 'Submitting...' : 'Apply Renewal'}
            </button>
          </div>
        </form>
      </Modal>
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
  routeDetailsText: {
    display: 'block',
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '2px'
  },
  passCodeBadge: {
    fontFamily: 'monospace',
    color: '#6366f1',
    fontWeight: '700',
    fontSize: '0.85rem',
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid rgba(99, 102, 241, 0.15)'
  },
  activeDate: {
    color: '#94a3b8'
  },
  expiredDate: {
    color: '#ef4444',
    fontWeight: '600'
  },
  remarksText: {
    display: 'block',
    maxWidth: '180px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: '0.8rem'
  },
  actionCell: {
    display: 'flex',
    gap: '8px'
  },
  actionBtn: {
    padding: '6px 12px',
    fontSize: '0.75rem',
    borderRadius: '6px'
  },
  modalPassWrapper: {
    display: 'flex',
    justifyContent: 'center',
    width: '100%'
  },
  renewForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  renewNotice: {
    display: 'flex',
    gap: '10px',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    border: '1px solid rgba(245, 158, 11, 0.15)',
    padding: '12px 16px',
    borderRadius: '8px',
    alignItems: 'center'
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  inputIcon: {
    position: 'absolute',
    left: '16px',
    pointerEvents: 'none'
  },
  selectInput: {
    paddingLeft: '44px',
    appearance: 'none',
    cursor: 'pointer'
  },
  renewUpload: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  uploadSub: {
    fontSize: '0.75rem',
    color: '#64748b'
  },
  uploadDrop: {
    border: '1px dashed var(--border-color)',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: 'rgba(0,0,0,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    gap: '10px',
    textAlign: 'center'
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px'
  }
};

export default StudentPassHistory;
