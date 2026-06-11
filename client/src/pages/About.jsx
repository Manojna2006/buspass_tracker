import React from 'react';
import { ShieldAlert, BookOpen, Clock, Info } from 'lucide-react';

const About = () => {
  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>About Campus Transit Systems</h1>
        <p style={styles.subtitle}>Institutional bus routing operations and pass registration policies.</p>
      </header>

      <div style={styles.contentGrid}>
        <section style={styles.section} className="glass-panel">
          <div style={styles.sectionHeader}>
            <BookOpen size={22} color="#6366f1" />
            <h2 style={styles.sectionTitle}>Registration Overview</h2>
          </div>
          <p style={styles.text}>
            Shri Vishnu Engineering College for Women, Bhimavaram operates a fleet of 25 dedicated student transit coaches servicing key residential zones and transportation hubs across the city.
          </p>
          <p style={styles.text}>
            This portal enables active students to digitally apply for transit passes, verify live timings, submit enrollment proofs, and renew passes seamlessly, removing the need to visit the administrative office manually.
          </p>
        </section>

        <section style={styles.section} className="glass-panel">
          <div style={styles.sectionHeader}>
            <Clock size={22} color="#a855f7" />
            <h2 style={styles.sectionTitle}>Validity & Renewal Terms</h2>
          </div>
          <ul style={styles.list}>
            <li>All approved student passes are valid for a single academic semester (maximum 180 days).</li>
            <li>Passes expire automatically on the date printed. Students must submit a renewal request to restore validity.</li>
            <li>A student may only hold one active approved pass or one pending pass application at any given time.</li>
            <li>Passed statuses are monitored by vehicle conductors via official verification QR codes or matching roll numbers.</li>
          </ul>
        </section>

        <section style={styles.sectionWide} className="glass-panel">
          <div style={styles.sectionHeader}>
            <ShieldAlert size={22} color="#ef4444" />
            <h2 style={styles.sectionTitle}>Code of Conduct & Compliance</h2>
          </div>
          <p style={styles.text}>
            Transit privileges are subject to compliance with the General Student Conduct Guidelines. Misuse of the digital pass (such as sharing pass numbers or editing printed layouts) will lead to immediate cancellation of travel privileges and disciplinary referral.
          </p>
          <div style={styles.alertBox}>
            <Info size={16} color="#6366f1" style={{ flexShrink: 0 }} />
            <span>
              <strong>Note:</strong> Students must upload a clear image of their college registrar ID card or valid enrollment letter to be verified by administrators during application review.
            </span>
          </div>
        </section>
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '24px'
  },
  section: {
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  sectionWide: {
    padding: '32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    gridColumn: '1 / -1'
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    color: '#fff'
  },
  text: {
    color: '#94a3b8',
    fontSize: '0.95rem',
    lineHeight: '1.6'
  },
  list: {
    color: '#94a3b8',
    fontSize: '0.95rem',
    paddingLeft: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  alertBox: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    backgroundColor: 'rgba(99, 102, 241, 0.08)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    padding: '16px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    color: '#94a3b8',
    marginTop: '8px'
  }
};

export default About;
