# Notes for AI coding agents

- Read README.md first. Keep the stack: Express, MongoDB, plain HTML/CSS/JS. Avoid new dependencies.
- Never invent facts about the hotel (prices, reviews, distances, ratings, facilities). Only `content.js` and the owner are sources.
- Only the photos in `photos/` may be used. The hotel photo was edited at the owner's request to show how it looks today.
- A booking is a request. Never word it as confirmed or show availability.
- Retried bookings are safe because the record ID comes from the Idempotency-Key header. Keep that.
- The admin API must stay same-origin: no CORS on `/api/admin`.
- The security policy blocks inline scripts and inline styles. Keep it that way.
- Never read, print or commit `.env`. Never test against the live database.
- Run `npm test` before committing.
- The AI helper may use only facts from the site, must never confirm bookings, and must not serve visitors in Europe on the free Gemini plan.
- Every text needs Nepali words in `src/ne.js` or `src/ne-browser.js`; a test checks this. Use colour variables, never fixed colours, so dark mode keeps working.
- Reviews come only from guests with a completed booking. Never add or write one by hand.
