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
import { fileURLToPath } from "url";
import { SITE } from "./content.js";
import { Booking, Message, Subscriber, Admin, BOOKING_STATUSES } from "./models.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_PROD = process.env.NODE_ENV === "production";
const COOKIE_NAME = "mg_admin";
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
        styleSrc: ["'self'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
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
app.use(compression());
app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(express.static(path.join(__dirname, "public")));

// ---------- Rate limits ----------
const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again in a few minutes." },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Please try again later." },
});

// ---------- Helpers ----------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?\d{7,15}$/;

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const clean = (value, max = 200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const normPhone = (value) => value.replace(/[\s-]/g, "");

const isBot = (body) => clean(body?.website, 100) !== ""; // hidden honeypot field

const todayNepal = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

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
  const phone = normPhone(clean(body.phone, 20));
  const email = clean(body.email, 254).toLowerCase();
  const checkIn = clean(body.checkIn, 10);
  const checkOut = clean(body.checkOut, 10);
  const guests = Number(body.guests);
  const rooms = Number(body.rooms);
  const purpose = SITE.purposes.includes(body.purpose) ? body.purpose : "Other";
  const message = clean(body.message, 1000);

  if (name.length < 2) errors.push("Please enter your name");
  if (!PHONE_RE.test(phone)) errors.push("Please enter a valid phone number");
  if (email && !EMAIL_RE.test(email)) errors.push("Please enter a valid email address");
  if (!isDate(checkIn) || !isDate(checkOut)) {
    errors.push("Please choose check-in and check-out dates");
  } else if (checkIn < todayNepal()) {
    errors.push("Check-in date cannot be in the past");
  } else if (checkOut <= checkIn) {
    errors.push("Check-out must be after check-in");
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
function requireAdmin(req, res, next) {
  if (req.method !== "GET" && req.get("X-Requested-With") !== "fetch") {
    return res.status(403).json({ error: "Forbidden" });
  }
  const token = req.cookies[COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Please log in" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (payload.role !== "admin") throw new Error("Invalid role");
    req.adminId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: "Your session has ended. Please log in again." });
  }
}

const adminDelete = (Model, label) =>
  wrap(async (req, res) => {
    const removed = await Model.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: `${label} not found` });
    res.json({ ok: true });
  });

// ---------- Public routes ----------
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/site", (req, res) => {
  res.set("Cache-Control", "public, max-age=300");
  res.json(SITE);
});

app.post("/api/bookings", publicLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  if (isBot(body)) return res.status(201).json({ message: "Thank you. We will call you to confirm." });

  const { errors, data } = validateBooking(body);
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  const reference = makeReference();
  await Booking.create({ ...data, reference });
  res.status(201).json({
    reference,
    message: `Booking request received. Your reference is ${reference}. We will call you on ${data.phone} to confirm.`,
  });
}));

app.post("/api/contact", publicLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  if (isBot(body)) return res.status(201).json({ message: "Thank you! We will reply soon." });

  const name = clean(body.name, 100);
  const email = clean(body.email, 254).toLowerCase();
  const phone = normPhone(clean(body.phone, 20));
  const subject = clean(body.subject, 150) || "General enquiry";
  const message = clean(body.message, 2000);

  const errors = [];
  if (name.length < 2) errors.push("Please enter your name");
  if (!EMAIL_RE.test(email)) errors.push("Please enter a valid email address");
  if (phone && !PHONE_RE.test(phone)) errors.push("Please enter a valid phone number");
  if (message.length < 10) errors.push("Please write a message of at least 10 characters");
  if (errors.length) return res.status(400).json({ error: errors.join(". ") });

  await Message.create({ name, email, phone, subject, message });
  res.status(201).json({ message: "Thank you! We will reply to you soon." });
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
  res.status(201).json({ message: "Thank you! You are subscribed to our offers." });
}));

// ---------- Admin auth ----------
app.post("/api/admin/login", loginLimiter, wrap(async (req, res) => {
  const body = req.body || {};
  const email = clean(body.email, 254).toLowerCase();
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";

  const admin = await Admin.findOne({ email }).select("+passwordHash");
  const match = await bcrypt.compare(password, admin ? admin.passwordHash : DUMMY_HASH);
  if (!admin || !match) return res.status(401).json({ error: "Invalid email or password" });

  const token = jwt.sign({ sub: admin._id.toString(), role: "admin" }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: "8h",
  });
  res.cookie(COOKIE_NAME, token, cookieOptions(SESSION_MS));
  res.json({ ok: true, email: admin.email });
}));

app.post("/api/admin/logout", (req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions(0));
  res.json({ ok: true });
});

app.get("/api/admin/me", requireAdmin, (req, res) => res.json({ ok: true }));

// ---------- Admin data (login required) ----------
app.get("/api/admin/stats", requireAdmin, wrap(async (req, res) => {
  const [pendingBookings, totalBookings, unreadMessages, subscribers] = await Promise.all([
    Booking.countDocuments({ status: "pending" }),
    Booking.countDocuments(),
    Message.countDocuments({ read: false }),
    Subscriber.countDocuments(),
  ]);
  res.json({ pendingBookings, totalBookings, unreadMessages, subscribers });
}));

app.get("/api/admin/bookings", requireAdmin, wrap(async (req, res) => {
  const filter = {};
  if (BOOKING_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  res.json(await Booking.find(filter).sort({ createdAt: -1 }).limit(300).lean());
}));

app.patch("/api/admin/bookings/:id", requireAdmin, wrap(async (req, res) => {
  const status = req.body?.status;
  if (!BOOKING_STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status" });

  const updated = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: "Booking not found" });
  res.json(updated);
}));

app.delete("/api/admin/bookings/:id", requireAdmin, adminDelete(Booking, "Booking"));

app.get("/api/admin/messages", requireAdmin, wrap(async (req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }).limit(300).lean());
}));

app.patch("/api/admin/messages/:id", requireAdmin, wrap(async (req, res) => {
  if (typeof req.body?.read !== "boolean") return res.status(400).json({ error: "Invalid value" });

  const updated = await Message.findByIdAndUpdate(req.params.id, { read: req.body.read }, { new: true }).lean();
  if (!updated) return res.status(404).json({ error: "Message not found" });
  res.json(updated);
}));

app.delete("/api/admin/messages/:id", requireAdmin, adminDelete(Message, "Message"));

app.get("/api/admin/subscribers", requireAdmin, wrap(async (req, res) => {
  res.json(await Subscriber.find().sort({ createdAt: -1 }).limit(1000).lean());
}));

app.delete("/api/admin/subscribers/:id", requireAdmin, adminDelete(Subscriber, "Subscriber"));

// ---------- Pages ----------
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// ---------- Error handler ----------
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid request" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request is too large" });
  if (err.name === "CastError") return res.status(400).json({ error: "Invalid ID" });
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(". ") });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong. Please call us directly." });
});

// ---------- First admin account ----------
// Runs only when no admin exists yet. Set ADMIN_EMAIL and ADMIN_PASSWORD once,
// then remove both from Render's environment settings.
async function ensureAdmin() {
  if ((await Admin.countDocuments()) > 0) return;

  const email = clean(process.env.ADMIN_EMAIL, 254).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!EMAIL_RE.test(email) || password.length < 12) {
    console.error("No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await Admin.create({ email, passwordHash });
  console.log("Admin account created. Remove ADMIN_EMAIL and ADMIN_PASSWORD from your environment settings.");
}

// ---------- Start ----------
async function start() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Database connected");
  await ensureAdmin();

  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Mansarovar Guest House running on port ${port}`));
}

start().catch((err) => {
  console.error("Startup failed:", err.message);
  process.exit(1);
});
