import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { searchCoins, getSimplePrices } from '../api/coingecko';

function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedValue(value); }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function AddTransactionDialog({ onClose }) {
  const { addHolding } = usePortfolio();
  
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (!debouncedQuery) {
      setResults([]);
      return;
    }
    let isMounted = true;
    setLoadingSearch(true);
    searchCoins(debouncedQuery)
      .then(res => {
        if (isMounted) setResults(res.data.coins.slice(0, 10));
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoadingSearch(false);
      });
    return () => { isMounted = false; };
  }, [debouncedQuery]);

  const handleSelectCoin = async (coin) => {
    setSelectedCoin(coin);
    setQuery('');
    setResults([]);
    try {
      const res = await getSimplePrices([coin.id]);
      if (res.data[coin.id] && res.data[coin.id].usd) {
        setBuyPrice(res.data[coin.id].usd.toString());
      }
    } catch {}
  };

  const handleSave = () => {
    if (selectedCoin && parseFloat(quantity) > 0 && parseFloat(buyPrice) >= 0) {
      addHolding(selectedCoin, quantity, buyPrice);
      onClose();
    }
  };

  return (
    <div style={styles.overlay}>
      <div className="card fade-in" style={styles.modal}>
        <div style={styles.header}>
          <h2 style={styles.title}>Add Transaction</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <div style={styles.body}>
          {!selectedCoin ? (
            <div style={styles.searchSection}>
              <div style={styles.inputWrapper}>
                <span style={styles.searchIcon}>🔍</span>
                <input
                  type="text"
                  placeholder="Search for a coin (e.g. Bitcoin, BTC)"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  style={styles.input}
                  autoFocus
                />
              </div>
              {loadingSearch && <div style={styles.status}>Searching...</div>}
              {results.length > 0 && (
                <div style={styles.resultsList}>
                  {results.map(coin => (
                    <div key={coin.id} style={styles.resultItem} onClick={() => handleSelectCoin(coin)}>
                      <img src={coin.thumb} alt={coin.name} style={styles.iconSm} />
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={styles.coinName}>{coin.name}</span>
                        <span style={styles.coinSymbol}>{coin.symbol}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div style={styles.formSection}>
              <div style={styles.selectedCoinRow}>
                <img src={selectedCoin.thumb || selectedCoin.large} alt={selectedCoin.name} style={styles.iconLg} />
                <div>
                  <div style={styles.coinNameLg}>{selectedCoin.name}</div>
                  <div style={styles.coinSymbol}>{selectedCoin.symbol}</div>
                </div>
                <button style={styles.changeBtn} onClick={() => setSelectedCoin(null)}>Change</button>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Quantity</label>
                <input
                  type="number"
                  step="any"
                  min="0"
                  placeholder="0.00"
                  value={quantity}
                  onChange={e => setQuantity(e.target.value)}
                  style={{ ...styles.input, paddingLeft: '16px' }}
                  autoFocus
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Buy Price (USD)</label>
                <div style={styles.inputWrapper}>
                  <span style={styles.currencySymbol}>$</span>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    placeholder="0.00"
                    value={buyPrice}
                    onChange={e => setBuyPrice(e.target.value)}
                    style={{ ...styles.input, paddingLeft: '32px' }}
                  />
                </div>
              </div>
              
              {parseFloat(quantity) > 0 && parseFloat(buyPrice) >= 0 && (
                <div style={styles.summary}>
                  Total Cost: <strong style={{ color: 'var(--text-0)' }}>${(parseFloat(quantity) * parseFloat(buyPrice)).toLocaleString()}</strong>
                </div>
              )}
            </div>
          )}
        </div>

        <div style={styles.footer}>
          <button style={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button 
            style={styles.saveBtn} 
            onClick={handleSave} 
            disabled={!selectedCoin || !quantity || isNaN(parseFloat(quantity)) || isNaN(parseFloat(buyPrice))}
          >
            Add Holding
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0, 0, 0, 0.6)', backdropFilter: 'blur(4px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
  },
  modal: {
    width: '440px', maxWidth: '90vw', background: 'var(--bg-0)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
    overflow: 'hidden', boxShadow: '0 24px 48px rgba(0,0,0,0.4)',
    display: 'flex', flexDirection: 'column', maxHeight: '80vh',
  },
  header: {
    padding: '20px', borderBottom: '1px solid var(--border)',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    background: 'var(--bg-1)',
  },
  title: {
    fontSize: '18px', fontWeight: 600, color: 'var(--text-0)', fontFamily: 'var(--font-display)', margin: 0,
  },
  closeBtn: {
    background: 'none', border: 'none', color: 'var(--text-2)', fontSize: '18px',
    cursor: 'pointer', padding: '4px', lineHeight: 1,
  },
  body: {
    padding: '24px 20px', display: 'flex', flexDirection: 'column', flex: 1, overflowY: 'auto',
  },
  searchSection: { display: 'flex', flexDirection: 'column', gap: '16px', minHeight: '300px' },
  status: { color: 'var(--text-2)', fontSize: '13px', textAlign: 'center' },
  resultsList: { display: 'flex', flexDirection: 'column', gap: '4px' },
  resultItem: {
    display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px',
    background: 'var(--bg-1)', borderRadius: 'var(--radius)', cursor: 'pointer',
    border: '1px solid transparent', transition: 'all var(--transition)',
  },
  iconSm: { width: '28px', height: '28px', borderRadius: '50%' },
  coinName: { fontSize: '14px', color: 'var(--text-0)', fontWeight: 600 },
  coinSymbol: { fontSize: '12px', color: 'var(--text-2)', textTransform: 'uppercase' },
  formSection: { display: 'flex', flexDirection: 'column', gap: '20px' },
  selectedCoinRow: {
    display: 'flex', alignItems: 'center', gap: '16px', padding: '16px',
    background: 'var(--bg-1)', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
  },
  iconLg: { width: '40px', height: '40px', borderRadius: '50%' },
  coinNameLg: { fontSize: '16px', color: 'var(--text-0)', fontWeight: 600, fontFamily: 'var(--font-display)' },
  changeBtn: { marginLeft: 'auto', background: 'none', color: 'var(--accent)', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500 },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  label: { fontSize: '12px', color: 'var(--text-2)', fontWeight: 500, letterSpacing: '0.02em' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  searchIcon: { position: 'absolute', left: '16px', color: 'var(--text-2)', fontSize: '14px', pointerEvents: 'none' },
  currencySymbol: { position: 'absolute', left: '16px', color: 'var(--text-2)', fontSize: '16px', fontFamily: 'var(--font-mono)', pointerEvents: 'none' },
  input: {
    width: '100%', padding: '12px 16px', paddingLeft: '40px',
    background: 'var(--bg-1)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    color: 'var(--text-0)', fontSize: '16px', fontFamily: 'var(--font-mono)', outline: 'none',
    transition: 'border-color var(--transition)',
  },
  summary: { padding: '12px', background: 'rgba(0, 212, 255, 0.05)', border: '1px solid var(--accent)', borderRadius: 'var(--radius)', fontSize: '14px', color: 'var(--text-1)', textAlign: 'center' },
  footer: {
    padding: '16px 20px', borderTop: '1px solid var(--border)',
    display: 'flex', justifyContent: 'flex-end', gap: '12px', background: 'var(--bg-1)',
  },
  cancelBtn: { padding: '10px 20px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-1)', cursor: 'pointer', fontSize: '13px', fontWeight: 500, transition: 'all var(--transition)' },
  saveBtn: { padding: '10px 24px', background: 'var(--accent)', border: 'none', borderRadius: 'var(--radius)', color: '#000', cursor: 'pointer', fontSize: '13px', fontWeight: 600, transition: 'all var(--transition)', opacity: 1 },
};
