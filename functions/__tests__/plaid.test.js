const { fetchAllBalances } = require("../plaid");

function makeMockClient(responsesByToken) {
  return {
    accountsBalanceGet: jest.fn(({ access_token }) => {
      const response = responsesByToken[access_token];
      if (!response) throw new Error(`Unexpected token: ${access_token}`);
      return Promise.resolve(response);
    }),
  };
}

const SCHWAB_TOKEN = "token_schwab";
const MERCURY_TOKEN = "token_mercury";
const PAYPAL_TOKEN = "token_paypal";

beforeEach(() => {
  process.env.PLAID_ACCESS_TOKEN_SCHWAB = SCHWAB_TOKEN;
  process.env.PLAID_ACCESS_TOKEN_MERCURY = MERCURY_TOKEN;
  process.env.PLAID_ACCESS_TOKEN_PAYPAL = PAYPAL_TOKEN;
});

afterEach(() => {
  delete process.env.PLAID_ACCESS_TOKEN_SCHWAB;
  delete process.env.PLAID_ACCESS_TOKEN_MERCURY;
  delete process.env.PLAID_ACCESS_TOKEN_PAYPAL;
});

function makeBalanceResponse(balance, currency = "USD") {
  return {
    data: {
      accounts: [
        {
          account_id: "account-id",
          name: "Checking",
          balances: { current: balance, iso_currency_code: currency },
        },
      ],
    },
  };
}

describe("fetchAllBalances", () => {
  test("returns balances for all three accounts", async () => {
    const client = makeMockClient({
      [SCHWAB_TOKEN]: makeBalanceResponse(12345.67),
      [MERCURY_TOKEN]: makeBalanceResponse(8900.12),
      [PAYPAL_TOKEN]: makeBalanceResponse(432.5),
    });

    const accounts = await fetchAllBalances(client);

    expect(accounts).toHaveLength(3);
    expect(accounts[0]).toMatchObject({ institution: "Schwab", name: "Checking", current: 12345.67, currency: "USD", status: "available" });
    expect(accounts[1]).toMatchObject({ institution: "Mercury", current: 8900.12 });
    expect(accounts[2]).toMatchObject({ institution: "PayPal", current: 432.5 });
  });

  test("returns null balance when one account fetch fails", async () => {
    const client = makeMockClient({
      [SCHWAB_TOKEN]: makeBalanceResponse(12345.67),
      [PAYPAL_TOKEN]: makeBalanceResponse(432.5),
    });
    client.accountsBalanceGet.mockImplementation(({ access_token }) => {
      if (access_token === MERCURY_TOKEN) return Promise.reject(new Error("Plaid error"));
      if (access_token === SCHWAB_TOKEN) return Promise.resolve(makeBalanceResponse(12345.67));
      if (access_token === PAYPAL_TOKEN) return Promise.resolve(makeBalanceResponse(432.5));
    });

    const accounts = await fetchAllBalances(client);

    expect(accounts).toHaveLength(3);
    expect(accounts[1]).toMatchObject({ institution: "Mercury", current: null, status: "unavailable" });
    expect(accounts[0].current).toBe(12345.67);
    expect(accounts[2].current).toBe(432.5);
  });

  test("returns null balance for all accounts when all fail", async () => {
    const client = {
      accountsBalanceGet: jest.fn().mockRejectedValue(new Error("Network error")),
    };

    const accounts = await fetchAllBalances(client);

    expect(accounts).toHaveLength(3);
    expect(accounts.every((a) => a.current === null)).toBe(true);
  });

  test("uses iso_currency_code from response", async () => {
    const client = makeMockClient({
      [SCHWAB_TOKEN]: makeBalanceResponse(100, "EUR"),
      [MERCURY_TOKEN]: makeBalanceResponse(200, "USD"),
      [PAYPAL_TOKEN]: makeBalanceResponse(300, "GBP"),
    });

    const accounts = await fetchAllBalances(client);
    expect(accounts[0].currency).toBe("EUR");
    expect(accounts[2].currency).toBe("GBP");
  });

  test("defaults currency to USD when iso_currency_code is missing", async () => {
    const client = {
      accountsBalanceGet: jest.fn().mockResolvedValue({
        data: {
          accounts: [{ account_id: "id", name: "Checking", balances: { current: 100, iso_currency_code: null } }],
        },
      }),
    };

    const accounts = await fetchAllBalances(client);
    expect(accounts[0].currency).toBe("USD");
  });
});
