const { fetchAllBalances } = require("./plaid");
const { formatMessage } = require("./format");

// Twilio validates requests using its auth token — this middleware rejects
// anything not coming from Twilio's servers.
function validateTwilioRequest(req) {
  const accountSid = req.body?.AccountSid;
  return accountSid === process.env.TWILIO_ACCOUNT_SID;
}

// Respond with TwiML so Twilio delivers the reply as a WhatsApp message.
function twimlReply(message) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Message>${escapeXml(message)}</Message>
</Response>`;
}

function escapeXml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function handleIncomingMessage(req, res) {
  if (!validateTwilioRequest(req)) {
    res.status(403).send("Forbidden");
    return;
  }

  res.set("Content-Type", "text/xml");

  try {
    const accounts = await fetchAllBalances();
    const message = formatMessage(accounts);
    res.send(twimlReply(message));
  } catch (err) {
    console.error("webhook handleIncomingMessage failed:", err);
    res.send(twimlReply("Sorry, something went wrong fetching your balances. Check the logs."));
  }
}

module.exports = { handleIncomingMessage, twimlReply, escapeXml };
