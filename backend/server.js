require('dotenv').config();

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Rate limiting to prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per window
});
app.use(limiter);

// CORS configuration - allow all origins for now, but can restrict
app.use(cors({ origin: true, credentials: true }));

// Enable JSON body parsing
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ---- NIFTY 50 / Index Data Endpoints ----
app.get('/api/index/nifty50', async (req, res) => {
  try {
    // Using Alpha Vantage or similar - we'll use a proxy approach
    const apiKey = process.env.NSE_API_KEY || 'demo_key';
    const url = `https://www.nseindia.com/api/quote?symbol=NIFTY%2050`;

    // This is a proxy - actual NSE requires proper API access
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    res.json({
      symbol: response.data.underlyingValue || 'NIFTY 50',
      price: response.data.lastPrice || 0,
      change: response.data.change || 0,
      changePercent: response.data.pChange || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    // Fallback demo data
    res.json({
      symbol: 'NIFTY 50',
      price: 19500 + Math.random() * 100,
      change: (Math.random() - 0.5) * 50,
      changePercent: (Math.random() - 0.5) * 2,
      timestamp: new Date().toISOString(),
      demo: true,
      error: error.message
    });
  }
});

app.get('/api/index/bank-nifty', async (req, res) => {
  try {
    const apiKey = process.env.NSE_API_KEY || 'demo_key';
    const url = `https://www.nseindia.com/api/quote?symbol=BANKNIFTY`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    res.json({
      symbol: 'BANKNIFTY',
      price: response.data.lastPrice || 0,
      change: response.data.change || 0,
      changePercent: response.data.pChange || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({
      symbol: 'BANKNIFTY',
      price: 42000 + Math.random() * 200,
      change: (Math.random() - 0.5) * 100,
      changePercent: (Math.random() - 0.5) * 2,
      timestamp: new Date().toISOString(),
      demo: true
    });
  }
});

// ---- Real-time Trend Reversal Detection ----
const clients = new Set();

app.get('/api/reversal/alerts', (req, res) => {
  // Send initial data
  res.json({ alerts: getDemoReversalAlerts() });

  // Keep connection open for future updates
  clients.add(res);

  // Remove client on close
  res.on('close', () => {
    clients.delete(res);
  });
});

// SSE endpoint for live updates
app.get('/api/reversal/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const clientId = Date.now() + '-' + Math.random();

  // Send initial data
  res.write(`data: ${JSON.stringify({ type: 'init', alerts: getDemoReversalAlerts() })}\n\n`);

  // Keep connection alive and send updates
  const interval = setInterval(() => {
    if (clients.size > 0) {
      const newAlert = generateNewReversalAlert();
      res.write(`data: ${JSON.stringify({ type: 'update', alert: newAlert })}\n\n`);
    }
  }, 30000); // Update every 30 seconds

  // Cleanup on disconnect
  req.on('close', () => {
    clearInterval(interval);
    clients.delete(res);
    res.end();
  });
});

function getDemoReversalAlerts() {
  const patterns = [
    { symbol: 'RELIANCE', type: 'morning-reversal', strength: 'high', direction: 'down' },
    { symbol: 'TCS', type: 'afternoon-breakout', strength: 'medium', direction: 'up' },
    { symbol: 'INFY', type: 'range-break', strength: 'medium', direction: 'down' },
  ];

  return patterns.map(p => ({
    ...p,
    timestamp: new Date(Date.now() - Math.random() * 60000).toISOString(),
    price: 1500 + Math.random() * 500,
    reversalScore: (Math.random() * 100).toFixed(1)
  }));
}

function generateNewReversalAlert() {
  const symbols = ['RELIANCE', 'TCS', 'INFY', 'HDFC', 'ICICIBANK'];
  const types = ['morning-reversal', 'afternoon-breakout', 'range-break', 'after-hours-surge'];

  const randomSymbol = symbols[Math.floor(Math.random() * symbols.length)];
  const randomType = types[Math.floor(Math.random() * types.length)];

  return {
    symbol: randomSymbol,
    type: randomType,
    strength: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
    direction: Math.random() > 0.5 ? 'up' : 'down',
    price: 1000 + Math.random() * 1000,
    reversalScore: (Math.random() * 100).toFixed(1),
    timestamp: new Date().toISOString()
  };
}

// ---- Historical Data Endpoints ----
app.get('/api/historical/:symbol/:timeframe', async (req, res) => {
  try {
    const { symbol, timeframe } = req.params;

    // Map timeframes to API formats
    const tfMap = { '1m': '1min', '5m': '5min', '15m': '15min', '1h': '60min', '1d': 'Daily' };
    const apiTimeframe = tfMap[timeframe] || '15min';

    const url = `https://www.nseindia.com/api/historical-data?symbol=${symbol}&segmentType=EQ&dateRange=${apiTimeframe}`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    res.json({
      symbol,
      timeframe,
      data: response.data.data || [],
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    // Demo fallback data
    const demoData = Array.from({ length: 100 }, (_, i) => ({
      timestamps: new Date(Date.now() - i * 86400000).toISOString(),
      open: 100 + Math.random() * 50,
      high: 100 + Math.random() * 50 + 5,
      low: 100 - Math.random() * 50 - 5,
      close: 100 + Math.random() * 50,
      volume: Math.random() * 1000000
    }));

    res.json({ symbol, timeframe, data: demoData, demo: true });
  }
});

// ---- FII/DII Flow Data ----
app.get('/api/fii-dii', async (req, res) => {
  try {
    const url = 'https://www.nseindia.com/api/fii-dii';
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    res.json({
      fiiNet: response.data.fiiNet || 0,
      diiNet: response.data.diiNet || 0,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({
      fiiNet: (Math.random() - 0.5) * 1000,
      diiNet: (Math.random() - 0.5) * 1000,
      timestamp: new Date().toISOString(),
      demo: true
    });
  }
});

// ---- Open Interest Change Data ----
app.get('/api/oi-change/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const url = `https://www.nseindia.com/api/option-chain-indices?symbol=${symbol}`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    const oiData = response.data;
    const changeInOi = oiData.changeInOI || 0;
    totalOI = oiData.totalOI || 0;

    res.json({
      symbol,
      changeInOI,
      totalOI,
      premium: oiData.strikePrice,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({
      symbol: req.params.symbol,
      changeInOI: (Math.random() - 0.5) * 500000,
      totalOI: 5000000 + Math.random() * 1000000,
      timestamp: new Date().toISOString(),
      demo: true
    });
  }
});

// ---- Options Chain Data ----
app.get('/api/options/chain/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const url = `https://www.nseindia.com/api/option-chain-indices?symbol=${symbol}`;

    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    res.json({
      symbol,
      data: response.data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({
      symbol: req.params.symbol,
      demo: true,
      error: error.message
    });
  }
});

// ---- VWAP Calculation Endpoint ----
app.get('/api/vwap/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    // In a real implementation, this would calculate VWAP from volume and price data
    // For now, return mock data based on typical VWAP behavior
    const basePrice = Math.random() * 2000 + 500;
    const vwap = basePrice + (Math.random() - 0.5) * 50;

    res.json({
      symbol,
      vwap,
      deviation: ((Math.random() - 0.5) * 2).toFixed(2),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.json({ symbol: req.params.symbol, demo: true, error: error.message });
  }
});

// ---- Sector/Index Data ----
app.get('/api/sectors', async (req, res) => {
  try {
    const sectors = [
      { name: 'NIFTY 50', symbol: 'NIFTY50', change: 0.5 },
      { name: 'Bank Nifty', symbol: 'BANKNIFTY', change: 1.2 },
      { name: 'IT', symbol: 'NIFTYIT', change: -0.3 },
      { name: 'Pharma', symbol: 'NIFTYPHARMA', change: 0.8 },
      { name: 'FMCG', symbol: 'NIFTYFMCG', change: -0.1 },
      { name: 'Auto', symbol: 'NIFTYAUTO', change: 1.5 },
      { name: 'Energy', symbol: 'NIFTYENERGY', change: -0.8 },
      { name: 'Metal', symbol: 'NIFTYMETAL', change: 2.1 },
    ];
    res.json({ sectors, timestamp: new Date().toISOString() });
  } catch (error) {
    res.json({ sectors: [], demo: true });
  }
});

app.listen(PORT, () => {
  console.log(`📈 Trend Reversal Backend running on port ${PORT}`);
  console.log(`🔗 API endpoints available:`);
  console.log(`   GET /api/health`);
  console.log(`   GET /api/index/nifty50`);
  console.log(`   GET /api/index/bank-nifty`);
  console.log(`   GET /api/reversal/alerts`);
  console.log(`   GET /api/reversal/stream`);
  console.log(`   GET /api/historical/:symbol/:timeframe`);
  console.log(`   GET /api/fii-dii`);
  console.log(`   GET /api/oi-change/:symbol`);
  console.log(`   GET /api/options/chain/:symbol`);
  console.log(`   GET /api/vwap/:symbol`);
  console.log(`   GET /api/sectors`);
});