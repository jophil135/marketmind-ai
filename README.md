# MARKETMIND AI

A read-only cryptocurrency market intelligence dashboard built with React, Vite, Express and PostgreSQL-ready service boundaries.

## Included
- Responsive dark professional dashboard
- Live Binance market ticker data and candlesticks
- Historical candles and chart timeframe controls
- SMA, EMA, RSI, MACD, Bollinger Bands and ATR calculations
- Historical volatility, drawdown and historical VaR estimates
- News aggregation from public RSS feeds
- News-based topic/sentiment tagging (not a measure of all social media)
- AI-assisted market report endpoint using OpenAI when configured
- Rule-based analysis fallback when no AI key is configured
- Exportable market report JSON
- Health endpoint and graceful provider fallbacks

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and optionally add API keys.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open `http://localhost:5173`.

The app can display public Binance market data without an API key. News uses public RSS sources. AI-generated narrative requires `OPENAI_API_KEY`.

## Important limitations
This is an educational analytics tool, not a trading system. It does not execute trades, connect wallets, accept deposits, or give personalized investment instructions. Forecasts are scenarios with uncertainty, not guaranteed predictions. Political and social signals are only surfaced when supported by retrieved news; the app does not claim comprehensive coverage of social networks or political events.

## Deployment
Deploy the Express server and React client separately or serve the built `client/dist` directory from Express behind a reverse proxy. Set `CLIENT_ORIGIN` and secrets in your hosting provider's environment settings. Never commit `.env`.

## Verification
- `npm run build` builds the frontend.
- `npm start` starts the API server.
- `GET /api/health` checks service status.
