import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMarkets, getTrending, getGlobal } from '../api/coingecko';
import { useWatchlist } from '../context/WatchlistContext';
import { fmt } from '../utils/indicators';
import SearchBar from '../components/SearchBar';
import StatCard from '../components/StatCard';
import CoinRow from '../components/CoinRow';

const TABLE_HEADERS = [
  { label: '', width: 30 },
  { label: '#', width: 40 },
  { label: 'Asset', width: 'auto' },
  { label: 'Price', align: 'right' },
  { label: '24H %', align: 'right' },
  { label: '7D %', align: 'right', hideSmall: true },
  { label: 'Market Cap', align: 'right', hideMed: true },
  { label: 'Volume 24H', align: 'right', hideMed: true },
  { label: '7D Chart', align: 'right', width: 100 },
];

export default function Dashboard() {
  const [coins, setCoins] = useState([]);
  const [trending, setTrending] = useState([]);
  const [globalData, setGlobalData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | watchlist | gainers | losers
  const [sortKey, setSortKey] = useState('market_cap_rank');
  const [sortDir, setSortDir] = useState('asc');
  const { watchlist, isWatched } = useWatchlist();
  const navigate = useNavigate();

  const load = useCallback(async () => {
    try {
      const [marketsRes, trendingRes, globalRes] = await Promise.allSettled([
        getMarkets(1, 100),
        getTrending(),
        getGlobal(),
      ]);
      if (marketsRes.status === 'fulfilled') setCoins(marketsRes.value.data);
      if (trendingRes.status === 'fulfilled') setTrending(trendingRes.value.data.coins?.slice(0, 7) ?? []);
      if (globalRes.status === 'fulfilled') setGlobalData(globalRes.value.data.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const filteredCoins = coins
    .filter(c => {
      if (filter === 'watchlist') return isWatched(c.id);
      if (filter === 'gainers') return (c.price_change_percentage_24h ?? 0) > 0;
      if (filter === 'losers') return (c.price_change_percentage_24h ?? 0) < 0;
      return true;
    })
    .sort((a, b) => {
      const va = a[sortKey] ?? 0;
      const vb = b[sortKey] ?? 0;
      return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });

  const topGainers = [...coins].sort((a, b) =>
    (b.price_change_percentage_24h ?? 0) - (a.price_change_percentage_24h ?? 0)
  ).slice(0, 5);

  const change = globalData?.market_cap_change_percentage_24h_usd;

  return (
    <div style={styles.page}>
      {/* Header row */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Market Overview</h1>
          <p style={{ color: 'var(--text-2)', fontSize: '12px', marginTop: '2px' }}>
            Live data · updates every 60s
          </p>
        </div>
        <SearchBar />
      </div>

      {/* Stats row */}
      <div style={styles.statsGrid}>
        <StatCard
          label="Total Market Cap"
          value={fmt.large(globalData?.total_market_cap?.usd)}
          sub={change !== undefined ? `${change > 0 ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}% (24h)` : null}
          color={change >= 0 ? 'var(--green)' : 'var(--red)'}
        />
        <StatCard
          label="24H Volume"
          value={fmt.large(globalData?.total_volume?.usd)}
          icon="◈"
        />
        <StatCard
          label="BTC Dominance"
          value={`${globalData?.market_cap_percentage?.btc?.toFixed(1) ?? '—'}%`}
          color="var(--amber)"
          icon="₿"
        />
        <StatCard
          label="ETH Dominance"
          value={`${globalData?.market_cap_percentage?.eth?.toFixed(1) ?? '—'}%`}
          color="var(--purple)"
          icon="◆"
        />
        <StatCard
          label="Active Cryptos"
          value={globalData?.active_cryptocurrencies?.toLocaleString() ?? '—'}
          icon="◉"
        />
        <StatCard
          label="Markets"
          value={globalData?.markets?.toLocaleString() ?? '—'}
          icon="⊞"
        />
      </div>

      <div style={styles.body}>
        {/* Main table */}
        <div style={styles.mainSection}>
          {/* Filter tabs */}
          <div style={styles.tableHeader}>
            <div style={styles.filters}>
              {['all', 'watchlist', 'gainers', 'losers'].map(f => (
                <button key={f} className={`btn ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                  style={{ fontSize: '11px', padding: '4px 10px', textTransform: 'capitalize' }}>
                  {f === 'all' ? 'All Assets' : f === 'watchlist' ? `⋆ Watchlist (${watchlist.length})` : f === 'gainers' ? '▲ Gainers' : '▼ Losers'}
                </button>
              ))}
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {TABLE_HEADERS.map((h, i) => (
                    <th key={i} style={{
                      ...styles.th,
                      textAlign: h.align || 'left',
                      width: h.width,
                      cursor: i > 1 ? 'pointer' : 'default',
                    }}>
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array(12).fill(0).map((_, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      {[...Array(9)].map((_, j) => (
                        <td key={j} style={{ padding: '12px 8px' }}>
                          <div className="skeleton" style={{ height: '14px', width: j === 2 ? '120px' : '60px' }} />
                        </td>
                      ))}
                    </tr>
                  ))
                  : filteredCoins.map((coin, i) => (
                    <CoinRow key={coin.id} coin={coin} rank={i} animate={i < 20} />
                  ))
                }
              </tbody>
            </table>
            {!loading && filteredCoins.length === 0 && (
              <div style={styles.empty}>
                {filter === 'watchlist'
                  ? 'No watchlist items yet. Click ☆ on any coin to add it.'
                  : 'No coins found.'}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          {/* Top Gainers */}
          <div className="card" style={styles.sideCard}>
            <div style={styles.sideHeader}>
              <span style={{ color: 'var(--green)', fontSize: '11px', letterSpacing: '0.06em' }}>▲ TOP GAINERS</span>
              <span style={{ color: 'var(--text-2)', fontSize: '11px' }}>24H</span>
            </div>
            {topGainers.map((coin, i) => (
              <div key={coin.id} style={styles.sideRow}
                onClick={() => navigate(`/charts/${coin.id}`)}>
                <span style={{ color: 'var(--text-2)', fontSize: '11px', width: '20px' }}>{i + 1}</span>
                <img src={coin.image} alt={coin.name} style={{ width: 20, height: 20, borderRadius: '50%' }}
                  onError={e => e.target.style.display = 'none'} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '12px', color: 'var(--text-0)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                    {coin.symbol?.toUpperCase()}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>{fmt.price(coin.current_price)}</div>
                </div>
                <span className="tag tag-green">{fmt.pct(coin.price_change_percentage_24h)}</span>
              </div>
            ))}
          </div>

          {/* Trending */}
          <div className="card" style={styles.sideCard}>
            <div style={styles.sideHeader}>
              <span style={{ color: 'var(--accent)', fontSize: '11px', letterSpacing: '0.06em' }}>◈ TRENDING</span>
              <span style={{ color: 'var(--text-2)', fontSize: '11px' }}>24H</span>
            </div>
            {trending.map((item, i) => {
              const coin = item.item;
              return (
                <div key={coin.id} style={styles.sideRow} onClick={() => navigate(`/charts/${coin.id}`)}>
                  <span style={{ color: 'var(--text-2)', fontSize: '11px', width: '20px' }}>{i + 1}</span>
                  <img src={coin.thumb} alt={coin.name} style={{ width: 20, height: 20, borderRadius: '50%' }}
                    onError={e => e.target.style.display = 'none'} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '12px', color: 'var(--text-0)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
                      {coin.name}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>#{coin.market_cap_rank}</div>
                  </div>
                  <span className="tag tag-accent">#{i + 1}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '24px', maxWidth: '1600px', margin: '0 auto' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '20px', gap: '16px', flexWrap: 'wrap',
  },
  title: { fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 800, color: 'var(--text-0)', letterSpacing: '-0.01em' },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '10px',
    marginBottom: '20px',
  },
  body: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: '16px', alignItems: 'start' },
  mainSection: { background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  tableHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 12px 0' },
  filters: { display: 'flex', gap: '4px', flexWrap: 'wrap' },
  table: { width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' },
  th: {
    padding: '8px 8px',
    color: 'var(--text-2)',
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    fontWeight: 400,
    whiteSpace: 'nowrap',
  },
  sidebar: { display: 'flex', flexDirection: 'column', gap: '12px' },
  sideCard: { padding: '14px', display: 'flex', flexDirection: 'column', gap: '2px' },
  sideHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '10px', borderBottom: '1px solid var(--border)', marginBottom: '6px' },
  sideRow: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '6px 4px', cursor: 'pointer',
    borderRadius: 'var(--radius)',
    transition: 'background var(--transition)',
  },
  empty: { padding: '40px', textAlign: 'center', color: 'var(--text-2)', fontSize: '13px' },
};
