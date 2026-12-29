import React, { useState, useEffect } from 'react';
import './App.css';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    // Check for saved preference or system preference
    const saved = localStorage.getItem('dark-mode');
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (saved) {
      setDarkMode(saved === 'true');
    } else if (systemDark) {
      setDarkMode(true);
    }

    // Update document for initial render
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [darkMode]);

  useEffect(() => {
    // Save preference and update DOM when darkMode changes
    localStorage.setItem('dark-mode', darkMode.toString());
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
    } else {
      document.documentElement.classList.remove('dark-mode');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="app-container">
      <header className="header-bar">
        <h1>Indian Stock Market Trend Reversal Detection</h1>
        <button
          className={`theme-toggle ${darkMode ? 'sun' : 'moon'}`}
          onClick={toggleDarkMode}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </header>

      <div className="dashboard">
        <div className="main-chart">
          <h2>Main Chart</h2>
          <div id="chart"></div>
        </div>
        <div className="trend-alerts">
          <h2>Trend Reversal Alerts</h2>
          <div className="alerts-container"></div>
        </div>
        <div className="index-watch">
          <h2>Index Watch (NIFTY 50 / Bank Nifty)</h2>
          <div className="index-indicators"></div>
        </div>
        <div className="timeframe-grid">
          <h2>Timeframe Analysis</h2>
          <div className="tf-grid"></div>
        </div>
        <div className="options-vwap">
          <h2>Options & VWAP</h2>
          <div className="options-data"></div>
        </div>
        <div className="fii-dii">
          <h2>FII/DII Flow</h2>
          <div className="flow-data"></div>
        </div>
        <div className="oi-detector">
          <h2>Open Interest Change</h2>
          <div className="oi-data"></div>
        </div>
      </div>
      <div className="footer">
        <p>Real-time trend reversal detection | Market Hours: 9:15 AM - 3:30 PM IST</p>
      </div>
    </div>
  );
};

export default App;