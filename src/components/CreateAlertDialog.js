import React, { useState } from 'react';
import { useAlerts } from '../context/AlertContext';
import { fmt } from '../utils/indicators';

export default function CreateAlertDialog({ coin, onClose }) {
  const { addAlert } = useAlerts();
  
  // Set default target price to current price depending on coin prop
  const currentPrice = coin?.current_price || 0;
  
  const [targetPrice, setTargetPrice] = useState(currentPrice ? currentPrice.toString() : '');
  const [condition, setCondition] = useState('above'); // 'above' or 'below'

  if (!coin) return null;

  const handleSave = () => {
    const p = parseFloat(targetPrice);
    if (!isNaN(p) && p > 0) {
      addAlert(coin, p, condition);
      onClose();
    }
  };

  return (
    <div style={styles.overlay}>
      <div className="card fade-in" style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.titleInfo}>
            <img src={coin.image ?? coin.thumb} alt={coin.name} style={styles.icon} />
            <div>
              <h2 style={styles.title}>Set Price Alert</h2>
              <p style={styles.subtitle}>{coin.name} ({coin.symbol.toUpperCase()})</p>
            </div>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.body}>
          <div style={styles.currentPrice}>
            <span style={{ color: 'var(--text-2)', fontSize: '13px' }}>Current Price: </span>
            <span style={{ color: 'var(--text-0)', fontFamily: 'var(--font-mono)' }}>{fmt.price(currentPrice)}</span>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Alert me when price goes</label>
            <div style={styles.btnGroup}>
              <button 
                style={{ ...styles.condBtn, ...(condition === 'above' ? styles.condBtnActive : {}) }}
                onClick={() => setCondition('above')}
              >
                ▲ Above
              </button>
              <button 
                style={{ ...styles.condBtn, ...(condition === 'below' ? styles.condBtnActive : {}) }}
                onClick={() => setCondition('below')}
              >
                ▼ Below
              </button>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Target Price (USD)</label>
            <div style={styles.inputWrapper}>
              <span style={styles.currencySymbol}>$</span>
              <input
                type="number"
                step="any"
                min="0"
                value={targetPrice}
                onChange={e => setTargetPrice(e.target.value)}
                style={styles.input}
                placeholder="0.00"
                autoFocus
              />
            </div>
          </div>
        </div>

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button style={styles.saveBtn} onClick={handleSave} disabled={!targetPrice || isNaN(parseFloat(targetPrice))}>
            Create Alert
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    width: '400px',
    maxWidth: '90vw',
    background: 'var(--bg-0)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: '0 24px 48px rgba(0,0,0,0.4)',
  },
  header: {
    padding: '20px',
    borderBottom: '1px solid var(--border)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    background: 'var(--bg-1)',
  },
  titleInfo: {
    display: 'flex', alignItems: 'center', gap: '12px',
  },
  icon: { width: '36px', height: '36px', borderRadius: '50%' },
  title: {
    fontSize: '18px', fontWeight: 600, color: 'var(--text-0)', fontFamily: 'var(--font-display)',
    margin: 0, letterSpacing: '-0.01em',
  },
  subtitle: {
    fontSize: '13px', color: 'var(--text-2)', margin: 0, marginTop: '2px',
  },
  closeBtn: {
    background: 'none', border: 'none', color: 'var(--text-2)', fontSize: '18px',
    cursor: 'pointer', padding: '4px', lineHeight: 1,
  },
  body: {
    padding: '24px 20px',
    display: 'flex', flexDirection: 'column', gap: '20px',
  },
  currentPrice: {
    padding: '12px', background: 'var(--bg-1)', borderRadius: 'var(--radius)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    border: '1px solid var(--border)',
  },
  formGroup: {
    display: 'flex', flexDirection: 'column', gap: '8px',
  },
  label: {
    fontSize: '12px', color: 'var(--text-2)', fontWeight: 500, letterSpacing: '0.02em',
  },
  btnGroup: {
    display: 'flex', gap: '8px',
  },
  condBtn: {
    flex: 1, padding: '10px',
    background: 'var(--bg-1)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text-1)',
    cursor: 'pointer', transition: 'all var(--transition)',
    fontSize: '14px', fontWeight: 500,
  },
  condBtnActive: {
    background: 'var(--accent-dim)', borderColor: 'var(--accent)', color: 'var(--accent)',
  },
  inputWrapper: {
    position: 'relative', display: 'flex', alignItems: 'center',
  },
  currencySymbol: {
    position: 'absolute', left: '16px', color: 'var(--text-2)', fontSize: '16px',
    fontFamily: 'var(--font-mono)', pointerEvents: 'none',
  },
  input: {
    width: '100%', padding: '12px 16px 12px 32px',
    background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    color: 'var(--text-0)', fontSize: '16px', fontFamily: 'var(--font-mono)', outline: 'none',
    transition: 'border-color var(--transition)',
  },
  footer: {
    padding: '16px 20px', borderTop: '1px solid var(--border)',
    display: 'flex', justifyContent: 'flex-end', gap: '12px',
    background: 'var(--bg-1)',
  },
  cancelBtn: {
    padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text-1)', cursor: 'pointer',
    fontSize: '13px', fontWeight: 500, transition: 'all var(--transition)',
  },
  saveBtn: {
    padding: '10px 24px', background: 'var(--accent)', border: 'none',
    borderRadius: 'var(--radius)', color: '#000', cursor: 'pointer',
    fontSize: '13px', fontWeight: 600, transition: 'all var(--transition)',
  },
};
