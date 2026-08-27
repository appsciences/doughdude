const { sendWhatsApp } = require("../twilio");

beforeEach(() => {
  process.env.TWILIO_WHATSAPP_FROM = "whatsapp:+14155238886";
  process.env.TWILIO_WHATSAPP_TO = "whatsapp:+11234567890";
});

afterEach(() => {
  delete process.env.TWILIO_WHATSAPP_FROM;
  delete process.env.TWILIO_WHATSAPP_TO;
});

function makeMockClient(sid = "SM123") {
  return {
    messages: {
      create: jest.fn().mockResolvedValue({ sid }),
    },
  };
}

describe("sendWhatsApp", () => {
  test("sends message with correct from/to/body", async () => {
    const client = makeMockClient();
    await sendWhatsApp("Hello World", client);

    expect(client.messages.create).toHaveBeenCalledWith({
      from: "whatsapp:+14155238886",
      to: "whatsapp:+11234567890",
      body: "Hello World",
    });
  });

  test("returns the message SID", async () => {
    const client = makeMockClient("SM_TEST_SID");
    const sid = await sendWhatsApp("test", client);
    expect(sid).toBe("SM_TEST_SID");
  });

  test("throws when Twilio client fails", async () => {
    const client = {
      messages: {
        create: jest.fn().mockRejectedValue(new Error("Twilio error")),
      },
    };

    await expect(sendWhatsApp("test", client)).rejects.toThrow("Twilio error");
  });

  test("sends multi-line message body without truncation", async () => {
    const client = makeMockClient();
    const longMessage = "Line 1\nLine 2\nLine 3\nTotal: $1,000.00";
    await sendWhatsApp(longMessage, client);

    expect(client.messages.create).toHaveBeenCalledWith(
      expect.objectContaining({ body: longMessage })
    );
  });
});
