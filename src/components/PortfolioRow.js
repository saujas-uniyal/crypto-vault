import React from 'react';
import { useNavigate } from 'react-router-dom';
import { fmt } from '../utils/indicators';

export default function PortfolioRow({ holding }) {
  const navigate = useNavigate();
  
  const isPos = holding.profit >= 0;

  return (
    <tr
      style={styles.row}
      className="fade-in"
      onClick={() => navigate(`/charts/${holding.coinId}`)}
    >
      <td style={styles.td}>
        <div style={styles.coinInfo}>
          <img src={holding.coinImage} alt={holding.coinName} style={styles.icon}
            onError={e => e.target.style.display = 'none'} />
          <div>
            <div style={styles.name}>{holding.coinName}</div>
            <div style={styles.symbol}>{holding.coinSymbol?.toUpperCase()}</div>
          </div>
        </div>
      </td>
      <td style={{ ...styles.tdRight, fontFamily: 'var(--font-mono)' }}>
        {fmt.price(holding.currentPrice)}
      </td>
      <td style={{ ...styles.tdRight, fontFamily: 'var(--font-mono)' }}>
        {holding.totalQuantity.toLocaleString(undefined, { maximumFractionDigits: 6 })}
      </td>
      <td style={{ ...styles.tdRight, fontFamily: 'var(--font-mono)' }}>
        {fmt.price(holding.avgBuyPrice)}
      </td>
      <td style={{ ...styles.tdRight, fontWeight: 600, fontFamily: 'var(--font-mono)', color: 'var(--text-0)' }}>
        {fmt.price(holding.currentValue)}
      </td>
      <td style={styles.tdRight}>
        <div style={{ color: isPos ? 'var(--green)' : 'var(--red)', fontFamily: 'var(--font-mono)', fontWeight: 500 }}>
          {isPos ? '+' : ''}{fmt.price(holding.profit)}
        </div>
        <div style={{ color: isPos ? 'var(--green)' : 'var(--red)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
          {fmt.pct(holding.profitPct)}
        </div>
      </td>
    </tr>
  );
}

const styles = {
  row: {
    cursor: 'pointer',
    borderBottom: '1px solid var(--border)',
    transition: 'background var(--transition)',
  },
  td: { padding: '16px 8px', verticalAlign: 'middle' },
  tdRight: { padding: '16px 8px', verticalAlign: 'middle', textAlign: 'right' },
  coinInfo: { display: 'flex', alignItems: 'center', gap: '12px' },
  icon: { width: '32px', height: '32px', borderRadius: '50%' },
  name: { fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px', color: 'var(--text-0)' },
  symbol: { color: 'var(--text-2)', fontSize: '12px', letterSpacing: '0.04em' },
};
