import { test } from "node:test";
import assert from "node:assert/strict";
import { codeAt, currentStep } from "../lib/totp.js";
import { BASE, startServer } from "./helpers.js";

const EMAIL = "reset@example.com";
const login = (password) =>
  fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password }),
  }).then((res) => res.status);

async function withServer(password, check) {
  const server = await startServer({ ADMIN_EMAIL: EMAIL, ADMIN_PASSWORD: password });
  await new Promise((r) => setTimeout(r, 1500)); // the login is set just after the database connects
  try { await check(); } finally {
    server.kill();
    await new Promise((r) => server.once("exit", r));
  }
}

test("the admin password can be changed from the hosting settings", async () => {
  await withServer("first-password-1", async () => assert.equal(await login("first-password-1"), 200));
  await withServer("second-password-2", async () => {
    assert.equal(await login("second-password-2"), 200);
    assert.equal(await login("first-password-1"), 401);
  });
  await withServer("short", async () => assert.equal(await login("second-password-2"), 200));
  await withServer("", async () => assert.equal(await login("second-password-2"), 200));
});

test("nobody can sign up through the website", async () => {
  await withServer("", async () => {
    const res = await fetch(`${BASE}/api/admin/signup`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    assert.equal(res.status, 404);
  });
});

const post = (path, body, cookie = "") =>
  fetch(`${BASE}/api/admin/${path}`, { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", Cookie: cookie }, body: JSON.stringify(body) });
const cookieOf = (res) => res.headers.get("set-cookie").split(";")[0];
const me = (cookie) => fetch(`${BASE}/api/admin/me`, { headers: { Cookie: cookie } }).then((res) => res.status);

test("codes match the RFC 6238 test values", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(codeAt(secret, 1), "287082");
  assert.equal(codeAt(secret, Math.floor(1111111109 / 30)), "081804");
});

test("changing the password logs out other devices and survives a restart", async () => {
  await withServer("panel-password-1", async () => {
    const phone = cookieOf(await post("login", { email: EMAIL, password: "panel-password-1" }));
    const laptop = cookieOf(await post("login", { email: EMAIL, password: "panel-password-1" }));
    assert.equal((await post("password", { password: "wrong", next: "panel-password-2" }, laptop)).status, 400);
    assert.equal((await post("password", { password: "panel-password-1", next: "short" }, laptop)).status, 400);
    const changed = await post("password", { password: "panel-password-1", next: "panel-password-2" }, laptop);
    assert.equal(changed.status, 200);
    assert.equal(await me(phone), 401);
    assert.equal(await me(cookieOf(changed)), 200);
    assert.equal((await post("logout-all", {}, cookieOf(changed))).status, 200);
    assert.equal(await me(cookieOf(changed)), 401);
  });
  await withServer("panel-password-1", async () => assert.equal(await login("panel-password-2"), 200));
});

test("2-step login asks for a code, uses each code once, and can be reset", async () => {
  await withServer("", async () => {
    const password = "panel-password-2";
    const cookie = cookieOf(await post("login", { email: EMAIL, password }));
    assert.equal((await post("2step/start", { password: "wrong" }, cookie)).status, 400);
    const { secret } = await (await post("2step/start", { password }, cookie)).json();
    assert.equal((await post("2step/confirm", { code: "000000" }, cookie)).status, 400);
    const code = codeAt(secret, currentStep());
    assert.equal((await post("2step/confirm", { code }, cookie)).status, 200);
    const asked = await post("login", { email: EMAIL, password });
    assert.equal(asked.status, 401);
    assert.equal((await asked.json()).needCode, true);
    assert.equal((await (await post("login", { email: EMAIL, password: "wrong" })).json()).needCode, undefined);
    assert.equal((await post("login", { email: EMAIL, password, code })).status, 401, "a used code is refused");
    assert.equal((await post("login", { email: EMAIL, password, code: codeAt(secret, currentStep() + 1) })).status, 200);
  });
  await withServer("rescue-password-9", async () => assert.equal(await login("rescue-password-9"), 200));
});

test("wrong passwords are blocked after a few tries", async () => {
  await withServer("", async () => {
    const codes = [];
    for (let i = 0; i < 10; i++) codes.push(await login("guess-number-" + i));
    assert.equal(codes.at(-1), 429);
  });
});
