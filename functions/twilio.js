const twilio = require("twilio");

function createTwilioClient() {
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

async function sendWhatsApp(message, twilioClientOverride) {
  const client = twilioClientOverride || createTwilioClient();

  const result = await client.messages.create({
    from: process.env.TWILIO_WHATSAPP_FROM,
    to: process.env.TWILIO_WHATSAPP_TO,
    body: message,
  });

  console.log("WhatsApp message sent, SID:", result.sid);
  return result.sid;
}

module.exports = { sendWhatsApp, createTwilioClient };
