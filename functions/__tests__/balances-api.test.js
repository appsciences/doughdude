jest.mock("../plaid", () => ({ fetchAllBalances: jest.fn() }));

const { fetchAllBalances } = require("../plaid");
const { handleBalancesRequest } = require("../balances-api");

function responseRecorder() {
  return {
    statusCode: 200,
    body: null,
    headers: {},
    set(name, value) { this.headers[name] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    send(value) { this.body = value; return this; },
  };
}

describe("balances API", () => {
  beforeEach(() => {
    process.env.BALANCES_API_TOKEN = "secret-token";
    jest.clearAllMocks();
  });

  test("rejects requests without the bearer token", async () => {
    const res = responseRecorder();
    await handleBalancesRequest({ method: "GET", headers: {} }, res);
    expect(res.statusCode).toBe(401);
    expect(fetchAllBalances).not.toHaveBeenCalled();
  });

  test("returns normalized balances and timestamp", async () => {
    fetchAllBalances.mockResolvedValue([
      { id: "a1", institution: "Schwab", name: "Checking", available: 90, current: 100, currency: "USD", status: "available" },
    ]);
    const res = responseRecorder();

    await handleBalancesRequest({
      method: "GET",
      headers: { authorization: "Bearer secret-token" },
    }, res);

    expect(res.statusCode).toBe(200);
    expect(res.body.accounts).toHaveLength(1);
    expect(new Date(res.body.asOf).toISOString()).toBe(res.body.asOf);
    expect(res.headers["Cache-Control"]).toBe("no-store");
  });
});
