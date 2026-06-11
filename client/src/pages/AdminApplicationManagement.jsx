import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { 
  Check, 
  X, 
  Search, 
  FileText, 
  Download, 
  Eye,
  AlertCircle 
} from 'lucide-react';

const AdminApplicationManagement = () => {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals Control
  const [selectedApp, setSelectedApp] = useState(null);
  const [isApproveOpen, setIsApproveOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [isProofOpen, setIsProofOpen] = useState(false);

  // Form States
  const [remarks, setRemarks] = useState('');
  const [actioning, setActioning] = useState(false);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await adminService.getApplications(statusFilter, searchQuery);
      if (data.success) {
        setApplications(data.applications);
      }
    } catch (err) {
      console.error(err);
      toast.showError('Failed to fetch pass applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter, toast]);

  const handleSearchClick = (e) => {
    e.preventDefault();
    fetchApplications();
  };

  const handleOpenApprove = (app) => {
    setSelectedApp(app);
    setRemarks('Approved by administrator');
    setIsApproveOpen(true);
  };

  const handleOpenReject = (app) => {
    setSelectedApp(app);
    setRemarks('');
    setIsRejectOpen(true);
  };

  const handleOpenProof = (app) => {
    setSelectedApp(app);
    setIsProofOpen(true);
  };

  const handleApproveSubmit = async (e) => {
    e.preventDefault();
    setActioning(true);
    try {
      const data = await adminService.approveApplication(selectedApp._id, remarks);
      if (data.success) {
        toast.showSuccess(`Application for ${selectedApp.studentId?.fullName} approved!`);
        setIsApproveOpen(false);
        fetchApplications();
      } else {
        toast.showError(data.message || 'Approval failed');
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || 'Server error during approval');
    } finally {
      setActioning(false);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!remarks.trim()) {
      toast.showWarning('Please enter rejection remarks');
      return;
    }

    setActioning(true);
    try {
      const data = await adminService.rejectApplication(selectedApp._id, remarks);
      if (data.success) {
        toast.showSuccess(`Application for ${selectedApp.studentId?.fullName} rejected.`);
        setIsRejectOpen(false);
        fetchApplications();
      } else {
        toast.showError(data.message || 'Rejection failed');
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || 'Server error during rejection');
    } finally {
      setActioning(false);
    }
  };

  // CSV Exporter
  const exportToCSV = () => {
    if (applications.length === 0) {
      toast.showWarning('No data available to export');
      return;
    }

    // Header structure
    const headers = [
      'Application Date',
      'Student Name',
      'Roll Number',
      'Department',
      'Year',
      'Phone Number',
      'Email',
      'Route Number',
      'Route Path',
      'Pass Number',
      'Status',
      'Expiry Date',
      'Remarks'
    ];

    const rows = applications.map(app => {
      const student = app.studentId || {};
      const route = app.selectedRoute || {};
      const appDate = new Date(app.applicationDate).toLocaleDateString();
      const expiry = app.expiryDate ? new Date(app.expiryDate).toLocaleDateString() : 'N/A';
      const routePath = `${route.source} -> ${route.destination}`;

      return [
        `"${appDate}"`,
        `"${student.fullName || ''}"`,
        `"${student.rollNumber || ''}"`,
        `"${student.department || ''}"`,
        `"${student.year || ''}"`,
        `"${student.phoneNumber || ''}"`,
        `"${student.email || ''}"`,
        `"${route.routeNumber || ''}"`,
        `"${routePath}"`,
        `"${app.passNumber || 'N/A'}"`,
        `"${app.status}"`,
        `"${expiry}"`,
        `"${app.remarks || ''}"`
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bus_pass_applications_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.showSuccess('CSV Export downloaded successfully');
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Pass Applications Desk</h1>
          <p style={styles.subtitle}>Review uploads, verify student credentials, approve passes and export logs.</p>
        </div>
        <button onClick={exportToCSV} className="btn btn-secondary" style={styles.exportBtn}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div style={styles.controlsRow} className="glass-panel">
        <div style={styles.filters}>
          <button 
            onClick={() => setStatusFilter('all')} 
            style={{ ...styles.filterTab, ...(statusFilter === 'all' ? styles.activeFilterTab : {}) }}
          >
            All
          </button>
          <button 
            onClick={() => setStatusFilter('pending')} 
            style={{ ...styles.filterTab, ...(statusFilter === 'pending' ? styles.activeFilterTab : {}) }}
          >
            Pending
          </button>
          <button 
            onClick={() => setStatusFilter('approved')} 
            style={{ ...styles.filterTab, ...(statusFilter === 'approved' ? styles.activeFilterTab : {}) }}
          >
            Approved
          </button>
          <button 
            onClick={() => setStatusFilter('rejected')} 
            style={{ ...styles.filterTab, ...(statusFilter === 'rejected' ? styles.activeFilterTab : {}) }}
          >
            Rejected
          </button>
        </div>

        <form onSubmit={handleSearchClick} style={styles.searchForm}>
          <Search size={18} color="#64748b" style={{ marginLeft: 16 }} />
          <input
            type="text"
            placeholder="Search student, roll number, pass number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          <button type="submit" className="btn btn-secondary" style={styles.searchBtn}>
            Query
          </button>
        </form>
      </div>

      {/* Applications list */}
      {loading ? (
        <div style={styles.loader}>Searching application registry...</div>
      ) : applications.length === 0 ? (
        <div style={styles.empty} className="glass-panel">
          <FileText size={36} color="#64748b" />
          <h3>No Applications Found</h3>
          <p>No applications match your status filters or search term.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper} className="glass-panel">
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Student Name</th>
                <th style={styles.th}>Roll Number</th>
                <th style={styles.th}>Requested Route</th>
                <th style={styles.th}>Date Applied</th>
                <th style={styles.th}>Pass Code</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>ID Verification</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id} style={styles.tr}>
                  <td style={styles.td}>
                    <div style={styles.studentMeta}>
                      <span style={{ color: '#fff', fontWeight: '700' }}>{app.studentId?.fullName}</span>
                      <span style={styles.studentSubInfo}>{app.studentId?.department} ({app.studentId?.year} Year)</span>
                    </div>
                  </td>
                  <td style={styles.td}><span style={styles.rollBadge}>{app.studentId?.rollNumber}</span></td>
                  <td style={styles.td}>
                    <div style={styles.routeMeta}>
                      <strong style={{ color: '#6366f1' }}>{app.selectedRoute?.routeNumber}</strong>
                      <span style={styles.routeSourceDest}>{app.selectedRoute?.source} ➔ {app.selectedRoute?.destination}</span>
                    </div>
                  </td>
                  <td style={styles.td}>
                    {new Date(app.applicationDate).toLocaleDateString()}
                  </td>
                  <td style={styles.td}>
                    {app.passNumber ? (
                      <span style={styles.passCodeBadge}>{app.passNumber}</span>
                    ) : (
                      <span style={{ color: '#64748b' }}>N/A</span>
                    )}
                  </td>
                  <td style={styles.td}>
                    <span className={`badge badge-${app.status}`}>{app.status}</span>
                  </td>
                  <td style={styles.td}>
                    <button 
                      onClick={() => handleOpenProof(app)}
                      style={styles.viewProofBtn}
                      title="Inspect ID proof document"
                    >
                      <Eye size={12} /> View Doc
                    </button>
                  </td>
                  <td style={styles.td}>
                    {app.status === 'pending' ? (
                      <div style={styles.actionCellButtons}>
                        <button
                          onClick={() => handleOpenApprove(app)}
                          style={styles.approveBtn}
                          title="Approve pass"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          onClick={() => handleOpenReject(app)}
                          style={styles.rejectBtn}
                          title="Reject pass"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <span style={styles.actionCellDisabled}>Reviewed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Documents Modal */}
      <Modal
        isOpen={isProofOpen}
        onClose={() => setIsProofOpen(false)}
        title={`Registrar ID Verification`}
      >
        {selectedApp && (
          <div style={styles.proofModalContent}>
            <div style={styles.proofNotice}>
              <AlertCircle size={16} color="#6366f1" />
              <span>Verify that Student Name: <strong>{selectedApp.studentId?.fullName}</strong> and Roll: <strong>{selectedApp.studentId?.rollNumber}</strong> match this document.</span>
            </div>

            <div style={styles.docWrapper}>
              {selectedApp.studentIdProof.toLowerCase().endsWith('.pdf') ? (
                <div style={styles.pdfFallback}>
                  <FileText size={48} color="#a855f7" />
                  <h4>PDF Verification Document</h4>
                  <p>Web browsers cannot display embedded PDFs inside overlays reliably.</p>
                  <a
                    href={selectedApp.studentIdProof.startsWith('/uploads') ? selectedApp.studentIdProof : `http://localhost:5000${selectedApp.studentIdProof}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                    style={{ marginTop: 10, fontSize: '0.8rem', padding: '8px 18px' }}
                  >
                    Open PDF in New Tab
                  </a>
                </div>
              ) : (
                <img
                  src={selectedApp.studentIdProof.startsWith('/uploads') ? selectedApp.studentIdProof : `http://localhost:5000${selectedApp.studentIdProof}`}
                  alt="Registrar ID Proof"
                  style={styles.proofImg}
                />
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Approve application modal */}
      <Modal
        isOpen={isApproveOpen}
        onClose={() => setIsApproveOpen(false)}
        title="Approve Bus Pass Application"
      >
        <form onSubmit={handleApproveSubmit} style={styles.reviewForm}>
          <p style={styles.reviewText}>
            Are you sure you want to approve the bus pass application for <strong>{selectedApp?.studentId?.fullName}</strong>?
            This will generate a unique pass code valid for 180 days.
          </p>
          
          <div className="input-group">
            <label className="input-label" htmlFor="approveRemarks">Approval Comments</label>
            <input
              type="text"
              id="approveRemarks"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="input-field"
            />
          </div>

          <div style={styles.modalActions}>
            <button type="button" onClick={() => setIsApproveOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={actioning} className="btn btn-primary">
              {actioning ? 'Approving...' : 'Confirm Approval'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reject application modal */}
      <Modal
        isOpen={isRejectOpen}
        onClose={() => setIsRejectOpen(false)}
        title="Reject Bus Pass Application"
      >
        <form onSubmit={handleRejectSubmit} style={styles.reviewForm}>
          <p style={styles.reviewText}>
            Please state the reasons for rejecting the bus pass request for <strong>{selectedApp?.studentId?.fullName}</strong>.
            Rejection remarks will be displayed directly on the student's dashboard.
          </p>

          <div className="input-group">
            <label className="input-label" htmlFor="rejectRemarks">Rejection Remarks (Required) *</label>
            <textarea
              id="rejectRemarks"
              placeholder="e.g. Uploaded student ID proof is unclear or expired."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              required
              rows="3"
              className="input-field"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={styles.modalActions}>
            <button type="button" onClick={() => setIsRejectOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={actioning || !remarks.trim()} className="btn btn-danger">
              {actioning ? 'Rejecting...' : 'Reject Request'}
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px'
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
  exportBtn: {
    padding: '10px 20px',
    fontSize: '0.9rem'
  },
  controlsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 24px',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px'
  },
  filters: {
    display: 'flex',
    gap: '8px'
  },
  filterTab: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    fontWeight: '600',
    fontSize: '0.9rem',
    padding: '8px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  activeFilterTab: {
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    color: '#6366f1'
  },
  searchForm: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#12141f',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    maxWidth: '450px',
    width: '100%',
    overflow: 'hidden'
  },
  searchInput: {
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#fff',
    padding: '10px 14px',
    width: '100%',
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem'
  },
  searchBtn: {
    padding: '0 18px',
    height: '40px',
    borderRadius: '0',
    borderLeft: '1px solid var(--border-color)',
    fontSize: '0.85rem'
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
  studentMeta: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.3'
  },
  studentSubInfo: {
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
  routeMeta: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: '1.2'
  },
  routeSourceDest: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '4px'
  },
  passCodeBadge: {
    fontFamily: 'monospace',
    color: '#6366f1',
    fontWeight: '700',
    fontSize: '0.8rem',
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    padding: '2px 6px',
    borderRadius: '4px',
    border: '1px solid rgba(99, 102, 241, 0.15)'
  },
  viewProofBtn: {
    background: 'none',
    border: '1px solid rgba(168, 85, 247, 0.2)',
    borderRadius: '6px',
    color: '#c084fc',
    padding: '4px 10px',
    fontSize: '0.75rem',
    cursor: 'pointer',
    backgroundColor: 'rgba(168, 85, 247, 0.08)',
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    ':hover': {
      backgroundColor: '#a855f7',
      color: '#fff'
    }
  },
  actionCellButtons: {
    display: 'flex',
    gap: '6px'
  },
  approveBtn: {
    background: 'none',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    borderRadius: '6px',
    color: '#34d399',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#10b981',
      color: '#fff'
    }
  },
  rejectBtn: {
    background: 'none',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: '6px',
    color: '#f87171',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#ef4444',
      color: '#fff'
    }
  },
  actionCellDisabled: {
    color: '#64748b',
    fontSize: '0.8rem',
    fontStyle: 'italic'
  },
  proofModalContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  proofNotice: {
    display: 'flex',
    gap: '8px',
    backgroundColor: 'rgba(99,102,241,0.08)',
    border: '1px solid rgba(99,102,241,0.15)',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '0.8rem',
    color: '#94a3b8',
    alignItems: 'center'
  },
  docWrapper: {
    width: '100%',
    height: '380px',
    borderRadius: '12px',
    overflow: 'hidden',
    border: '1px solid var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)'
  },
  pdfFallback: {
    textAlign: 'center',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px'
  },
  proofImg: {
    width: '100%',
    height: '100%',
    objectFit: 'contain'
  },
  reviewForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  reviewText: {
    fontSize: '0.9rem',
    color: '#94a3b8',
    lineHeight: '1.5'
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '10px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px'
  }
};

export default AdminApplicationManagement;
