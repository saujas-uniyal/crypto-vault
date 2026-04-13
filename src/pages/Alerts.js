import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAlerts } from '../context/AlertContext';
import { fmt } from '../utils/indicators';

export default function Alerts() {
  const { alerts, removeAlert } = useAlerts();
  const navigate = useNavigate();

  const activeAlerts = alerts.filter(a => !a.isTriggered);
  const triggeredAlerts = alerts.filter(a => a.isTriggered);

  const renderAlertCard = (alert, index) => {
    return (
      <div key={alert.id} className="card fade-in" style={{ ...styles.card, animationDelay: `${index * 40}ms` }}>
        <div style={styles.cardHeader}>
          <div style={styles.coinInfo} onClick={() => navigate(`/charts/${alert.coinId}`)}>
            {alert.coinImage ? (
              <img src={alert.coinImage} alt={alert.coinName} style={styles.icon} />
            ) : (
              <div style={{ ...styles.icon, background: 'var(--bg-2)' }}></div>
            )}
            <div>
              <div style={styles.coinName}>{alert.coinName}</div>
              <div style={styles.coinSymbol}>{alert.coinSymbol?.toUpperCase()}</div>
            </div>
          </div>
          <div>
            <span className={`tag tag-${alert.isTriggered ? 'accent' : 'blue'}`}>
              {alert.isTriggered ? 'Triggered' : 'Active'}
            </span>
          </div>
        </div>
        
        <div style={styles.cardBody}>
          <div style={styles.detailRow}>
            <span style={styles.label}>Condition</span>
            <span style={styles.value}>
              Price {alert.condition === 'above' ? '≥' : '≤'} {fmt.price(alert.targetPrice)}
            </span>
          </div>
          <div style={styles.detailRow}>
            <span style={styles.label}>Created At</span>
            <span style={styles.value}>{new Date(alert.createdAt).toLocaleString()}</span>
          </div>
          {alert.isTriggered && alert.triggerPrice && (
            <div style={styles.detailRow}>
              <span style={styles.label}>Triggered At Price</span>
              <span style={{ ...styles.value, color: 'var(--accent)' }}>{fmt.price(alert.triggerPrice)}</span>
            </div>
          )}
        </div>

        <div style={styles.cardFooter}>
          <button style={styles.deleteBtn} onClick={() => removeAlert(alert.id)}>
            Delete
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.pageTitle}>Price Alerts</h1>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          Active Alerts ({activeAlerts.length})
        </h2>
        {activeAlerts.length === 0 ? (
          <div style={styles.empty}>No active price alerts.</div>
        ) : (
          <div style={styles.grid}>
            {activeAlerts.map(renderAlertCard)}
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>
          Past Alerts ({triggeredAlerts.length})
        </h2>
        {triggeredAlerts.length === 0 ? (
          <div style={styles.empty}>No triggered alerts yet.</div>
        ) : (
          <div style={styles.grid}>
            {triggeredAlerts.map(renderAlertCard)}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '24px', maxWidth: '1600px', margin: '0 auto' },
  pageTitle: { fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800, color: 'var(--text-0)', marginBottom: '32px' },
  section: { marginBottom: '40px' },
  sectionTitle: { fontSize: '16px', fontWeight: 600, color: 'var(--text-1)', marginBottom: '16px', paddingBottom: '8px', borderBottom: '1px solid var(--border)' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
  },
  card: { display: 'flex', flexDirection: 'column', padding: '16px', gap: '16px' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
  coinInfo: { display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' },
  icon: { width: '32px', height: '32px', borderRadius: '50%' },
  coinName: { fontSize: '14px', fontWeight: 600, color: 'var(--text-0)', fontFamily: 'var(--font-display)' },
  coinSymbol: { fontSize: '12px', color: 'var(--text-2)', letterSpacing: '0.04em' },
  cardBody: { display: 'flex', flexDirection: 'column', gap: '8px', background: 'var(--bg-0)', padding: '12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)' },
  detailRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: '12px', color: 'var(--text-2)' },
  value: { fontSize: '13px', color: 'var(--text-1)', fontFamily: 'var(--font-mono)', fontWeight: 500 },
  cardFooter: { display: 'flex', justifyContent: 'flex-end', marginTop: 'auto' },
  deleteBtn: { background: 'none', border: '1px solid var(--red)', color: 'var(--red)', padding: '6px 12px', borderRadius: 'var(--radius)', fontSize: '12px', cursor: 'pointer', transition: 'all var(--transition)' },
  empty: { padding: '40px', textAlign: 'center', color: 'var(--text-2)', fontSize: '14px', background: 'var(--bg-1)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' },
};
