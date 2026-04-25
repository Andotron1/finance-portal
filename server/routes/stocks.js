const express = require('express');
const router = express.Router();
const {
  getQuote,
  searchStocks,
  getCompanyProfile,
  getMarketNews,
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} = require('../services/finnhub');

// Get quote for a symbol
router.get('/quote/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await getQuote(symbol);
    res.json(result);
  } catch (error) {
    console.error('Stock quote error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Search stocks
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Query parameter required' });
    }
    const result = await searchStocks(q);
    res.json(result);
  } catch (error) {
    console.error('Stock search error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get company profile
router.get('/profile/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    const result = await getCompanyProfile(symbol);
    res.json(result);
  } catch (error) {
    console.error('Company profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get market news
router.get('/news', async (req, res) => {
  try {
    const result = await getMarketNews();
    res.json(result);
  } catch (error) {
    console.error('Market news error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get watchlist
router.get('/watchlist', (req, res) => {
  const watchlist = getWatchlist();
  res.json({ watchlist });
});

// Add to watchlist
router.post('/watchlist', (req, res) => {
  const { symbol } = req.body;
  if (!symbol) {
    return res.status(400).json({ error: 'Symbol required' });
  }
  const watchlist = addToWatchlist(symbol);
  res.json({ watchlist });
});

// Remove from watchlist
router.delete('/watchlist/:symbol', (req, res) => {
  const { symbol } = req.params;
  const watchlist = removeFromWatchlist(symbol);
  res.json({ watchlist });
});

module.exports = router;