// Unusual but real situations: strange dates, strange text, and two things at once
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { ADMIN, BASE, startServer } from "./helpers.js";

let server;
let cookie;
const send = (method, path, body, headers = {}) =>
  fetch(BASE + path, { method, headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", ...headers }, body: body && JSON.stringify(body) });
const admin = (method, path, body) => send(method, `/api/admin/${path}`, body, { Cookie: cookie });
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const good = (more = {}) => ({ name: "Edge Guest", phone: "9811111111", checkIn: day(400), checkOut: day(402), guests: 2, rooms: 1, ...more });
const book = async (more, ip = "198.51.100.1") => {
  const res = await send("POST", "/api/bookings", good(more), { "CF-Connecting-IP": ip });
  return { status: res.status, ...(await res.json()) };
};

before(async () => {
  server = await startServer();
  const res = await send("POST", "/api/admin/login", ADMIN);
  cookie = res.headers.get("set-cookie").split(";")[0];
});
after(() => server.kill());

test("impossible, far-away and very long stays are refused with a clear reason", async () => {
  for (const [more, reason] of [
    [{ checkIn: "2027-02-31", checkOut: "2027-03-02" }, /choose check-in/],
    [{ checkIn: "9999-01-01", checkOut: "9999-01-02" }, /two years/],
    [{ checkIn: day(10), checkOut: day(71) }, /more than 60 nights/],
    [{ checkIn: day(10), checkOut: day(10) }, /after check-in/],
    [{ checkIn: day(-3), checkOut: day(2) }, /past/],
    [{ guests: 1.5 }, /guests/], [{ guests: "x" }, /guests/], [{ rooms: 6 }, /rooms/], [{ rooms: 0 }, /rooms/],
    [{ name: { $gt: "" } }, /name/], [{ phone: ["9811111111"] }, /phone/],
  ]) {
    const answer = await book(more);
    assert.equal(answer.status, 400, JSON.stringify(more));
    assert.match(answer.error, reason);
  }
  assert.equal((await book({ checkIn: day(10), checkOut: day(70) })).status, 201);
});

test("a guest finds the booking again, however the phone number is typed", async () => {
  const { reference } = await book({ phone: "९८६-८२९ ९५५३" });
  for (const phone of ["9868299553", "+977 986-8299553", "९८६८२९९५५३", "9779868299553"]) {
    const res = await send("POST", "/api/bookings/status", { reference: reference.toLowerCase(), phone }, { "CF-Connecting-IP": "198.51.100.2" });
    assert.equal(res.status, 200, phone);
  }
  const list = await (await admin("GET", "bookings")).json();
  assert.equal(list.find((b) => b.reference === reference).phone, "9868299553");
});

test("hidden characters are removed, and Nepali, emoji and line breaks are kept", async () => {
  const { reference } = await book({ name: "राम\r\nBcc: x\u202Egpj", message: "पहिलो\nदोस्रो 🙏\u0000 क्\u200Dष" });
  const list = await (await admin("GET", "bookings")).json();
  const saved = list.find((b) => b.reference === reference);
  assert.equal(saved.name, "राम Bcc: x gpj");
  assert.equal(saved.message, "पहिलो\nदोस्रो 🙏  क्\u200Dष");
});

test("two people cannot confirm the last rooms at the same moment", async () => {
  const stay = { checkIn: day(300), checkOut: day(301), rooms: 3 };
  await book({ ...stay, name: "First Family" }, "198.51.100.3");
  await book({ ...stay, name: "Second Family" }, "198.51.100.3");
  const ids = (await (await admin("GET", "bookings")).json()).filter((b) => b.checkIn === stay.checkIn).map((b) => b._id);
  assert.equal(ids.length, 2);
  const answers = await Promise.all(ids.map((id) => admin("PATCH", `bookings/${id}`, { status: "confirmed" })));
  assert.deepEqual(answers.map((r) => r.status).sort(), [200, 409]);
});

test("ten taps on Send make one booking", async () => {
  const headers = { "Idempotency-Key": "edge-test-key-0123456789", "CF-Connecting-IP": "198.51.100.4" };
  const answers = await Promise.all(Array.from({ length: 10 }, () => send("POST", "/api/bookings", good({ name: "Fast Tapper" }), headers).then((r) => r.json())));
  assert.equal(new Set(answers.map((a) => a.reference)).size, 1);
});

test("broken addresses and unknown formats are the sender's mistake, not a crash", async () => {
  for (const path of ["/%E0%A4%A", "/%", "/api/%FF", "/ne/%C0%AF", "/assets/%00"]) {
    const { status } = await fetch(BASE + path);
    assert.ok(status >= 400 && status < 500, `${path} gave ${status}`);
  }
  const odd = await fetch(`${BASE}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json; charset=nope" }, body: "{}" });
  assert.equal(odd.status, 415);
  for (const body of ["[]", "null", "1", '"x"']) {
    const res = await fetch(`${BASE}/api/bookings`, { method: "POST", headers: { "Content-Type": "application/json", "CF-Connecting-IP": "198.51.100.5" }, body });
    assert.equal(res.status, 400, body);
  }
  assert.equal((await admin("PATCH", "bookings/not-an-id", { status: "confirmed" })).status, 400);
  assert.equal((await admin("GET", "calendar?month[]=2027-01")).status, 400);
});

test("a saved price shows on the website at once", async () => {
  const site = async () => (await fetch(`${BASE}/api/site`)).json();
  const { menu } = await site();
  for (const roomPrice of [1500, null]) {
    assert.equal((await admin("PUT", "settings", { notice: "", roomPrice, menu })).status, 200);
    assert.equal((await site()).roomPrice, roomPrice);
  }
});
