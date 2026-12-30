import mongoose from "mongoose";

// New reviews wait until staff show them on the website
export const REVIEW_STATUSES = ["waiting", "shown", "hidden"];
export const BOOKING_STATUSES = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
      default: "",
    },
    checkIn: { type: String, required: true, match: DATE_RE },
    checkOut: { type: String, required: true, match: DATE_RE },
    guests: { type: Number, required: true, min: 1, max: 30 },
    rooms: { type: Number, required: true, min: 1, max: 5 },
    purpose: { type: String, maxlength: 60, default: "Other" },
    message: { type: String, trim: true, maxlength: 1000, default: "" },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "pending",
      index: true,
    },
  },
  { timestamps: true },
);

const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    // Group enquiries may have only a phone number
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
    phone: { type: String, trim: true, maxlength: 20, default: "" },
    subject: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "General enquiry",
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
  },
  { timestamps: true },
);

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: { type: String, required: true, select: false },
    // Raising this number ends every open session of this admin
    sessionVersion: { type: Number, default: 1 },
    lastLoginAt: Date,
    // 2-step login: the secret is waiting until the first correct code
    totpOn: { type: Boolean, default: false },
    totpSecret: { type: String, select: false },
    totpLastStep: { type: Number, default: 0 },
    // Fingerprint of the ADMIN_PASSWORD that was last applied (see ensureAdmin)
    appliedSetting: { type: String, select: false },
  },
  { timestamps: true },
);

// _id is the booking's _id, so one stay can never have two reviews
const reviewSchema = new mongoose.Schema(
  {
    _id: { type: mongoose.Schema.Types.ObjectId, required: true },
    reference: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    stars: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true, maxlength: 600 },
    stayed: { type: String, required: true, match: DATE_RE },
    status: { type: String, enum: REVIEW_STATUSES, default: "waiting", index: true },
  },
  { timestamps: true },
);

// One document (_id "site") holding what staff change from the admin panel
const settingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: "site" },
    notice: { type: String, trim: true, maxlength: 240, default: "" },
    prices: [
      {
        _id: false,
        key: { type: String, required: true, maxlength: 120 },
        price: { type: Number, required: true, min: 0, max: 1000000 },
      },
    ],
    // Empty until staff save the menu for the first time
    menu: [
      {
        _id: false,
        category: { type: String, required: true, maxlength: 60 },
        items: [
          {
            _id: false,
            name: { type: String, required: true, maxlength: 80 },
            note: { type: String, maxlength: 80, default: "" },
            price: { type: Number, min: 0, max: 1000000, default: null },
          },
        ],
      },
    ],
  },
  { timestamps: true },
);

export const Review = mongoose.model("Review", reviewSchema);
export const Settings = mongoose.model("Settings", settingsSchema);
export const Booking = mongoose.model("Booking", bookingSchema);
export const Message = mongoose.model("Message", messageSchema);
export const Subscriber = mongoose.model("Subscriber", subscriberSchema);
export const Admin = mongoose.model("Admin", adminSchema);
