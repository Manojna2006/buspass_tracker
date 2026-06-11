import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bus, ShieldCheck, Ticket, CalendarDays, Search, MapPin, ArrowRight } from 'lucide-react';
import axios from 'axios';

const Home = () => {
  const [routes, setRoutes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const res = await axios.get('/api/routes');
        if (res.data.success) {
          setRoutes(res.data.routes);
        }
      } catch (err) {
        console.error('Failed to load routes preview', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  const filteredRoutes = routes.filter(route => 
    route.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.routeNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <section style={styles.heroSection}>
        <div style={styles.heroGlow} />
        <h1 style={styles.heroTitle}>
          Smarter Transit for <br />
          <span style={styles.gradientText}>College Commuters</span>
        </h1>
        <p style={styles.heroSubtitle}>
          Apply for bus passes, verify schedules, and manage routes effortlessly through our digital campus transportation portal.
        </p>
        <div style={styles.heroActions}>
          <Link to="/register" className="btn btn-primary" style={styles.heroBtn}>
            Apply for Pass <ArrowRight size={16} />
          </Link>
          <Link to="/about" className="btn btn-secondary" style={styles.heroBtn}>
            Learn Policies
          </Link>
        </div>
      </section>

      {/* Feature Grid */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Why Use CampusPass?</h2>
        <div style={styles.featureGrid}>
          <div style={styles.featureCard} className="glass-panel">
            <div style={styles.iconCircle}><Ticket size={24} color="#6366f1" /></div>
            <h3 style={styles.featureTitle}>Instant Apply</h3>
            <p style={styles.featureDesc}>Submit your profile details and student proof online. No paper forms or long queues.</p>
          </div>
          <div style={styles.featureCard} className="glass-panel">
            <div style={styles.iconCircle}><ShieldCheck size={24} color="#a855f7" /></div>
            <h3 style={styles.featureTitle}>Secure Passes</h3>
            <p style={styles.featureDesc}>Get unique secure digital pass numbers with dynamic validity counters and custom print layouts.</p>
          </div>
          <div style={styles.featureCard} className="glass-panel">
            <div style={styles.iconCircle}><CalendarDays size={24} color="#10b981" /></div>
            <h3 style={styles.featureTitle}>Live Scheduling</h3>
            <p style={styles.featureDesc}>Access up-to-date timings, stop routes, and fare structures directly from the administrator registry.</p>
          </div>
        </div>
      </section>

      {/* Interactive Route Search */}
      <section style={styles.section}>
        <div style={styles.searchHeader}>
          <div>
            <h2 style={styles.sectionTitleLeft}>Explore Bus Routes</h2>
            <p style={styles.sectionSub}>Find stop points and schedules for your neighborhood routes.</p>
          </div>
          <div style={styles.searchBox}>
            <Search size={18} color="#64748b" style={{ marginRight: 8 }} />
            <input
              type="text"
              placeholder="Search by route, source, stop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </div>

        {loading ? (
          <div style={styles.loading}>Loading schedules...</div>
        ) : filteredRoutes.length === 0 ? (
          <div style={styles.noRoutes}>No routes matching your search terms.</div>
        ) : (
          <div style={styles.routeGrid}>
            {filteredRoutes.map((route) => (
              <div key={route._id} style={styles.routeCard} className="glass-panel">
                <div style={styles.routeHeader}>
                  <span style={styles.routeBadge}>{route.routeNumber}</span>
                  <span style={styles.routeFare}>Fare: ₹{route.fare}</span>
                </div>
                <div style={styles.routeLocations}>
                  <div style={styles.locItem}>
                    <MapPin size={14} color="#6366f1" />
                    <strong>{route.source}</strong>
                  </div>
                  <div style={styles.locConnector}>↓</div>
                  <div style={styles.locItem}>
                    <MapPin size={14} color="#a855f7" />
                    <strong>{route.destination}</strong>
                  </div>
                </div>
                <div style={styles.timeDetails}>
                  <div><strong>Departs:</strong> {route.departureTime}</div>
                  <div><strong>Arrives:</strong> {route.arrivalTime}</div>
                </div>
                <div style={styles.stopsBox}>
                  <strong>Stops:</strong> {route.stops.slice(0, 3).join(' ➔ ')} {route.stops.length > 3 ? '...' : ''}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

const styles = {
  container: {
    padding: '40px 24px',
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '80px'
  },
  heroSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    position: 'relative',
    padding: '60px 0 20px'
  },
  heroGlow: {
    position: 'absolute',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(168,85,247,0.05) 50%, rgba(0,0,0,0) 100%)',
    top: '-80px',
    zIndex: -1,
    animation: 'pulse-glow 6s infinite alternate'
  },
  heroTitle: {
    fontSize: '3.5rem',
    fontWeight: '800',
    lineHeight: '1.15',
    marginBottom: '24px',
    fontFamily: 'var(--font-heading)'
  },
  gradientText: {
    background: 'var(--accent-gradient)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    color: '#94a3b8',
    maxWidth: '650px',
    marginBottom: '40px',
    lineHeight: '1.6'
  },
  heroActions: {
    display: 'flex',
    gap: '16px'
  },
  heroBtn: {
    padding: '14px 28px'
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '32px'
  },
  sectionTitle: {
    fontSize: '2rem',
    textAlign: 'center'
  },
  sectionTitleLeft: {
    fontSize: '2rem'
  },
  sectionSub: {
    color: '#94a3b8',
    marginTop: '4px'
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px'
  },
  featureCard: {
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  iconCircle: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    backgroundColor: 'rgba(255,255,255,0.03)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border-color)'
  },
  featureTitle: {
    fontSize: '1.25rem',
    color: '#fff'
  },
  featureDesc: {
    color: '#94a3b8',
    fontSize: '0.95rem'
  },
  searchHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '20px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '24px'
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#12141f',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '10px 16px',
    maxWidth: '400px',
    width: '100%'
  },
  searchInput: {
    background: 'none',
    border: 'none',
    color: '#fff',
    outline: 'none',
    width: '100%',
    fontFamily: 'var(--font-body)',
    fontSize: '0.95rem'
  },
  routeGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px'
  },
  routeCard: {
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  routeHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  routeBadge: {
    backgroundColor: 'rgba(99, 102, 241, 0.15)',
    color: '#6366f1',
    fontWeight: '800',
    fontSize: '0.8rem',
    padding: '4px 10px',
    borderRadius: '6px',
    border: '1px solid rgba(99,102,241,0.2)'
  },
  routeFare: {
    color: '#10b981',
    fontWeight: '700',
    fontSize: '0.95rem'
  },
  routeLocations: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  locItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: '#f8fafc'
  },
  locConnector: {
    paddingLeft: '6px',
    color: '#64748b',
    fontSize: '0.8rem'
  },
  timeDetails: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    color: '#94a3b8',
    backgroundColor: 'rgba(0,0,0,0.15)',
    padding: '10px',
    borderRadius: '6px'
  },
  stopsBox: {
    fontSize: '0.8rem',
    color: '#64748b',
    lineHeight: '1.4'
  },
  loading: {
    textAlign: 'center',
    color: '#94a3b8',
    padding: '40px 0'
  },
  noRoutes: {
    textAlign: 'center',
    color: '#64748b',
    padding: '40px 0'
  }
};

export default Home;
