const { formatMessage, formatCurrency } = require("../format");

describe("formatCurrency", () => {
  test("formats whole dollars", () => {
    expect(formatCurrency(1000)).toBe("$1,000.00");
  });

  test("formats cents correctly", () => {
    expect(formatCurrency(432.5)).toBe("$432.50");
  });

  test("formats large numbers with commas", () => {
    expect(formatCurrency(12345.67)).toBe("$12,345.67");
  });

  test("formats zero", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });
});

describe("formatMessage", () => {
  const accounts = [
    { name: "Schwab Investor Checking", balance: 12345.67, currency: "USD" },
    { name: "Mercury Business Checking", balance: 8900.12, currency: "USD" },
    { name: "PayPal", balance: 432.5, currency: "USD" },
  ];

  test("includes header", () => {
    const msg = formatMessage(accounts);
    expect(msg).toContain("💰 Daily Balance Report");
  });

  test("includes date line", () => {
    const msg = formatMessage(accounts);
    expect(msg).toContain("📅");
  });

  test("renders all account names", () => {
    const msg = formatMessage(accounts);
    expect(msg).toContain("Schwab Investor Checking");
    expect(msg).toContain("Mercury Business Checking");
    expect(msg).toContain("PayPal");
  });

  test("renders formatted balances", () => {
    const msg = formatMessage(accounts);
    expect(msg).toContain("$12,345.67");
    expect(msg).toContain("$8,900.12");
    expect(msg).toContain("$432.50");
  });

  test("renders correct total", () => {
    const msg = formatMessage(accounts);
    // 12345.67 + 8900.12 + 432.50 = 21678.29
    expect(msg).toContain("Total: $21,678.29");
  });

  test("renders separator line", () => {
    const msg = formatMessage(accounts);
    expect(msg).toContain("━━━━━━━━━━━━━━━");
  });

  test("uses correct icons", () => {
    const msg = formatMessage(accounts);
    expect(msg).toContain("🏦 Schwab Investor Checking");
    expect(msg).toContain("🏢 Mercury Business Checking");
    expect(msg).toContain("💳 PayPal");
  });

  test("shows unavailable warning for null balance", () => {
    const withUnavailable = [
      { name: "Schwab Investor Checking", balance: 1000, currency: "USD" },
      { name: "Mercury Business Checking", balance: null, currency: "USD" },
      { name: "PayPal", balance: 500, currency: "USD" },
    ];
    const msg = formatMessage(withUnavailable);
    expect(msg).toContain("⚠️ Mercury Business Checking — Unavailable");
  });

  test("excludes unavailable accounts from total", () => {
    const withUnavailable = [
      { name: "Schwab Investor Checking", balance: 1000, currency: "USD" },
      { name: "Mercury Business Checking", balance: null, currency: "USD" },
      { name: "PayPal", balance: 500, currency: "USD" },
    ];
    const msg = formatMessage(withUnavailable);
    expect(msg).toContain("Total: $1,500.00");
  });

  test("handles all accounts unavailable", () => {
    const allUnavailable = [
      { name: "Schwab Investor Checking", balance: null, currency: "USD" },
      { name: "Mercury Business Checking", balance: null, currency: "USD" },
      { name: "PayPal", balance: null, currency: "USD" },
    ];
    const msg = formatMessage(allUnavailable);
    expect(msg).toContain("Total: $0.00");
    expect(msg).toContain("⚠️ Schwab Investor Checking — Unavailable");
    expect(msg).toContain("⚠️ Mercury Business Checking — Unavailable");
    expect(msg).toContain("⚠️ PayPal — Unavailable");
  });

  test("handles empty accounts array", () => {
    const msg = formatMessage([]);
    expect(msg).toContain("Total: $0.00");
    expect(msg).toContain("💰 Daily Balance Report");
  });
});
