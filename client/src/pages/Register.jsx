import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { User, Mail, Lock, BookOpen, Calendar, Phone, Image, Bus } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    rollNumber: '',
    department: '',
    year: '1st',
    phoneNumber: '',
    password: '',
    confirmPassword: ''
  });
  
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.showWarning("Profile image must be less than 2MB");
        return;
      }
      setProfilePhoto(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { fullName, email, rollNumber, department, year, phoneNumber, password, confirmPassword } = formData;

    if (!fullName || !email || !rollNumber || !department || !year || !phoneNumber || !password) {
      toast.showWarning('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      toast.showWarning('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      toast.showWarning('Passwords do not match');
      return;
    }

    setSubmitting(true);

    const submissionData = new FormData();
    submissionData.append('fullName', fullName);
    submissionData.append('email', email);
    submissionData.append('rollNumber', rollNumber);
    submissionData.append('department', department);
    submissionData.append('year', year);
    submissionData.append('phoneNumber', phoneNumber);
    submissionData.append('password', password);
    if (profilePhoto) {
      submissionData.append('profilePhoto', profilePhoto);
    }

    const result = await register(submissionData);
    setSubmitting(false);

    if (result.success) {
      toast.showSuccess(`Welcome aboard, ${fullName}! Account created successfully.`);
      navigate('/student/dashboard');
    } else {
      toast.showError(result.message);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.formCard} className="glass-panel">
        <div style={styles.cardHeader}>
          <div style={styles.logoCircle}>
            <Bus size={28} color="#6366f1" />
          </div>
          <h2 style={styles.title}>Student Registration</h2>
          <p style={styles.subtitle}>Register for a student account to request transit passes.</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formGrid}>
            
            {/* Personal details */}
            <div className="input-group">
              <label className="input-label" htmlFor="fullName">Full Name *</label>
              <div style={styles.inputWrapper}>
                <User size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  placeholder="John Doe"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="email">Email Address *</label>
              <div style={styles.inputWrapper}>
                <Mail size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="johndoe@college.edu"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            {/* Academic details */}
            <div className="input-group">
              <label className="input-label" htmlFor="rollNumber">Roll Number *</label>
              <div style={styles.inputWrapper}>
                <BookOpen size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="text"
                  id="rollNumber"
                  name="rollNumber"
                  placeholder="MIT/2026/CS-042"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="department">Department *</label>
              <div style={styles.inputWrapper}>
                <BookOpen size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="text"
                  id="department"
                  name="department"
                  placeholder="Computer Science"
                  value={formData.department}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="year">Current Year *</label>
              <div style={styles.inputWrapper}>
                <Calendar size={16} color="#64748b" style={styles.inputIcon} />
                <select
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.selectInput}
                >
                  <option value="1st">1st Year</option>
                  <option value="2nd">2nd Year</option>
                  <option value="3rd">3rd Year</option>
                  <option value="4th">4th Year</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="phoneNumber">Phone Number *</label>
              <div style={styles.inputWrapper}>
                <Phone size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  placeholder="9876543210"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            {/* Passwords */}
            <div className="input-group">
              <label className="input-label" htmlFor="password">Password *</label>
              <div style={styles.inputWrapper}>
                <Lock size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="confirmPassword">Confirm Password *</label>
              <div style={styles.inputWrapper}>
                <Lock size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>
          </div>

          {/* Profile Picture Upload */}
          <div style={styles.uploadSection}>
            <label className="input-label">Profile Image (Optional)</label>
            <div style={styles.uploadWrapper}>
              <div style={styles.previewBox}>
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" style={styles.previewImg} />
                ) : (
                  <Image size={32} color="#64748b" />
                )}
              </div>
              <div style={styles.uploadInfo}>
                <input
                  type="file"
                  id="profilePhoto"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={styles.fileInput}
                />
                <label htmlFor="profilePhoto" className="btn btn-secondary" style={styles.fileLabel}>
                  Choose Image File
                </label>
                <span style={styles.fileHint}>JPEG, JPG or PNG (Max 2MB)</span>
              </div>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={styles.submitBtn}>
            {submitting ? 'Registering Student...' : 'Create Student Account'}
          </button>
        </form>

        <div style={styles.footer}>
          <span>Already registered? </span>
          <Link to="/login" style={styles.footerLink}>Log In here</Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '40px 24px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 70px)'
  },
  formCard: {
    width: '100%',
    maxWidth: '750px',
    padding: '40px'
  },
  cardHeader: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    marginBottom: '32px'
  },
  logoCircle: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid rgba(99, 102, 241, 0.25)',
    marginBottom: '16px'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '800',
    color: '#fff'
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '0.85rem',
    marginTop: '6px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    columnGap: '24px',
    rowGap: '8px'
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
  paddedInput: {
    paddingLeft: '44px'
  },
  selectInput: {
    paddingLeft: '44px',
    appearance: 'none',
    cursor: 'pointer'
  },
  uploadSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '8px',
    borderTop: '1px solid var(--border-color)',
    paddingTop: '20px'
  },
  uploadWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  previewBox: {
    width: '80px',
    height: '80px',
    borderRadius: '8px',
    backgroundColor: 'rgba(0,0,0,0.2)',
    border: '1px dashed var(--border-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  previewImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  uploadInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  fileInput: {
    display: 'none'
  },
  fileLabel: {
    padding: '8px 16px',
    fontSize: '0.85rem',
    cursor: 'pointer'
  },
  fileHint: {
    fontSize: '0.75rem',
    color: '#64748b'
  },
  submitBtn: {
    width: '100%',
    marginTop: '20px'
  },
  footer: {
    textAlign: 'center',
    marginTop: '24px',
    fontSize: '0.9rem',
    color: '#94a3b8'
  },
  footerLink: {
    color: '#6366f1',
    textDecoration: 'none',
    fontWeight: '700'
  }
};

export default Register;
