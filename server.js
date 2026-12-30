import express from "express";
import mongoose from "mongoose";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import path from "path";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { SITE } from "./content.js";
import { Booking, Message, Subscriber, Admin, Settings, Review, BOOKING_STATUSES, REVIEW_STATUSES } from "./models.js";
import { build, DIST } from "./scripts/build.js";
import { readSettings, siteWithSettings } from "./lib/prices.js";
import { notifyBooking, notifyMessage } from "./lib/notify.js";
import { toCsv } from "./lib/csv.js";
import { monthOfRooms, roomsFree } from "./lib/rooms.js";
import { visitorKey } from "./lib/visitor.js";
import { cleanPhone } from "./lib/phone.js";
import { matchStep, newSecret } from "./lib/totp.js";
import { askGemini, chatEnabled, readTurns } from "./lib/chat.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_PROD = process.env.NODE_ENV === "production";
// Browsers accept a "__Host-" cookie only over HTTPS and only from this exact site
const COOKIE_NAME = IS_PROD ? "__Host-mg_admin" : "mg_admin";
const SESSION_MS = 8 * 60 * 60 * 1000; // admin session: 8 hours

// ---------- Startup checks ----------
const missing = ["MONGO_URI", "JWT_SECRET"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be at least 32 characters long");
  process.exit(1);
}

// Used so login takes the same time whether or not the email exists
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

// ---------- App setup and security ----------
const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // Render sits behind a proxy

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        fontSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use((req, res, next) => {
  res.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()");
  // Search engines should list the real address, not Render's
  if (req.hostname.endsWith(".onrender.com")) res.set("X-Robots-Tag", "noindex");
  next();
});
app.use(compression());
app.use("/api/admin/settings", express.json({ limit: "100kb" })); // a full menu is larger
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());

// Other websites allowed to call the public API, for example a separately
// hosted frontend. The admin API is never opened to other origins.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use("/api", (req, res, next) => {
  if (req.path.startsWith("/admin")) return next();
  res.vary("Origin");
  const origin = req.get("Origin");
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Methods", "GET, POST");
    res.set("Access-Control-Allow-Headers", "Content-Type, X-Requested-With, Idempotency-Key");
    res.set("Access-Control-Max-Age", "86400");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Pages are always checked for updates; images and fonts are kept for 30 days
const staticOptions = {
  setHeaders(res, file) {
    const longLived = file.startsWith(path.join(DIST, "assets"));
    res.set("Cache-Control", longLived ? "public, max-age=2592000" : "no-cache");
  },
};
app.use(express.static(DIST, staticOptions));
app.use("/.well-known", express.static(path.join(DIST, ".well-known")));
// The staff page names its files with a version, so a browser never mixes old and new ones
const ADMIN_DIR = path.join(__dirname, "admin");
const adminFiles = ["admin.css", "admin.js"].map((name) => readFileSync(path.join(ADMIN_DIR, name)));
const adminVersion = crypto.createHash("sha256").update(Buffer.concat(adminFiles)).digest("hex").slice(0, 8);
const adminPage = readFileSync(path.join(ADMIN_DIR, "index.html"), "utf8")
  .replace(/(\/admin\/admin\.(?:css|js))/g, `$1?v=${adminVersion}`);

app.use("/admin", (req, res, next) => {
  res.set("X-Robots-Tag", "noindex, nofollow");
  if (req.path !== "/" && req.path !== "/index.html") return next();
  if (!req.originalUrl.startsWith("/admin/")) return res.redirect(301, "/admin/");
  res.set("Cache-Control", "no-cache").type("html").send(adminPage);
});
app.use(
  "/admin",
  express.static(ADMIN_DIR, staticOptions)
);

// ---------- Rate limits ----------
const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  keyGenerator: visitorKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again in a few minutes." },
});

const statusLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  keyGenerator: visitorKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many checks. Please try again in a few minutes." },
});

const chatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  keyGenerator: visitorKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many messages. Please call us, or try again in a few minutes." },
});

// Counts only failed tries, for login and for the other password checks
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  skipSuccessfulRequests: true,
  keyGenerator: visitorKey,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many wrong tries. Please wait 15 minutes." },
});

// ---------- Helpers ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d{7,15}$/;

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Invisible control characters, and marks that turn text around to disguise it,
// are taken out. cleanText keeps line breaks; clean gives one line.
const HIDDEN = /[\u0000-\u0009\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;
const cleanText = (value, max) =>
  typeof value === "string" ? value.replace(/\r\n?/g, "\n").replace(HIDDEN, " ").trim().slice(0, max) : "";
const clean = (value, max = 200) => cleanText(value, max).replace(/\n/g, " ");

const KEY_RE = /^[A-Za-z0-9-]{16,64}$/;
const REFERENCE_RE = /^MG-[0-9A-F]{6}$/;
const lastDigits = (phone) => cleanPhone(phone).replace(/\D/g, "").slice(-10);

const isBot = (body) => clean(body?.website, 100) !== ""; // hidden honeypot field

const todayNepal = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });

// Also refuses dates that do not exist, such as 31 February
const isDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const MAX_NIGHTS = 60;
const lastDate = () => {
  const today = todayNepal();
  return `${Number(today.slice(0, 4)) + 2}${today.slice(4)}`;
};
const nightsBetween = (from, to) => (Date.parse(to) - Date.parse(from)) / 86400000;

const makeReference = () => "MG-" + crypto.randomBytes(3).toString("hex").toUpperCase();

const cookieOptions = (maxAge) => ({
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "strict",
  path: "/",
  ...(maxAge ? { maxAge } : {}),
});

function validateBooking(body) {
  const errors = [];
  const name = clean(body.name, 100);
  const phone = cleanPhone(clean(body.phone, 20));
  const email = clean(body.email, 254).toLowerCase();
  const checkIn = clean(body.checkIn, 10);
  const checkOut = clean(body.checkOut, 10);
  const guests = Number(body.guests);
  const rooms = Number(body.rooms);
  const purpose = SITE.purposes.includes(body.purpose) ? body.purpose : "Other";
  const message = cleanText(body.message, 1000);

  if (name.length < 2) errors.push("Please enter your name");
  if (!PHONE_RE.test(phone)) errors.push("Please enter a valid phone number");
  if (email && !EMAIL_RE.test(email)) errors.push("Please enter a valid email address");
  if (!isDate(checkIn) || !isDate(checkOut)) {
    errors.push("Please choose check-in and check-out dates");
  } else if (checkIn < todayNepal()) {
    errors.push("Check-in date cannot be in the past");
  } else if (checkOut <= checkIn) {
    errors.push("Check-out must be after check-in");
  } else if (checkIn > lastDate()) {
    errors.push("Please choose dates within the next two years");
  } else if (nightsBetween(checkIn, checkOut) > MAX_NIGHTS) {
    errors.push(`For a stay of more than ${MAX_NIGHTS} nights, please call us`);
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
    errors.push("Number of guests must be between 1 and 30");
  }
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > SITE.rooms.count) {
    errors.push(`Number of rooms must be between 1 and ${SITE.rooms.count}`);
  }

  return {
    errors,
    data: { name, phone, email, checkIn, checkOut, guests, rooms, purpose, message },
  };
}

// Admin session check. Also requires a custom header on write requests,
// which blocks cross-site form attacks (CSRF).
const requireAdmin = wrap(async (req, res, next) => {
  if (req.method !== "GET" && req.get("X-Requested-With") !== "fetch") {
    return res.status(403).json({ error: "Forbidden" });
  }
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Please log in" });

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    payload = null;
  }
  const admin = payload?.role === "admin" ? await Admin.findById(payload.sub) : null;
  if (!admin || admin.sessionVersion !== payload.v) {
    return res.status(401).json({ error: "Your session has ended. Please log in again." });
  }
  req.admin = admin;
  next();
});

const adminDelete = (Model, label) =>
  wrap(async (req, res) => {
    const removed = await Model.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: `${label} not found` });
    forgetSite();
    res.json({ ok: true });
  });

// ---------- Public routes ----------
const dbReady = () => mongoose.connection.readyState === 1;

app.get("/api/health", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.status(dbReady() ? 200 : 503).json({ ok: dbReady() });
});

// Many pages ask for this, so the answer is kept for 30 seconds. A crowd of
// visitors then costs one database read, not thousands.
let siteAnswer = null;
const forgetSite = () => { siteAnswer = null; };

app.get("/api/site", wrap(async (req, res) => {
  if (!dbReady()) {
    res.set("Cache-Control", "no-store");
    return res.json({ ...siteWithSettings(SITE, null), reviews: [] });
  }
  if (!siteAnswer || siteAnswer.until < Date.now()) {
    const data = Promise.all([
      Settings.findById("site").lean(),
      Review.find({ status: "shown" }).sort({ stayed: -1 }).limit(6).select("-_id name stars text stayed").lean(),
    ]).then(([settings, reviews]) => ({ ...siteWithSettings(SITE, settings), reviews }));
    const answer = { until: Date.now() + 30000, data };
    data.catch(() => { if (siteAnswer === answer) forgetSite(); });
    siteAnswer = answer;
  }
  const data = await siteAnswer.data;
  res.set("Cache-Control", "public, max-age=30");
  res.json(data);
}));

// If the AI is off, busy or slow, the chat window falls back to its own answers
app.post("/api/chat", chatLimiter, wrap(async (req, res) => {
  const turns = readTurns(req.body?.turns);
  if (!turns) return res.status(400).json({ error: "Please write a message" });
  if (!chatEnabled()) return res.status(404).json({ error: "The AI helper is switched off" });
  try {
    const settings = dbReady() ? await Settings.findById("site").lean() : null;
    res.json({ text: await askGemini(SITE, siteWithSettings(SITE, settings), turns) });
  } catch (err) {
    console.error("AI helper failed:", err.message);
    res.status(502).json({ error: "The AI helper is busy" });
  }
}));

// Nothing from the admin API may be kept by a browser or a proxy
app.use("/api/admin", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// Everything below needs the database
app.use("/api", (req, res, next) => {
  if (dbReady()) return next();
  res.set("Retry-After", "5");
  res.status(503).json({ error: "The booking system is starting. Please try again in a moment." });
});

app.post("/api/bookings", publicLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  if (isBot(body)) return res.status(201).json({ message: "Thank you. We will call you to confirm." });

  const { errors, data } = validateBooking(body);
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const key = clean(req.get("Idempotency-Key"), 64);
  // The same key always gives the same record ID, and MongoDB never stores one
  // ID twice, so a retried request cannot create a second booking.
  const _id = KEY_RE.test(key)
    ? crypto.createHash("sha256").update(key).digest("hex").slice(0, 24)
    : new mongoose.Types.ObjectId().toString();
  const reply = (booking, status) =>
    res.status(status).json({
      reference: booking.reference,
      message: `Your booking request has been received. Your reference is ${booking.reference}. Our team will call you on ${booking.phone} to confirm your reservation.`,
    });

  const { booking, created } = await createBooking({ ...data, _id });
  reply(booking, created ? 201 : 200);
  if (created) notifyBooking(booking);
}));

// Creates the booking. If two identical requests race, both get the same one.
async function createBooking(data, attempts = 3) {
  try {
    const booking = await Booking.create({ ...data, reference: makeReference() });
    return { booking, created: true };
  } catch (err) {
    if (err.code !== 11000) throw err;
    const booking = await Booking.findById(data._id).lean();
    if (booking) return { booking, created: false };
    if (attempts <= 1) throw err;
    return createBooking(data, attempts - 1); // the random reference was taken
  }
}

// Guests open their booking with the reference AND the phone number they gave
async function guestBooking(body) {
  const reference = clean(body?.reference, 20).toUpperCase();
  const phone = lastDigits(clean(body?.phone, 20));
  if (!REFERENCE_RE.test(reference) || phone.length < 7) return null;
  const booking = await Booking.findOne({ reference }).lean();
  return booking && lastDigits(booking.phone) === phone ? booking : null;
}
const NO_BOOKING = { error: "We could not find a booking with that reference and phone number" };

app.post("/api/bookings/status", statusLimiter, wrap(async (req, res) => {
  const booking = await guestBooking(req.body);
  if (!booking) return res.status(404).json(NO_BOOKING);
  const { _id, reference, status, checkIn, checkOut, guests, rooms } = booking;
  const canReview = status === "completed" && !(await Review.exists({ _id }));
  res.set("Cache-Control", "no-store");
  res.json({ reference, status, checkIn, checkOut, guests, rooms, canReview });
}));

// Only a guest whose stay is marked as completed can write a review, once
app.post("/api/reviews", statusLimiter, wrap(async (req, res) => {
  const booking = await guestBooking(req.body);
  if (!booking) return res.status(404).json(NO_BOOKING);
  if (booking.status !== "completed") return res.status(403).json({ error: "You can write a review after your stay" });

  const name = clean(req.body.name, 60);
  const text = cleanText(req.body.text, 600);
  const stars = Number(req.body.stars);
  const errors = [];
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) errors.push("Please choose from 1 to 5 stars");
  if (name.length < 2) errors.push("Please enter your name");
  if (text.length < 10) errors.push("Please write at least 10 characters");
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  try {
    await Review.create({ _id: booking._id, reference: booking.reference, name, stars, text, stayed: booking.checkOut });
  } catch (err) {
    if (err.code !== 11000) throw err;
    return res.status(409).json({ error: "You have already sent a review for this stay" });
  }
  res.status(201).json({ message: "Thank you! We have received your review. It will appear on the website after we have read it." });
}));

app.post("/api/contact", publicLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  if (isBot(body)) return res.status(201).json({ message: "Thank you! We will reply soon." });

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const phone = cleanPhone(clean(body.phone, 20));
  const subject = clean(body.subject, 150) || "General enquiry";
  const message = cleanText(body.message, 2000);

  const errors = [];
  if (name.length < 2) errors.push("Please enter your name");
  if (!EMAIL_RE.test(email)) errors.push("Please enter a valid email address");
  if (phone && !PHONE_RE.test(phone)) errors.push("Please enter a valid phone number");
  if (message.length < 10) errors.push("Please write a message of at least 10 characters");
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const saved = await Message.create({ name, email, phone, subject, message });
  res.status(201).json({ message: "Thank you! We will reply to you soon." });
  notifyMessage(saved);
}));

// A group, seminar or training. Many organisers have no email, so a phone number is enough.
app.post("/api/groups", publicLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  if (isBot(body)) return res.status(201).json({ message: "Thank you! We will reply soon." });

  const name = clean(body.name, 100);
  const phone = cleanPhone(clean(body.phone, 20));
  const organisation = clean(body.organisation, 120);
  const kind = SITE.groups.kinds.includes(body.kind) ? body.kind : "Other";
  const date = clean(body.date, 10);
  const people = Number(body.people);
  const days = Number(body.days);
  const needs = SITE.groups.needs.filter((need, i) => body[`need${i}`] === "yes");
  const notes = cleanText(body.message, 1000);

  const errors = [];
  if (name.length < 2) errors.push("Please enter your name");
  if (!PHONE_RE.test(phone)) errors.push("Please enter a valid phone number");
  if (!isDate(date) || date < todayNepal()) errors.push("Please choose a date from today onwards");
  else if (date > lastDate()) errors.push("Please choose dates within the next two years");
  if (!Number.isInteger(people) || people < 1 || people > 500) errors.push("Please enter the number of participants, from 1 to 500");
  if (!Number.isInteger(days) || days < 1 || days > 60) errors.push("Please enter the number of days, from 1 to 60");
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const saved = await Message.create({
    name, phone, subject: "Group enquiry",
    message: [
      organisation && `Organisation: ${organisation}`,
      `Type: ${kind}`,
      `Start date: ${date}`,
      `Days: ${days}`,
      `People: ${people}`,
      `Needs: ${needs.join(", ") || "not chosen"}`,
      notes && `Notes: ${notes}`,
    ].filter(Boolean).join("\n"),
  });
  res.status(201).json({ message: "Thank you! We will call you soon to discuss your event." });
  notifyMessage(saved);
}));

app.post("/api/subscribe", publicLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  if (isBot(body)) return res.status(201).json({ message: "Thank you for subscribing!" });

  const email = clean(body.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: "Please enter a valid email address" });

  try {
    await Subscriber.create({ email });
  } catch (err) {
    if (err.code !== 11000) throw err; // already subscribed: treat as success
  }
  res.status(201).json({ message: "Thank you! You will now receive our news and offers by email." });
}));

// ---------- Admin auth ----------
app.post("/api/admin/login", loginLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  const email = clean(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  const admin = await Admin.findOne({ email }).select("+passwordHash +totpSecret");
  const match = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);
  if (!admin || !match) return res.status(401).json({ error: "Invalid email or password" });

  if (admin.totpOn) {
    const code = clean(body.code, 10).replace(/\s/g, "");
    if (!code) return res.status(401).json({ needCode: true, error: "Enter the 6-digit code from your authenticator app" });
    if (!(await useCode(admin, code))) return res.status(401).json({ needCode: true, error: "That code is not correct. Please try the next one." });
  }

  const previousLogin = admin.lastLoginAt || null;
  admin.lastLoginAt = new Date();
  await admin.save();
  startSession(res, admin);
  res.json({ ok: true, previousLogin });
}));

function startSession(res, admin) {
  const token = jwt.sign(
    { sub: admin._id.toString(), role: "admin", v: admin.sessionVersion },
    process.env.JWT_SECRET,
    { algorithm: "HS256", expiresIn: "8h" }
  );
  res.cookie(COOKIE_NAME, token, cookieOptions(SESSION_MS));
}

// Accepts a 2-step code once. The update matches only one of two racing requests.
async function useCode(admin, code) {
  const step = matchStep(admin.totpSecret, code, admin.totpLastStep);
  if (!step) return false;
  const { modifiedCount } = await Admin.updateOne({ _id: admin._id, totpLastStep: { $lt: step } }, { totpLastStep: step });
  admin.totpLastStep = step;
  return modifiedCount === 1;
}

app.post("/api/admin/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions(0));
  res.json({ ok: true });
});

app.post("/api/admin/logout-all", requireAdmin, wrap(async (req, res) => {
  await Admin.updateOne({ _id: req.admin._id }, { $inc: { sessionVersion: 1 } });
  res.clearCookie(COOKIE_NAME, cookieOptions(0));
  res.json({ ok: true });
}));

// The next three ask for the password again, so an unlocked phone is not enough
async function checkPassword(req, res) {
  const admin = await Admin.findById(req.admin._id).select("+passwordHash +totpSecret");
  const password = typeof req.body?.password === "string" ? req.body.password.slice(0, 200) : "";
  if (await bcrypt.compare(password, admin.passwordHash)) return admin;
  res.status(400).json({ error: "Your current password is not correct" });
  return null;
}

app.post("/api/admin/password", requireAdmin, loginLimiter, wrap(async (req, res) => {
  const next = typeof req.body?.next === "string" ? req.body.next : "";
  if (next.length < 12 || Buffer.byteLength(next) > 72) {
    return res.status(400).json({ error: "The new password needs 12 to 72 characters" });
  }
  const admin = await checkPassword(req, res);
  if (!admin) return;
  admin.passwordHash = await bcrypt.hash(next, 12);
  admin.sessionVersion += 1; // every other device is logged out
  await admin.save();
  startSession(res, admin);
  res.json({ ok: true });
}));

app.post("/api/admin/2step/start", requireAdmin, loginLimiter, wrap(async (req, res) => {
  const admin = await checkPassword(req, res);
  if (!admin) return;
  if (admin.totpOn) return res.status(400).json({ error: "2-step login is already on" });
  admin.totpSecret = newSecret();
  admin.totpLastStep = 0;
  await admin.save();
  const label = encodeURIComponent(`Mansarovar:${admin.email}`);
  res.json({ secret: admin.totpSecret, link: `otpauth://totp/${label}?secret=${admin.totpSecret}&issuer=Mansarovar` });
}));

app.post("/api/admin/2step/confirm", requireAdmin, loginLimiter, wrap(async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select("+totpSecret");
  if (admin.totpOn || !admin.totpSecret) return res.status(400).json({ error: "Please start again" });
  if (!(await useCode(admin, clean(req.body?.code, 10).replace(/\s/g, "")))) {
    return res.status(400).json({ error: "That code is not correct. Please try the next one." });
  }
  await Admin.updateOne({ _id: admin._id }, { totpOn: true });
  res.json({ ok: true });
}));

app.post("/api/admin/2step/off", requireAdmin, loginLimiter, wrap(async (req, res) => {
  const admin = await checkPassword(req, res);
  if (!admin) return;
  await Admin.updateOne({ _id: admin._id }, { totpOn: false, $unset: { totpSecret: 1 } });
  res.json({ ok: true });
}));

app.get("/api/admin/me", requireAdmin, (req, res) =>
  res.json({ email: req.admin.email, totpOn: req.admin.totpOn, lastLoginAt: req.admin.lastLoginAt })
);

// ---------- Admin data (login required) ----------
app.get("/api/admin/stats", requireAdmin, wrap(async (req, res) => {
  const today = todayNepal();
  const [pending, arriving, staying, upcoming, unread, reviews] = await Promise.all([
    Booking.countDocuments({ status: "pending" }),
    Booking.countDocuments({ status: "confirmed", checkIn: today }),
    Booking.countDocuments({ status: "confirmed", checkIn: { $lte: today }, checkOut: { $gt: today } }),
    Booking.countDocuments({ status: "confirmed", checkIn: { $gt: today } }),
    Message.countDocuments({ read: false }),
    Review.countDocuments({ status: "waiting" }),
  ]);
  res.json({ pending, arriving, staying, upcoming, unread, reviews });
}));

const confirmedFrom = (day) =>
  Booking.find({ status: "confirmed", checkOut: { $gt: day } }).select("checkIn checkOut rooms").lean();

app.get("/api/admin/bookings", requireAdmin, wrap(async (req, res) => {
  const filter = {};
  if (BOOKING_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  const [bookings, confirmed] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }).limit(300).lean(),
    confirmedFrom(todayNepal()),
  ]);
  for (const b of bookings) {
    if (b.status === "pending") b.roomsFree = roomsFree(SITE.rooms.count, confirmed, b);
  }
  res.json(bookings);
}));

app.get("/api/admin/bookings.csv", requireAdmin, wrap(async (req, res) => {
  const bookings = await Booking.find().sort({ createdAt: -1 }).lean();
  res.set("Cache-Control", "no-store");
  res.attachment(`bookings-${todayNepal()}.csv`).type("text/csv").send(
    toCsv(
      ["reference", "createdAt", "status", "name", "phone", "email", "checkIn", "checkOut", "guests", "rooms", "purpose", "message"],
      bookings
    )
  );
}));

app.get("/api/admin/settings", requireAdmin, wrap(async (req, res) => {
  res.json(siteWithSettings(SITE, await Settings.findById("site").lean()));
}));

app.put("/api/admin/settings", requireAdmin, wrap(async (req, res) => {
  const { error, menu, prices } = readSettings(req.body || {});
  if (error) return res.status(400).json({ error });
  await Settings.findByIdAndUpdate(
    "site",
    { $set: { notice: clean(req.body.notice, 240), menu, prices } },
    { upsert: true, runValidators: true }
  );
  forgetSite();
  res.json({ ok: true });
}));

// Status changes wait for each other, so two people who confirm at the same
// moment cannot both be given the last free room
let lastChange = Promise.resolve();
const oneAtATime = (work) => {
  const result = lastChange.then(work);
  lastChange = result.catch(() => {});
  return result;
};

app.patch("/api/admin/bookings/:id", requireAdmin, wrap((req, res) => oneAtATime(async () => {
  const status = req.body?.status;
  if (!BOOKING_STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status" });

  // Warn before promising more rooms than the guest house has
  if (status === "confirmed" && req.body.overbook !== true) {
    const booking = await Booking.findById(req.params.id).lean();
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    const free = roomsFree(SITE.rooms.count, await confirmedFrom(booking.checkIn), booking);
    if (free < booking.rooms) {
      return res.status(409).json({
        overbook: true,
        error: `Only ${Math.max(0, free)} of ${SITE.rooms.count} rooms are free on these dates, and this booking needs ${booking.rooms}.`,
      });
    }
  }

  const updated = await Booking.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" }).lean();
  if (!updated) return res.status(404).json({ error: "Booking not found" });
  res.json(updated);
})));

app.delete("/api/admin/bookings/:id", requireAdmin, adminDelete(Booking, "Booking"));

app.get("/api/admin/messages", requireAdmin, wrap(async (req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }).limit(300).lean());
}));

app.patch("/api/admin/messages/:id", requireAdmin, wrap(async (req, res) => {
  if (typeof req.body?.read !== "boolean") return res.status(400).json({ error: "Invalid value" });

  const updated = await Message.findByIdAndUpdate(req.params.id, { read: req.body.read }, { returnDocument: "after" }).lean();
  if (!updated) return res.status(404).json({ error: "Message not found" });
  res.json(updated);
}));

app.delete("/api/admin/messages/:id", requireAdmin, adminDelete(Message, "Message"));

app.get("/api/admin/subscribers", requireAdmin, wrap(async (req, res) => {
  res.json(await Subscriber.find().sort({ createdAt: -1 }).limit(1000).lean());
}));

app.delete("/api/admin/subscribers/:id", requireAdmin, adminDelete(Subscriber, "Subscriber"));

app.get("/api/admin/calendar", requireAdmin, wrap(async (req, res) => {
  const month = clean(req.query.month, 7);
  if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(month)) return res.status(400).json({ error: "Invalid month" });
  const bookings = await Booking.find({
    status: { $in: ["pending", "confirmed"] }, checkIn: { $lte: `${month}-31` }, checkOut: { $gt: `${month}-01` },
  }).sort({ checkIn: 1 }).lean();
  res.json({ rooms: SITE.rooms.count, today: todayNepal(), days: monthOfRooms(SITE.rooms.count, bookings, month) });
}));

app.get("/api/admin/reviews", requireAdmin, wrap(async (req, res) => {
  res.json(await Review.find().sort({ createdAt: -1 }).limit(300).lean());
}));

app.patch("/api/admin/reviews/:id", requireAdmin, wrap(async (req, res) => {
  const status = req.body?.status;
  if (!REVIEW_STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status" });
  const updated = await Review.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" }).lean();
  if (!updated) return res.status(404).json({ error: "Review not found" });
  forgetSite();
  res.json(updated);
}));

app.delete("/api/admin/reviews/:id", requireAdmin, adminDelete(Review, "Review"));

// ---------- Pages ----------
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));
app.use((req, res) => {
  const folder = req.path.startsWith("/ne/") ? path.join(DIST, "ne") : DIST;
  res.status(404).sendFile(path.join(folder, "404.html"));
});

// ---------- Error handler ----------
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large" });
  if (err.name === "CastError") return res.status(400).json({ error: "Invalid ID" });
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(". ") });
  }
  // The database dropped out. 503 tells the booking form to wait and try again.
  if (/^Mongo(ose)?(Network|ServerSelection|NotConnected|Topology|Pool)/.test(err.name)) {
    console.error("Database problem:", err.name);
    return res.status(503).set("Retry-After", "5").json({ error: "The booking system is starting. Please try again in a moment." });
  }
  // A broken address or an unreadable request is the sender's mistake, not ours
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "Invalid request" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please call us directly." });
});

// ---------- Admin account ----------
// ADMIN_EMAIL and ADMIN_PASSWORD create the admin, or reset a lost password and
// turn 2-step login off. Only someone who can open the hosting settings can do
// this. Each value is applied once, so a password changed later in the panel
// is not undone when the server restarts.
async function ensureAdmin() {
  // Accounts made by an older version get the fields that are compared in queries
  await Admin.updateMany({ sessionVersion: { $exists: false } }, { $set: { sessionVersion: 1 } });
  await Admin.updateMany({ totpLastStep: { $exists: false } }, { $set: { totpLastStep: 0 } });

  const email = clean(process.env.ADMIN_EMAIL, 254).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email && !password) {
    if ((await Admin.countDocuments()) === 0) {
      console.error("No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).");
    }
    return;
  }
  if (!EMAIL_RE.test(email) || password.length < 12) {
    console.error("Admin login not changed: ADMIN_EMAIL must be an email and ADMIN_PASSWORD needs 12+ characters.");
    return;
  }

  const appliedSetting = crypto.createHmac("sha256", process.env.JWT_SECRET).update(password).digest("hex");
  const admin = await Admin.findOne({ email }).select("+passwordHash +appliedSetting");
  if (admin?.appliedSetting === appliedSetting) return;
  if (admin && (await bcrypt.compare(password, admin.passwordHash))) {
    await Admin.updateOne({ _id: admin._id }, { appliedSetting });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  if (admin) {
    await Admin.updateOne(
      { _id: admin._id },
      { $set: { passwordHash, appliedSetting, totpOn: false }, $unset: { totpSecret: 1 }, $inc: { sessionVersion: 1 } }
    );
  } else {
    await Admin.create({ email, passwordHash, appliedSetting });
  }
  console.log(`Admin login ${admin ? "updated" : "created"}. Remove ADMIN_EMAIL and ADMIN_PASSWORD after logging in.`);
}

// ---------- Start ----------
// The website opens at once. The database connects in the background, so a
// slow or failed connection never takes the public pages down.
async function connectDatabase() {
  for (let attempt = 1; ; attempt++) {
    try {
      await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
      console.log("Database connected");
      break;
    } catch (err) {
      const wait = Math.min(2 ** attempt, 60);
      console.error(`Database connection failed (${err.message}). Next try in ${wait}s`);
      await mongoose.disconnect().catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    }
  }
  // A problem here must not stop bookings from working
  await ensureAdmin().catch((err) => console.error("Admin login check failed:", err.message));
}

await build();
const port = process.env.PORT || 3000;
const server = app.listen(port, () => console.log(`Mansarovar Guest House running on port ${port}`));
connectDatabase();

// Finish open requests when Render restarts the service
process.on("SIGTERM", () => {
  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
});
