const clinicInfo = require("./clinics");

function buildMenu() {
  return (
    `Hi! 👋 Thanks for messaging *${clinicInfo.doctorName}*'s clinic.\n\n` +
    `Reply with a number:\n` +
    `1️⃣ Clinic locations & timings\n` +
    `2️⃣ Book an online consultation\n` +
    `3️⃣ Talk to the doctor directly (a team member will respond)\n\n` +
    `Online consultations: ${clinicInfo.onlineHours}`
  );
}

function buildClinicList() {
  const lines = clinicInfo.clinics
    .map(
      (c, i) =>
        `${i + 1}. *${c.name}*\n   ${c.days}, ${c.time}\n   📍 ${c.address}\n   📞 ${c.phone}`
    )
    .join("\n\n");
  return `Our clinic locations in Faisalabad:\n\n${lines}\n\nPrefer online? Reply 2 to book a video consultation.`;
}

function buildBookingInfo() {
  return (
    `You can book an online video consultation here:\n${clinicInfo.bookingUrl}\n\n` +
    `Or book via:\n• Marham: ${clinicInfo.marhamUrl}\n• Oladoc: ${clinicInfo.oladocUrl}\n\n` +
    `Average response time is under 5 minutes, ${clinicInfo.onlineHours}.`
  );
}

/**
 * Decide what to reply based on the incoming message text.
 * Returns null if no auto-reply should be sent (e.g. let a human take over).
 */
function getReply(text) {
  const t = (text || "").trim().toLowerCase();

  if (["1", "clinic", "clinics", "location", "locations", "timing", "timings"].includes(t)) {
    return buildClinicList();
  }
  if (["2", "book", "booking", "appointment"].includes(t)) {
    return buildBookingInfo();
  }
  if (["3", "doctor", "human", "agent"].includes(t)) {
    return `Got it — a team member has been notified and will reply here shortly. 🙏`;
  }
  // First contact / anything unrecognized -> show the menu
  return buildMenu();
}

module.exports = { getReply, buildMenu, buildClinicList, buildBookingInfo };
