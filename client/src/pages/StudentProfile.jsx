import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { User, Mail, BookOpen, Calendar, Phone, Lock, Image } from 'lucide-react';

const StudentProfile = () => {
  const { user, updateProfileState } = useAuth();
  const toast = useToast();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    rollNumber: user?.rollNumber || '',
    department: user?.department || '',
    year: user?.year || '1st',
    phoneNumber: user?.phoneNumber || '',
    password: '',
    confirmPassword: ''
  });

  const [profilePhoto, setProfilePhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    user?.profilePhoto
      ? user.profilePhoto.startsWith('/uploads')
        ? user.profilePhoto
        : `http://localhost:5000${user.profilePhoto}`
      : null
  );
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
    const { fullName, rollNumber, department, year, phoneNumber, password, confirmPassword } = formData;

    if (!fullName || !rollNumber || !department || !phoneNumber) {
      toast.showWarning('Please fill in all profile fields');
      return;
    }

    if (password) {
      if (password.length < 6) {
        toast.showWarning('New password must be at least 6 characters');
        return;
      }
      if (password !== confirmPassword) {
        toast.showWarning('Passwords do not match');
        return;
      }
    }

    setSubmitting(true);
    
    const submissionData = new FormData();
    submissionData.append('fullName', fullName);
    submissionData.append('rollNumber', rollNumber);
    submissionData.append('department', department);
    submissionData.append('year', year);
    submissionData.append('phoneNumber', phoneNumber);
    if (password) {
      submissionData.append('password', password);
    }
    if (profilePhoto) {
      submissionData.append('profilePhoto', profilePhoto);
    }

    try {
      const data = await studentService.updateProfile(submissionData);
      if (data.success) {
        toast.showSuccess('Profile updated successfully');
        updateProfileState(data.user);
        // Reset password fields
        setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
      } else {
        toast.showError(data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || 'Server error while saving profile');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Account Profile Settings</h1>
        <p style={styles.subtitle}>Manage your academic information and portal credentials.</p>
      </header>

      <div style={styles.profileBox} className="glass-panel">
        <form onSubmit={handleSubmit} style={styles.form}>
          
          {/* Avatar Area */}
          <div style={styles.avatarGrid}>
            <div style={styles.avatarWrapper}>
              {previewUrl ? (
                <img src={previewUrl} alt="Student avatar" style={styles.avatarImg} />
              ) : (
                <div style={styles.avatarFallback}><User size={40} /></div>
              )}
            </div>
            
            <div style={styles.avatarControls}>
              <h3 style={styles.avatarTitle}>Profile Photo</h3>
              <p style={styles.avatarSubtitle}>Upload a clear headshot image. Recommended size: 300x300px.</p>
              
              <div style={styles.uploadControls}>
                <input
                  type="file"
                  id="profilePhoto"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={styles.fileInput}
                />
                <label htmlFor="profilePhoto" className="btn btn-secondary" style={styles.uploadBtn}>
                  <Image size={14} /> Change Photo
                </label>
                {profilePhoto && <span style={styles.uploadPending}>Ready to save</span>}
              </div>
            </div>
          </div>

          <div style={styles.formSeparator} />

          {/* Form Fields */}
          <div style={styles.fieldsGrid}>
            <div className="input-group">
              <label className="input-label" htmlFor="fullName">Full Name</label>
              <div style={styles.inputWrapper}>
                <User size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="email">Email Address (Read-only)</label>
              <div style={styles.inputWrapper}>
                <Mail size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="email"
                  id="email"
                  value={user?.email || ''}
                  disabled
                  className="input-field"
                  style={{ ...styles.paddedInput, ...styles.disabledInput }}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="rollNumber">Roll Number</label>
              <div style={styles.inputWrapper}>
                <BookOpen size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="text"
                  id="rollNumber"
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="department">Department</label>
              <div style={styles.inputWrapper}>
                <BookOpen size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="text"
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="year">Academic Year</label>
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
              <label className="input-label" htmlFor="phoneNumber">Phone Number</label>
              <div style={styles.inputWrapper}>
                <Phone size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  required
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>
          </div>

          <div style={styles.formSeparator} />

          {/* Password Reset Section */}
          <h3 style={styles.sectionHeading}>Change Portal Password</h3>
          <p style={styles.sectionDesc}>Leave fields blank if you do not wish to modify your password.</p>

          <div style={styles.fieldsGrid}>
            <div className="input-group">
              <label className="input-label" htmlFor="password">New Password</label>
              <div style={styles.inputWrapper}>
                <Lock size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Min 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="confirmPassword">Confirm New Password</label>
              <div style={styles.inputWrapper}>
                <Lock size={16} color="#64748b" style={styles.inputIcon} />
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="input-field"
                  style={styles.paddedInput}
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={styles.saveBtn}>
            {submitting ? 'Saving changes...' : 'Save Account Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '32px 24px',
    maxWidth: '850px',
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
  profileBox: {
    padding: '40px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  avatarGrid: {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    flexWrap: 'wrap'
  },
  avatarWrapper: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    overflow: 'hidden',
    border: '3px solid #6366f1',
    flexShrink: 0
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    color: '#6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarControls: {
    flexGrow: 1
  },
  avatarTitle: {
    fontSize: '1.1rem',
    color: '#fff'
  },
  avatarSubtitle: {
    fontSize: '0.8rem',
    color: '#64748b',
    marginTop: '4px',
    lineHeight: '1.4'
  },
  uploadControls: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginTop: '12px'
  },
  fileInput: {
    display: 'none'
  },
  uploadBtn: {
    padding: '8px 16px',
    fontSize: '0.8rem',
    cursor: 'pointer'
  },
  uploadPending: {
    fontSize: '0.75rem',
    color: '#10b981',
    fontWeight: '700'
  },
  formSeparator: {
    height: '1px',
    backgroundColor: 'var(--border-color)',
    margin: '8px 0'
  },
  fieldsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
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
  disabledInput: {
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderColor: 'rgba(255,255,255,0.02)',
    color: '#64748b',
    cursor: 'not-allowed'
  },
  sectionHeading: {
    fontSize: '1.1rem',
    color: '#fff',
    marginTop: '8px'
  },
  sectionDesc: {
    fontSize: '0.8rem',
    color: '#64748b',
    marginTop: '-4px'
  },
  saveBtn: {
    alignSelf: 'flex-start',
    marginTop: '12px'
  }
};

export default StudentProfile;
