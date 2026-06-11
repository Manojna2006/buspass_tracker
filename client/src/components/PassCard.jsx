import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, User, MapPin, CheckCircle } from 'lucide-react';

const PassCard = ({ pass, currentUser }) => {
  if (!pass || pass.status !== 'approved') return null;

  const handlePrint = () => {
    window.print();
  };

  // Use populated studentId object, or fall back to the logged-in currentUser
  const student = (pass.studentId && typeof pass.studentId === 'object')
    ? pass.studentId
    : (currentUser || {});
  const route = pass.selectedRoute || {};
  const expiryDateFormatted = new Date(pass.expiryDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  const issueDateFormatted = new Date(pass.applicationDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Calculate validity days
  const remainingDays = pass.remainingDays;

  return (
    <div style={styles.container}>
      <div style={styles.actions} className="no-print">
        <button onClick={handlePrint} className="btn btn-primary" style={styles.printBtn}>
          <Printer size={18} />
          Print Pass Document
        </button>
      </div>

      <div style={styles.cardFrame} className="print-area">
        <div style={styles.passCard} className="printable-pass glass-panel">
          {/* Header Banner */}
          <div style={styles.cardHeader}>
            <div style={styles.collegeLogo}>🚌</div>
            <div style={styles.collegeHeaderDetails}>
              <h2 style={styles.collegeName}>SHRI VISHNU ENGINEERING COLLEGE FOR WOMEN</h2>
              <p style={styles.cardSubTitle}>Bhimavaram — Official Student Transit Bus Pass</p>
            </div>
          </div>

          {/* Card Body */}
          <div style={styles.cardBody}>
            {/* Student Photo */}
            <div style={styles.photoContainer}>
              {student.profilePhoto ? (
                <img
                  src={student.profilePhoto.startsWith('/uploads') ? student.profilePhoto : `http://localhost:5000${student.profilePhoto}`}
                  alt="Student Profile"
                  style={styles.studentPhoto}
                />
              ) : (
                <div style={styles.photoFallback}>
                  <User size={48} color="#64748b" />
                </div>
              )}
              <div style={styles.validBadge}>
                <CheckCircle size={12} style={{ marginRight: 4 }} />
                ACTIVE
              </div>
            </div>

            {/* Pass/Student Info */}
            <div style={styles.infoGrid}>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Name:</span>
                <span style={styles.infoValue}>{student.fullName}</span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Roll Number:</span>
                <span style={styles.infoValue}>{student.rollNumber || 'N/A'}</span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Dept / Year:</span>
                <span style={styles.infoValue}>
                  {student.department ? `${student.department} - ${student.year || '1st'} Year` : 'N/A'}
                </span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Route Code:</span>
                <span style={styles.infoValue}><span style={styles.routeCode}>{route.routeNumber || 'N/A'}</span></span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Route Path:</span>
                <span style={styles.infoValue}><MapPin size={12} style={{ verticalAlign: 'middle', marginRight: 2 }} /> {route.source} ➔ {route.destination}</span>
              </div>
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Departure Time:</span>
                <span style={styles.infoValue}>{route.departureTime || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Footer Grid */}
          <div style={styles.cardFooter}>
            <div style={styles.datesBox}>
              <div style={styles.dateItem}>
                <span style={styles.dateLabel}>PASS NO:</span>
                <span style={styles.passNumberVal}>{pass.passNumber}</span>
              </div>
              <div style={styles.dateItem}>
                <span style={styles.dateLabel}>ISSUED:</span>
                <span style={styles.dateValue}>{issueDateFormatted}</span>
              </div>
              <div style={styles.dateItem}>
                <span style={styles.dateLabel}>EXPIRES:</span>
                <span style={styles.expiryValue}>{expiryDateFormatted}</span>
              </div>
            </div>

            {/* Real QR Code — encodes pass verification data */}
            <div style={styles.qrContainer}>
              <div style={styles.qrWrapper}>
                <QRCodeSVG
                  value={JSON.stringify({
                    passNo: pass.passNumber,
                    student: student.fullName,
                    roll: student.rollNumber,
                    route: route.routeNumber,
                    from: route.source,
                    to: route.destination,
                    expires: new Date(pass.expiryDate).toLocaleDateString('en-IN'),
                    college: 'SVECW, Bhimavaram'
                  })}
                  size={80}
                  bgColor="#ffffff"
                  fgColor="#1e1e2e"
                  level="M"
                  includeMargin={true}
                />
              </div>
              <div style={styles.qrLabel}>SCAN TO VERIFY</div>
            </div>
          </div>

          <div style={styles.watermark}>
            Remaining Validity: {remainingDays} Days
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    alignItems: 'center',
    width: '100%',
    margin: '24px 0'
  },
  actions: {
    display: 'flex',
    justifyContent: 'center',
    width: '100%'
  },
  printBtn: {
    padding: '10px 20px',
    fontSize: '0.9rem'
  },
  cardFrame: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%'
  },
  passCard: {
    width: '100%',
    maxWidth: '520px',
    borderRadius: '16px',
    padding: '24px',
    backgroundColor: '#161a2d',
    border: '1px solid rgba(255,255,255,0.12)',
    boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    position: 'relative',
    overflow: 'hidden'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    borderBottom: '2px solid rgba(99, 102, 241, 0.4)',
    paddingBottom: '14px'
  },
  collegeLogo: {
    fontSize: '2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  collegeHeaderDetails: {
    display: 'flex',
    flexDirection: 'column'
  },
  collegeName: {
    fontSize: '0.95rem',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: '0.02em',
    lineHeight: '1.2'
  },
  cardSubTitle: {
    fontSize: '0.75rem',
    fontWeight: '700',
    color: '#a855f7',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  cardBody: {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-start'
  },
  photoContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px'
  },
  studentPhoto: {
    width: '110px',
    height: '130px',
    borderRadius: '8px',
    objectFit: 'cover',
    border: '2px solid rgba(255, 255, 255, 0.1)'
  },
  photoFallback: {
    width: '110px',
    height: '130px',
    borderRadius: '8px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid rgba(255, 255, 255, 0.1)'
  },
  validBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    border: '1px solid #10b981',
    color: '#10b981',
    fontSize: '0.7rem',
    fontWeight: '800',
    padding: '3px 8px',
    borderRadius: '4px',
    display: 'inline-flex',
    alignItems: 'center'
  },
  infoGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flexGrow: 1
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    borderBottom: '1px dashed rgba(255, 255, 255, 0.04)',
    paddingBottom: '4px',
    fontSize: '0.85rem'
  },
  infoLabel: {
    color: '#64748b',
    fontWeight: '600'
  },
  infoValue: {
    color: '#f8fafc',
    fontWeight: '700',
    textAlign: 'right'
  },
  routeCode: {
    backgroundColor: '#6366f1',
    color: 'white',
    padding: '2px 6px',
    borderRadius: '4px',
    fontWeight: '800',
    fontSize: '0.75rem'
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    borderTop: '1px solid rgba(255,255,255,0.06)',
    paddingTop: '14px'
  },
  datesBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  dateItem: {
    display: 'flex',
    gap: '8px',
    fontSize: '0.75rem',
    lineHeight: '1.2'
  },
  dateLabel: {
    color: '#64748b',
    fontWeight: '600',
    width: '60px'
  },
  dateValue: {
    color: '#94a3b8',
    fontWeight: '700'
  },
  expiryValue: {
    color: '#ef4444',
    fontWeight: '700'
  },
  passNumberVal: {
    color: '#6366f1',
    fontWeight: '800'
  },
  qrContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px'
  },
  qrWrapper: {
    borderRadius: '8px',
    overflow: 'hidden',
    border: '3px solid #6366f1',
    boxShadow: '0 0 12px rgba(99, 102, 241, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  qrLabel: {
    fontSize: '0.55rem',
    fontWeight: '800',
    color: '#a855f7',
    letterSpacing: '0.08em',
    textTransform: 'uppercase'
  },
  watermark: {
    position: 'absolute',
    bottom: '4px',
    left: '50%',
    transform: 'translateX(-50%)',
    fontSize: '0.65rem',
    color: 'rgba(255,255,255,0.15)',
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  }
};

export default PassCard;
