import React, { useEffect } from 'react';
import { useAlerts } from '../context/AlertContext';
import { fmt } from '../utils/indicators';

export default function AlertToast() {
  const { toastAlert, dismissToast } = useAlerts();

  useEffect(() => {
    if (toastAlert) {
      const t = setTimeout(dismissToast, 10000); // auto-dismiss after 10s
      return () => clearTimeout(t);
    }
  }, [toastAlert, dismissToast]);

  if (!toastAlert) return null;

  return (
    <div style={styles.toast} className="slide-up">
      <div style={styles.iconContainer}>
        {toastAlert.coinImage ? (
          <img src={toastAlert.coinImage} alt={toastAlert.coinSymbol} style={{ width: '32px', height: '32px', borderRadius: '50%' }} />
        ) : (
          <span style={{ fontSize: '20px' }}>🔔</span>
        )}
      </div>
      <div style={styles.content}>
        <div style={styles.title}>Price Alert Triggered!</div>
        <div style={styles.message}>
          <span style={{ color: 'var(--text-0)', fontWeight: 600 }}>{toastAlert.coinName} ({toastAlert.coinSymbol?.toUpperCase()})</span>
          {' '}went {toastAlert.condition}{' '}
          <span style={{ fontFamily: 'var(--font-mono)' }}>{fmt.price(toastAlert.targetPrice)}</span>
        </div>
        <div style={styles.price}>
          Current: {fmt.price(toastAlert.triggerPrice)}
        </div>
      </div>
      <button onClick={dismissToast} style={styles.closeBtn}>✕</button>
    </div>
  );
}

const styles = {
  toast: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    background: 'var(--bg-1)',
    border: '1px solid var(--accent)',
    borderRadius: 'var(--radius-lg)',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 8px 32px rgba(0, 212, 255, 0.15)',
    zIndex: 9999,
    width: '340px',
  },
  iconContainer: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    background: 'var(--bg-2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid var(--border)',
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--accent)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  message: {
    fontSize: '14px',
    color: 'var(--text-1)',
    lineHeight: 1.4,
  },
  price: {
    fontSize: '12px',
    color: 'var(--text-2)',
    fontFamily: 'var(--font-mono)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-2)',
    fontSize: '16px',
    cursor: 'pointer',
    padding: '4px',
    alignSelf: 'flex-start',
  },
};
