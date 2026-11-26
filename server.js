import express from "express";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "10kb" }));

// Models
const Contact = mongoose.model(
  "Contact",
  new mongoose.Schema(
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
    },
    { timestamps: true },
  ),
);

const Subscriber = mongoose.model(
  "Subscriber",
  new mongoose.Schema(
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
  ),
);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Home page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Contacts
app.post("/api/contacts", async (req, res) => {
  try {
    const contact = await Contact.create({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      subject: req.body.subject,
      message: req.body.message,
    });
    res
      .status(201)
      .json({ message: "Thank you! We will reply soon.", contact });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/contacts", async (req, res) => {
  res.json(await Contact.find().sort({ createdAt: -1 }).limit(200));
});

app.delete("/api/contacts/:id", async (req, res) => {
  const deleted = await Contact.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Message not found" });
  res.json({ ok: true });
});

// Subscribers
app.post("/api/subscribers", async (req, res) => {
  const email = String(req.body.email || "")
    .trim()
    .toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return res
      .status(400)
      .json({ error: "Please enter a valid email address" });
  }
  try {
    await Subscriber.create({ email });
    res.status(201).json({ message: "Thank you for subscribing!" });
  } catch (err) {
    if (err.code === 11000) {
      return res.json({ message: "You are already subscribed. Thank you!" });
    }
    res.status(400).json({ error: err.message });
  }
});

app.get("/api/subscribers", async (req, res) => {
  res.json(await Subscriber.find().sort({ createdAt: -1 }).limit(500));
});

app.delete("/api/subscribers/:id", async (req, res) => {
  const deleted = await Subscriber.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Subscriber not found" });
  res.json({ ok: true });
});

// Start
if (!process.env.MONGO_URI) {
  console.error(
    "MONGO_URI is not set. Add it in Render's Environment settings.",
  );
  process.exit(1);
}

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    const port = process.env.PORT || 3000;
    app.listen(port, () =>
      console.log(`Mansarovar Hotel running on port ${port}`),
    );
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });
