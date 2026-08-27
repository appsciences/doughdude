const TIMEZONE = process.env.SCHEDULE_TIMEZONE || "America/New_York";

const ACCOUNT_ICONS = {
  "Schwab Investor Checking": "🏦",
  "Mercury Business Checking": "🏢",
  PayPal: "💳",
};

function formatCurrency(amount) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  });
}

function formatMessage(accounts) {
  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: TIMEZONE,
  });

  const lines = [`💰 Daily Balance Report`, `📅 ${dateStr}`, ``];

  let total = 0;

  for (const account of accounts) {
    const icon = ACCOUNT_ICONS[account.name] || "🏦";
    if (account.balance == null) {
      lines.push(`⚠️ ${account.name} — Unavailable`, ``);
    } else {
      total += account.balance;
      lines.push(`${icon} ${account.name}`, `   ${formatCurrency(account.balance)}`, ``);
    }
  }

  lines.push(`━━━━━━━━━━━━━━━`);
  lines.push(`Total: ${formatCurrency(total)}`);

  return lines.join("\n");
}

module.exports = { formatMessage, formatCurrency };
