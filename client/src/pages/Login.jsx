import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Mail, Lock, Eye, EyeOff, Bus } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.showWarning('Please enter both email and password');
      return;
    }

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      toast.showSuccess(`Welcome back, ${result.user.fullName}!`);
      if (result.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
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
          <h2 style={styles.title}>Sign In Portal</h2>
          <p style={styles.subtitle}>Enter your academic email and credentials to manage your bus passes.</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="input-group">
            <label className="input-label" htmlFor="email">Email Address</label>
            <div style={styles.inputWrapper}>
              <Mail size={16} color="#64748b" style={styles.inputIcon} />
              <input
                type="email"
                id="email"
                placeholder="rollnumber@college.edu or admin@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="input-field"
                style={styles.paddedInput}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="password">Password</label>
            <div style={styles.inputWrapper}>
              <Lock size={16} color="#64748b" style={styles.inputIcon} />
              <input
                type={showPassword ? 'text' : 'password'}
                id="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="input-field"
                style={styles.paddedInput}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary" style={styles.submitBtn}>
            {submitting ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.footer}>
          <span>New student? </span>
          <Link to="/register" style={styles.footerLink}>Create Account</Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '60px 24px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 'calc(100vh - 70px)'
  },
  formCard: {
    width: '100%',
    maxWidth: '450px',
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
    marginTop: '6px',
    lineHeight: '1.4'
  },
  form: {
    display: 'flex',
    flexDirection: 'column'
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
    paddingLeft: '44px',
    paddingRight: '44px'
  },
  eyeBtn: {
    position: 'absolute',
    right: '16px',
    background: 'none',
    border: 'none',
    color: '#64748b',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center'
  },
  submitBtn: {
    width: '100%',
    marginTop: '12px'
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

export default Login;
