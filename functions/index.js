const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onRequest } = require("firebase-functions/v2/https");
const { fetchAllBalances } = require("./plaid");
const { sendWhatsApp } = require("./twilio");
const { formatMessage } = require("./format");
const { handleIncomingMessage } = require("./webhook");
const { handleBalancesRequest } = require("./balances-api");

const SCHEDULE_CRON = process.env.SCHEDULE_CRON || "0 8 * * *";
const SCHEDULE_TIMEZONE = process.env.SCHEDULE_TIMEZONE || "America/New_York";

exports.dailyBalanceNotifier = onSchedule(
  { schedule: SCHEDULE_CRON, timeZone: SCHEDULE_TIMEZONE },
  async () => {
    try {
      const accounts = await fetchAllBalances();
      const message = formatMessage(accounts);
      await sendWhatsApp(message);
    } catch (err) {
      console.error("dailyBalanceNotifier failed:", err);
    }
  }
);

exports.whatsappWebhook = onRequest(handleIncomingMessage);
exports.balances = onRequest({ cors: false }, handleBalancesRequest);
