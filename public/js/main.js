// Mansarovar Guest House: public website

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) =>
  Array.from(root.querySelectorAll(selector));

// Builds elements with text (never raw HTML), so content cannot inject code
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

const todayNepal = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const telHref = (phone) => `tel:+977${phone}`;
const priceText = (site, price) =>
  price == null ? "Ask us" : `${site.currency} ${price}`;

function setStatus(node, text, ok) {
  node.textContent = text;
  node.className = `form-status ${ok ? "ok" : "err"}`;
}

async function postJSON(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "fetch",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok)
    throw new Error(
      data.error || "Something went wrong. Please call us directly.",
    );
  return data;
}

async function submitForm(form, url, statusSelector) {
  const status = $(statusSelector);
  const button = form.querySelector("button[type='submit']");
  const body = Object.fromEntries(new FormData(form));
  if (body.guests) body.guests = Number(body.guests);
  if (body.rooms) body.rooms = Number(body.rooms);

  button.disabled = true;
  setStatus(status, "Sending...", true);
  try {
    const data = await postJSON(url, body);
    setStatus(status, data.message, true);
    form.reset();
  } catch (err) {
    setStatus(status, err.message, false);
  } finally {
    button.disabled = false;
  }
}

function renderSite(site) {
  $$("[data-phones]").forEach((holder) => {
    holder.replaceChildren(
      ...site.phones.map((p) =>
        el("a", { class: "phone", href: telHref(p), text: p }),
      ),
    );
  });
  $$("[data-address]").forEach((node) => {
    node.textContent = site.address;
  });
  $$("[data-maps]").forEach((link) => link.setAttribute("href", site.mapsUrl));

  $("#roomsGrid").replaceChildren(
    ...Array.from({ length: site.rooms.count }, (_, i) =>
      el(
        "article",
        { class: "card" },
        el("span", { class: "tag", text: "Shared bathroom" }),
        el("h3", { text: `Room ${i + 1}` }),
        el(
          "ul",
          { class: "checks" },
          ...site.rooms.highlights.map((h) => el("li", { text: h })),
        ),
      ),
    ),
  );

  $("#facilitiesGrid").replaceChildren(
    ...site.facilities.map((f) =>
      el(
        "article",
        { class: "card" },
        el("h3", { text: f.title }),
        el("p", { text: f.text }),
      ),
    ),
  );

  $("#activitiesGrid").replaceChildren(
    ...site.activities.map((a) =>
      el(
        "article",
        { class: "card" },
        el("h3", { text: a.title }),
        el("p", { text: a.text }),
      ),
    ),
  );

  $("#shopText").textContent = site.shop.text;
  renderMenu(site);
  renderBookingOptions(site);
}

function renderMenu(site) {
  const tabs = $("#menuTabs");
  tabs.replaceChildren(
    ...site.menu.map((cat, index) => {
      const button = el("button", {
        class: "tab",
        type: "button",
        text: cat.category,
      });
      button.addEventListener("click", () => showMenu(site, index));
      return button;
    }),
  );
  showMenu(site, 0);
}

function showMenu(site, index) {
  $$("#menuTabs .tab").forEach((button, i) =>
    button.classList.toggle("active", i === index),
  );
  $("#menuList").replaceChildren(
    ...site.menu[index].items.map((item) =>
      el(
        "li",
        { class: "menu-item" },
        el(
          "div",
          {},
          el("strong", { text: item.name }),
          item.note ? el("small", { text: item.note }) : null,
        ),
        el("span", { class: "price", text: priceText(site, item.price) }),
      ),
    ),
  );
}

function renderBookingOptions(site) {
  const rooms = $("#roomSelect");
  rooms.replaceChildren(
    el("option", { value: "", text: "Select rooms" }),
    ...Array.from({ length: site.rooms.count }, (_, i) =>
      el("option", {
        value: String(i + 1),
        text: `${i + 1} room${i ? "s" : ""}`,
      }),
    ),
  );

  const purpose = $("#purposeSelect");
  purpose.replaceChildren(
    el("option", { value: "", text: "Select purpose" }),
    ...site.purposes.map((p) => el("option", { value: p, text: p })),
  );
}

function bindForms() {
  const booking = $("#bookingForm");
  const checkIn = booking.elements.checkIn;
  const checkOut = booking.elements.checkOut;
  const today = todayNepal();

  checkIn.min = today;
  checkOut.min = addDays(today, 1);
  checkIn.addEventListener("change", () => {
    if (!checkIn.value) return;
    checkOut.min = addDays(checkIn.value, 1);
    if (checkOut.value && checkOut.value <= checkIn.value) checkOut.value = "";
  });

  booking.addEventListener("submit", (e) => {
    e.preventDefault();
    submitForm(booking, "/api/bookings", "#bookingStatus");
  });

  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    submitForm($("#contactForm"), "/api/contact", "#contactStatus");
  });

  $("#subForm").addEventListener("submit", (e) => {
    e.preventDefault();
    submitForm($("#subForm"), "/api/subscribe", "#subStatus");
  });
}

function bindNav() {
  const toggle = $(".nav-toggle");
  const nav = $("#mainNav");

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  nav.addEventListener("click", (e) => {
    if (e.target.tagName !== "A") return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  });
}

async function init() {
  $("#year").textContent = new Date().getFullYear();
  bindNav();
  bindForms();

  try {
    const res = await fetch("/api/site");
    if (!res.ok) throw new Error("Site content unavailable");
    renderSite(await res.json());
  } catch {
    $("#menuList").replaceChildren(
      el("li", {
        class: "menu-item",
        text: "The menu could not load. Please call us for today's options.",
      }),
    );
    $("#bookingStatus").textContent =
      "Booking form could not load. Please call us directly.";
    $("#bookingForm").querySelector("button[type='submit']").disabled = true;
  }
}

init();
