import React, { createContext, useContext, useState, useEffect } from 'react';

const PortfolioContext = createContext();

export function usePortfolio() {
  return useContext(PortfolioContext);
}

export function PortfolioProvider({ children }) {
  const [holdings, setHoldings] = useState(() => {
    try {
      const saved = localStorage.getItem('crypto_portfolio');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('crypto_portfolio', JSON.stringify(holdings));
    } catch {
      // ignore
    }
  }, [holdings]);

  const addHolding = (coin, quantity, buyPrice) => {
    const newTx = {
      id: Date.now().toString(),
      coinId: coin.id,
      coinName: coin.name,
      coinSymbol: coin.symbol,
      coinImage: coin.image ?? coin.thumb, // supports standard and search responses
      quantity: parseFloat(quantity),
      buyPrice: parseFloat(buyPrice),
      date: Date.now(),
    };
    setHoldings(prev => [...prev, newTx]);
  };

  const removeHolding = (id) => {
    setHoldings(prev => prev.filter(h => h.id !== id));
  };

  const value = {
    holdings,
    addHolding,
    removeHolding,
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}
