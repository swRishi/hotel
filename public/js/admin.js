// Mansarovar Guest House: staff admin panel

const BOOKING_STATUSES = ["pending", "confirmed", "cancelled", "completed"];
let currentTab = "bookings";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

const fmt = (date) =>
  new Date(date).toLocaleString("en-GB", {
    timeZone: "Asia/Kathmandu",
    dateStyle: "medium",
    timeStyle: "short",
  });

const telHref = (phone) =>
  phone.startsWith("+") ? `tel:${phone}` : `tel:+977${phone}`;

// Calls the protected API. Sends the custom header that the server requires.
async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "fetch",
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    showLogin("Your session has ended. Please log in again.");
    throw new Error("unauthorized");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function showLogin(message = "") {
  $("#dashView").classList.add("hidden");
  $("#loginView").classList.remove("hidden");
  $("#loginMsg").textContent = message;
}

function showDash() {
  $("#loginView").classList.add("hidden");
  $("#dashView").classList.remove("hidden");
  refreshAll();
}

function buildTable(headers, rows) {
  return el(
    "table",
    {},
    el("thead", {}, el("tr", {}, ...headers.map((h) => el("th", { text: h })))),
    el(
      "tbody",
      {},
      ...rows.map((cells) =>
        el("tr", {}, ...cells.map((c) => el("td", {}, c))),
      ),
    ),
  );
}

function emptyNote() {
  return el("p", { class: "empty", text: "Nothing here yet." });
}

function deleteButton(url) {
  const button = el("button", {
    class: "btn-small danger",
    type: "button",
    text: "Delete",
  });
  button.addEventListener("click", async () => {
    if (!confirm("Delete this record permanently?")) return;
    try {
      await api(url, { method: "DELETE" });
      refreshAll();
    } catch (err) {
      if (err.message !== "unauthorized") alert(err.message);
    }
  });
  return button;
}

async function patch(url, body) {
  try {
    await api(url, { method: "PATCH", body: JSON.stringify(body) });
    refreshAll();
  } catch (err) {
    if (err.message !== "unauthorized") alert(err.message);
  }
}

async function bookingsTable() {
  const status = $("#statusFilter").value;
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const items = await api(`/api/admin/bookings${query}`);
  if (!items.length) return emptyNote();

  return buildTable(
    [
      "Reference",
      "Received",
      "Guest",
      "Phone",
      "Dates",
      "Stay",
      "Purpose",
      "Notes",
      "Status",
      "",
    ],
    items.map((b) => {
      const select = el(
        "select",
        { class: "mini", "aria-label": "Booking status" },
        ...BOOKING_STATUSES.map((s) => el("option", { value: s, text: s })),
      );
      select.value = b.status;
      select.addEventListener("change", () =>
        patch(`/api/admin/bookings/${b._id}`, { status: select.value }),
      );

      return [
        el("strong", { text: b.reference }),
        fmt(b.createdAt),
        b.name,
        el("a", { href: telHref(b.phone), text: b.phone }),
        `${b.checkIn} to ${b.checkOut}`,
        `${b.guests} guests, ${b.rooms} room(s)`,
        b.purpose,
        b.message || "-",
        select,
        deleteButton(`/api/admin/bookings/${b._id}`),
      ];
    }),
  );
}

async function messagesTable() {
  const items = await api("/api/admin/messages");
  if (!items.length) return emptyNote();

  return buildTable(
    ["Received", "Name", "Contact", "Subject", "Message", "Read", ""],
    items.map((m) => {
      const readButton = el("button", {
        class: "btn-small",
        type: "button",
        text: m.read ? "Mark unread" : "Mark read",
      });
      readButton.addEventListener("click", () =>
        patch(`/api/admin/messages/${m._id}`, { read: !m.read }),
      );

      return [
        fmt(m.createdAt),
        m.name,
        el(
          "div",
          {},
          el("a", { href: `mailto:${m.email}`, text: m.email }),
          m.phone ? el("div", { text: m.phone }) : null,
        ),
        m.subject,
        el("span", { class: "pre-wrap", text: m.message }),
        m.read ? "Yes" : "No",
        el(
          "div",
          {},
          readButton,
          " ",
          deleteButton(`/api/admin/messages/${m._id}`),
        ),
      ];
    }),
  );
}

async function subscribersTable() {
  const items = await api("/api/admin/subscribers");
  if (!items.length) return emptyNote();

  return buildTable(
    ["Subscribed", "Email", ""],
    items.map((s) => [
      fmt(s.createdAt),
      el("a", { href: `mailto:${s.email}`, text: s.email }),
      deleteButton(`/api/admin/subscribers/${s._id}`),
    ]),
  );
}

async function loadList() {
  const area = $("#listArea");
  area.replaceChildren(el("p", { class: "empty", text: "Loading..." }));
  $("#statusFilter").classList.toggle("hidden", currentTab !== "bookings");

  try {
    let table;
    if (currentTab === "bookings") table = await bookingsTable();
    else if (currentTab === "messages") table = await messagesTable();
    else table = await subscribersTable();
    area.replaceChildren(table);
  } catch (err) {
    if (err.message !== "unauthorized")
      area.replaceChildren(el("p", { class: "empty", text: err.message }));
  }
}

async function loadStats() {
  try {
    const s = await api("/api/admin/stats");
    $("#stPending").textContent = s.pendingBookings;
    $("#stBookings").textContent = s.totalBookings;
    $("#stUnread").textContent = s.unreadMessages;
    $("#stSubs").textContent = s.subscribers;
  } catch (err) {
    if (err.message !== "unauthorized") console.error(err);
  }
}

function refreshAll() {
  loadStats();
  loadList();
}

// Login
$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = $("#loginMsg");
  message.textContent = "";

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "fetch",
      },
      body: JSON.stringify({
        email: $("#loginEmail").value,
        password: $("#loginPassword").value,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      message.textContent = data.error || "Login failed. Please try again.";
      return;
    }
    $("#loginPassword").value = "";
    showDash();
  } catch {
    message.textContent = "Network error. Please check your connection.";
  }
});

// Logout
$("#logoutBtn").addEventListener("click", async () => {
  try {
    await api("/api/admin/logout", { method: "POST" });
  } catch {
    // Ignore errors: the session is cleared on the next login check anyway
  }
  showLogin("You have been logged out.");
});

// Tabs
$$(".tab[data-tab]").forEach((button) => {
  button.addEventListener("click", () => {
    currentTab = button.dataset.tab;
    $$(".tab[data-tab]").forEach((b) =>
      b.classList.toggle("active", b === button),
    );
    loadList();
  });
});

$("#statusFilter").addEventListener("change", loadList);
$("#refreshBtn").addEventListener("click", refreshAll);

// Auto-refresh every 60 seconds while the dashboard is open
setInterval(() => {
  if (!$("#dashView").classList.contains("hidden")) refreshAll();
}, 60000);

// Check for an existing session on page load
(async () => {
  try {
    await api("/api/admin/me");
    showDash();
  } catch (err) {
    if (err.message !== "unauthorized") showLogin();
  }
})();
