// Mansarovar Guest House: public website
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const API = $('meta[name="api-base"]').content;
const NEPALI = document.documentElement.lang === "ne";
// On Nepali pages every text below goes through the word list in ne-browser.js
const { t, digits, niceDate, niceMonth } = NEPALI
  ? await import(`/assets/ne-browser.js${new URL(import.meta.url).search}`)
  : {
      t: (text) => text,
      digits: String,
      niceDate: (iso) => englishDate(iso, { weekday: "short", day: "numeric", month: "short", year: "numeric" }),
      niceMonth: (iso) => englishDate(iso, { month: "long", year: "numeric" }),
    };
function englishDate(iso, options) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", ...options });
}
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
  menuButton.textContent = t(open ? "Close" : "Menu");
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !nav.classList.contains("open")) return;
  setMenu(false);
  menuButton.focus();
});

const money = (currency, value) => `${t(currency)} ${digits(value.toLocaleString("en-IN"))}`;

// ---------- Menu, prices and notice saved in the admin panel ----------
function node(tag, className, ...children) {
  const element = document.createElement(tag);
  element.className = className;
  element.append(...children); // text only, so saved names can never run as code
  return element;
}

function showSaved({ currency, notice, roomPrice, menu, reviews }) {
  const price = (value) => (value == null ? t("Contact us") : money(currency, value));
  const row = (item) => {
    const dish = node("span", "dish", t(item.name));
    if (item.note) dish.append(" ", node("small", "", t(item.note)));
    return node("li", "", dish, ...(item.price == null ? [] : [node("span", "price", price(item.price))]));
  };
  const rows = (items) => node("ul", "menu", ...items.map(row));

  $$("[data-room-price] .price").forEach((el) => { el.textContent = price(roomPrice); });
  if (roomPrice != null) $$("[data-rate-label]").forEach((el) => { el.textContent = t("Room rate per night"); });
  $("#homeMenu")?.replaceChildren(...menu[0].items.slice(0, 4).map(row));
  $("#fullMenu")?.replaceChildren(...menu.map((section) =>
    node("section", "menu-group", node("h2", "", t(section.category)), rows(section.items))));
  $("#notice").textContent = notice;
  $("#notice").hidden = !notice;
  if ($("#reviews") && reviews?.length) {
    $(".reviews").replaceChildren(...reviews.map((r) => {
      const stars = node("p", "score", node("span", "", "\u2605".repeat(r.stars) + "\u2606".repeat(5 - r.stars)), node("span", "sr", count(r.stars, "star")));
      stars.firstChild.setAttribute("aria-hidden", "true");
      return node("blockquote", "review", stars, node("p", "", r.text), node("footer", "", `${r.name}, ${niceMonth(r.stayed)}`));
    }));
    $("#reviews").hidden = false;
  }
}

if ($("[data-room-price], #homeMenu, #fullMenu")) {
  fetch(`${API}/api/site`, { signal: AbortSignal.timeout(60000) })
    .then((res) => (res.ok ? res.json() : Promise.reject()))
    .then(showSaved)
    .catch(() => {}); // the page already shows the menu from content.js
}

// ---------- Chat ----------
const chatPanel = $("#chat");
let toggleChat = null;
$(".chat-float").hidden = false;
$$(".chat-open").forEach((button) => button.addEventListener("click", async () => {
  if (toggleChat) return toggleChat(chatPanel.hidden);
  button.disabled = true;
  try {
    const [{ openChat }, saved] = await Promise.all([
      import(`/assets/chat.js${new URL(import.meta.url).search}`),
      fetch(`${API}/api/site`, { signal: AbortSignal.timeout(4000) }).then((res) => (res.ok ? res.json() : {})).catch(() => ({})),
    ]);
    const { phone, rooms, address } = chatPanel.dataset;
    toggleChat = openChat({
      api: API, panel: chatPanel, button, t,
      site: { phone, rooms, address, roomPrice: saved.roomPrice == null ? "" : money(saved.currency, saved.roomPrice), menu: (saved.menu?.map((m) => m.category) || ["Khana Sets", "Snacks", "Tea and Coffee"]).map(t) },
    });
  } catch {
    // No connection: say so, and let the next press try again
    $(".chat-log").textContent = t("We could not connect. Please try again or call us.");
    $("form", chatPanel).onsubmit = (e) => e.preventDefault();
    $(".chat-close").onclick = () => { chatPanel.hidden = true; };
    chatPanel.hidden = false;
  } finally {
    button.disabled = false;
  }
}));

// Start the backend as soon as someone goes for a booking link
$$('a[href$="/booking/"]').forEach((link) =>
  link.addEventListener("pointerdown", () => { isReady(); }, { once: true }));

// ---------- Booking slip ----------
const nightsBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
const count = (n, word) => t(`${n} ${word}${Number(n) === 1 ? "" : "s"}`);

// "Confirmed" appears only when staff have confirmed the stay in the admin panel
const SLIP = {
  pending: { title: "Booking request received", text: "Thank you! We will check availability and call you soon.", step: 1 },
  confirmed: { title: "Booking confirmed", text: "Your room is confirmed for these dates. We look forward to welcoming you.", step: 3 },
  completed: { title: "Thank you for staying with us", text: "We hope to welcome you again.", step: 3 },
  cancelled: { title: "Booking cancelled", text: "If you did not ask for this cancellation, please call us.", step: 0 },
};

function bookingSlip(b) {
  const { title, text, step } = SLIP[b.status];
  const facts = [
    ["Name", b.name],
    ["Check-in", niceDate(b.checkIn)],
    ["Check-out", niceDate(b.checkOut)],
    ["Stay", count(nightsBetween(b.checkIn, b.checkOut), "night")],
    ["Guests", b.guests && digits(b.guests)],
    ["Rooms", b.rooms && digits(b.rooms)],
  ].filter(([, value]) => value);
  const slip = node("article", `slip slip-${b.status}`,
    node("header", "slip-top", node("span", "slip-mark"), node("h2", "", t(title)), node("p", "", t(text))),
    node("p", "slip-ref", node("span", "", t("Booking reference")), node("strong", "", b.reference)),
    node("dl", "slip-facts", ...facts.map(([k, v]) => node("div", "", node("dt", "", t(k)), node("dd", "", String(v))))));
  if (step) {
    slip.append(node("ol", "slip-steps", ...["Request received", "We call you", "Stay confirmed"].map((label, i) => {
      // "भयो" means it has happened, so a step that is still to come goes without it
      const li = node("li", i < step ? "is-done" : "", i < step ? t(label) : t(label).replace(/ भयो$/, ""));
      li.append(node("span", "sr", ` (${t(i < step ? "done" : "next")})`));
      return li;
    })));
  }
  return slip;
}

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
const lastDate = () => `${Number(isoToday().slice(0, 4)) + 2}${isoToday().slice(4)}`;
const newKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

function bookingErrors(form) {
  const f = form.elements;
  const today = isoToday();
  const guests = Number(f.guests.value);
  const stay = f.checkIn.value && f.checkOut.value ? nightsBetween(f.checkIn.value, f.checkOut.value) : 0;
  return [
    [f.checkIn, !f.checkIn.value && "Choose a check-in date"],
    [f.checkIn, f.checkIn.value && f.checkIn.value < today && "Check-in cannot be in the past"],
    [f.checkOut, !f.checkOut.value && "Choose a check-out date"],
    [f.checkOut, f.checkOut.value && f.checkIn.value && f.checkOut.value <= f.checkIn.value && "Check-out must be after check-in"],
    [f.checkIn, f.checkIn.value > lastDate() && "Please choose dates within the next two years"],
    [f.checkOut, stay > 60 && "For a stay of more than 60 nights, please call us"],
    [f.guests, !(Number.isInteger(guests) && guests >= 1 && guests <= 30) && "Enter between 1 and 30 guests"],
    [f.name, f.name.value.trim().length < 2 && "Enter your full name"],
    [f.phone, !/^\+?[\d०-९]{7,15}$/.test(f.phone.value.replace(/[\s().-]/g, "")) && "Enter a phone number we can call"],
    [f.email, f.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()) && "Correct the email address or leave it blank"],
  ].filter(([, message]) => message).map(([input, message]) => [input, t(message)]);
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

  const say = (text) => { wake.textContent = t(text); wake.hidden = !text; };
  const whatsappLink = (data, reference) =>
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent([
      t(reference ? "Namaste, I have sent a booking request through your website." : "Namaste, I would like to book a room."),
      ...[["Booking reference", reference], ["Name", data.name], ["Phone", data.phone], ["Check-in", data.checkIn], ["Check-out", data.checkOut], ["Guests", data.guests], ["Rooms", data.rooms]]
        .filter(([, value]) => value).map(([label, value]) => `${t(label)}: ${value}`),
    ].join("\n"))}`;

  for (const [name, value] of Object.entries(saved.fields || {})) {
    if (!f[name]) continue;
    f[name].value = value;
    if (f[name].selectedIndex === -1) f[name].selectedIndex = 0; // that choice no longer exists
  }

  const limitDates = () => {
    f.checkIn.min = isoToday();
    f.checkIn.max = lastDate();
    f.checkOut.min = addDays(f.checkIn.value || isoToday(), 1);
  };
  limitDates();

  // The summary beside the form follows what the guest chooses
  function showSummary() {
    const from = f.checkIn.value;
    const to = f.checkOut.value;
    const nights = from && to && to > from ? nightsBetween(from, to) : 0;
    const rows = [
      ["Check-in", from ? niceDate(from) : t("Choose a date")],
      ["Check-out", to ? niceDate(to) : t("Choose a date")],
      ["Stay", nights ? count(nights, "night") : "-"],
      ["Guests and rooms", `${count(f.guests.value || 0, "guest")}, ${count(f.rooms.value, "room")}`],
    ];
    if (nights && saved.price) rows.push(["Room total", money(saved.price.currency, saved.price.room * nights * f.rooms.value)]);
    $("#summary").replaceChildren(...rows.map(([k, v]) => node("div", "", node("dt", "", t(k)), node("dd", "", v))));
  }
  fetch(`${API}/api/site`).then((res) => res.json()).then(({ currency, roomPrice }) => {
    if (roomPrice != null) { saved.price = { currency, room: roomPrice }; showSummary(); }
  }).catch(() => {});

  f.checkIn.addEventListener("change", () => {
    limitDates();
    if (f.checkOut.value && f.checkOut.value <= f.checkIn.value) f.checkOut.value = "";
  });
  form.addEventListener("input", showSummary);
  form.addEventListener("change", showSummary);
  $$("[data-step]", form).forEach((b) => b.addEventListener("click", () => {
    const value = Number(f.guests.value) + Number(b.dataset.step);
    f.guests.value = Math.min(30, Math.max(1, value || 1));
    f.guests.dispatchEvent(new Event("input", { bubbles: true }));
  }));
  showSummary();
  form.addEventListener("input", (e) => {
    e.target.removeAttribute("aria-invalid");
    draft.save({ ...draft.read(), fields: formData(form) });
  });

  // Let the guest fill in the form while the backend starts
  const slow = setTimeout(() => say("The booking system is starting. You can fill in the form in the meantime."), 2500);
  wakeBackend().then(() => { clearTimeout(slow); if (!sending) say(""); });

  function showError(message, link) {
    error.replaceChildren(message);
    if (link) {
      const a = document.createElement("a");
      Object.assign(a, { href: link, target: "_blank", rel: "noopener", textContent: t("Send by WhatsApp instead") });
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
      showError(NEPALI ? `${problems.map(([, message]) => message).join("। ")}।` : `${problems.map(([, message]) => message).join(". ")}.`);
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
    // The page moves when the error goes away, so a second tap could open these links
    $(".fine", form).inert = true;
    button.textContent = t("Sending...");
    say("Connecting to the booking system...");
    try {
      if (!(await wakeBackend())) throw new Error("unreachable");
      say("Sending your booking request...");
      const result = await post("/api/bookings", data, { headers: { "Idempotency-Key": key }, tries: 3 });
      draft.clear();
      $("#slip").replaceChildren(bookingSlip({ ...data, reference: result.reference, status: "pending" }));
      $("#doneWhatsapp").href = whatsappLink(data, result.reference);
      $(".book").hidden = true;
      $(".page-head").hidden = true;
      $("#bookingDone").hidden = false;
      $("#bookingDone").focus();
      scrollTo(0, 0);
    } catch (err) {
      if (err instanceof RequestError) showError(t(err.message));
      else showError(t("We could not connect to the booking system. Your details have been kept, so you can try again."), whatsappLink(data));
    } finally {
      sending = false;
      say("");
      $(".fine", form).inert = false;
      button.disabled = false;
      button.textContent = buttonText;
    }
  });
}
if ($("#bookingForm")) setupBooking($("#bookingForm"));

// ---------- Other forms ----------
function setupForm(form, path, onDone, extra = () => ({})) {
  if (!form) return;
  const result = $(".result", form);
  const button = $("button[type=submit]", form);
  const show = (text, ok) => { result.textContent = t(text); result.className = `result ${ok ? "ok" : "bad"}`; };
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const empty = $$("[required]", form).find((input) => !input.checkValidity());
    if (empty) {
      show(empty.validity.typeMismatch ? "Please check the email address."
        : empty.validity.rangeUnderflow || empty.validity.rangeOverflow ? "Please check this date or number." : "Please fill in this field.", false);
      empty.setAttribute("aria-invalid", "true");
      empty.addEventListener("input", () => empty.removeAttribute("aria-invalid"), { once: true });
      empty.focus();
      return;
    }
    button.disabled = true;
    show("Sending...", true);
    try {
      if (!(await wakeBackend())) throw new Error("unreachable");
      show(onDone(await post(path, { ...formData(form), ...extra() }), form), true);
    } catch (err) {
      show(err instanceof RequestError ? err.message : "We could not connect. Please try again or call us.", false);
    } finally {
      button.disabled = false;
    }
  });
}
const thank = (data, form) => { form.reset(); return data.message; };
setupForm($("#contactForm"), "/api/contact", thank);
setupForm($("#groupForm"), "/api/groups", (data, form) => {
  const text = data.message;
  form.replaceChildren(node("h2", "", t("Enquiry sent")), node("p", "result ok", t(text)));
  form.tabIndex = -1;
  form.focus();
  return "";
});
if ($("#groupForm")) Object.assign($("#groupForm").elements.date, { min: isoToday(), max: lastDate() });
setupForm($("#subForm"), "/api/subscribe", thank);

$("#statusForm")?.addEventListener("submit", () => { $("#slip").replaceChildren(); $("#slipActions").hidden = $("#reviewForm").hidden = true; });
setupForm($("#statusForm"), "/api/bookings/status", (booking) => {
  $("#slip").replaceChildren(bookingSlip(booking));
  $("#slipActions").hidden = false;
  $("#reviewForm").hidden = !booking.canReview;
  return "";
});
setupForm($("#reviewForm"), "/api/reviews", (data, form) => {
  form.replaceChildren(node("p", "result ok", t(data.message)));
  form.tabIndex = -1;
  form.focus();
  return "";
}, () => formData($("#statusForm")));
$$("[data-print]").forEach((b) => b.addEventListener("click", () => print()));
