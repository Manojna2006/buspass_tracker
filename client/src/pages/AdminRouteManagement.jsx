import React, { useState, useEffect } from 'react';
import { adminService } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { Plus, Edit2, Trash2, MapPin, Search, Clock, DollarSign } from 'lucide-react';

const AdminRouteManagement = () => {
  const toast = useToast();
  const [routes, setRoutes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal Control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState('Add New Bus Route');
  const [editingId, setEditingId] = useState(null);

  // Form States
  const [routeNumber, setRouteNumber] = useState('');
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [stops, setStops] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [fare, setFare] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchRoutes = async () => {
    try {
      const data = await adminService.getApplications(); // Wait, route data is standard student registry too. Let's use getRoutes
    } catch(e) {}
  };

  const loadRoutes = async () => {
    setLoading(true);
    try {
      // Direct call or studentService since they share the GET routes endpoint
      const res = await adminService.getApplications(); // Let's use direct Axios for general routes
      // Wait, we defined:
      // studentService.getRoutes maps to GET `/api/routes`
      // So we can import studentService or write routes loading
      const response = await adminService.getApplications('all', ''); // wait, adminService has route actions, let's load routes:
      const axios = require('axios'); // wait, we can just use Axios or add a getRoutes inside adminService or use studentService.getRoutes
    } catch(e) {}
  };

  // Wait! In `api.js` we defined `studentService.getRoutes` for getting routes. We can just use that!
  // Let's import it. Yes, `studentService` is imported or we can add it.
  // Wait, let's check what we have in api.js:
  // studentService.getRoutes exists! Let's import it.
  // Yes, studentService.getRoutes is a function. Let's use it!
  
  const loadRoutesRegistry = async () => {
    setLoading(true);
    try {
      const { studentService } = await import('../services/api');
      const data = await studentService.getRoutes();
      if (data.success) {
        setRoutes(data.routes);
      }
    } catch (err) {
      console.error(err);
      toast.showError('Failed to fetch routes registry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoutesRegistry();
  }, [toast]);

  const handleOpenAdd = () => {
    setModalTitle('Add New Bus Route');
    setEditingId(null);
    setRouteNumber('');
    setSource('');
    setDestination('');
    setStops('');
    setDepartureTime('');
    setArrivalTime('');
    setFare('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (route) => {
    setModalTitle('Edit Bus Route');
    setEditingId(route._id);
    setRouteNumber(route.routeNumber);
    setSource(route.source);
    setDestination(route.destination);
    setStops(route.stops.join(', '));
    setDepartureTime(route.departureTime);
    setArrivalTime(route.arrivalTime);
    setFare(route.fare);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this route? Student passes registered to this route may become invalid.')) {
      return;
    }

    try {
      const data = await adminService.deleteRoute(id);
      if (data.success) {
        toast.showSuccess('Route deleted successfully');
        loadRoutesRegistry();
      } else {
        toast.showError(data.message || 'Failed to delete route');
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || 'Server error while deleting route');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!routeNumber || !source || !destination || !stops || !departureTime || !arrivalTime || !fare) {
      toast.showWarning('Please fill in all route details');
      return;
    }

    setSubmitting(true);
    const routeData = {
      routeNumber,
      source,
      destination,
      stops: stops.split(',').map(s => s.trim()),
      departureTime,
      arrivalTime,
      fare: Number(fare)
    };

    try {
      let data;
      if (editingId) {
        data = await adminService.updateRoute(editingId, routeData);
      } else {
        data = await adminService.addRoute(routeData);
      }

      if (data.success) {
        toast.showSuccess(editingId ? 'Route details updated!' : 'New route registered!');
        setIsModalOpen(false);
        loadRoutesRegistry();
      } else {
        toast.showError(data.message || 'Failed to save route');
      }
    } catch (err) {
      console.error(err);
      toast.showError(err.response?.data?.message || 'Server error while saving route');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRoutes = routes.filter(route => 
    route.routeNumber.toLowerCase().includes(search.toLowerCase()) ||
    route.source.toLowerCase().includes(search.toLowerCase()) ||
    route.destination.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Route & Timetable Registry</h1>
          <p style={styles.subtitle}>Configure locations, active stop paths, departures, arrivals, and semester fares.</p>
        </div>
        <button onClick={handleOpenAdd} className="btn btn-primary" style={styles.addBtn}>
          <Plus size={16} /> Add Route
        </button>
      </div>

      {/* Filter bar */}
      <div style={styles.searchBar} className="glass-panel">
        <Search size={18} color="#64748b" />
        <input
          type="text"
          placeholder="Filter route codes, origins or destinations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {loading ? (
        <div style={styles.loader}>Querying database routes...</div>
      ) : filteredRoutes.length === 0 ? (
        <div style={styles.empty} className="glass-panel">
          <MapPin size={36} color="#64748b" />
          <h3>No Routes Found</h3>
          <p>Add a new bus route to populate schedules.</p>
        </div>
      ) : (
        <div style={styles.tableWrapper} className="glass-panel">
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeaderRow}>
                <th style={styles.th}>Route Code</th>
                <th style={styles.th}>Origin</th>
                <th style={styles.th}>Destination</th>
                <th style={styles.th}>Stop Count</th>
                <th style={styles.th}>Schedule (Dep/Arr)</th>
                <th style={styles.th}>Semester Fare</th>
                <th style={styles.th}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoutes.map((route) => (
                <tr key={route._id} style={styles.tr}>
                  <td style={styles.td}>
                    <span style={styles.routeBadge}>{route.routeNumber}</span>
                  </td>
                  <td style={styles.td}><strong style={{ color: '#fff' }}>{route.source}</strong></td>
                  <td style={styles.td}><strong style={{ color: '#fff' }}>{route.destination}</strong></td>
                  <td style={styles.td}>
                    <span style={styles.stopCount} title={route.stops.join(' ➔ ')}>
                      {route.stops.length} Stops
                    </span>
                  </td>
                  <td style={styles.td}>
                    <div style={styles.scheduleCell}>
                      <Clock size={12} style={{ marginRight: 4 }} />
                      <span>{route.departureTime} ➔ {route.arrivalTime}</span>
                    </div>
                  </td>
                  <td style={styles.td}><strong style={{ color: '#10b981' }}>₹{route.fare}</strong></td>
                  <td style={styles.td}>
                    <div style={styles.actionsCell}>
                      <button
                        onClick={() => handleOpenEdit(route)}
                        style={styles.editBtn}
                        title="Edit Route"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(route._id)}
                        style={styles.deleteBtn}
                        title="Delete Route"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Route Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalTitle}
      >
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formRow}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label" htmlFor="routeNumber">Route Number Code *</label>
              <input
                type="text"
                id="routeNumber"
                placeholder="R-101"
                value={routeNumber}
                onChange={(e) => setRouteNumber(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label" htmlFor="fare">Semester Fare (INR) *</label>
              <div style={styles.fareInputWrapper}>
                <DollarSign size={16} color="#64748b" style={styles.fareIcon} />
                <input
                  type="number"
                  id="fare"
                  placeholder="500"
                  value={fare}
                  onChange={(e) => setFare(e.target.value)}
                  required
                  className="input-field"
                  style={{ paddingLeft: '36px' }}
                />
              </div>
            </div>
          </div>

          <div style={styles.formRow}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label" htmlFor="source">Origin Terminal *</label>
              <input
                type="text"
                id="source"
                placeholder="Central Railway Terminal"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label" htmlFor="destination">Destination Terminal *</label>
              <input
                type="text"
                id="destination"
                placeholder="College Campus Main Gate"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                required
                className="input-field"
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="stops">Intermediate Stops (Comma separated) *</label>
            <textarea
              id="stops"
              placeholder="Stop A, Stop B, Stop C, Stop D"
              value={stops}
              onChange={(e) => setStops(e.target.value)}
              required
              rows="3"
              className="input-field"
              style={{ resize: 'vertical' }}
            />
          </div>

          <div style={styles.formRow}>
            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label" htmlFor="departureTime">Departure Time *</label>
              <input
                type="text"
                id="departureTime"
                placeholder="08:00 AM"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                required
                className="input-field"
              />
            </div>

            <div className="input-group" style={{ flex: 1 }}>
              <label className="input-label" htmlFor="arrivalTime">Arrival Time *</label>
              <input
                type="text"
                id="arrivalTime"
                placeholder="08:45 AM"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
                required
                className="input-field"
              />
            </div>
          </div>

          <div style={styles.formActions}>
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Saving Route...' : 'Save Route'}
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
  addBtn: {
    padding: '10px 20px',
    fontSize: '0.9rem'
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
  routeBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.12)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    color: '#6366f1',
    fontSize: '0.75rem',
    fontWeight: '800',
    padding: '4px 8px',
    borderRadius: '4px'
  },
  stopCount: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '0.8rem',
    border: '1px solid rgba(255,255,255,0.04)',
    cursor: 'help'
  },
  scheduleCell: {
    display: 'flex',
    alignItems: 'center',
    color: '#94a3b8'
  },
  actionsCell: {
    display: 'flex',
    gap: '8px'
  },
  editBtn: {
    background: 'none',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '6px',
    color: '#60a5fa',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(96, 165, 250, 0.08)',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#3b82f6',
      color: '#fff'
    }
  },
  deleteBtn: {
    background: 'none',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '6px',
    color: '#f87171',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 113, 113, 0.08)',
    transition: 'all 0.2s ease',
    ':hover': {
      backgroundColor: '#ef4444',
      color: '#fff'
    }
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  formRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap'
  },
  fareInputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  fareIcon: {
    position: 'absolute',
    left: '14px',
    pointerEvents: 'none'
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

export default AdminRouteManagement;
