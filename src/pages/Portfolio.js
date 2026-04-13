import React, { useState, useEffect, useMemo } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { getSimplePrices } from '../api/coingecko';
import PortfolioRow from '../components/PortfolioRow';
import AddTransactionDialog from '../components/AddTransactionDialog';
import StatCard from '../components/StatCard';
import { fmt } from '../utils/indicators';

const TABLE_HEADERS = [
  { label: 'Asset', align: 'left' },
  { label: 'Price', align: 'right' },
  { label: 'Holdings', align: 'right' },
  { label: 'Avg Buy Price', align: 'right' },
  { label: 'Value', align: 'right' },
  { label: 'Profit / Loss', align: 'right' },
];

export default function Portfolio() {
  const { holdings } = usePortfolio();
  const [prices, setPrices] = useState({});
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [loading, setLoading] = useState(true);

  // Group multiple transactions of the same coin
  const aggregatedHoldings = useMemo(() => {
    const map = {};
    holdings.forEach(tx => {
      if (!map[tx.coinId]) {
        map[tx.coinId] = {
          coinId: tx.coinId,
          coinName: tx.coinName,
          coinSymbol: tx.coinSymbol,
          coinImage: tx.coinImage,
          totalQuantity: 0,
          totalCost: 0,
        };
      }
      map[tx.coinId].totalQuantity += tx.quantity;
      map[tx.coinId].totalCost += (tx.quantity * tx.buyPrice);
    });

    return Object.values(map).map(item => {
      const currentPrice = prices[item.coinId]?.usd || 0;
      const currentValue = item.totalQuantity * currentPrice;
      const profit = currentValue - item.totalCost;
      const avgBuyPrice = item.totalQuantity > 0 ? item.totalCost / item.totalQuantity : 0;
      const profitPct = item.totalCost > 0 ? (profit / item.totalCost) * 100 : 0;

      return {
        ...item,
        avgBuyPrice,
        currentPrice,
        currentValue,
        profit,
        profitPct,
      };
    }).sort((a, b) => b.currentValue - a.currentValue);
  }, [holdings, prices]);

  const summary = useMemo(() => {
    let totalInvested = 0;
    let totalValue = 0;
    aggregatedHoldings.forEach(h => {
      totalInvested += h.totalCost;
      totalValue += h.currentValue;
    });
    const totalProfit = totalValue - totalInvested;
    const totalProfitPct = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;
    return { totalInvested, totalValue, totalProfit, totalProfitPct };
  }, [aggregatedHoldings]);

  useEffect(() => {
    let isMounted = true;
    const fetchPrices = async () => {
      const coinIds = [...new Set(holdings.map(h => h.coinId))];
      if (coinIds.length === 0) {
        if (isMounted) setLoading(false);
        return;
      }
      try {
        const res = await getSimplePrices(coinIds);
        if (isMounted) {
          setPrices(res.data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) setLoading(false);
      }
    };
    
    setLoading(true);
    fetchPrices();
    const t = setInterval(fetchPrices, 60000);
    return () => { isMounted = false; clearInterval(t); };
  }, [holdings]);

  const isPos = summary.totalProfit >= 0;

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Portfolio</h1>
          <p style={styles.subtitle}>Track your asset performance</p>
        </div>
        <button style={styles.addBtn} onClick={() => setShowAddDialog(true)}>
          + Add Holding
        </button>
      </div>

      <div style={styles.statsGrid}>
        <StatCard
          label="Total Balance"
          value={fmt.price(summary.totalValue)}
          icon="💼"
        />
        <StatCard
          label="Total Profit/Loss"
          value={`${isPos ? '+' : ''}${fmt.price(summary.totalProfit)}`}
          color={isPos ? 'var(--green)' : 'var(--red)'}
          icon={isPos ? '▲' : '▼'}
        />
        <StatCard
          label="Return on Investment"
          value={fmt.pct(summary.totalProfitPct)}
          color={isPos ? 'var(--green)' : 'var(--red)'}
          icon="%"
        />
        <StatCard
          label="Total Invested"
          value={fmt.price(summary.totalInvested)}
          icon="💵"
        />
      </div>

      <div style={styles.mainSection}>
        {loading && aggregatedHoldings.length === 0 ? (
          <div style={styles.empty}>Loading portfolio data...</div>
        ) : aggregatedHoldings.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: '32px', marginBottom: '16px' }}>Empty Portfolio</div>
            <p style={{ color: 'var(--text-2)', maxWidth: '400px', margin: '0 auto' }}>
              Your portfolio is empty. Click the button above to add a new holding and track your simulated investments.
            </p>
            <button style={{ ...styles.addBtn, marginTop: '24px' }} onClick={() => setShowAddDialog(true)}>
              + Add Transaction
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={styles.table}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {TABLE_HEADERS.map((h, i) => (
                    <th key={i} style={{ ...styles.th, textAlign: h.align }}>
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {aggregatedHoldings.map((h, i) => (
                  <PortfolioRow key={h.coinId} holding={h} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddDialog && (
        <AddTransactionDialog onClose={() => setShowAddDialog(false)} />
      )}
    </div>
  );
}

const styles = {
  page: { padding: '24px', maxWidth: '1400px', margin: '0 auto' },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '24px', gap: '16px', flexWrap: 'wrap',
  },
  title: { fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--text-0)', letterSpacing: '-0.01em', margin: '0 0 4px' },
  subtitle: { color: 'var(--text-2)', fontSize: '13px', margin: 0 },
  addBtn: {
    padding: '12px 24px', background: 'var(--accent)', color: '#000',
    border: 'none', borderRadius: 'var(--radius)', fontWeight: 600,
    cursor: 'pointer', transition: 'transform var(--transition), opacity var(--transition)',
    fontFamily: 'var(--font-sans)', fontSize: '14px',
  },
  statsGrid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '16px', marginBottom: '32px',
  },
  mainSection: {
    background: 'var(--bg-1)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', overflow: 'hidden', minHeight: '300px',
  },
  table: { width: '100%', borderCollapse: 'collapse', tableLayout: 'auto' },
  th: {
    padding: '16px 12px', color: 'var(--text-2)', fontFamily: 'var(--font-mono)',
    fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase',
    fontWeight: 500, whiteSpace: 'nowrap',
  },
  empty: {
    padding: '80px 20px', textAlign: 'center', color: 'var(--text-1)',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
  },
};
