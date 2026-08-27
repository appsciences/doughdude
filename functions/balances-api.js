const crypto = require("crypto");
const { fetchAllBalances } = require("./plaid");

function authorized(header) {
  const expected = process.env.BALANCES_API_TOKEN || "";
  const actual = (header || "").replace(/^Bearer\s+/i, "");
  if (!expected || expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
}

async function handleBalancesRequest(req, res) {
  res.set("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).send("Method Not Allowed");
  if (!authorized(req.headers.authorization)) return res.status(401).json({ error: "Unauthorized" });
  try {
    return res.json({ asOf: new Date().toISOString(), accounts: await fetchAllBalances() });
  } catch (error) {
    console.error("balances API failed:", error);
    return res.status(503).json({ error: "Balances unavailable" });
  }
}
module.exports = { handleBalancesRequest };
