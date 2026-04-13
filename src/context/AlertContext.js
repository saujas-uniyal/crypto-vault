import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSimplePrices } from '../api/coingecko';

const AlertContext = createContext();

export function useAlerts() {
  return useContext(AlertContext);
}

export function AlertProvider({ children }) {
  const [alerts, setAlerts] = useState(() => {
    try {
      const saved = localStorage.getItem('crypto_alerts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [toastAlert, setToastAlert] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('crypto_alerts', JSON.stringify(alerts));
    } catch {
      // ignore
    }
  }, [alerts]);

  const checkPrices = useCallback(async () => {
    // get unique active coin ids
    const activeAlerts = alerts.filter(a => !a.isTriggered);
    if (activeAlerts.length === 0) return;

    const coinIds = [...new Set(activeAlerts.map(a => a.coinId))];
    
    try {
      const res = await getSimplePrices(coinIds);
      const prices = res.data;
      
      let triggeredAny = false;
      let lastTriggered = null;

      const newAlerts = alerts.map(alert => {
        if (alert.isTriggered) return alert;
        
        const currentPrice = prices[alert.coinId]?.usd;
        if (currentPrice === undefined) return alert;

        let triggered = false;
        if (alert.condition === 'above' && currentPrice >= alert.targetPrice) {
          triggered = true;
        } else if (alert.condition === 'below' && currentPrice <= alert.targetPrice) {
          triggered = true;
        }

        if (triggered) {
          triggeredAny = true;
          lastTriggered = { ...alert, isTriggered: true, triggerPrice: currentPrice };
          return lastTriggered;
        }
        return alert;
      });

      if (triggeredAny) {
        setAlerts(newAlerts);
        setToastAlert(lastTriggered);
      }
    } catch (err) {
      console.error('Failed to check prices for alerts:', err);
    }
  }, [alerts]);

  // Check prices every 60 seconds
  useEffect(() => {
    const t = setInterval(checkPrices, 60000);
    return () => clearInterval(t);
  }, [checkPrices]);

  const addAlert = (coin, targetPrice, condition) => {
    const newAlert = {
      id: Date.now().toString(),
      coinId: coin.id,
      coinName: coin.name,
      coinSymbol: coin.symbol,
      coinImage: coin.image ?? coin.thumb,
      targetPrice,
      condition, // 'above' or 'below'
      isTriggered: false,
      createdAt: Date.now(),
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const dismissToast = () => setToastAlert(null);

  const value = {
    alerts,
    addAlert,
    removeAlert,
    toastAlert,
    dismissToast,
  };

  return (
    <AlertContext.Provider value={value}>
      {children}
    </AlertContext.Provider>
  );
}
