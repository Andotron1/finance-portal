const { Configuration, PlaidApi, PlaidEnvironments } = require('plaid');

const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

const plaidClient = new PlaidApi(configuration);

// Create link token for Plaid Link
const createLinkToken = async (userId) => {
  const request = {
    user: { client_user_id: userId },
    client_name: 'Finance Portal',
    products: ['auth', 'transactions'],
    country_codes: ['US'],
    language: 'en',
  };
  const response = await plaidClient.linkTokenCreate(request);
  return response.data;
};

// Exchange public token for access token
const exchangePublicToken = async (publicToken) => {
  const request = { public_token: publicToken };
  const response = await plaidClient.itemPublicTokenExchange(request);
  return response.data;
};

// Get accounts
const getAccounts = async (accessToken) => {
  const request = { access_token: accessToken };
  const response = await plaidClient.accountsGet(request);
  return response.data;
};

// Get transactions
const getTransactions = async (accessToken, startDate, endDate) => {
  const request = {
    access_token: accessToken,
    start_date: startDate,
    end_date: endDate,
  };
  const response = await plaidClient.transactionsGet(request);
  return response.data;
};

module.exports = {
  plaidClient,
  createLinkToken,
  exchangePublicToken,
  getAccounts,
  getTransactions,
};