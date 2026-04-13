import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { fmt } from '../utils/indicators';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import CreateAlertDialog from './CreateAlertDialog';

export default function CoinRow({ coin, rank, animate = false }) {
  const navigate = useNavigate();
  const { isWatched, toggleWatchlist } = useWatchlist();
  const [showDialog, setShowDialog] = useState(false);
  
  const watched = isWatched(coin.id);
  const change = coin.price_change_percentage_24h;
  const isPos = change >= 0;

  const sparkData = coin.sparkline_in_7d?.price?.map((p, i) => ({ p })) ?? [];

  return (
    <>
      <tr
        style={{
          ...styles.row,
          animationDelay: animate ? `${rank * 40}ms` : '0ms',
        }}
        className="fade-in"
        onClick={() => navigate(`/charts/${coin.id}`)}
      >
        <td style={styles.td}>
          <div style={{ display: 'flex', gap: '4px' }}>
            <button
              style={{ ...styles.iconBtn, color: watched ? 'var(--amber)' : 'var(--text-3)' }}
              onClick={e => { e.stopPropagation(); toggleWatchlist(coin.id); }}
              title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {watched ? '★' : '☆'}
            </button>
            <button
              style={{ ...styles.iconBtn, color: 'var(--text-3)' }}
              onClick={e => { e.stopPropagation(); setShowDialog(true); }}
              title="Set Price Alert"
            >
              🔔
            </button>
          </div>
        </td>
        <td style={{ ...styles.td, color: 'var(--text-2)', width: '40px' }}>
          {coin.market_cap_rank}
        </td>
        <td style={styles.td}>
          <div style={styles.coinInfo}>
            <img src={coin.image} alt={coin.name} style={styles.icon}
              onError={e => e.target.style.display = 'none'} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '13px', color: 'var(--text-0)' }}>
                {coin.name}
              </div>
              <div style={{ color: 'var(--text-2)', fontSize: '11px', letterSpacing: '0.04em' }}>
                {coin.symbol?.toUpperCase()}
              </div>
            </div>
          </div>
        </td>
        <td style={{ ...styles.tdRight, fontWeight: 500, fontFamily: 'var(--font-mono)' }}>
          {fmt.price(coin.current_price)}
        </td>
        <td style={styles.tdRight}>
          <span style={{ color: isPos ? 'var(--green)' : 'var(--red)', fontFamily: 'var(--font-mono)' }}>
            {fmt.pct(change)}
          </span>
        </td>
        <td style={{ ...styles.tdRight, color: 'var(--text-1)', display: 'none' }} className="col-hide-sm">
          {fmt.pct(coin.price_change_percentage_7d_in_currency)}
        </td>
        <td style={{ ...styles.tdRight, color: 'var(--text-1)' }} className="col-hide-md">
          {fmt.large(coin.market_cap)}
        </td>
        <td style={{ ...styles.tdRight, color: 'var(--text-1)' }} className="col-hide-md">
          {fmt.large(coin.total_volume)}
        </td>
        <td style={{ ...styles.tdRight, width: '100px' }}>
          {sparkData.length > 0 && (
            <ResponsiveContainer width={90} height={32}>
              <LineChart data={sparkData}>
                <Line
                  type="monotone"
                  dataKey="p"
                  stroke={isPos ? 'var(--green)' : 'var(--red)'}
                  dot={false}
                  strokeWidth={1.5}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </td>
      </tr>
      
      {showDialog && (
        <CreateAlertDialog coin={coin} onClose={() => setShowDialog(false)} />
      )}
    </>
  );
}

const styles = {
  row: {
    cursor: 'pointer',
    borderBottom: '1px solid var(--border)',
    transition: 'background var(--transition)',
  },
  td: { padding: '10px 8px', verticalAlign: 'middle' },
  tdRight: { padding: '10px 8px', verticalAlign: 'middle', textAlign: 'right' },
  coinInfo: { display: 'flex', alignItems: 'center', gap: '10px' },
  icon: { width: '28px', height: '28px', borderRadius: '50%' },
  iconBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    fontSize: '14px', padding: '2px', lineHeight: 1,
    transition: 'color var(--transition)',
  },
};
