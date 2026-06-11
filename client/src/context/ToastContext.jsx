import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showSuccess = useCallback((msg) => addToast(msg, 'success'), [addToast]);
  const showWarning = useCallback((msg) => addToast(msg, 'warning'), [addToast]);
  const showError = useCallback((msg) => addToast(msg, 'error'), [addToast]);
  const showInfo = useCallback((msg) => addToast(msg, 'info'), [addToast]);

  return (
    <ToastContext.Provider value={{ showSuccess, showWarning, showError, showInfo }}>
      {children}
      {/* Toast Render Portal */}
      <div style={styles.toastContainer}>
        {toasts.map((toast) => (
          <div
            key={toast.id}
            onClick={() => removeToast(toast.id)}
            style={{
              ...styles.toast,
              ...styles[toast.type]
            }}
          >
            <div style={styles.icon}>
              {toast.type === 'success' && '✓'}
              {toast.type === 'warning' && '⚠'}
              {toast.type === 'error' && '✕'}
              {toast.type === 'info' && 'ℹ'}
            </div>
            <div style={styles.message}>{toast.message}</div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const styles = {
  toastContainer: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxWidth: '380px',
    width: '100%'
  },
  toast: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
    border: '1px solid rgba(255,255,255,0.1)',
    backdropFilter: 'blur(8px)',
    animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
    transition: 'all 0.2s ease'
  },
  icon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexShrink: 0,
    fontSize: '0.85rem'
  },
  message: {
    flexGrow: 1,
    lineHeight: '1.4'
  },
  success: {
    backgroundColor: 'rgba(16, 185, 129, 0.95)',
    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.2)'
  },
  warning: {
    backgroundColor: 'rgba(245, 158, 11, 0.95)',
    boxShadow: '0 8px 20px rgba(245, 158, 11, 0.2)'
  },
  error: {
    backgroundColor: 'rgba(239, 68, 68, 0.95)',
    boxShadow: '0 8px 20px rgba(239, 68, 68, 0.2)'
  },
  info: {
    backgroundColor: 'rgba(99, 102, 241, 0.95)',
    boxShadow: '0 8px 20px rgba(99, 102, 241, 0.2)'
  }
};
