import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { usePlaidLink } from 'react-plaid-link';

const API_URL = '/api';

function App() {
  const [view, setView] = useState('dashboard');
  const [linkToken, setLinkToken] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [stockQuotes, setStockQuotes] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    loadWatchlist();
  }, []);

  // Fetch quotes when watchlist changes
  useEffect(() => {
    if (watchlist.length > 0) {
      fetchQuotes();
    }
  }, [watchlist]);

  const loadWatchlist = async () => {
    try {
      const response = await axios.get(`${API_URL}/stocks/watchlist`);
      setWatchlist(response.data.watchlist);
    } catch (err) {
      console.error('Failed to load watchlist:', err);
    }
  };

  const fetchQuotes = async () => {
    const quotes = {};
    for (const symbol of watchlist) {
      try {
        const response = await axios.get(`${API_URL}/stocks/quote/${symbol}`);
        quotes[symbol] = response.data;
      } catch (err) {
        console.error(`Failed to fetch quote for ${symbol}:`, err);
      }
    }
    setStockQuotes(quotes);
  };

  const createLinkToken = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_URL}/plaid/create-link-token`, {
        userId: 'default-user',
      });
      setLinkToken(response.data.link_token);
    } catch (err) {
      setError('Failed to create link token. Make sure API keys are configured.');
      console.error(err);
    }
    setLoading(false);
  };

  const onPlaidSuccess = async (publicToken, metadata) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/plaid/exchange-token`, {
        publicToken,
        userId: 'default-user',
      });
      await loadAccounts();
    } catch (err) {
      setError('Failed to link account.');
      console.error(err);
    }
    setLoading(false);
  };

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: onPlaidSuccess,
  });

  useEffect(() => {
    if (linkToken && ready) {
      open();
    }
  }, [linkToken, ready, open]);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/plaid/accounts?userId=default-user`);
      setAccounts(response.data.accounts || []);
    } catch (err) {
      console.error('Failed to load accounts:', err);
    }
    setLoading(false);
  };

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}/plaid/transactions?userId=default-user&startDate=2024-01-01`
      );
      setTransactions(response.data.transactions || []);
    } catch (err) {
      console.error('Failed to load transactions:', err);
    }
    setLoading(false);
  };

  const searchStocks = async (query) => {
    if (!query) {
      setSearchResults([]);
      return;
    }
    try {
      const response = await axios.get(`${API_URL}/stocks/search?q=${query}`);
      setSearchResults(response.data.result || []);
    } catch (err) {
      console.error('Failed to search stocks:', err);
    }
  };

  const addToWatchlist = async (symbol) => {
    try {
      await axios.post(`${API_URL}/stocks/watchlist`, { symbol });
      await loadWatchlist();
      setSearchQuery('');
      setSearchResults([]);
    } catch (err) {
      setError('Failed to add to watchlist.');
      console.error(err);
    }
  };

  const removeFromWatchlist = async (symbol) => {
    try {
      await axios.delete(`${API_URL}/stocks/watchlist/${symbol}`);
      await loadWatchlist();
    } catch (err) {
      setError('Failed to remove from watchlist.');
      console.error(err);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount || 0);
  };

  const formatChange = (current, previous) => {
    if (!current || !previous) return '0.00%';
    const change = ((current - previous) / previous) * 100;
    return `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`;
  };

  const renderDashboard = () => (
    <div>
      <div className="grid">
        <div className="card">
          <h2>💳 Linked Accounts</h2>
          {accounts.length === 0 ? (
            <div className="empty-state">
              <p>No bank accounts linked yet.</p>
              <button className="btn" onClick={createLinkToken} disabled={loading}>
                {loading ? 'Connecting...' : 'Link Bank Account'}
              </button>
            </div>
          ) : (
            <div>
              {accounts.map((account, index) => (
                <div key={index} className="account-card">
                  <div className="account-name">{account.name}</div>
                  <div className="account-balance">
                    {formatCurrency(account.balances?.current)}
                  </div>
                  <div className="account-type">{account.subtype}</div>
                </div>
              ))}
              <button
                className="btn btn-secondary"
                onClick={createLinkToken}
                style={{ marginTop: '1rem' }}
              >
                Link Another Account
              </button>
            </div>
          )}
        </div>

        <div className="card">
          <h2>📈 Stock Watchlist</h2>
          {watchlist.length === 0 ? (
            <div className="empty-state">
              <p>No stocks in your watchlist.</p>
            </div>
          ) : (
            <div>
              {watchlist.map((symbol) => {
                const quote = stockQuotes[symbol];
                const price = quote?.c || 0;
                const change = formatChange(quote?.c, quote?.pc);
                const isPositive = change.startsWith('+');
                return (
                  <div key={symbol} className="stock-row">
                    <div>
                      <div className="stock-symbol">{symbol}</div>
                      <div className="stock-price">{formatCurrency(price)}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className={`stock-change ${isPositive ? 'positive' : 'negative'}`}>
                        {change}
                      </span>
                      <button
                        className="btn btn-secondary"
                        onClick={() => removeFromWatchlist(symbol)}
                        style={{ padding: '0.5rem' }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {error && <div className="error">{error}</div>}
    </div>
  );

  const renderStocks = () => (
    <div>
      <div className="card">
        <h2>🔍 Search Stocks</h2>
        <div className="watchlist-input">
          <input
            type="text"
            placeholder="Search for a stock symbol..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              searchStocks(e.target.value);
            }}
          />
        </div>
        {searchResults.length > 0 && (
          <div>
            {searchResults.slice(0, 5).map((result) => (
              <div
                key={result.symbol}
                className="stock-row"
                style={{ cursor: 'pointer' }}
                onClick={() => addToWatchlist(result.symbol)}
              >
                <div>
                  <div className="stock-symbol">{result.symbol}</div>
                  <div style={{ color: '#6b7280' }}>{result.description}</div>
                </div>
                <button className="btn" style={{ padding: '0.5rem 1rem' }}>
                  + Add
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2>⭐ Your Watchlist</h2>
        {watchlist.length === 0 ? (
          <div className="empty-state">
            <p>Search and add stocks to your watchlist above.</p>
          </div>
        ) : (
          <div>
            {watchlist.map((symbol) => {
              const quote = stockQuotes[symbol];
              const price = quote?.c || 0;
              const change = formatChange(quote?.c, quote?.pc);
              const isPositive = change.startsWith('+');
              return (
                <div key={symbol} className="stock-row">
                  <div>
                    <div className="stock-symbol">{symbol}</div>
                    <div className="stock-price">{formatCurrency(price)}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span className={`stock-change ${isPositive ? 'positive' : 'negative'}`}>
                      {change}
                    </span>
                    <button
                      className="btn btn-secondary"
                      onClick={() => removeFromWatchlist(symbol)}
                      style={{ padding: '0.5rem' }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderTransactions = () => (
    <div className="card">
      <h2>📋 Recent Transactions</h2>
      {transactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions yet. Link a bank account to see your transactions.</p>
          <button className="btn" onClick={createLinkToken} disabled={loading}>
            {loading ? 'Loading...' : 'Link Bank Account'}
          </button>
        </div>
      ) : (
        <div>
          {transactions.slice(0, 20).map((tx, index) => (
            <div key={index} className="stock-row">
              <div>
                <div className="stock-symbol">{tx.name}</div>
                <div style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  {new Date(tx.date).toLocaleDateString()}
                </div>
              </div>
              <div
                className="stock-price"
                style={{ color: tx.amount > 0 ? '#dc2626' : '#10b981' }}
              >
                {tx.amount > 0 ? '+' : ''}
                {formatCurrency(tx.amount)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="app">
      <header className="header">
        <h1>💰 Finance Portal</h1>
        <nav className="nav">
          <button
            className={view === 'dashboard' ? 'active' : ''}
            onClick={() => setView('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={view === 'stocks' ? 'active' : ''}
            onClick={() => setView('stocks')}
          >
            Stocks
          </button>
          <button
            className={view === 'transactions' ? 'active' : ''}
            onClick={() => {
              setView('transactions');
              loadTransactions();
            }}
          >
            Transactions
          </button>
        </nav>
      </header>

      <main className="main">
        {view === 'dashboard' && renderDashboard()}
        {view === 'stocks' && renderStocks()}
        {view === 'transactions' && renderTransactions()}
      </main>
    </div>
  );
}

export default App;