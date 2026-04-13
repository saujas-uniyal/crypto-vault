import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { getGlobal } from '../api/coingecko';
import { fmt } from '../utils/indicators';

const NAV_LINKS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/portfolio', label: 'Portfolio' },
  { path: '/charts', label: 'Charts' },
  { path: '/compare', label: 'Compare' },
  { path: '/alerts', label: 'Alerts' },
];

export default function Navbar() {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [globalData, setGlobalData] = useState(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    getGlobal().then(r => setGlobalData(r.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <header style={styles.header}>
      {/* Top ticker bar */}
      <div style={styles.tickerBar}>
        <div style={styles.tickerContent}>
          {globalData && (
            <>
              <span style={styles.tickerItem}>
                <span style={{ color: 'var(--text-2)' }}>MCAP</span>{' '}
                <span style={{ color: 'var(--text-0)' }}>{fmt.large(globalData.total_market_cap?.usd)}</span>
              </span>
              <span style={styles.tickerDot}>·</span>
              <span style={styles.tickerItem}>
                <span style={{ color: 'var(--text-2)' }}>24H VOL</span>{' '}
                <span style={{ color: 'var(--text-0)' }}>{fmt.large(globalData.total_volume?.usd)}</span>
              </span>
              <span style={styles.tickerDot}>·</span>
              <span style={styles.tickerItem}>
                <span style={{ color: 'var(--text-2)' }}>BTC DOM</span>{' '}
                <span style={{ color: 'var(--amber)' }}>{globalData.market_cap_percentage?.btc?.toFixed(1)}%</span>
              </span>
              <span style={styles.tickerDot}>·</span>
              <span style={styles.tickerItem}>
                <span style={{ color: 'var(--text-2)' }}>ACTIVE COINS</span>{' '}
                <span style={{ color: 'var(--text-0)' }}>{globalData.active_cryptocurrencies?.toLocaleString()}</span>
              </span>
            </>
          )}
        </div>
        <div style={styles.tickerRight}>
          <span style={{ color: 'var(--text-2)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
            {time.toUTCString().slice(17, 25)} UTC
          </span>
        </div>
      </div>

      {/* Main nav */}
      <div style={styles.mainNav}>
        <Link to="/dashboard" style={styles.logo}>
          <span style={styles.logoDot} />
          <span style={styles.logoText}>CRYPTO<span style={{ color: 'var(--accent)' }}>VAULT</span></span>
        </Link>

        <nav style={styles.nav}>
          {NAV_LINKS.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              style={{
                ...styles.navLink,
                ...(location.pathname.startsWith(path) ? styles.navLinkActive : {}),
              }}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div style={styles.navRight}>
          <div style={styles.liveDot}>
            <span style={styles.livePulse} />
            <span style={{ color: 'var(--green)', fontSize: '11px', letterSpacing: '0.06em' }}>LIVE</span>
          </div>
          <button onClick={toggleTheme} style={styles.themeBtn} title="Toggle theme">
            {isDark ? '◑' : '○'}
          </button>
        </div>
      </div>
    </header>
  );
}

const styles = {
  header: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'var(--bg-0)',
    borderBottom: '1px solid var(--border)',
  },
  tickerBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '4px 24px',
    background: 'var(--bg-1)',
    borderBottom: '1px solid var(--border)',
    fontSize: '11px',
    letterSpacing: '0.04em',
    overflow: 'hidden',
  },
  tickerContent: { display: 'flex', gap: '4px', alignItems: 'center', flexWrap: 'wrap' },
  tickerItem: { display: 'flex', gap: '6px', fontFamily: 'var(--font-mono)' },
  tickerDot: { color: 'var(--border-bright)', margin: '0 4px' },
  tickerRight: { flexShrink: 0, marginLeft: '16px' },
  mainNav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 24px',
    height: '52px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none',
  },
  logoDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'var(--accent)',
    boxShadow: '0 0 8px var(--accent)',
    animation: 'pulse-dot 2s ease-in-out infinite',
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontSize: '16px',
    fontWeight: '800',
    letterSpacing: '0.12em',
    color: 'var(--text-0)',
  },
  nav: { display: 'flex', gap: '4px' },
  navLink: {
    padding: '6px 14px',
    borderRadius: 'var(--radius)',
    textDecoration: 'none',
    color: 'var(--text-2)',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    letterSpacing: '0.04em',
    transition: 'all var(--transition)',
    border: '1px solid transparent',
  },
  navLinkActive: {
    color: 'var(--accent)',
    background: 'var(--accent-dim)',
    border: '1px solid rgba(0,212,255,0.2)',
  },
  navRight: { display: 'flex', alignItems: 'center', gap: '16px' },
  liveDot: { display: 'flex', alignItems: 'center', gap: '6px' },
  livePulse: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--green)',
    boxShadow: '0 0 6px var(--green)',
    animation: 'pulse-dot 1.5s ease-in-out infinite',
    display: 'inline-block',
  },
  themeBtn: {
    background: 'none',
    border: '1px solid var(--border)',
    color: 'var(--text-1)',
    cursor: 'pointer',
    padding: '4px 8px',
    borderRadius: 'var(--radius)',
    fontSize: '14px',
    lineHeight: 1,
    transition: 'all var(--transition)',
  },
};
