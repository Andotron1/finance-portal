const express = require('express');
const router = express.Router();
const {
  createLinkToken,
  exchangePublicToken,
  getAccounts,
  getTransactions,
} = require('../services/plaid');

// Store access tokens (in production, use a database)
const accessTokens = new Map();

// Create link token
router.post('/create-link-token', async (req, res) => {
  try {
    const { userId } = req.body;
    const result = await createLinkToken(userId || 'default-user');
    res.json(result);
  } catch (error) {
    console.error('Plaid link token error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Exchange public token for access token
router.post('/exchange-token', async (req, res) => {
  try {
    const { publicToken, userId } = req.body;
    const result = await exchangePublicToken(publicToken);
    accessTokens.set(userId || 'default-user', result.access_token);
    res.json({ success: true, itemId: result.item_id });
  } catch (error) {
    console.error('Plaid token exchange error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get accounts
router.get('/accounts', async (req, res) => {
  try {
    const userId = req.query.userId || 'default-user';
    const accessToken = accessTokens.get(userId);
    if (!accessToken) {
      return res.status(400).json({ error: 'No linked account' });
    }
    const result = await getAccounts(accessToken);
    res.json(result);
  } catch (error) {
    console.error('Plaid accounts error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get transactions
router.get('/transactions', async (req, res) => {
  try {
    const userId = req.query.userId || 'default-user';
    const { startDate, endDate } = req.query;
    const accessToken = accessTokens.get(userId);
    if (!accessToken) {
      return res.status(400).json({ error: 'No linked account' });
    }
    const result = await getTransactions(
      accessToken,
      startDate || '2024-01-01',
      endDate || new Date().toISOString().split('T')[0]
    );
    res.json(result);
  } catch (error) {
    console.error('Plaid transactions error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;