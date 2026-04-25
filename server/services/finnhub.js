const FINNHUB_API_KEY = process.env.FINNHUB_API_KEY;
const BASE_URL = 'https://finnhub.io/api/v1';

// Get real-time quote
const getQuote = async (symbol) => {
  const response = await fetch(
    `${BASE_URL}/quote?symbol=${symbol}&token=${FINNHUB_API_KEY}`
  );
  return response.json();
};

// Search for stocks
const searchStocks = async (query) => {
  const response = await fetch(
    `${BASE_URL}/search?q=${encodeURIComponent(query)}&token=${FINNHUB_API_KEY}`
  );
  return response.json();
};

// Get company profile
const getCompanyProfile = async (symbol) => {
  const response = await fetch(
    `${BASE_URL}/stock/profile2?symbol=${symbol}&token=${FINNHUB_API_KEY}`
  );
  return response.json();
};

// Get market news
const getMarketNews = async () => {
  const response = await fetch(
    `${BASE_URL}/news?category=general&token=${FINNHUB_API_KEY}`
  );
  return response.json();
};

// In-memory watchlist (would use database in production)
let watchlist = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA'];

const getWatchlist = () => watchlist;

const addToWatchlist = (symbol) => {
  const upperSymbol = symbol.toUpperCase();
  if (!watchlist.includes(upperSymbol)) {
    watchlist.push(upperSymbol);
  }
  return watchlist;
};

const removeFromWatchlist = (symbol) => {
  watchlist = watchlist.filter((s) => s !== symbol.toUpperCase());
  return watchlist;
};

module.exports = {
  getQuote,
  searchStocks,
  getCompanyProfile,
  getMarketNews,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
};