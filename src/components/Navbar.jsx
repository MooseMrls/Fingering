import React from 'react';
import morbitIcon from '../images/morbit_icon.png';

const STATUS = {
  off: { label: 'Camera off', color: '#323235' },
  loading: { label: 'Loading…', color: '#e8a442', pulse: true },
  ready: { label: 'Hand detected', color: '#4caf7d' },
  drawing: { label: 'Drawing', color: '#c9a055' },
  idle: { label: 'Camera on', color: '#6e8ff5' },
};

export default function Navbar({ cameraState, isDrawing, handDetected }) {
  const state = isDrawing
    ? STATUS.drawing
    : handDetected
      ? STATUS.ready
      : cameraState === 'loading'
        ? STATUS.loading
        : cameraState === 'on'
          ? STATUS.idle
          : STATUS.off;

  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>
        <img src={morbitIcon} alt="Morbit" style={styles.morbitIcon} />
        <span style={styles.brandText}>Morbit</span>
      </div>
      {/* <span style={styles.badge}>Beta</span> */}
      <div style={{ flex: 1 }} />
      {/* q */}
    </nav>
  );
}

const styles = {
  nav: {
    height: 'var(--nav-h)',
    display: 'flex',
    alignItems: 'center',
    padding: '0 24px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--dark)',
    gap: 14,
    flexShrink: 0,
    zIndex: 20,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  morbitIcon: {
    width: 34,
    height: 34,
    borderRadius: '10px',
    objectFit: 'contain',
    // boxShadow: '0 4px 14px rgba(123, 114, 208, 0.45)',
  },
  brandText: {
    fontFamily: "'DM Serif Display', serif",
    fontSize: 22,
    letterSpacing: '-0.02em',
    color: 'var(--text)',
  },
  badge: {
    fontSize: 10,
    fontWeight: 500,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    padding: '3px 9px',
    borderRadius: 100,
    background: 'rgba(201,160,85,0.1)',
    color: 'var(--gold)',
    border: '1px solid rgba(201,160,85,0.2)',
  },
  statusPill: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '5px 14px',
    borderRadius: 100,
    border: '1px solid var(--border-md)',
    background: 'var(--surface)',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    transition: 'background 0.3s, box-shadow 0.3s',
  },
  statusLabel: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
};
