// Common attacks, tried against the running server
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { request } from "node:http";
import { ADMIN, BASE, PORT, startServer } from "./helpers.js";

let server;
before(async () => { server = await startServer(); await new Promise((r) => setTimeout(r, 1500)); });
after(() => server.kill());

const send = (method, path, body, headers = {}) =>
  fetch(BASE + path, { method, headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", ...headers }, body: body && (typeof body === "string" ? body : JSON.stringify(body)) });
const token = (header, payload, secret) => {
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const text = `${part(header)}.${part(payload)}`;
  return `${text}.${secret ? createHmac("sha256", secret).update(text).digest("base64url") : ""}`;
};

test("database operators in the login do not get in", async () => {
  for (const body of [{ email: { $ne: null }, password: { $ne: null } }, { email: ADMIN.email, password: { $gt: "" } }, { email: "' OR 1=1 --", password: "x" }]) {
    assert.equal((await send("POST", "/api/admin/login", body)).status, 401);
  }
});

test("forged sessions are refused", async () => {
  const payload = { sub: "507f1f77bcf86cd799439011", role: "admin", v: 1, exp: 9999999999 };
  for (const t of [token({ alg: "none", typ: "JWT" }, payload), token({ alg: "HS256", typ: "JWT" }, payload, "guess"), token({ alg: "HS256", typ: "JWT" }, payload, "x".repeat(64)), "junk"]) {
    assert.equal((await send("GET", "/api/admin/bookings", undefined, { Cookie: `mg_admin=${t}` })).status, 401);
  }
});

test("files outside the website cannot be read", async () => {
  const raw = (path) => new Promise((resolve, reject) => {
    request({ port: PORT, host: "127.0.0.1", path }, (res) => { let text = ""; res.on("data", (d) => (text += d)).on("end", () => resolve({ status: res.statusCode, text })); }).on("error", reject).end();
  });
  for (const path of ["/../server.js", "/..%2f.env", "/%2e%2e/%2e%2e/etc/passwd", "/.env", "/server.js", "/package.json", "/admin/../server.js", "/.git/config"]) {
    const { status, text } = await raw(path);
    assert.ok(status >= 400, path);
    assert.ok(!/MONGO_URI|express|root:/.test(text), path);
  }
});

test("broken or huge requests get a clean error without inner details", async () => {
  const bad = await send("POST", "/api/bookings", "{broken");
  assert.equal(bad.status, 400);
  assert.doesNotMatch(await bad.text(), /at |node_modules|SyntaxError/);
  assert.equal((await send("POST", "/api/contact", { message: "x".repeat(20000) })).status, 413);
  assert.equal((await send("POST", "/api/admin/settings", { x: "x".repeat(200000) })).status, 413);
});

test("a guest cannot set hidden fields on a booking", async () => {
  const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
  const res = await send("POST", "/api/bookings", { name: "<img src=x onerror=alert(1)>", phone: "9800000077", checkIn: day(9), checkOut: day(10), guests: 1, rooms: 1, status: "confirmed", reference: "MG-000000", _id: "507f1f77bcf86cd799439011" });
  const { reference } = await res.json();
  assert.notEqual(reference, "MG-000000");
  const status = await (await send("POST", "/api/bookings/status", { reference, phone: "9800000077" })).json();
  assert.equal(status.status, "pending");
});

test("security headers are on every page", async () => {
  for (const path of ["/", "/admin/", "/api/health"]) {
    const { headers } = await send("GET", path);
    assert.match(headers.get("content-security-policy"), /script-src 'self';.*frame-ancestors 'none'/);
    assert.match(headers.get("strict-transport-security"), /max-age=\d{8}/);
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.match(headers.get("permissions-policy"), /camera=\(\)/);
  }
  assert.equal((await send("GET", "/api/admin/me")).headers.get("cache-control"), "no-store");
  assert.equal((await send("GET", "/.well-known/security.txt")).status, 200);
});

test("the staff page loads its files with a version", async () => {
  const page = await (await send("GET", "/admin/")).text();
  for (const url of page.match(/\/admin\/admin\.(css|js)\?v=[0-9a-f]{8}/g)) assert.equal((await send("GET", url)).status, 200);
  assert.equal(page.match(/\?v=[0-9a-f]{8}/g).length, 2);
  assert.ok((await fetch(`${BASE}/admin`)).url.endsWith("/admin/"));
});
