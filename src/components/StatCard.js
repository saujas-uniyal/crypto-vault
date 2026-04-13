import React from 'react';

export default function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={styles.card} className="card fade-in">
      <div style={styles.top}>
        <span style={{ color: 'var(--text-2)', fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {label}
        </span>
        {icon && <span style={{ fontSize: '14px', opacity: 0.7 }}>{icon}</span>}
      </div>
      <div style={{ ...styles.value, color: color || 'var(--text-0)' }}>{value}</div>
      {sub && <div style={styles.sub}>{sub}</div>}
    </div>
  );
}

const styles = {
  card: {
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  top: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  value: {
    fontFamily: 'var(--font-mono)',
    fontSize: '18px',
    fontWeight: 500,
    letterSpacing: '-0.01em',
    marginTop: '4px',
  },
  sub: {
    color: 'var(--text-2)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
  },
};
