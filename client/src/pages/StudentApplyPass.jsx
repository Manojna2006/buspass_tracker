import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { MapPin, FileUp, ShieldAlert, Award, FileText, CheckCircle } from 'lucide-react';

const StudentApplyPass = () => {
  const toast = useToast();
  const navigate = useNavigate();

  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState('');
  const [idProofFile, setIdProofFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [checklist, setChecklist] = useState({
    correctRoute: false,
    validId: false,
    policyTerms: false
  });
  
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const data = await studentService.getRoutes();
        if (data.success) {
          setRoutes(data.routes);
        }
      } catch (err) {
        console.error(err);
        toast.showError('Failed to load bus route options');
      } finally {
        setLoadingRoutes(false);
      }
    };
    fetchRoutes();
  }, [toast]);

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

  const handleChecklistChange = (key) => {
    setChecklist(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const isFormValid = selectedRoute && idProofFile && checklist.correctRoute && checklist.validId && checklist.policyTerms;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
      toast.showWarning("Please complete all fields and verify the safety checklist");
      return;
    }

    setSubmitting(true);
    const formData = new FormData();
    formData.append('selectedRoute', selectedRoute);
    formData.append('studentIdProof', idProofFile);

    try {
      const data = await studentService.applyPass(formData);
      if (data.success) {
        toast.showSuccess("Application submitted successfully!");
        navigate('/student/dashboard');
      } else {
        toast.showError(data.message || "Failed to submit application");
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || "Server error while applying");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Apply For Bus Pass</h1>
        <p style={styles.subtitle}>Submit route preferences and registrar details for administration review.</p>
      </header>

      <div style={styles.applyGrid}>
        {/* Registration Form */}
        <div style={styles.formCol}>
          <form onSubmit={handleSubmit} className="glass-panel" style={styles.form}>
            <h2 style={styles.formTitle}>New Pass Application</h2>

            {/* Select Route */}
            <div className="input-group">
              <label className="input-label" htmlFor="route">Select Desired Bus Route</label>
              <div style={styles.inputWrapper}>
                <MapPin size={16} color="#64748b" style={styles.inputIcon} />
                <select
                  id="route"
                  value={selectedRoute}
                  onChange={(e) => setSelectedRoute(e.target.value)}
                  required
                  disabled={loadingRoutes}
                  className="input-field"
                  style={styles.selectInput}
                >
                  <option value="">-- Click to choose route --</option>
                  {routes.map((route) => (
                    <option key={route._id} value={route._id}>
                      {route.routeNumber} ({route.source} ➔ {route.destination})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Document Upload */}
            <div style={styles.uploadBox}>
              <label className="input-label">Student ID Proof document</label>
              <div style={styles.uploadDrop}>
                <FileUp size={36} color="#6366f1" />
                <input
                  type="file"
                  id="idProof"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <label htmlFor="idProof" className="btn btn-secondary" style={styles.uploadBtn}>
                  Choose Document
                </label>
                <span style={styles.uploadHint}>
                  {fileName ? (
                    <span style={styles.fileNameSelected}>Selected: {fileName}</span>
                  ) : (
                    "Upload clear registrar ID copy (JPEG, PNG, PDF up to 5MB)"
                  )}
                </span>
              </div>
            </div>

            {/* Checklist */}
            <div style={styles.checklistSection}>
              <h3 style={styles.checklistTitle}>Required Safety Declarations</h3>
              <div style={styles.checklistItems}>
                <label style={styles.checkItem}>
                  <input
                    type="checkbox"
                    checked={checklist.correctRoute}
                    onChange={() => handleChecklistChange('correctRoute')}
                    style={styles.checkbox}
                  />
                  <span>I confirm the selected route stops near my boarding point.</span>
                </label>

                <label style={styles.checkItem}>
                  <input
                    type="checkbox"
                    checked={checklist.validId}
                    onChange={() => handleChecklistChange('validId')}
                    style={styles.checkbox}
                  />
                  <span>The uploaded document is my official current registrar ID card.</span>
                </label>

                <label style={styles.checkItem}>
                  <input
                    type="checkbox"
                    checked={checklist.policyTerms}
                    onChange={() => handleChecklistChange('policyTerms')}
                    style={styles.checkbox}
                  />
                  <span>I agree to the college transit conduct guidelines and terms.</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !isFormValid}
              className="btn btn-primary"
              style={styles.submitBtn}
            >
              {submitting ? 'Uploading documentation...' : 'Submit Application'}
            </button>
          </form>
        </div>

        {/* Info Column */}
        <div style={styles.infoCol}>
          <div style={styles.infoCard} className="glass-panel">
            <div style={styles.iconCircle}><ShieldAlert size={20} color="#f59e0b" /></div>
            <h3 style={styles.cardHeader}>Policy Highlights</h3>
            <ul style={styles.infoList}>
              <li>Duplicate applications are rejected automatically.</li>
              <li>Ensure name matches registrar records precisely.</li>
              <li>Verification takes 24-48 business hours.</li>
              <li>Once approved, print-friendly passes are immediately downloadable.</li>
            </ul>
          </div>

          <div style={styles.infoCard} className="glass-panel">
            <div style={styles.iconCircle}><Award size={20} color="#6366f1" /></div>
            <h3 style={styles.cardHeader}>Verification Checklist</h3>
            <p style={styles.infoText}>
              Applications are cross-referenced with university registries using Roll Numbers and uploaded ID graphics.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '32px 24px',
    maxWidth: '1100px',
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
  applyGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '32px',
    alignItems: 'flex-start'
  },
  formCol: {
    flexGrow: 1
  },
  form: {
    padding: '36px'
  },
  formTitle: {
    fontSize: '1.25rem',
    color: '#fff',
    marginBottom: '24px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px'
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
  uploadBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '16px'
  },
  uploadDrop: {
    border: '2px dashed var(--border-color)',
    borderRadius: '12px',
    padding: '32px 20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '14px',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    textAlign: 'center',
    transition: 'all 0.2s ease'
  },
  uploadBtn: {
    padding: '8px 18px',
    fontSize: '0.8rem',
    cursor: 'pointer'
  },
  uploadHint: {
    fontSize: '0.75rem',
    color: '#64748b'
  },
  fileNameSelected: {
    color: '#10b981',
    fontWeight: '700'
  },
  checklistSection: {
    marginTop: '24px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px'
  },
  checklistTitle: {
    fontSize: '0.9rem',
    color: '#fff',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '14px'
  },
  checklistItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  checkItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '10px',
    fontSize: '0.85rem',
    color: '#94a3b8',
    cursor: 'pointer'
  },
  checkbox: {
    marginTop: '3px',
    cursor: 'pointer'
  },
  submitBtn: {
    width: '100%',
    marginTop: '28px'
  },
  infoCol: {
    maxWidth: '350px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    margin: '0 auto'
  },
  infoCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  iconCircle: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border-color)'
  },
  cardHeader: {
    fontSize: '1rem',
    color: '#fff'
  },
  infoList: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    paddingLeft: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  infoText: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    lineHeight: '1.5'
  }
};

export default StudentApplyPass;
