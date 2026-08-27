jest.mock("firebase-functions/v2/scheduler", () => ({
  onSchedule: jest.fn((_, handler) => handler),
}));
jest.mock("firebase-functions/v2/https", () => ({
  onRequest: jest.fn((...args) => args.at(-1)),
}));
jest.mock("../plaid");
jest.mock("../twilio");
jest.mock("../format");

const { fetchAllBalances } = require("../plaid");
const { sendWhatsApp } = require("../twilio");
const { formatMessage } = require("../format");
const { dailyBalanceNotifier: handler } = require("../index");

beforeEach(() => {
  jest.clearAllMocks();
});

describe("dailyBalanceNotifier handler", () => {
  test("fetches balances, formats, and sends message", async () => {
    const accounts = [{ name: "Schwab Investor Checking", balance: 100, currency: "USD" }];
    fetchAllBalances.mockResolvedValue(accounts);
    formatMessage.mockReturnValue("formatted message");
    sendWhatsApp.mockResolvedValue("SM123");

    await handler();

    expect(fetchAllBalances).toHaveBeenCalled();
    expect(formatMessage).toHaveBeenCalledWith(accounts);
    expect(sendWhatsApp).toHaveBeenCalledWith("formatted message");
  });

  test("logs error and does not throw when fetchAllBalances fails", async () => {
    fetchAllBalances.mockRejectedValue(new Error("Plaid down"));
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(handler()).resolves.not.toThrow();
    expect(consoleSpy).toHaveBeenCalledWith(
      "dailyBalanceNotifier failed:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  test("logs error and does not throw when sendWhatsApp fails", async () => {
    fetchAllBalances.mockResolvedValue([]);
    formatMessage.mockReturnValue("msg");
    sendWhatsApp.mockRejectedValue(new Error("Twilio down"));
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(handler()).resolves.not.toThrow();
    expect(consoleSpy).toHaveBeenCalledWith(
      "dailyBalanceNotifier failed:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });
});
