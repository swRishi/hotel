// Mansarovar Guest House: staff panel
const $ = (selector) => document.querySelector(selector);
const STATUSES = ["pending", "confirmed", "cancelled", "completed"];
let tab = "bookings";
let bookings = [];

// Builds elements from text, never raw HTML, so guest input cannot inject code
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c != null && c !== false));
  return node;
}
const when = (date) =>
  new Date(date).toLocaleString("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" });
const fullPhone = (phone) => (phone.startsWith("+") ? phone : `+977${phone}`);
const flash = (text) => { $("#flash").textContent = text; };

function showLogin(message = "") {
  $("#dashView").hidden = true;
  $("#loginView").hidden = false;
  $("#loginMsg").textContent = message;
}
function showDash() {
  $("#loginView").hidden = true;
  $("#dashView").hidden = false;
  refresh();
}

async function api(path, method = "GET", body) {
  const res = await fetch(`/api/admin/${path}`, {
    method,
    headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login") {
    showLogin(path === "me" ? "" : "Your session has ended. Please log in again.");
    throw null;
  }
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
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

function bookingCard(b) {
  const status = el("select", { ariaLabel: `Status of ${b.reference}` },
    ...STATUSES.map((s) => el("option", { value: s, textContent: s[0].toUpperCase() + s.slice(1) })));
  status.value = b.status;
  status.onchange = () => run(async () => {
    await api(`bookings/${b._id}`, "PATCH", { status: status.value });
    await refresh();
    flash(`${b.reference} is now ${status.value}.`);
  });
  const phone = fullPhone(b.phone);
  return el("article", { className: "card" },
    el("div", { className: "card-top" }, el("h2", { textContent: b.name }), el("span", { className: `pill ${b.status}`, textContent: b.status })),
    el("p", {}, el("strong", { textContent: `${b.checkIn} to ${b.checkOut}` }), `, ${b.guests} guest(s), ${b.rooms} room(s)`),
    b.message && el("p", { textContent: b.message }),
    el("p", { className: "muted", textContent: `${b.reference}. ${b.purpose}. Received ${when(b.createdAt)}${b.email ? `. ${b.email}` : ""}` }),
    el("div", { className: "row" },
      el("a", { className: "button", href: `tel:${phone}`, textContent: `Call ${b.phone}` }),
      el("a", { className: "button", target: "_blank", rel: "noopener", href: `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(`Namaste ${b.name}, this is Mansarovar Guest House about your booking request ${b.reference}.`)}`, textContent: "WhatsApp" }),
      status, removeButton(`bookings/${b._id}`)));
}

function drawBookings() {
  const words = $("#search").value.trim().toLowerCase();
  const shown = bookings.filter((b) => `${b.name} ${b.phone} ${b.reference}`.toLowerCase().includes(words));
  $("#list").replaceChildren(...(shown.length ? shown.map(bookingCard) : [el("p", { textContent: "No bookings to show." })]));
}

const views = {
  async bookings() {
    const status = $("#statusFilter").value;
    bookings = await api(`bookings${status ? `?status=${status}` : ""}`);
    drawBookings();
  },
  async messages() {
    const items = await api("messages");
    $("#list").replaceChildren(...(items.length ? items.map((m) => el("article", { className: "card" },
      el("div", { className: "card-top" }, el("h2", { textContent: m.subject }), !m.read && el("span", { className: "pill pending", textContent: "new" })),
      el("p", { textContent: m.message }),
      el("p", { className: "muted", textContent: `${m.name}. ${m.email}${m.phone ? `. ${m.phone}` : ""}. ${when(m.createdAt)}` }),
      el("div", { className: "row" },
        el("a", { className: "button", href: `mailto:${m.email}`, textContent: "Reply by email" }),
        el("button", { type: "button", textContent: m.read ? "Mark as new" : "Mark as read", onclick: () => run(async () => { await api(`messages/${m._id}`, "PATCH", { read: !m.read }); await refresh(); }) }),
        removeButton(`messages/${m._id}`)))) : [el("p", { textContent: "No messages yet." })]));
  },
  async subscribers() {
    const items = await api("subscribers");
    $("#list").replaceChildren(...(items.length ? items.map((s) => el("article", { className: "card card-top" },
      el("p", { textContent: s.email }), removeButton(`subscribers/${s._id}`))) : [el("p", { textContent: "No subscribers yet." })]));
  },
  async prices() {
    const { notice, items } = await api("settings");
    const noticeBox = el("textarea", { rows: 2, maxLength: 240, value: notice });
    const inputs = items.map((item) => [item, el("input", { type: "number", min: 0, max: 1000000, step: "any", placeholder: "Ask us", value: item.price ?? "" })]);
    const form = el("form", { className: "card prices" },
      el("label", { className: "notice" }, "Notice at the top of the website (leave empty for none)", noticeBox),
      el("p", { className: "muted", textContent: "Prices are in rupees. An empty box shows \"Ask us\" on the website." }));
    let group = "";
    for (const [item, input] of inputs) {
      if (item.group !== group) form.append(el("h2", { textContent: (group = item.group) }));
      form.append(el("label", {}, item.label, input));
    }
    form.append(el("button", { className: "primary", type: "submit", textContent: "Save changes" }));
    form.onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        await api("settings", "PUT", { notice: noticeBox.value, prices: inputs.map(([item, input]) => ({ key: item.key, price: input.value === "" ? null : Number(input.value) })) });
        flash("Saved. The website shows the change within a minute.");
        scrollTo(0, 0);
      });
    };
    $("#list").replaceChildren(form);
  },
};

async function counts() {
  const s = await api("stats");
  for (const [id, n] of [["#nPending", s.pendingBookings], ["#nUnread", s.unreadMessages]]) {
    $(id).textContent = n;
    $(id).hidden = !n;
  }
  document.title = `${s.pendingBookings ? `(${s.pendingBookings}) ` : ""}Staff | Mansarovar Guest House`;
}
const refresh = () => run(async () => {
  flash("");
  $("#tools").hidden = tab !== "bookings";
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
  $("#loginMsg").textContent = "";
  try {
    await api("login", "POST", { email: $("#loginEmail").value, password: $("#loginPassword").value });
    $("#loginPassword").value = "";
    showDash();
  } catch (err) {
    $("#loginMsg").textContent = err?.message || "Login failed.";
  }
};

// Look for new bookings every minute, but never redraw the price form mid-edit
setInterval(() => {
  if ($("#dashView").hidden || document.hidden) return;
  if (tab === "bookings" && !$("#list").contains(document.activeElement)) refresh(); else run(counts);
}, 60000);

api("me").then(showDash).catch((err) => { if (err) showLogin("The server is starting. Please try again in a moment."); });
