// Mansarovar Guest House: public website
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const API = $('meta[name="api-base"]').content;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------- Talking to the backend ----------
// The free server sleeps when nobody visits and can take a minute to start.
const WAKE_LIMIT_MS = 90000;
const RETRY_STATUS = [502, 503, 504];
let waking = null;

async function isReady() {
  try {
    const res = await fetch(`${API}/api/health`, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    return res.ok;
  } catch {
    return false;
  }
}

// Waits for the backend, asking less and less often, for 90 seconds at most
function wakeBackend() {
  waking ??= (async () => {
    const deadline = Date.now() + WAKE_LIMIT_MS;
    for (let wait = 1500; Date.now() < deadline; wait = Math.min(wait * 1.6, 10000)) {
      if (await isReady()) return true;
      await sleep(wait);
    }
    return false;
  })().finally(() => { waking = null; });
  return waking;
}

class RequestError extends Error {}

async function post(path, body, { headers = {}, tries = 1 } = {}) {
  for (let attempt = 1; ; attempt++) {
    let res;
    try {
      res = await fetch(API + path, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", ...headers },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(25000),
      });
    } catch {
      res = null; // no answer: offline, or the request timed out
    }
    if (res?.ok) return res.json();
    if (res && !RETRY_STATUS.includes(res.status)) {
      const data = await res.json().catch(() => ({}));
      throw new RequestError(data.error || "Something went wrong. Please call us.");
    }
    if (attempt >= tries) throw new Error("unreachable");
    await sleep(2000 * attempt);
  }
}

const formData = (form) => Object.fromEntries(new FormData(form));

// ---------- Menu button ----------
const menuButton = $(".menu-btn");
const nav = $("#nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !nav.classList.contains("open")) return;
  setMenu(false);
  menuButton.focus();
});

// ---------- Menu, prices and notice saved in the admin panel ----------
function node(tag, className, ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children); // text only, so saved names can never run as code
  return element;
}

function showSaved({ currency, notice, roomPrice, menu }) {
  const money = (value) => (value == null ? "Ask us" : `${currency} ${value.toLocaleString("en-IN")}`);
  const row = (item) => {
    const dish = node("span", "dish", item.name);
    if (item.note) dish.append(" ", node("small", "", item.note));
    return node("li", "", dish, ...(item.price == null ? [] : [node("span", "price", money(item.price))]));
  };
  const rows = (items) => node("ul", "menu", ...items.map(row));

  $$("[data-room-price] .price").forEach((el) => { el.textContent = money(roomPrice); });
  $("#homeMenu")?.replaceChildren(...menu[0].items.slice(0, 4).map(row));
  $("#fullMenu")?.replaceChildren(...menu.map((section) =>
    node("section", "menu-group", node("h2", "", section.category), rows(section.items))));
  $("#notice").textContent = notice;
  $("#notice").hidden = !notice;
}

if ($("[data-room-price], #homeMenu, #fullMenu")) {
  fetch(`${API}/api/site`, { signal: AbortSignal.timeout(60000) })
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then(showSaved)
    .catch(() => {}); // the page already shows the menu from content.js
}

// Start the backend as soon as someone goes for a booking link
$$('a[href="/booking/"]').forEach((link) =>
  link.addEventListener("pointerdown", () => { isReady(); }, { once: true }));

// ---------- Booking ----------
const DRAFT = "mg-booking-draft";
const draft = {
  read() { try { return JSON.parse(sessionStorage.getItem(DRAFT)) || {}; } catch { return {}; } },
  save(value) { try { sessionStorage.setItem(DRAFT, JSON.stringify(value)); } catch { /* private mode */ } },
  clear() { try { sessionStorage.removeItem(DRAFT); } catch { /* private mode */ } },
};

const isoToday = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const newKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

function bookingErrors(form) {
  const f = form.elements;
  const today = isoToday();
  const guests = Number(f.guests.value);
  return [
    [f.checkIn, !f.checkIn.value && "Choose a check-in date"],
    [f.checkIn, f.checkIn.value && f.checkIn.value < today && "Check-in cannot be in the past"],
    [f.checkOut, !f.checkOut.value && "Choose a check-out date"],
    [f.checkOut, f.checkOut.value && f.checkIn.value && f.checkOut.value <= f.checkIn.value && "Check-out must be after check-in"],
    [f.guests, !(Number.isInteger(guests) && guests >= 1 && guests <= 30) && "Enter between 1 and 30 guests"],
    [f.name, f.name.value.trim().length < 2 && "Enter your full name"],
    [f.phone, !/^\+?\d{7,15}$/.test(f.phone.value.replace(/[\s-]/g, "")) && "Enter a phone number we can call"],
    [f.email, f.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()) && "Check the email address, or leave it empty"],
  ].filter(([, message]) => message);
}

function setupBooking(form) {
  const f = form.elements;
  const error = $("#bookingError");
  const wake = $("#wake");
  const button = $("button[type=submit]", form);
  const buttonText = button.textContent;
  const whatsappNumber = new URL($("#doneWhatsapp").href).pathname.slice(1);
  const saved = draft.read();
  let sending = false;

  const say = (text) => { wake.textContent = text; wake.hidden = !text; };
  const whatsappLink = (data, reference) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
      `Namaste, I sent a booking request${reference ? ` (${reference})` : ""}.\nName: ${data.name}\nPhone: ${data.phone}\nDates: ${data.checkIn} to ${data.checkOut}\nGuests: ${data.guests}, rooms: ${data.rooms}`,
    )}`;

  for (const [name, value] of Object.entries(saved.fields || {})) if (f[name]) f[name].value = value;

  const limitDates = () => {
    f.checkIn.min = isoToday();
    f.checkOut.min = addDays(f.checkIn.value || isoToday(), 1);
  };
  limitDates();
  f.checkIn.addEventListener("change", () => {
    limitDates();
    if (f.checkOut.value && f.checkOut.value <= f.checkIn.value) f.checkOut.value = "";
  });
  form.addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    draft.save({ ...draft.read(), fields: formData(form) });
  });

  // Let the guest fill in the form while the backend starts
  const slow = setTimeout(() => say("Preparing your reservation experience. You can fill in the form now."), 2500);
  wakeBackend().then(() => { clearTimeout(slow); if (!sending) say(""); });

  function showError(message, link) {
    error.replaceChildren(message);
    if (link) {
      const a = document.createElement("a");
      Object.assign(a, { href: link, target: "_blank", rel: "noopener", textContent: "Send it on WhatsApp instead" });
      error.append(" ", a);
    }
    error.hidden = false;
    error.focus();
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    error.hidden = true;
    const problems = bookingErrors(form);
    problems.forEach(([input]) => input.setAttribute("aria-invalid", "true"));
    if (problems.length) {
      showError(`${problems.map(([, message]) => message).join(". ")}.`);
      return;
    }

    const fields = formData(form);
    const data = { ...fields, guests: Number(fields.guests), rooms: Number(fields.rooms) };
    // The same details always go with the same key, so a retry cannot book twice
    const payload = JSON.stringify(data);
    const last = draft.read();
    const key = last.key && last.payload === payload ? last.key : newKey();
    draft.save({ fields, payload, key });

    sending = true;
    button.disabled = true;
    button.textContent = "Sending...";
    say("Connecting to our reservation system...");
    try {
      if (!(await wakeBackend())) throw new Error("unreachable");
      say("Checking your booking request...");
      const result = await post("/api/bookings", data, { headers: { "Idempotency-Key": key }, tries: 3 });
      draft.clear();
      $("#doneText").textContent = "Your booking request has been received. Our team will contact you to confirm your reservation.";
      $("#doneRef").textContent = result.reference || "";
      $("#doneWhatsapp").href = whatsappLink(data, result.reference);
      form.hidden = true;
      $("#bookingDone").hidden = false;
      $("#bookingDone").focus();
    } catch (err) {
      if (err instanceof RequestError) showError(err.message);
      else showError("We could not reach our reservation system. Your details are still here, so you can try again.", whatsappLink(data));
    } finally {
      sending = false;
      say("");
      button.disabled = false;
      button.textContent = buttonText;
    }
  });
}
if ($("#bookingForm")) setupBooking($("#bookingForm"));

// ---------- Other forms ----------
function setupForm(form, path, onDone) {
  if (!form) return;
  const result = $(".result", form);
  const button = $("button[type=submit]", form);
  const show = (text, ok) => { result.textContent = text; result.className = `result ${ok ? "ok" : "bad"}`; };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const empty = $$("[required]", form).find((input) => !input.checkValidity());
    if (empty) {
      show(empty.validity.typeMismatch ? "Please check the email address." : "Please fill in this field.", false);
      empty.focus();
      return;
    }
    button.disabled = true;
    show("Sending...", true);
    try {
      if (!(await wakeBackend())) throw new Error("unreachable");
      show(onDone(await post(path, formData(form)), form), true);
    } catch (err) {
      show(err instanceof RequestError ? err.message : "We could not connect. Please try again, or call us.", false);
    } finally {
      button.disabled = false;
    }
  });
}
const thank = (data, form) => { form.reset(); return data.message; };
setupForm($("#contactForm"), "/api/contact", thank);
setupForm($("#subForm"), "/api/subscribe", thank);

const STATUS_TEXT = {
  pending: "We have your request and have not confirmed it yet. We will call you.",
  confirmed: "Your stay is confirmed. We look forward to seeing you.",
  cancelled: "This booking is cancelled. Call us if that is a surprise.",
  completed: "This stay is complete. Thank you for staying with us.",
};
setupForm($("#statusForm"), "/api/bookings/status", (b) =>
  `${b.reference}: ${STATUS_TEXT[b.status]} Dates: ${b.checkIn} to ${b.checkOut}, ${b.guests} guest${b.guests > 1 ? "s" : ""}, ${b.rooms} room${b.rooms > 1 ? "s" : ""}.`);
