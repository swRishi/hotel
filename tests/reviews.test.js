import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { ADMIN, BASE, startServer } from "./helpers.js";

let server;
let cookie;
const call = async (method, path, body, headers = {}) => {
  const res = await fetch(BASE + path, { method, headers: { "Content-Type": "application/json", "X-Requested-With": "fetch", Cookie: cookie || "", ...headers }, body: body && JSON.stringify(body) });
  return { status: res.status, headers: res.headers, data: await res.json() };
};
before(async () => {
  server = await startServer();
  const login = await call("POST", "/api/admin/login", ADMIN);
  cookie = login.headers.get("set-cookie").split(";")[0];
});
after(() => server.kill());

const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const phone = "9811111111";

test("only a guest who finished a stay can review it, once, and staff decide when it shows", async () => {
  const { data: { reference } } = await call("POST", "/api/bookings", { name: "Review Guest", phone, checkIn: day(3), checkOut: day(5), guests: 1, rooms: 1 });
  const review = { reference, phone, stars: 4, name: "Sita", text: "Clean room and kind people.", status: "shown" };
  assert.equal((await call("POST", "/api/reviews", review)).status, 403);
  assert.equal((await call("POST", "/api/bookings/status", { reference, phone })).data.canReview, false);

  const booking = (await call("GET", "/api/admin/bookings")).data.find((b) => b.reference === reference);
  await call("PATCH", `/api/admin/bookings/${booking._id}`, { status: "completed" });
  assert.equal((await call("POST", "/api/bookings/status", { reference, phone })).data.canReview, true);

  assert.equal((await call("POST", "/api/reviews", { ...review, phone: "9822222222" })).status, 404);
  for (const bad of [{ stars: 6 }, { stars: { $gt: 0 } }, { text: "ok" }, { name: "" }]) {
    assert.equal((await call("POST", "/api/reviews", { ...review, ...bad })).status, 400, JSON.stringify(bad));
  }
  const sends = await Promise.all([1, 2, 3].map(() => call("POST", "/api/reviews", review)));
  assert.deepEqual(sends.map((s) => s.status).sort(), [201, 409, 409]);
  assert.equal((await call("POST", "/api/bookings/status", { reference, phone })).data.canReview, false);

  const onSite = async () => (await call("GET", "/api/site")).data.reviews.filter((r) => r.name === "Sita");
  assert.equal((await onSite()).length, 0, "a guest cannot publish a review");
  await call("PATCH", `/api/admin/reviews/${booking._id}`, { status: "shown" });
  assert.deepEqual(await onSite(), [{ name: "Sita", stars: 4, text: review.text, stayed: day(5) }]);
  await call("PATCH", `/api/admin/reviews/${booking._id}`, { status: "hidden" });
  assert.equal((await onSite()).length, 0);
  assert.equal((await call("DELETE", `/api/admin/reviews/${booking._id}`)).status, 200);
});

test("strangers cannot read or change reviews", async () => {
  const none = { Cookie: "" };
  assert.equal((await call("GET", "/api/admin/reviews", undefined, none)).status, 401);
  assert.equal((await call("PATCH", "/api/admin/reviews/000000000000000000000000", { status: "shown" }, none)).status, 401);
});
