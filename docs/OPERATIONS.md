# Backup, recovery and problems

## Calendar and groups

- Calendar tab: free rooms for each night. Only confirmed bookings take a room, so confirm or cancel requests promptly.
- Group enquiries from `/groups/` arrive in the Messages tab. They do not take rooms. Make a normal booking once the dates are agreed.

## Google

Search Console is linked through the file `googlea78191ff0bbec687.html`, made by `scripts/build.js`. Keep it.

## Guest reviews

1. After a stay, set the booking to Completed.
2. Press "Ask for a review on WhatsApp" and send the message.
3. The review arrives in the Reviews tab. Press "Show on website".

Only a guest with a completed booking can write one, once per stay. Never write reviews yourself,
and do not hide an honest review because it is critical. Guests must be able to trust what they read.

## Backup

    npm run backup

This saves every record to `backups/<date>.json`. Do it monthly and before big changes.
The file holds guest details: keep it private. For bookings only, use Download CSV in the staff panel.

## Restore

Restore into a new, empty database first, check it, then change `MONGO_URI`.
Each top-level name in the file is a collection. Load it with `EJSON.parse` and `insertMany`,
so that IDs and dates keep their types.

## How long to keep data

Once a year, delete messages and old bookings you no longer need from the staff panel.

## Problems

| Problem | Check |
|---|---|
| Booking form says it cannot connect | Open `/api/health`. If `ok` is false, check `MONGO_URI` and that MongoDB Atlas allows Render's addresses |
| Staff panel login fails, or password forgotten | In Render, open Environment, set `ADMIN_EMAIL` and a new `ADMIN_PASSWORD` (12+ characters) and save. Log in after the restart, then remove both. Too many tries blocks login for 15 minutes |
| Lost the phone with the 2-step login app | The same steps as a forgotten password. Setting a new `ADMIN_PASSWORD` also turns 2-step login off |
| Chat gives only basic answers | Check `GEMINI_API_KEY` in Render. The free plan has a daily limit, and visitors in Europe get basic answers on purpose, because Google's free plan may not serve them |
| No email alerts | All three of `RESEND_API_KEY`, `EMAIL_FROM` and `NOTIFY_EMAIL` must be set. Errors show in Render's logs |
| Site slow after a quiet time | Render's free plan was asleep. See DEPLOYMENT.md |
