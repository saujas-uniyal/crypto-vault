import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WatchlistProvider } from './context/WatchlistContext';
import { ThemeProvider } from './context/ThemeContext';
import { AlertProvider } from './context/AlertContext';
import { PortfolioProvider } from './context/PortfolioContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Charts from './pages/Charts';
import Compare from './pages/Compare';
import Alerts from './pages/Alerts';
import AlertToast from './components/AlertToast';

export default function App() {
  return (
    <ThemeProvider>
      <WatchlistProvider>
        <PortfolioProvider>
          <AlertProvider>
            <BrowserRouter>
              <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 1 }}>
                <Navbar />
                <main style={{ flex: 1 }}>
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/portfolio" element={<Portfolio />} />
                    <Route path="/charts" element={<Charts />} />
                    <Route path="/charts/:coinId" element={<Charts />} />
                    <Route path="/compare" element={<Compare />} />
                    <Route path="/alerts" element={<Alerts />} />
                  </Routes>
                </main>
                <AlertToast />
              </div>
            </BrowserRouter>
          </AlertProvider>
        </PortfolioProvider>
      </WatchlistProvider>
    </ThemeProvider>
  );
}
