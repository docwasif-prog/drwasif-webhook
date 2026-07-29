const axios = require("axios");

// WaSenderAPI — https://wasenderapi.com/api-docs/messages/send-text-message
const API_URL = "https://www.wasenderapi.com/api/send-message";
const API_KEY = process.env.WASENDER_API_KEY;

/**
 * Make sure a phone number is in E.164 format (leading "+", digits only after that).
 * WaSenderAPI webhook payloads give you digits-only numbers (e.g. "923001234567");
 * their send API wants "+923001234567".
 */
function toE164(number) {
  if (!number) return number;
  const digits = String(number).replace(/[^\d]/g, "");
  return `+${digits}`;
}

/**
 * Send a plain text WhatsApp message via WaSenderAPI.
 * @param {string} to - recipient phone number (E.164, or digits-only — will be normalized)
 * @param {string} text - message text
 */
async function sendText(to, text) {
  if (!API_KEY) {
    console.error("[whatsapp] Missing WASENDER_API_KEY env var — skipping send.");
    return;
  }
  try {
    await axios.post(
      API_URL,
      {
        to: toE164(to),
        text
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );
  } catch (err) {
    console.error("[whatsapp] send failed:", err.response?.data || err.message);
  }
}

module.exports = { sendText, toE164 };
