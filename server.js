require("dotenv").config();
const express = require("express");
const { sendText } = require("./whatsapp");
const { getReply } = require("./replyLogic");
const clinicInfo = require("./clinics");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const WEBHOOK_SECRET = process.env.WASENDER_WEBHOOK_SECRET || "";
const DOCTOR_WHATSAPP_NUMBER = process.env.DOCTOR_WHATSAPP_NUMBER || clinicInfo.doctorWhatsApp;

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get("/", (req, res) => {
  res.send("Dr. Wasif webhook service is running.");
});

// Some webhook providers (and browsers) send a GET to sanity-check the URL.
// WaSenderAPI itself doesn't require a GET handshake, but this avoids a
// confusing 404 if anything probes the URL with GET.
app.get("/api/whatsapp-webhook", (req, res) => {
  res.status(200).send("WaSenderAPI webhook endpoint is up. Expecting POST requests.");
});

// ---------------------------------------------------------------------------
// WaSenderAPI webhook — receives incoming message events.
// Docs: https://wasenderapi.com/api-docs/webhooks/webhook-message-received
// Payload shape:
// {
//   "event": "messages.received",
//   "timestamp": 1633456789,
//   "data": {
//     "messages": {
//       "key": { "id", "fromMe", "remoteJid", "cleanedSenderPn", "senderLid" },
//       "messageBody": "Hello!",
//       "message": { "conversation": "Hello!" }
//     }
//   }
// }
// ---------------------------------------------------------------------------
app.post("/api/whatsapp-webhook", async (req, res) => {
  // Verify the request actually came from WaSenderAPI.
  if (WEBHOOK_SECRET) {
    const signature = req.headers["x-webhook-signature"];
    if (signature !== WEBHOOK_SECRET) {
      console.warn("[webhook] rejected — invalid or missing signature");
      return res.sendStatus(401);
    }
  }

  // Ack immediately so the provider doesn't retry/resend.
  res.sendStatus(200);

  try {
    const { event, data } = req.body || {};

    if (event !== "messages.received") {
      // Other subscribed events (session.status, etc.) — nothing to do yet.
      console.log(`[webhook] ignoring event: ${event}`);
      return;
    }

    const msg = data?.messages;
    if (!msg) return;

    const key = msg.key || {};
    if (key.fromMe) return; // don't reply to our own outgoing messages

    // Prefer the cleaned phone number; fall back to remoteJid if missing.
    const from = key.cleanedParticipantPn || key.cleanedSenderPn || key.remoteJid;
    const text = msg.messageBody || "";

    console.log(`[webhook] message from ${from}: ${text}`);

    const reply = getReply(text);
    if (reply && from) {
      await sendText(from, reply);
    }

    // If the user asked for a human ("3"), notify the doctor's number too.
    const t = text.trim().toLowerCase();
    if (["3", "doctor", "human", "agent"].includes(t) && DOCTOR_WHATSAPP_NUMBER) {
      await sendText(
        DOCTOR_WHATSAPP_NUMBER,
        `📩 Patient ${from} requested to speak with you directly on WhatsApp.`
      );
    }
  } catch (err) {
    console.error("[webhook] error handling message:", err);
  }
});

// ---------------------------------------------------------------------------
// 3) Booking notification endpoint — call this from app.html's booking form
//    (fetch/POST with JSON body) whenever a patient submits an appointment
//    request. It notifies the doctor on WhatsApp and optionally confirms
//    with the patient.
//
//    Expected JSON body:
//    {
//      "patientName": "Sarah Ahmed",
//      "patientPhone": "923001234567",   // digits only, country code first
//      "childAge": "6 months",
//      "reason": "Fever and cough",
//      "preferredTime": "Today evening",
//      "channel": "WhatsApp" | "Marham" | "Oladoc"
//    }
// ---------------------------------------------------------------------------
app.post("/api/booking", async (req, res) => {
  const { patientName, patientPhone, childAge, reason, preferredTime, channel } = req.body || {};

  if (!patientName || !patientPhone) {
    return res.status(400).json({ ok: false, error: "patientName and patientPhone are required" });
  }

  const notification =
    `🆕 *New booking request*\n` +
    `Name: ${patientName}\n` +
    `Phone: ${patientPhone}\n` +
    (childAge ? `Child's age: ${childAge}\n` : "") +
    (reason ? `Reason: ${reason}\n` : "") +
    (preferredTime ? `Preferred time: ${preferredTime}\n` : "") +
    (channel ? `Channel: ${channel}\n` : "");

  try {
    if (DOCTOR_WHATSAPP_NUMBER) {
      await sendText(DOCTOR_WHATSAPP_NUMBER, notification);
    }

    // Optional courtesy confirmation to the patient.
    await sendText(
      patientPhone,
      `Thanks ${patientName}! Your booking request has been received. ` +
        `Dr. Wasif's team will confirm your video consultation shortly (usually within 5–10 minutes, ` +
        `${clinicInfo.onlineHours}).`
    );

    res.json({ ok: true });
  } catch (err) {
    console.error("[booking] error:", err);
    res.status(500).json({ ok: false, error: "internal error" });
  }
});

app.listen(PORT, () => {
  console.log(`Dr. Wasif webhook service listening on port ${PORT}`);
});
