const { PlaidApi, PlaidEnvironments, Configuration } = require("plaid");

const CONNECTIONS = [
  { env: "PLAID_ACCESS_TOKEN_SCHWAB", institution: "Schwab" },
  { env: "PLAID_ACCESS_TOKEN_MERCURY", institution: "Mercury" },
  { env: "PLAID_ACCESS_TOKEN_PAYPAL", institution: "PayPal" },
];

function createPlaidClient() {
  const config = new Configuration({
    basePath: PlaidEnvironments[process.env.PLAID_ENV || "development"],
    baseOptions: { headers: {
      "PLAID-CLIENT-ID": process.env.PLAID_CLIENT_ID,
      "PLAID-SECRET": process.env.PLAID_SECRET,
    } },
  });
  return new PlaidApi(config);
}

function normalizeAccount(account, institution) {
  return {
    id: account.account_id,
    institution,
    name: account.name || account.official_name || institution,
    available: account.balances.available,
    current: account.balances.current,
    currency: account.balances.iso_currency_code || "USD",
    status: "available",
  };
}

async function fetchAllBalances(plaidClientOverride) {
  const plaidClient = plaidClientOverride || createPlaidClient();
  const groups = await Promise.all(CONNECTIONS.map(async ({ env, institution }) => {
    const token = process.env[env];
    if (!token) return [{ id: env, institution, name: institution, available: null, current: null, currency: "USD", status: "unavailable" }];
    try {
      const response = await plaidClient.accountsBalanceGet({ access_token: token });
      return response.data.accounts.map((account) => normalizeAccount(account, institution));
    } catch (error) {
      console.error(`Failed to fetch balances for ${institution}:`, error.message);
      return [{ id: env, institution, name: institution, available: null, current: null, currency: "USD", status: "unavailable" }];
    }
  }));
  return groups.flat();
}

module.exports = { fetchAllBalances, createPlaidClient };
