import { test } from "node:test";
import assert from "node:assert/strict";
import { BASE, startServer } from "./helpers.js";

const EMAIL = "reset@example.com";
const login = (password) =>
  fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password }),
  }).then((res) => res.status);

async function withServer(password, check, env = {}) {
  const server = await startServer({ ADMIN_EMAIL: EMAIL, ADMIN_PASSWORD: password, ...env });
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

const signup = (body) =>
  fetch(`${BASE}/api/admin/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: "third-password-3", ...body }),
  });

test("sign-up works only with the owner's code", async () => {
  await withServer("", async () => assert.equal((await signup({ code: "" })).status, 403));
  await withServer("", async () => {
    assert.equal((await signup({ code: "wrong-code-123" })).status, 403);
    assert.equal((await signup({})).status, 403);
    assert.equal((await signup({ code: "owner-code-12345", password: "short" })).status, 400);
    assert.equal(await login("third-password-3"), 401);
    const ok = await signup({ code: "owner-code-12345" });
    assert.equal(ok.status, 201);
    assert.match(ok.headers.get("set-cookie"), /HttpOnly/i);
    assert.equal(await login("third-password-3"), 200);
  }, { ADMIN_SIGNUP_CODE: "owner-code-12345" });
});
