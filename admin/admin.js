// Mansarovar Guest House: staff panel
const $ = (selector) => document.querySelector(selector);
const STATUSES = { pending: "New request", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
const TITLES = { bookings: "Bookings", calendar: "Room calendar", messages: "Messages", reviews: "Guest reviews", menu: "Menu and prices", subscribers: "Subscribers", security: "Security" };
const IDLE_LIMIT_MS = 30 * 60 * 1000;
let tab = "bookings";
let bookings = [];
let month = "";
let openDay = "";

// Builds elements from text, never raw HTML, so guest input cannot inject code
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c != null && c !== false));
  return node;
}
const when = (date) =>
  new Date(date).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" });
const day = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" });
const nights = (b) => Math.round((Date.parse(b.checkOut) - Date.parse(b.checkIn)) / 86400000);
const empty = (text) => el("p", { className: "empty", textContent: text });
const fullPhone = (phone) => (phone.startsWith("+") ? phone : `+977${phone}`);
const flash = (text) => { $("#flash").textContent = text; };

function showLogin(message = "") {
  $("#dashView").hidden = true;
  $("#list").replaceChildren(); // guest details do not stay on the page
  $("#loginView").hidden = false;
  $("#loginMsg").textContent = message;
}
function showDash() {
  $("#loginView").hidden = true;
  $("#dashView").hidden = false;
  return refresh();
}

async function api(path, method = "GET", body) {
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
    body: body && JSON.stringify(body),
  }).catch(() => { throw new Error("No connection. Please check the internet and try again."); });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login") {
    showLogin(path === "me" ? "" : "Your session has ended. Please log in again.");
    throw null;
  }
  if (!res.ok) throw Object.assign(new Error(data.error || "Something went wrong. Please try again."), data);
  return data;
}

// Runs an action and shows its error, if any
async function run(action) {
  try { await action(); } catch (err) { if (err) flash(err.message); }
}

const removeButton = (path) =>
  el("button", { type: "button", className: "danger", textContent: "Delete", onclick: () => {
    if (confirm("Delete this record permanently? This cannot be undone.")) run(async () => { await api(path, "DELETE"); await refresh(); });
  } });

async function setStatus(b, status) {
  try {
    await api(`bookings/${b._id}`, "PATCH", { status });
  } catch (err) {
    if (!err?.overbook) throw err;
    if (!confirm(`${err.message}\n\nConfirm it anyway?`)) return refresh();
    await api(`bookings/${b._id}`, "PATCH", { status, overbook: true });
  }
  await refresh();
  flash(status === "confirmed"
    ? `${b.reference} is confirmed. Now tell ${b.name}: use the WhatsApp button or call.`
    : `${b.reference}: ${STATUSES[status].toLowerCase()}.`);
}

function guestMessage(b) {
  const stay = `${day(b.checkIn)} to ${day(b.checkOut)}, ${b.guests} guest(s), ${b.rooms} room(s)`;
  if (b.status === "confirmed") return `Namaste ${b.name}! Your booking at Mansarovar Guest House is CONFIRMED.\n\nReference: ${b.reference}\n${stay}\n\nWe look forward to welcoming you.`;
  if (b.status === "cancelled") return `Namaste ${b.name}, your booking ${b.reference} at Mansarovar Guest House (${stay}) is cancelled. Please call us if you have any questions.`;
  if (b.status === "completed") return `Namaste ${b.name}, dhanyabad for staying at Mansarovar Guest House! We would love to hear how it was, good or bad. You can write a short review here: ${location.origin}/booking/status/ (reference ${b.reference} and your phone number).`;
  return `Namaste ${b.name}, this is Mansarovar Guest House about your booking request ${b.reference} (${stay}).`;
}

function bookingCard(b) {
  const change = el("select", { ariaLabel: `Status of ${b.reference}` },
    ...Object.entries(STATUSES).map(([value, textContent]) => el("option", { value, textContent })));
  change.value = b.status;
  change.onchange = () => run(() => setStatus(b, change.value));
  const phone = fullPhone(b.phone);
  const fact = (name, value) => el("div", {}, el("dt", { textContent: name }), el("dd", { textContent: value }));
  return el("article", { className: "card" },
    el("div", { className: "card-top" }, el("h2", { textContent: b.name }), el("span", { className: `pill ${b.status}`, textContent: STATUSES[b.status] })),
    el("dl", { className: "stay" }, fact("Check-in", day(b.checkIn)), fact("Check-out", day(b.checkOut)), fact("Nights", nights(b)), fact("Guests", b.guests), fact("Rooms", b.rooms)),
    b.status === "pending" && b.roomsFree != null && el("p", { className: b.roomsFree < b.rooms ? "full" : "free", textContent: b.roomsFree < b.rooms ? `Not enough rooms: only ${Math.max(0, b.roomsFree)} free on these dates` : `${b.roomsFree} room(s) free on these dates` }),
    b.message && el("p", { textContent: `“${b.message}”` }),
    el("p", { className: "muted", textContent: [b.reference, b.purpose, b.email, `Received ${when(b.createdAt)}`].filter(Boolean).join("  |  ") }),
    el("div", { className: "row" },
      b.status === "pending" && el("button", { type: "button", className: "yes", textContent: "Confirm booking", onclick: () => run(() => setStatus(b, "confirmed")) }),
      el("a", { className: "button", href: `tel:${phone}`, textContent: `Call ${b.phone}` }),
      el("a", { className: "button", target: "_blank", rel: "noopener", href: `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(guestMessage(b))}`, textContent: { confirmed: "Send confirmation on WhatsApp", completed: "Ask for a review on WhatsApp" }[b.status] || "WhatsApp" }),
      change, removeButton(`bookings/${b._id}`)));
}

function drawBookings() {
  const words = $("#search").value.trim().toLowerCase();
  const shown = bookings.filter((b) => `${b.name} ${b.phone} ${b.reference}`.toLowerCase().includes(words));
  $("#list").replaceChildren(...(shown.length ? shown.map(bookingCard) : [empty(words || $("#statusFilter").value ? "No bookings match." : "No bookings yet. New requests will appear here.")]));
}

const views = {
  async bookings() {
    const status = $("#statusFilter").value;
    bookings = await api(`bookings${status ? `?status=${status}` : ""}`);
    drawBookings();
  },
  async calendar() {
    const { rooms, today, days } = await api(`calendar?month=${month || new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" }).slice(0, 7)}`);
    month = days[0].day.slice(0, 7);
    if (!days.some((d) => d.day === openDay)) openDay = days.some((d) => d.day === today) ? today : days[0].day;
    const move = (by, label, text) => el("button", { type: "button", ariaLabel: label, textContent: text, onclick: () => {
      month = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5)) - 1 + by, 1)).toISOString().slice(0, 7);
      refresh();
    } });
    const title = new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" });
    const detail = el("section", { className: "card" });
    const show = (d) => {
      openDay = d.day;
      grid.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.day === d.day)));
      detail.replaceChildren(
        el("h2", { textContent: day(d.day) }),
        el("p", { className: d.free > 0 ? "free" : "full", textContent: `Night of ${day(d.day)}: ${d.free < 0 ? `${-d.free} room(s) too many are confirmed` : d.free ? `${d.free} of ${rooms} rooms free` : "all rooms taken"}` }),
        ...(d.stays.length ? d.stays.map((s) => el("div", { className: "stay-line" },
          el("span", { className: `pill ${s.status}`, textContent: STATUSES[s.status] }),
          el("strong", { textContent: s.name }),
          el("span", { textContent: `${s.rooms} room(s), ${s.guests} guest(s), ${day(s.checkIn)} to ${day(s.checkOut)}` }),
          el("a", { href: `tel:${fullPhone(s.phone)}`, textContent: s.phone }))) : [el("p", { className: "muted", textContent: "Nobody is booked for this night." })]));
    };
    const grid = el("div", { className: "month" },
      ...["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name) => el("span", { className: "week", textContent: name })),
      ...Array.from({ length: new Date(`${month}-01T00:00:00Z`).getUTCDay() }, () => el("span")),
      ...days.map((d) => {
        const waiting = d.stays.some((s) => s.status === "pending");
        const b = el("button", { type: "button", onclick: () => show(d), className: `${d.free <= 0 ? "none" : d.free < rooms ? "some" : ""}${d.day === today ? " today" : ""}${d.day < today ? " past" : ""}` },
        el("b", { textContent: Number(d.day.slice(8)) }), el("span", { textContent: d.free <= 0 ? "Full" : `${d.free} free` }), waiting && el("i", { textContent: "new" }));
        b.dataset.day = d.day;
        return b;
      }));
    $("#list").replaceChildren(
      el("div", { className: "month-top" }, move(-1, "Month before", "\u2039"), el("h2", { textContent: title }), move(1, "Next month", "\u203a")),
      grid,
      el("p", { className: "muted", textContent: "Only confirmed bookings take a room. “New” means a request is waiting for your answer. Tap a day to see the guests." }),
      detail);
    show(days.find((d) => d.day === openDay));
  },
  async messages() {
    const items = await api("messages");
    $("#list").replaceChildren(...(items.length ? items.map((m) => el("article", { className: "card" },
      el("div", { className: "card-top" }, el("h2", { textContent: m.subject }), !m.read && el("span", { className: "pill pending", textContent: "new" })),
      el("p", { textContent: m.message }),
      el("p", { className: "muted", textContent: `${[m.name, m.email, m.phone, when(m.createdAt)].filter(Boolean).join("  |  ")}` }),
      el("div", { className: "row" },
        m.email && el("a", { className: "button", href: `mailto:${m.email}`, textContent: "Reply by email" }),
        m.phone && el("a", { className: "button", href: `tel:${fullPhone(m.phone)}`, textContent: `Call ${m.phone}` }),
        m.phone && el("a", { className: "button", target: "_blank", rel: "noopener", href: `https://wa.me/${fullPhone(m.phone).slice(1)}?text=${encodeURIComponent(`Namaste ${m.name}, this is Mansarovar Guest House about your message (${m.subject}).`)}`, textContent: "WhatsApp" }),
        el("button", { type: "button", textContent: m.read ? "Mark as new" : "Mark as read", onclick: () => run(async () => { await api(`messages/${m._id}`, "PATCH", { read: !m.read }); await refresh(); }) }),
        removeButton(`messages/${m._id}`)))) : [empty("No messages yet.")]));
  },
  async reviews() {
    const items = await api("reviews");
    const PILL = { waiting: ["pending", "New"], shown: ["confirmed", "On the website"], hidden: ["completed", "Hidden"] };
    const change = (r, status, textContent, className = "") =>
      el("button", { type: "button", className, textContent, onclick: () => run(async () => { await api(`reviews/${r._id}`, "PATCH", { status }); await refresh(); }) });
    $("#list").replaceChildren(
      el("p", { className: "muted", textContent: "Only guests with a completed stay can write a review. Please show honest reviews, also the critical ones, and hide only spam, insults or private details. The website shows the 6 newest." }),
      ...(items.length ? items.map((r) => el("article", { className: "card" },
        el("div", { className: "card-top" }, el("h2", { textContent: `${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)} ${r.name}` }), el("span", { className: `pill ${PILL[r.status][0]}`, textContent: PILL[r.status][1] })),
        el("p", { textContent: r.text }),
        el("p", { className: "muted", textContent: `${r.reference}  |  Stayed until ${day(r.stayed)}  |  Received ${when(r.createdAt)}` }),
        el("div", { className: "row" },
          r.status !== "shown" && change(r, "shown", "Show on website", "yes"),
          r.status !== "hidden" && change(r, "hidden", "Hide"),
          removeButton(`reviews/${r._id}`)))) : [empty("No reviews yet. After a stay, set the booking to Completed and use “Ask for a review on WhatsApp”.")]));
  },
  async subscribers() {
    const items = await api("subscribers");
    $("#list").replaceChildren(...(items.length ? items.map((s) => el("article", { className: "card card-top" },
      el("p", { textContent: s.email }), removeButton(`subscribers/${s._id}`))) : [empty("No subscribers yet.")]));
  },
  async menu() {
    const { notice, roomPrice, menu } = await api("settings");
    const priceInput = (value, label) =>
      el("input", { type: "number", min: 0, max: 1000000, step: "any", placeholder: "No price", value: value ?? "", ariaLabel: label });
    const priceOf = (input) => (input.value === "" ? null : Number(input.value));
    const noticeBox = el("textarea", { rows: 2, maxLength: 240, value: notice });
    const room = priceInput(roomPrice, "Room price");
    const sections = el("div");

    function addDish(list, item = { name: "", note: "", price: null }) {
      const row = el("div", { className: "dish" },
        el("input", { className: "name", maxLength: 80, placeholder: "Dish name", ariaLabel: "Dish name", required: true, value: item.name }),
        el("input", { className: "note", maxLength: 80, placeholder: "Note (optional)", ariaLabel: "Note", value: item.note }),
        priceInput(item.price, "Price"),
        el("button", { type: "button", className: "danger", textContent: "Remove", ariaLabel: `Remove ${item.name || "dish"}`, onclick: () => row.remove() }));
      list.append(row);
      return row;
    }
    function addSection(section = { category: "", items: [undefined] }) {
      const list = el("div");
      const box = el("section", { className: "menu-section" },
        el("div", { className: "row" },
          el("input", { className: "category", maxLength: 60, placeholder: "Section name", ariaLabel: "Section name", required: true, value: section.category }),
          el("button", { type: "button", className: "danger", textContent: "Remove section", onclick: () => {
            if (confirm("Remove this section and its dishes?")) box.remove();
          } })),
        list,
        el("button", { type: "button", textContent: "Add dish", onclick: () => addDish(list).querySelector("input").focus() }));
      section.items.forEach((item) => addDish(list, item));
      sections.append(box);
      return box;
    }
    menu.forEach(addSection);

    const form = el("form", { className: "card menu-form" },
      el("label", {}, "Notice at the top of the website (leave empty for none)", noticeBox),
      el("label", {}, "One room, per night (Rs.)", room),
      el("p", { className: "muted", textContent: "A dish with an empty price is shown without one. Nothing changes until you press Save." }),
      sections,
      el("div", { className: "row" },
        el("button", { type: "button", textContent: "Add section", onclick: () => addSection().querySelector("input").focus() }),
        el("button", { className: "primary", type: "submit", textContent: "Save changes" })));
    form.onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        await api("settings", "PUT", {
          notice: noticeBox.value,
          roomPrice: priceOf(room),
          menu: [...sections.children].map((box) => ({
            category: box.querySelector(".category").value,
            items: [...box.querySelectorAll(".dish")].map((row) => ({
              name: row.querySelector(".name").value,
              note: row.querySelector(".note").value,
              price: priceOf(row.querySelector("[type=number]")),
            })),
          })),
        });
        flash("Saved. The website shows the change within a minute.");
      });
      scrollTo(0, 0);
    };
    $("#list").replaceChildren(form);
  },
  async security() {
    const me = await api("me");
    const password = (label, autocomplete = "current-password") => {
      const input = el("input", { type: "password", autocomplete, required: true });
      return [el("label", {}, label, input), input];
    };
    const form = (title, text, fields, action, onsubmit) =>
      el("section", { className: "card" }, el("h2", { textContent: title }), el("p", { textContent: text }),
        el("form", { className: "stack", onsubmit: (e) => { e.preventDefault(); run(onsubmit); } }, ...fields,
          el("div", { className: "row" }, el("button", { className: "primary", type: "submit", textContent: action }))));

    const [nowField, now] = password("Current password");
    const [nextField, next] = password("New password (12 characters or more)", "new-password");
    next.minLength = 12;
    const changePassword = form("Change password", "Every other phone and computer is logged out when you change it.", [nowField, nextField], "Change password", async () => {
      await api("password", "POST", { password: now.value, next: next.value });
      await refresh();
      flash("Your password is changed.");
    });

    const [stepField, step] = password("Current password");
    const twoStep = me.totpOn
      ? form("2-step login is on", "Login asks for your password and a code from your authenticator app.", [stepField], "Turn off", async () => {
          await api("2step/off", "POST", { password: step.value });
          await refresh();
          flash("2-step login is off.");
        })
      : form("Turn on 2-step login", "Even if someone learns your password, they cannot get in without your phone. You need a free app such as Google Authenticator.", [stepField], "Start", async () => {
          const { secret, link } = await api("2step/start", "POST", { password: step.value });
          const code = el("input", { inputMode: "numeric", autocomplete: "one-time-code", maxLength: 7, required: true });
          const confirmCard = form("Finish 2-step login", "On this phone, press the button to open your authenticator app. On a computer, choose “Enter a setup key” in the app and type the key.",
            [el("a", { className: "button", href: link, textContent: "Open authenticator app" }), el("div", { className: "key", textContent: secret.match(/.{4}/g).join(" ") }), el("label", {}, "6-digit code from the app", code)],
            "Turn on", async () => {
              await api("2step/confirm", "POST", { code: code.value });
              await refresh();
              flash("2-step login is on. Keep the app: you need it each time you log in.");
            });
          twoStep.replaceWith(confirmCard);
          code.focus();
        });

    $("#list").replaceChildren(
      el("p", { className: "muted", textContent: `Logged in as ${me.email}.` }),
      twoStep, changePassword,
      el("section", { className: "card" }, el("h2", { textContent: "Lost a phone, or used a shared computer?" }),
        el("p", { textContent: "This logs you out everywhere, including here." }),
        el("button", { type: "button", textContent: "Log out everywhere", onclick: () => run(async () => { await api("logout-all", "POST"); showLogin("You are logged out on every device."); }) })));
  },
};

async function counts() {
  const s = await api("stats");
  for (const [id, n] of [["#nPending", s.pending], ["#nUnread", s.unread], ["#nReviews", s.reviews]]) {
    $(id).textContent = n;
    $(id).hidden = !n;
  }
  $("#stats").replaceChildren(...[["New requests", s.pending, "hot"], ["Arriving today", s.arriving], ["Staying tonight", s.staying], ["Coming later", s.upcoming]]
    .map(([name, n, hot]) => el("div", { className: hot && n ? "hot" : "" }, el("dt", { textContent: name }), el("dd", { textContent: n }))));
  document.title = `${s.pending ? `(${s.pending}) ` : ""}Staff | Mansarovar Guest House`;
}
const refresh = () => run(async () => {
  flash("");
  $("#tools").hidden = $("#stats").hidden = tab !== "bookings";
  $("#title").textContent = TITLES[tab];
  await Promise.all([counts(), views[tab]()]);
});

document.querySelectorAll("[data-tab]").forEach((button) => {
  button.onclick = () => {
    tab = button.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    refresh();
  };
});
$("#search").oninput = drawBookings;
$("#statusFilter").onchange = refresh;
$("#logoutBtn").onclick = () => run(async () => { await api("logout", "POST"); showLogin("You are logged out."); });
$("#loginForm").onsubmit = async (e) => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  $("#loginMsg").textContent = "";
  button.disabled = true;
  try {
    const { previousLogin } = await api("login", "POST", { email: $("#loginEmail").value, password: $("#loginPassword").value, code: $("#loginCode").value });
    $("#loginForm").reset();
    $("#codeField").hidden = true;
    lastActive = Date.now();
    await showDash();
    if (previousLogin) flash(`Last login: ${when(previousLogin)}. If that was not you, change your password in Security.`);
  } catch (err) {
    if (err?.needCode) {
      $("#codeField").hidden = false;
      $("#loginCode").value = "";
      $("#loginCode").focus();
    }
    $("#loginMsg").textContent = err?.message || "Login failed.";
  } finally {
    button.disabled = false;
  }
};

// Log out after 30 minutes without any use
let lastActive = Date.now();
for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => { lastActive = Date.now(); });
setInterval(() => {
  if ($("#dashView").hidden || Date.now() - lastActive < IDLE_LIMIT_MS) return;
  api("logout", "POST").catch(() => {});
  showLogin("You were logged out because the page was not used for 30 minutes.");
}, 30000);

// Look for new bookings every minute, but never redraw the price form mid-edit
setInterval(() => {
  if ($("#dashView").hidden || document.hidden) return;
  if (tab === "bookings" && !$("#list").contains(document.activeElement)) refresh(); else run(counts);
}, 60000);

api("me").then(showDash).catch((err) => { if (err) showLogin("The server is starting. Please try again in a moment."); });
