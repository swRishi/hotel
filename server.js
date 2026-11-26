import express from "express";
import mongoose from "mongoose";

const app = express();
app.use(express.json());

// Two simple collections: contact messages and newsletter emails
const Contact = mongoose.model(
  "Contact",
  new mongoose.Schema(
    {
      name: String,
      email: String,
      message: String,
    },
    { timestamps: true },
  ),
);

const Subscriber = mongoose.model(
  "Subscriber",
  new mongoose.Schema(
    {
      email: { type: String, unique: true },
    },
    { timestamps: true },
  ),
);

// Show the web page
app.get("/", (req, res) => res.sendFile(process.cwd() + "/index.html"));

// CONTACT: create, read, delete
app.post("/api/contacts", async (req, res) => {
  const c = await Contact.create(req.body);
  res.status(201).json(c);
});
app.get("/api/contacts", async (req, res) => {
  res.json(await Contact.find().sort({ createdAt: -1 }));
});
app.delete("/api/contacts/:id", async (req, res) => {
  await Contact.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// SUBSCRIBERS: create, read, delete
app.post("/api/subscribers", async (req, res) => {
  try {
    const s = await Subscriber.create({ email: req.body.email });
    res.status(201).json(s);
  } catch {
    res.status(400).json({ error: "Already subscribed or invalid email" });
  }
});
app.get("/api/subscribers", async (req, res) => {
  res.json(await Subscriber.find().sort({ createdAt: -1 }));
});
app.delete("/api/subscribers/:id", async (req, res) => {
  await Subscriber.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Start: connect to MongoDB Atlas, then listen on the host's port
mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(process.env.PORT || 3000, () => console.log("Hotel app running"));
});
