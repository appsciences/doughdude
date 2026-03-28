# Spec: Daily Bank Balance WhatsApp Notifier

## Overview

A Firebase Cloud Function that runs on a daily schedule, fetches account balances from Charles Schwab (Investor Checking), Mercury (Business Checking), and PayPal via Plaid, then sends a formatted summary message to the owner's WhatsApp via the Twilio Sandbox API.

---

## Goals

- Receive a WhatsApp message every morning with current balances across all accounts
- Require zero manual interaction after initial setup
- Keep costs effectively $0/month (within Firebase Blaze free tier)
- Be simple enough to maintain and debug without DevOps overhead

## Non-Goals

- No web UI or dashboard
- No historical tracking or database storage
- No alerts or thresholds (just a daily summary)
- No multi-user support

---

## Architecture

```
[Firebase Cloud Scheduler]
        ↓  (daily cron)
[Firebase Cloud Function]
        ↓
[Plaid API]
  - Charles Schwab Investor Checking
  - Mercury Business Checking
  - PayPal
        ↓
[Format Message]
        ↓
[Twilio WhatsApp Sandbox API]
        ↓
[Owner's WhatsApp]
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Firebase Cloud Functions (Node.js) |
| Scheduler | Firebase Cloud Scheduler (cron) |
| Bank data | Plaid API |
| Messaging | Twilio WhatsApp Sandbox |
| Secrets | Firebase environment config / Secret Manager |
| Language | JavaScript (Node.js 18+) |
| Dev tooling | Claude Code |

---

## Project Structure

```
bank-balance-notifier/
├── functions/
│   ├── index.js          # Cloud Function entry point + scheduler
│   ├── plaid.js          # Plaid client + balance fetching logic
│   ├── twilio.js         # Twilio WhatsApp send logic
│   ├── format.js         # Message formatting
│   └── package.json      # Dependencies
├── .env.example          # Template for required environment variables
├── .gitignore            # Must include .env and any secrets
├── firebase.json         # Firebase project config
└── README.md             # Setup instructions
```

---

## Environment Variables

All secrets are stored as Firebase environment config or Secret Manager — never hardcoded.

```
# Plaid
PLAID_CLIENT_ID=
PLAID_SECRET=
PLAID_ENV=sandbox              # sandbox | development | production

# Plaid Access Tokens (one per institution, generated during Plaid Link flow)
PLAID_ACCESS_TOKEN_SCHWAB=
PLAID_ACCESS_TOKEN_MERCURY=
PLAID_ACCESS_TOKEN_PAYPAL=

# Twilio
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886   # Twilio sandbox number
TWILIO_WHATSAPP_TO=whatsapp:+1XXXXXXXXXX     # Owner's WhatsApp number

# Schedule
SCHEDULE_CRON=0 8 * * *        # Daily at 8:00 AM
SCHEDULE_TIMEZONE=America/New_York
```

---

## Functional Specification

### 1. Scheduler (`index.js`)

- Exports a single Firebase scheduled function
- Cron expression and timezone are configurable via environment variables
- On trigger: calls `fetchAllBalances()` then `sendWhatsApp()`
- On any error: logs the full error to Firebase console (does not crash silently)

### 2. Plaid Balance Fetching (`plaid.js`)

**Function:** `fetchAllBalances()`  
**Returns:** Array of account objects

```javascript
[
  { name: "Schwab Investor Checking", balance: 12345.67, currency: "USD" },
  { name: "Mercury Business Checking", balance: 8900.12, currency: "USD" },
  { name: "PayPal", balance: 432.50, currency: "USD" }
]
```

**Behavior:**
- Uses `plaidClient.accountsBalanceGet()` for each access token
- Maps account names to friendly display names defined in a config object
- If one account fetch fails, logs the error and includes a `"Unavailable"` placeholder for that account rather than failing the whole function
- Uses Plaid `development` environment for real accounts (not sandbox)

### 3. Message Formatting (`format.js`)

**Function:** `formatMessage(accounts)`  
**Returns:** String

**Example output:**
```
💰 Daily Balance Report
📅 Monday, March 28, 2026

🏦 Schwab Investor Checking
   $12,345.67

🏢 Mercury Business Checking
   $8,900.12

💳 PayPal
   $432.50

━━━━━━━━━━━━━━━
Total: $21,678.29
```

**Behavior:**
- Date is formatted in the configured timezone
- Numbers formatted with commas and 2 decimal places
- Total is sum of all available balances (unavailable accounts excluded from total)
- If an account is unavailable, shows: `⚠️ AccountName — Unavailable`

### 4. Twilio WhatsApp Sender (`twilio.js`)

**Function:** `sendWhatsApp(message)`  
**Returns:** Promise (Twilio message SID on success)

**Behavior:**
- Uses `twilio` npm package
- Sends from the Twilio sandbox number to the owner's number
- Logs the message SID on success
- Throws on failure so the caller can log it

---

## Dependencies (`package.json`)

```json
{
  "dependencies": {
    "firebase-admin": "^12.0.0",
    "firebase-functions": "^5.0.0",
    "plaid": "^25.0.0",
    "twilio": "^5.0.0"
  },
  "engines": {
    "node": "18"
  }
}
```

---

## Error Handling

| Scenario | Behavior |
|---|---|
| One Plaid account fails | Log error, show "Unavailable" in message, continue |
| All Plaid accounts fail | Log error, send WhatsApp with failure notice |
| Twilio send fails | Log error to Firebase console |
| Function timeout | Firebase will log; retry not configured (daily cadence makes retry unnecessary) |

---

## Setup Steps (for README)

1. **Firebase**
   - Create a Firebase project
   - Upgrade to Blaze plan
   - Install Firebase CLI: `npm install -g firebase-tools`
   - `firebase login && firebase init functions`

2. **Plaid**
   - Create account at dashboard.plaid.com
   - Create a new app, get `client_id` and `secret`
   - Run Plaid Link flow once per institution to generate access tokens
   - Switch environment from `sandbox` to `development` for real data

3. **Twilio**
   - Create account at twilio.com
   - Go to Messaging → Try it out → Send a WhatsApp message
   - Follow sandbox opt-in instructions (send join code from your WhatsApp)
   - Note your Account SID and Auth Token

4. **Deploy**
   - Set all environment variables via `firebase functions:config:set` or Secret Manager
   - `firebase deploy --only functions`
   - Verify in Firebase console that the function appears under Scheduler

---

## Out of Scope / Future Enhancements

- Email fallback if WhatsApp fails
- Threshold alerts (e.g. "Mercury below $1,000")
- Upgrade from Twilio sandbox to dedicated WhatsApp number
- Adding more accounts
- Weekly/monthly summaries

---

## Open Questions

- [ ] What time and timezone should the daily message arrive?
- [ ] Should PayPal show the main balance, or a specific account type?
- [ ] Are there multiple Schwab accounts, or just the one Investor Checking?
