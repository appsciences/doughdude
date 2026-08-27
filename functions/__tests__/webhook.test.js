jest.mock("../plaid");
jest.mock("../format");

const { fetchAllBalances } = require("../plaid");
const { formatMessage } = require("../format");
const { handleIncomingMessage, twimlReply, escapeXml } = require("../webhook");

const ACCOUNT_SID = "ACtest123";

beforeEach(() => {
  process.env.TWILIO_ACCOUNT_SID = ACCOUNT_SID;
  jest.clearAllMocks();
});

afterEach(() => {
  delete process.env.TWILIO_ACCOUNT_SID;
});

function makeReq(accountSid = ACCOUNT_SID) {
  return { body: { AccountSid: accountSid } };
}

function makeRes() {
  const res = {
    status: jest.fn().mockReturnThis(),
    send: jest.fn(),
    set: jest.fn(),
  };
  return res;
}

describe("escapeXml", () => {
  test("escapes ampersands", () => {
    expect(escapeXml("Schwab & Mercury")).toBe("Schwab &amp; Mercury");
  });

  test("escapes angle brackets", () => {
    expect(escapeXml("<balance>")).toBe("&lt;balance&gt;");
  });

  test("escapes quotes", () => {
    expect(escapeXml('"hello"')).toBe("&quot;hello&quot;");
  });

  test("leaves plain text unchanged", () => {
    expect(escapeXml("Total: $1,000.00")).toBe("Total: $1,000.00");
  });
});

describe("twimlReply", () => {
  test("wraps message in TwiML envelope", () => {
    const xml = twimlReply("Hello");
    expect(xml).toContain("<Response>");
    expect(xml).toContain("<Message>Hello</Message>");
  });

  test("escapes special characters in message", () => {
    const xml = twimlReply("Balance: $1,000 & change");
    expect(xml).toContain("Balance: $1,000 &amp; change");
  });
});

describe("handleIncomingMessage", () => {
  test("returns 403 when AccountSid does not match", async () => {
    const req = makeReq("ACwrong");
    const res = makeRes();

    await handleIncomingMessage(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.send).toHaveBeenCalledWith("Forbidden");
  });

  test("sets Content-Type to text/xml", async () => {
    const req = makeReq();
    const res = makeRes();
    fetchAllBalances.mockResolvedValue([]);
    formatMessage.mockReturnValue("msg");

    await handleIncomingMessage(req, res);

    expect(res.set).toHaveBeenCalledWith("Content-Type", "text/xml");
  });

  test("fetches balances and replies with formatted message", async () => {
    const accounts = [{ name: "Schwab Investor Checking", balance: 100, currency: "USD" }];
    fetchAllBalances.mockResolvedValue(accounts);
    formatMessage.mockReturnValue("💰 Daily Balance Report\nTotal: $100.00");

    const req = makeReq();
    const res = makeRes();

    await handleIncomingMessage(req, res);

    expect(fetchAllBalances).toHaveBeenCalled();
    expect(formatMessage).toHaveBeenCalledWith(accounts);
    expect(res.send).toHaveBeenCalledWith(expect.stringContaining("Daily Balance Report"));
  });

  test("replies with error message when fetchAllBalances throws", async () => {
    fetchAllBalances.mockRejectedValue(new Error("Plaid down"));
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    const req = makeReq();
    const res = makeRes();

    await handleIncomingMessage(req, res);

    expect(res.send).toHaveBeenCalledWith(
      expect.stringContaining("something went wrong")
    );
    consoleSpy.mockRestore();
  });

  test("reply is valid TwiML XML", async () => {
    fetchAllBalances.mockResolvedValue([]);
    formatMessage.mockReturnValue("Total: $0.00");

    const req = makeReq();
    const res = makeRes();

    await handleIncomingMessage(req, res);

    const xml = res.send.mock.calls[0][0];
    expect(xml).toMatch(/^<\?xml/);
    expect(xml).toContain("<Response>");
    expect(xml).toContain("</Response>");
  });
});
