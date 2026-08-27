require("dotenv").config({ path: "../.env" });

const { fetchAllBalances } = require("./plaid");
const { formatMessage } = require("./format");
const { sendWhatsApp } = require("./twilio");

async function main() {
  console.log("Fetching balances...");
  const accounts = await fetchAllBalances();
  console.log("Accounts:", JSON.stringify(accounts, null, 2));

  const message = formatMessage(accounts);
  console.log("\nFormatted message:\n");
  console.log(message);

  const sendFlag = process.argv.includes("--send");
  if (sendFlag) {
    console.log("\nSending WhatsApp message...");
    const sid = await sendWhatsApp(message);
    console.log("Sent! SID:", sid);
  } else {
    console.log("\n(Dry run — pass --send to actually send the WhatsApp)");
  }
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
