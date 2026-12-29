# Indian Stock Market Trend Reversal Detection

A real-time web application for detecting trend reversals in Indian stock markets (NSE).

## Features

- **Live Trend Detection**: Morning reversals (9:15-10:15 AM), afternoon breakouts, after-hours surges
- **Multi-Timeframe Charts**: 1M, 5M, 15M, 1H, 1D timeframe analysis with TradingView lightweight charts
- **Index Watch**: NIFTY 50 and BANKNIFTY live performance with change percentages
- **Options & VWAP**: Options chain data and Volume Weighted Average Price analysis
- **FII/DII Flow**: Foreign and Domestic institutional investor flow tracking
- **Open Interest Changes**: Unusual OI detection for options stocks
- **Sector Performance**: Top sector gainers/losers dashboard
- **Real-time Alerts**: Push notifications for detected reversal patterns
- **No Login Required**: Full access without authentication

## Technology Stack

- **Frontend**: React + TypeScript + Vite
- **Charts**: TradingView Lightweight Charts
- **Backend**: Node.js + Express API proxy
- **Deployment**: Vercel

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Health check |
| `GET /api/index/nifty50` | NIFTY 50 live data |
| `GET /api/index/bank-nifty` | BANKNIFTY live data |
| `GET /api/reversal/alerts` | Trend reversal alerts |
| `GET /api/reversal/stream` | SSE stream for live updates |
| `GET /api/historical/:symbol/:timeframe` | Historical candle data |
| `GET /api/fii-dii` | FII/DII flow data |
| `GET /api/oi-change/:symbol` | Open interest change data |
| `GET /api/options/chain/:symbol` | Options chain data |
| `GET /api/vwap/:symbol` | VWAP calculation |
| `GET /api/sectors` | Sector performance data |

## Local Development

```bash
# Frontend
cd frontend
npm install
npm run dev

# Backend
cd backend
npm install
npm run dev

# Access at:
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
```

## Deployment on Vercel

1. Push this repository to GitHub
2. Import the project on Vercel
3. Add environment variables in Vercel dashboard:
   - `NSE_API_KEY` (optional - demo mode without key)
4. Deploy

## Data Sources

- Uses NSE India API (with proper headers for anti-bot measures)
- Falls back to demo data when API limits reached
- All API keys kept secure in environment variables

## Security

- No user authentication required
- API keys stored in environment variables only
- Rate limiting (100 requests/15min per IP)
- CORS configured for production domains
- Input sanitization on all endpoints