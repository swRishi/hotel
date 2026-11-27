import mongoose from "mongoose";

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
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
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
  },
  { timestamps: true },
);

export const Booking = mongoose.model("Booking", bookingSchema);
export const Message = mongoose.model("Message", messageSchema);
export const Subscriber = mongoose.model("Subscriber", subscriberSchema);
export const Admin = mongoose.model("Admin", adminSchema);
