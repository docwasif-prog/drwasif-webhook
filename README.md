# Dr. Wasif Iqbal — Clinic Webhook Service (WaSenderAPI edition)

Handles two things:

1. **WhatsApp webhook** (`/api/whatsapp-webhook`) — receives patient
   messages via **WaSenderAPI** and auto-replies with clinic info, booking
   links, or a human handoff.
2. **Booking notifications** (`/api/booking`) — call this from your
   `app.html` booking form; it WhatsApps the doctor with the new booking and
   sends the patient a confirmation.

This version is built for wasenderapi.com — a session-based WhatsApp API
(QR-code login, not Meta's official Business API) — matching the dashboard
you already set up.

## 1. Install & run locally

    npm install
    cp .env.example .env   # then fill in real values (see below)
    npm start

Server runs on http://localhost:3000 by default.

## 2. Get your WaSenderAPI credentials

1. In your WaSenderAPI dashboard, open your session ("Dr Wasif Pediatrician").
2. Copy the session's API Key (Personal Access Token) into `.env` as
   `WASENDER_API_KEY`.
3. In the same session settings, find the Webhook Secret and put it in
   `.env` as `WASENDER_WEBHOOK_SECRET`. This lets the server confirm
   incoming requests really came from WaSenderAPI (checked against the
   `x-webhook-signature` header).

## 3. Deploy the service

Any Node host works (Render, Railway, Fly.io, a VPS). Quick option — Render:

1. Push this folder to a GitHub repo.
2. On render.com -> New -> Web Service -> connect the repo.
3. Build command: `npm install` — Start command: `npm start`.
4. Add the environment variables from `.env` in Render's dashboard.
5. Deploy. You'll get a URL like `https://drwasif-webhook.onrender.com`.

Since your dashboard already has the webhook URL set to
`https://drwasif.online/api/whatsapp-webhook`, point that path at this
deployed service via a reverse proxy/rewrite rule in your hosting provider
(so the public URL keeps matching what's already configured — no need to
change it in the WaSenderAPI dashboard).

## 4. Confirm the webhook settings in WaSenderAPI

From your screenshot, you already have:

- Webhook URL: `https://drwasif.online/api/whatsapp-webhook` (done)
- Enable Webhook Notifications: on (done)
- Webhook Events -> `messages.received`: checked (done)

That's all you need for the auto-reply flow. Leave the other event
checkboxes (calls, group messages, receipts, etc.) unchecked unless you
want to extend the bot to handle those later.

## 5. Wire up the booking form on app.html

Add a fetch call when the booking form is submitted:

    await fetch("https://drwasif.online/api/booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        patientName: name,
        patientPhone: phone,        // e.g. "+923001234567" or "923001234567" — both work
        childAge: childAge,
        reason: reason,
        preferredTime: preferredTime,
        channel: "WhatsApp"
      })
    });

## Files

| File | Purpose |
|---|---|
| server.js | Express app — all routes |
| whatsapp.js | Sends messages via WaSenderAPI |
| replyLogic.js | Auto-reply menu logic (edit wording here) |
| clinics.js | Clinic names/timings/addresses (edit data here) |
| .env.example | Template for required secrets |

## Customizing

- Clinic hours/addresses change: edit `clinics.js` only.
- Auto-reply wording/menu: edit `replyLogic.js` only.
- New booking fields: extend the `req.body` destructuring in the
  `/api/booking` handler in `server.js`.

## Notes on your current plan

Your dashboard shows you're on the Trial plan — free, but capped at
50 messages/day and 1 connected number. That's fine for testing the
webhook end-to-end, but if the clinic gets real WhatsApp volume, you'll want
to upgrade to a paid tier before launch so replies don't silently stop once
the daily cap is hit.

## Notes on phone numbers

- WaSenderAPI's webhook gives you the sender's number pre-cleaned in
  `key.cleanedSenderPn` (digits only, e.g. `923001234567`).
- Their send-message API wants E.164 format (e.g. `+923001234567`).
- `whatsapp.js` normalizes this automatically — you can pass either format
  into `sendText()`.

## Security

Keep `WASENDER_WEBHOOK_SECRET` set in production. Without it, anyone who
guesses your webhook URL could POST fake messages and trigger auto-replies
or spam your patients.
