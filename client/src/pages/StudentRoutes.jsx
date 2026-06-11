import React, { useState, useEffect } from 'react';
import { studentService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Search, MapPin, Map, Clock } from 'lucide-react';

const StudentRoutes = () => {
  const toast = useToast();
  const [routes, setRoutes] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const data = await studentService.getRoutes();
        if (data.success) {
          setRoutes(data.routes);
        }
      } catch (err) {
        console.error(err);
        toast.showError('Failed to retrieve routes registry');
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, [toast]);

  const filteredRoutes = routes.filter(route => 
    route.routeNumber.toLowerCase().includes(search.toLowerCase()) ||
    route.source.toLowerCase().includes(search.toLowerCase()) ||
    route.destination.toLowerCase().includes(search.toLowerCase()) ||
    route.stops.some(stop => stop.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Bus Routes & Timings</h1>
        <p style={styles.subtitle}>Browse official college shuttle routes, boarding points, and timetables.</p>
      </header>

      {/* Search Bar */}
      <div style={styles.searchBar} className="glass-panel">
        <Search size={18} color="#64748b" />
        <input
          type="text"
          placeholder="Filter by route number, boarding source, destination or stops..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {loading ? (
        <div style={styles.loader}>Querying routing tables...</div>
      ) : filteredRoutes.length === 0 ? (
        <div style={styles.empty} className="glass-panel">
          <Map size={36} color="#64748b" />
          <h3>No Routes Found</h3>
          <p>Try searching with different keywords or route labels.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filteredRoutes.map((route) => (
            <div key={route._id} style={styles.card} className="glass-panel">
              <div style={styles.cardHeader}>
                <span style={styles.routeBadge}>{route.routeNumber}</span>
                <span style={styles.routeFare}>₹{route.fare} / Semester</span>
              </div>

              <div style={styles.routeSummary}>
                <div style={styles.stopDetail}>
                  <MapPin size={16} color="#6366f1" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={styles.stopLabel}>Origin</span>
                    <strong style={styles.stopName}>{route.source}</strong>
                  </div>
                </div>

                <div style={styles.divider}>
                  <div style={styles.dividerLine} />
                  <div style={styles.dividerDot} />
                  <div style={styles.dividerLine} />
                </div>

                <div style={styles.stopDetail}>
                  <MapPin size={16} color="#a855f7" style={{ flexShrink: 0 }} />
                  <div>
                    <span style={styles.stopLabel}>Destination</span>
                    <strong style={styles.stopName}>{route.destination}</strong>
                  </div>
                </div>
              </div>

              <div style={styles.timesBox}>
                <div style={styles.timeVal}>
                  <Clock size={12} style={{ marginRight: 4 }} />
                  <span>Departs: <strong>{route.departureTime}</strong></span>
                </div>
                <div style={styles.timeVal}>
                  <Clock size={12} style={{ marginRight: 4 }} />
                  <span>Arrives: <strong>{route.arrivalTime}</strong></span>
                </div>
              </div>

              <div style={styles.stopsBox}>
                <h4 style={styles.stopsHeading}>Boarding Stops ({route.stops.length})</h4>
                <div style={styles.stopsWrapper}>
                  {route.stops.map((stop, index) => (
                    <span key={index} style={styles.stopBadge}>
                      {index + 1}. {stop}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '24px'
  },
  card: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  routeBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    border: '1px solid rgba(99, 102, 241, 0.25)',
    color: '#6366f1',
    fontSize: '0.8rem',
    fontWeight: '800',
    padding: '4px 10px',
    borderRadius: '6px'
  },
  routeFare: {
    color: '#10b981',
    fontWeight: '700',
    fontSize: '0.95rem'
  },
  routeSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  stopDetail: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center'
  },
  stopLabel: {
    display: 'block',
    fontSize: '0.7rem',
    color: '#64748b',
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  stopName: {
    color: '#f8fafc',
    fontSize: '0.9rem',
    fontWeight: '700',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '120px',
    display: 'block'
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    flexGrow: 1
  },
  dividerLine: {
    height: '1px',
    backgroundColor: 'rgba(255,255,255,0.05)',
    flexGrow: 1
  },
  dividerDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#6366f1',
    margin: '0 4px'
  },
  timesBox: {
    display: 'flex',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.15)',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '0.8rem',
    color: '#94a3b8'
  },
  timeVal: {
    display: 'flex',
    alignItems: 'center'
  },
  stopsBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  stopsHeading: {
    fontSize: '0.8rem',
    color: '#64748b',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  stopsWrapper: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px'
  },
  stopBadge: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    color: '#94a3b8',
    fontSize: '0.75rem',
    padding: '4px 8px',
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.03)'
  }
};

export default StudentRoutes;
