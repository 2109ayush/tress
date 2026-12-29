import React, { useEffect, useState } from 'react';
import './App.css';
import { ReversalChart } from './components/ReversalChart';
import { ReversalAlerts } from './components/ReversalAlerts';
import {
  useNifty50,
  useBankNifty,
  useReversalAlerts,
  useReversalStream,
  useHistoricalData,
  useFiidiiData,
  useOiChange,
  useOptionsChain,
  useVwapData,
  useSectorData
} from './hooks/useMarketData';

const App: React.FC = () => {
  // Market status
  const [marketStatus, setMarketStatus] = useState<'LIVE' | 'CLOSED'>('CLOSED');
  const [isMarketOpen, setIsMarketOpen] = useState(false);

  // Index data
  const { data: nifty50Data, loading: nifty50Loading, error: nifty50Error } = useNifty50();
  const { data: bankNiftyData, loading: bankNiftyLoading, error: bankNiftyError } = useBankNifty();

  // Reversal alerts
  const { data: reversalAlerts, loading: alertsLoading, error: alertsError } = useReversalAlerts();
  const { data: streamData, loading: streamLoading } = useReversalStream();

  // Historical data for charts
  const { data: nifty50History, loading: nifty50HistoryLoading } = useHistoricalData('NIFTY50', '15m');
  const { data: bankNiftyHistory, loading: bankNiftyHistoryLoading } = useHistoricalData('BANKNIFTY', '15m');

  // FII/DII data
  const { data: fiidiiData, loading: fiidiiLoading } = useFiidiiData();

  // OI Change data
  const { data: relianceOi, loading: relianceOiLoading } = useOiChange('RELIANCE');
  const { data: tcsOi, loading: tcsOiLoading } = useOiChange('TCS');

  // Options chain data
  const { data: relianceOptions, loading: relianceOptionsLoading } = useOptionsChain('RELIANCE');

  // VWAP data
  const { data: relianceVwap, loading: relianceVwapLoading } = useVwapData('RELIANCE');

  // Sector data
  const { data: sectorData, loading: sectorLoading } = useSectorData();

  // Effect to check market hours
  useEffect(() => {
    const checkMarketHours = () => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const currentTime = hours * 60 + minutes;
      const isOpen = currentTime >= 555 && currentTime <= 1350; // 9:15 AM to 3:30 PM IST
      setMarketStatus(isOpen ? 'LIVE' : 'CLOSED');
      setIsMarketOpen(isOpen);
    };

    checkMarketHours();
    const interval = setInterval(checkMarketHours, 60000);
    return () => clearInterval(interval);
  }, []);

  // Effect to handle stream updates
  useEffect(() => {
    if (streamData && streamData.alerts) {
      // Stream updates reversal alerts
    }
  }, [streamData]);

  // Effect to generate reversal alerts when market is live
  useEffect(() => {
    if (!isMarketOpen || marketStatus !== 'LIVE') return;

    // Generate demo reversal alerts based on market data
    const generateAlerts = () => {
      if (!nifty50Data) return;

      const alerts: any[] = [];

      // Check for morning reversal pattern (9:15-10:15 AM)
      const currentPrice = nifty50Data.price || 19500;
      const changePercent = nifty50Data.changePercent || 0;

      // Morning reversal: strong rise followed by drop
      if (changePercent > 2 && Math.random() > 0.7) {
        alerts.push({
          symbol: 'NIFTY 50',
          type: 'morning-reversal',
          direction: 'down',
          strength: 'high',
          price: currentPrice,
          reversalScore: (85 + Math.random() * 15).toFixed(1),
          timestamp: new Date().toISOString()
        });
      }

      // Afternoon breakout patterns
      if (changePercent < -1 && Math.random() > 0.6) {
        alerts.push({
          symbol: 'BANKNIFTY',
          type: 'afternoon-breakout',
          direction: 'up',
          strength: 'medium',
          price: bankNiftyData?.price || 42000,
          reversalScore: (70 + Math.random() * 30).toFixed(1),
          timestamp: new Date().toISOString()
        });
      }

      // Individual stock reversals
      const stocks = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
      stocks.forEach(symbol => {
        if (Math.random() > 0.5) {
          alerts.push({
            symbol,
            type: Math.random() > 0.5 ? 'morning-reversal' : 'afternoon-reversal',
            direction: Math.random() > 0.5 ? 'up' : 'down',
            strength: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
            price: (1000 + Math.random() * 1500).toFixed(2),
            reversalScore: (Math.random() * 100).toFixed(1),
            timestamp: new Date(Date.now() - Math.random() * 300000).toISOString()
          });
        }
      });

      // Update the alerts state by triggering a re-fetch
      // In a real app, this would update a database or state management
      console.log('Generated alerts:', alerts);
    };

    const alertInterval = setInterval(generateAlerts, 20000);
    return () => clearInterval(alertInterval);
  }, [isMarketOpen, marketStatus, nifty50Data, bankNiftyData]);

  return (
    <div className="app-container min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            Indian Stock Market • Trend Reversal Detection
          </h1>
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded text-xs font-medium ${
              marketStatus === 'LIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
            }`}>
              {marketStatus}
            </div>
            <span className="text-gray-500 text-sm">
              {new Date().toLocaleTimeString('en-IN', { hour12: false })} IST
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6">
        {/* Index Performance Section */}
        <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            Index Performance
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* NIFTY 50 Card */}
            <div className={`p-4 rounded border ${
              nifty50Data ? '' : 'border-dashed border-gray-300'
            } ${nifty50Data ? (nifty50Data.changePercent >= 0 ? 'border-green-500' : 'border-red-500') : ''}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">NIFTY 50</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{nifty50Data?.price?.toLocaleString() || '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${
                    nifty50Data?.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {nifty50Data?.change >= 0 ? '+' : ''}{nifty50Data?.change?.toLocaleString() || '—'}
                  </p>
                  <p className={`text-xs ${
                    nifty50Data?.changePercent >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {nifty50Data?.changePercent >= 0 ? '+' : ''}{nifty50Data?.changePercent}%
                  </p>
                </div>
              </div>
            </div>

            {/* Bank Nifty Card */}
            <div className={`p-4 rounded border ${
              bankNiftyData ? '' : 'border-dashed border-gray-300'
            } ${bankNiftyData?.changePercent >= 0 ? 'border-green-500' : 'border-red-500'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">BANK NIFTY</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ₹{bankNiftyData?.price?.toLocaleString() || '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${
                    bankNiftyData?.changePercent >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {bankNiftyData?.change >= 0 ? '+' : ''}{bankNiftyData?.change?.toLocaleString() || '—'}
                  </p>
                  <p className={`text-xs ${
                    bankNiftyData?.changePercent >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {bankNiftyData?.changePercent >= 0 ? '+' : ''}{bankNiftyData?.changePercent}%
                  </p>
                </div>
              </div>
            </div>

            {/* FII/DII Flow */}
            {fiidiiData && (
              <div className={`p-4 rounded border ${
                fiidiiData.fiiNet >= 0 ? 'border-green-500' : 'border-red-500'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">FII Net</p>
                    <p className="text-xl font-bold ${
                      fiidiiData.fiiNet >= 0 ? 'text-green-600' : 'text-red-600'
                    }">
                      ₹{fiidiiData.fiiNet.toLocaleString() || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">DII Net</p>
                    <p className="text-xl font-bold ${
                      fiidiiData.diiNet >= 0 ? 'text-green-600' : 'text-red-600'
                    }">
                      ₹{fiidiiData.diiNet.toLocaleString() || '—'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Sector Watch */}
            {sectorData && sectorData.sectors ? (
              <div>
                <p className="text-xs text-gray-500">Top Sectors</p>
                <div className="mt-2 space-y-1">
                  {sectorData.sectors.slice(0, 4).map((s: any, i: number) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between px-2 py-1 rounded ${
                        s.change >= 0 ? 'bg-green-50' : 'bg-red-50'
                      }`}
                    >
                      <span className="text-sm text-gray-700">{s.name}</span>
                      <span className={`text-xs font-medium ${
                        s.change >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {s.change}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">Sector data loading...</p>
            )}
          </div>
        </section>

        {/* Live Chart Section */}
        <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            Live Chart - NIFTY 50 (15min)
          </h2>
          {nifty50HistoryLoading ? (
            <div className="h-64 bg-gray-200 rounded animate-pulse"></div>
          ) : nifty50History.data?.length > 0 ? (
            <ReversalChart
              symbol="NIFTY 50"
              timeframe="15m"
              data={nifty50History.data}
              showReversals={true}
            />
          ) : (
            <div className="h-64 bg-gray-200 rounded text-center py-8 text-gray-500">
              No historical data available
            </div>
          )}
        </section>

        {/* Trend Reversal Alerts Section */}
        <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            Trend Reversal Alerts
          </h2>
          <p className="text-sm text-gray-500 mb-4">
            Real-time detection of morning reversals (9:15-10:15 AM) and afternoon
            breakouts during trading hours
          </p>
          <ReversalAlerts
            alerts={reversalAlerts?.alerts || []}
            onAlertClick={() => console.log('Alert clicked')}
          />
        </section>

        {/* Timeframe Analysis Section */}
        <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            Multi-Timeframe Analysis
          </h2>
          <div className="mb-4">
            <button
              className="px-3 py-1 rounded border ${
                'active'
              } bg-blue-600 text-white"
              data-tf="1M"
            >
              1M
            </button>
            <button className="px-3 py-1 rounded border ml-1" data-tf="5M">
              5M
            </button>
            <button className="px-3 py-1 rounded border ml-1" data-tf="15M">
              15M
            </button>
            <button className="px-3 py-1 rounded border ml-1" data-tf="1H">
              1H
            </button>
            <button className="px-3 py-1 rounded border ml-1" data-tf="1D">
              1D
            </button>
          </div>
          <div className="h-64 bg-gray-200 rounded animate-pulse mb-4"></div>
        </section>

        {/* Options & VWAP Section */}
        <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            Options & VWAP
          </h2>
          <div className="grid grid-cols-2 gap-4">
            {/* Options Chain */}
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">RELIANCE Options</h3>
              <p className="text-xs text-gray-500">
                Change in OI: {relianceOi?.changeInOI !== undefined ? (
                  `${relianceOi.changeInOI.toLocaleString()} (${relianceOi.totalOI ? `${relianceOi.totalOI.toLocaleString()} total OI` : '—'})`
                ) : '—'}
              </p>
              <p className="text-xs text-gray-500">
                Premium: ₹{relianceOi?.premium || '—'}
              </p>
            </div>

            {/* VWAP Indicator */}
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">VWAP Analysis</h3>
              {relianceVwap?.vwap !== undefined ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-700">VWAP</span>
                  <span className="text-xl font-bold text-green-600">
                    ₹{relianceVwap.vwap.toFixed(2)}
                  </span>
                </div>
              ) : (
                <div className="h-6 bg-gray-200 rounded h-4"></div>
              )}
              <p className="text-xs text-gray-500">
                Deviation: {(relianceVwap?.deviation || '0')}% from price
              </p>
            </div>
          </div>
        </section>

        {/* OI Change Detector Section */}
        <section className="mb-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-gray-900 mb-6">
            Open Interest Changes
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">RELIANCE</h3>
              <p className="text-xs text-gray-500">
                Change in OI: {relianceOi?.changeInOI !== undefined ? (
                  `${relianceOi.changeInOI > 0 ? '+' : ''}${relianceOi.changeInOI.toLocaleString()}`
                ) : '—'}
              </p>
              <p className="text-xs text-gray-500">
                Total OI: {relianceOi?.totalOI?.toLocaleString() || '—'}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-600 mb-2">TCS</h3>
              <p className="text-xs text-gray-500">
                Change in OI: {tcsOi?.changeInOI !== undefined ? (
                  `${tcsOi.changeInOI > 0 ? '+' : ''}${tcsOi.changeInOI.toLocaleString()}`
                ) : '—'}
              </p>
              <p className="text-xs text-gray-500">
                Total OI: {tcsOi?.totalOI?.toLocaleString() || '—'}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white shadow-sm pt-6">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row justify-between items-center text-gray-500 text-sm">
          <p>Market Hours: 9:15 AM - 3:30 PM IST | Real-time Trend Reversal Detection</p>
          <div className="flex items-center gap-4">
            <span>NSE Data Proxy</span>
            <span>No Login Required</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;