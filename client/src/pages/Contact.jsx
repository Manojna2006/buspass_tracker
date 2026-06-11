import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const Contact = () => {
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    // Simulate API feedback submission
    setTimeout(() => {
      toast.showSuccess("Thank you! Your inquiry was sent successfully. We will get back to you shortly.");
      setFormData({ name: '', email: '', subject: '', message: '' });
      setSubmitting(false);
    }, 1200);
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Contact Transit Desk</h1>
        <p style={styles.subtitle}>Get help with schedules, pass errors, or submit feedback.</p>
      </header>

      <div style={styles.contentGrid}>
        {/* Info Cards */}
        <div style={styles.infoCol}>
          <div style={styles.card} className="glass-panel">
            <h2 style={styles.cardTitle}>Support Channels</h2>
            
            <div style={styles.infoList}>
              <div style={styles.infoItem}>
                <div style={styles.iconBox}><Mail size={18} color="#6366f1" /></div>
                <div>
                  <h4 style={styles.infoHeading}>Email Helpdesk</h4>
                  <p style={styles.infoText}>transit@svecw.edu.in</p>
                </div>
              </div>

              <div style={styles.infoItem}>
                <div style={styles.iconBox}><Phone size={18} color="#a855f7" /></div>
                <div>
                  <h4 style={styles.infoHeading}>Phone Operations</h4>
                  <p style={styles.infoText}>+1 (555) 234-5678 (Mon-Fri, 9AM-5PM)</p>
                </div>
              </div>

              <div style={styles.infoItem}>
                <div style={styles.iconBox}><MapPin size={18} color="#10b981" /></div>
                <div>
                  <h4 style={styles.infoHeading}>Administrative Office</h4>
                  <p style={styles.infoText}>Transport Division, SVECW Campus, Bhimavaram, Andhra Pradesh — 534202</p>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.card} className="glass-panel">
            <div style={styles.helpHeader}>
              <HelpCircle size={20} color="#f59e0b" />
              <h3 style={styles.helpTitle}>Frequently Asked Question</h3>
            </div>
            <p style={styles.helpText}>
              <strong>How long does pass approval take?</strong><br />
              Administrators review applications daily. Once approved, you can print your pass immediately from your dashboard panel.
            </p>
          </div>
        </div>

        {/* Message Form */}
        <div style={styles.formCol}>
          <form onSubmit={handleSubmit} style={styles.form} className="glass-panel">
            <h2 style={styles.formTitle}>Submit Inquiry Form</h2>
            
            <div className="input-group">
              <label className="input-label" htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="Enter your name"
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="Enter email to reply"
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="subject">Subject</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="input-field"
                placeholder="Topic of inquiry"
              />
            </div>

            <div className="input-group">
              <label className="input-label" htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows="4"
                className="input-field"
                style={{ resize: 'vertical' }}
                placeholder="Describe your issue or provide feedback..."
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary" style={styles.submitBtn}>
              <Send size={16} />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '40px 24px',
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '40px'
  },
  header: {
    textAlign: 'center'
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '8px'
  },
  subtitle: {
    color: '#94a3b8',
    fontSize: '1.1rem'
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px'
  },
  infoCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  card: {
    padding: '28px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  cardTitle: {
    fontSize: '1.25rem',
    color: '#fff',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px'
  },
  infoList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  infoItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '16px'
  },
  iconBox: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border-color)',
    flexShrink: 0
  },
  infoHeading: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: '#fff'
  },
  infoText: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    marginTop: '2px'
  },
  helpHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  helpTitle: {
    fontSize: '0.95rem',
    color: '#fff'
  },
  helpText: {
    fontSize: '0.85rem',
    color: '#94a3b8',
    lineHeight: '1.5'
  },
  formCol: {
    flexGrow: 1
  },
  form: {
    padding: '32px'
  },
  formTitle: {
    fontSize: '1.25rem',
    color: '#fff',
    marginBottom: '20px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px'
  },
  submitBtn: {
    width: '100%',
    marginTop: '8px'
  }
};

export default Contact;
