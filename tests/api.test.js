import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { ADMIN, BASE, startServer } from "./helpers.js";

let server;
let cookie;
before(async () => { server = await startServer(); });
after(() => server.kill());

const call = async (method, path, body, headers = {}) => {
  const res = await fetch(BASE + path, { method, headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", ...headers }, body: body && JSON.stringify(body) });
  const text = await res.text();
  let data = text;
  try { data = JSON.parse(text); } catch { /* not JSON */ }
  return { status: res.status, headers: res.headers, data };
};
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const good = () => ({ name: "Test Guest", phone: "9800000001", checkIn: day(3), checkOut: day(5), guests: 2, rooms: 1, message: "=SUM(1)" });
const admin = (method, path, body) => call(method, path, body, { Cookie: cookie });

test("every page in the sitemap opens, unknown pages give 404", async () => {
  const { data } = await call("GET", "/sitemap.xml");
  const paths = [...data.matchAll(/<loc>https:\/\/[^/]+(.*?)<\/loc>/g)].map((m) => m[1]);
  assert.ok(paths.length >= 22);
  for (const path of [...paths, "/booking/status/", "/robots.txt", "/admin/"]) assert.equal((await call("GET", path)).status, 200, path);
  assert.equal((await call("GET", "/nope")).status, 404);
  const lost = await call("GET", "/ne/nope");
  assert.equal(lost.status, 404);
  assert.match(lost.data, /<html lang="ne" translate="no">/);
  assert.equal((await call("GET", "/api/nope")).status, 404);
});

test("health and security headers", async () => {
  const res = await call("GET", "/api/health");
  assert.deepEqual(res.data, { ok: true });
  assert.match(res.headers.get("content-security-policy"), /default-src 'self'/);
  assert.equal(res.headers.get("x-powered-by"), null);
});

test("a bad booking is refused", async () => {
  const res = await call("POST", "/api/bookings", { ...good(), name: "", phone: "12", checkOut: day(1), guests: 99 });
  assert.equal(res.status, 400);
  assert.match(res.data.error, /name.*phone.*Check-out.*guests/);
});

test("a date that does not exist is refused", async () => {
  const res = await call("POST", "/api/bookings", { ...good(), checkIn: "2027-02-27", checkOut: "2027-02-30" });
  assert.equal(res.status, 400);
});

let reference;
test("the same request sent five times makes one booking", async () => {
  const key = "a1b2c3d4e5f6a7b8c9d0";
  const sends = await Promise.all(Array.from({ length: 5 }, () => call("POST", "/api/bookings", good(), { "Idempotency-Key": key })));
  assert.deepEqual([...new Set(sends.map((s) => s.data.reference))].length, 1);
  assert.equal(sends.filter((s) => s.status === 201).length, 1);
  reference = sends[0].data.reference;
});

test("two bookings without a key are both saved", async () => {
  const [a, b] = [await call("POST", "/api/bookings", good()), await call("POST", "/api/bookings", good())];
  assert.equal(a.status, 201); assert.equal(b.status, 201);
  assert.notEqual(a.data.reference, b.data.reference);
});

test("booking status needs the right phone and shows no personal details", async () => {
  const ok = await call("POST", "/api/bookings/status", { reference, phone: "+977 9800000001" });
  assert.equal(ok.data.status, "pending");
  assert.equal(ok.data.name, undefined);
  assert.equal((await call("POST", "/api/bookings/status", { reference, phone: "9811111111" })).status, 404);
  assert.equal((await call("POST", "/api/bookings/status", { reference: { $ne: "" }, phone: "9800000001" })).status, 404);
});

test("contact and subscribe", async () => {
  assert.equal((await call("POST", "/api/contact", { name: "Test", email: "a@b.co", message: "Hello from a test" })).status, 201);
  assert.equal((await call("POST", "/api/subscribe", { email: "a@b.co" })).status, 201);
  assert.equal((await call("POST", "/api/subscribe", { email: "a@b.co" })).status, 201);
});

test("only allowed websites get CORS, and never for admin", async () => {
  const origin = { Origin: "https://allowed.example" };
  assert.equal((await call("GET", "/api/site", undefined, origin)).headers.get("access-control-allow-origin"), origin.Origin);
  assert.equal((await call("GET", "/api/site", undefined, { Origin: "https://evil.example" })).headers.get("access-control-allow-origin"), null);
  assert.equal((await call("GET", "/api/admin/me", undefined, origin)).headers.get("access-control-allow-origin"), null);
});

test("admin is closed without login", async () => {
  for (const path of ["me", "stats", "bookings", "bookings.csv", "messages", "subscribers", "settings"]) assert.equal((await call("GET", `/api/admin/${path}`)).status, 401, path);
  assert.equal((await call("POST", "/api/admin/login", { ...ADMIN, password: "wrong" })).status, 401);
});

test("admin can log in, manage bookings and download CSV", async () => {
  const login = await call("POST", "/api/admin/login", ADMIN);
  assert.equal(login.status, 200);
  assert.match(login.headers.get("set-cookie"), /HttpOnly.*SameSite=Strict/i);
  cookie = login.headers.get("set-cookie").split(";")[0];
  const { data } = await admin("GET", "/api/admin/bookings");
  assert.equal(data.filter((b) => b.reference === reference).length, 1);
  const id = data.find((b) => b.reference === reference)._id;
  assert.equal((await admin("PATCH", `/api/admin/bookings/${id}`, { status: "confirmed" })).data.status, "confirmed");
  assert.equal((await admin("PATCH", `/api/admin/bookings/${id}`, { status: "nonsense" })).status, 400);
  assert.equal((await call("PATCH", `/api/admin/bookings/${id}`, { status: "pending" }, { Cookie: cookie, "X-Requested-With": "" })).status, 403);
  const csv = await admin("GET", "/api/admin/bookings.csv");
  assert.ok(csv.data.includes(reference));
  assert.ok(csv.data.includes(`"'=SUM(1)"`), "formulas are made safe");
});

test("staff are warned before confirming more rooms than exist", async () => {
  const make = async (rooms, from, to) => {
    const { data } = await call("POST", "/api/bookings", { ...good(), rooms, checkIn: day(from), checkOut: day(to) });
    const list = (await admin("GET", "/api/admin/bookings")).data;
    return list.find((b) => b.reference === data.reference);
  };
  const confirm = (b, extra = {}) => admin("PATCH", `/api/admin/bookings/${b._id}`, { status: "confirmed", ...extra });
  assert.equal((await confirm(await make(4, 40, 43))).status, 200);
  const tooMany = await make(2, 42, 45);
  assert.equal(tooMany.roomsFree, 1);
  const refused = await confirm(tooMany);
  assert.equal(refused.status, 409);
  assert.equal(refused.data.overbook, true);
  assert.equal((await confirm(await make(5, 43, 44))).status, 200, "the check-out day is free again");
  assert.equal((await confirm(tooMany, { overbook: true })).status, 200);
});

test("menu and prices saved by staff show on the website", async () => {
  const before = (await call("GET", "/api/site")).data;
  assert.equal(before.menu[0].items[0].name, "Vegetarian Khana Set");
  const menu = [{ category: "खाना", items: [{ name: "Mutton <b>curry</b>", note: "", price: 450 }, { name: "दाल भात", note: "Set", price: null }] }];
  assert.equal((await admin("PUT", "/api/admin/settings", { notice: "Hello", roomPrice: 123, menu })).status, 200);
  const { data } = await call("GET", "/api/site");
  assert.equal(data.roomPrice, 123);
  assert.equal(data.notice, "Hello");
  assert.deepEqual(data.menu, menu);
  for (const bad of [{ roomPrice: -1, menu }, { roomPrice: null, menu: [] }, { roomPrice: null, menu: [{ category: "A", items: [{ name: "", price: 1 }] }] }]) {
    assert.equal((await admin("PUT", "/api/admin/settings", bad)).status, 400);
  }
  assert.equal((await call("PUT", "/api/admin/settings", { roomPrice: 1, menu })).status, 401);
});

test("too many requests are stopped", async () => {
  const codes = [];
  for (let i = 0; i < 35; i++) codes.push((await call("POST", "/api/subscribe", { email: "bad" })).status);
  assert.ok(codes.includes(429));
});
