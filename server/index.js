require('dotenv').config();
const express = require('express');
const cors = require('cors');
const plaidRoutes = require('./routes/plaid');
const stocksRoutes = require('./routes/stocks');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/plaid', plaidRoutes);
app.use('/api/stocks', stocksRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});