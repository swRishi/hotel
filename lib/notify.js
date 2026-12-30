// Optional email alerts to the hotel, sent through Resend (https://resend.com).
// Without the three settings below, nothing is sent and bookings still save.
// It uses HTTPS because Render's free plan blocks the usual email ports.
async function send(subject, lines, replyTo) {
  const { RESEND_API_KEY, EMAIL_FROM, NOTIFY_EMAIL } = process.env;
  if (!RESEND_API_KEY || !EMAIL_FROM || !NOTIFY_EMAIL) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [NOTIFY_EMAIL],
        subject,
        text: lines.join("\n"),
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) console.error(`Email alert failed with status ${res.status}`);
  } catch (err) {
    console.error("Email alert failed:", err.message);
  }
}

export const notifyBooking = (b) =>
  send(
    `New booking request ${b.reference}`,
    [
      `Guest: ${b.name}`,
      `Phone: ${b.phone}`,
      `Dates: ${b.checkIn} to ${b.checkOut}`,
      `Guests: ${b.guests}, rooms: ${b.rooms}`,
      `Purpose: ${b.purpose}`,
      `Notes: ${b.message || "-"}`,
      "",
      "Call the guest to confirm, then update the status in the admin panel.",
    ],
    b.email,
  );

export const notifyMessage = (m) =>
  send(
    m.subject === "Group enquiry" ? "New group enquiry from the website" : "New message from the website",
    [`From: ${m.name}`, `Email: ${m.email || "-"}`, `Phone: ${m.phone || "-"}`, "", m.message],
    m.email,
  );
