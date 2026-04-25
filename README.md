# Finance Portal

A full-stack web application for managing personal finances, connecting bank accounts, and tracking stocks in real-time.

## Features

- 🔗 **Bank Integration** — Connect your bank accounts via Plaid API
- 📈 **Real-time Stocks** — Live stock market data from Finnhub
- 💰 **Dashboard** — View balances, transactions, and portfolio
- ⭐ **Watchlist** — Track your favorite stocks

## Tech Stack

- **Frontend**: React + TypeScript
- **Backend**: Node.js + Express
- **APIs**: Plaid (banking), Finnhub (stocks)

## Getting Started

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment

Copy `.env.example` to `.env` and add your API keys:

```bash
cp .env.example .env
```

### 3. Get API Keys

- **Plaid**: [plaid.com](https://plaid.com) — Sign up for free API keys
- **Finnhub**: [finnhub.io](https://finnhub.io) — Free tier available

### 4. Run the App

```bash
# Development (both frontend + backend)
npm run dev
```

The app will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## Project Structure

```
/client          # React frontend
/server          # Express backend
  /services      # API integrations (Plaid, Finnhub)
  /routes        # API routes
  index.js       # Server entry point
.env.example     # Environment template
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `POST /api/plaid/create-link-token` | Create Plaid link token |
| `POST /api/plaid/exchange-token` | Exchange public token |
| `GET /api/plaid/accounts` | Get linked accounts |
| `GET /api/plaid/transactions` | Get transactions |
| `GET /api/stocks/quote/:symbol` | Get stock quote |
| `GET /api/stocks/search` | Search stocks |
| `GET /api/stocks/watchlist` | Get watchlist |

## License

MIT