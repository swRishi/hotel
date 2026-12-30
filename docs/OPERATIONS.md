# Backup, recovery and problems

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
| Staff panel login fails, or password forgotten | In Render, open Environment and set `ADMIN_SIGNUP_CODE` (12+ characters). On `/admin/`, choose "Create an account or reset your password". Remove the code afterwards to switch sign-up off. Too many tries blocks login for 15 minutes |
| No email alerts | All three of `RESEND_API_KEY`, `EMAIL_FROM` and `NOTIFY_EMAIL` must be set. Errors show in Render's logs |
| Site slow after a quiet time | Render's free plan was asleep. See DEPLOYMENT.md |
