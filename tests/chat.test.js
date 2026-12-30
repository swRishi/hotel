import { test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { hidePrivate, readTurns } from "../lib/chat.js";
import { BASE, startServer } from "./helpers.js";

const ask = (turns) =>
  fetch(`${BASE}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ turns }) });
const hello = [{ role: "user", text: "Do you have momo? Call me on 9800000001" }];

test("private details are removed and bad input is refused", () => {
  assert.equal(hidePrivate("I am a@b.com, +977 980-0000001"), "I am [email], [number]");
  assert.equal(hidePrivate("from 2027-01-03, room 1500"), "from 2027-01-03, room 1500");
  assert.equal(hidePrivate("मेरो नम्बर ९८६८२९९५५३ हो"), "मेरो नम्बर [number] हो");
  assert.equal(hidePrivate("५ कोठा, २०२७-०१-०३"), "५ कोठा, २०२७-०१-०३");
  assert.equal(readTurns("x"), null);
  assert.equal(readTurns([{ role: "model", text: "hi" }]), null);
  assert.equal(readTurns([{ role: "user", text: "a".repeat(5000) }])[0].text.length, 400);
});

test("the chat asks Gemini with our facts, and survives its failures", async () => {
  const seen = [];
  let status = 200;
  const fake = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d)).on("end", () => {
      seen.push({ url: req.url, key: req.headers["x-goog-api-key"], body: JSON.parse(body) });
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text: "secret thought", thought: true }, { text: "Yes, we do." }] } }] }));
    });
  }).listen(4020);
  const stop = async (server) => { server.kill(); await new Promise((r) => server.once("exit", r)); };

  let server = await startServer({ GEMINI_API_KEY: "test-key", GEMINI_URL: "http://127.0.0.1:4020" });
  try {
    const res = await ask(hello);
    assert.deepEqual(await res.json(), { text: "Yes, we do." });
    const { url, key, body } = seen[0];
    assert.match(url, /^\/models\/gemini-[\w.-]+:generateContent$/);
    assert.equal(key, "test-key");
    assert.match(body.systemInstruction.parts[0].text, /Rooms: 5\. .*Clean shared bathroom/);
    assert.ok(!JSON.stringify(body.contents).includes("9800000001"));
    status = 429;
    assert.equal((await ask(hello)).status, 502);
    assert.equal((await ask([])).status, 400);
  } finally { await stop(server); fake.close(); }

  server = await startServer();
  try { assert.equal((await ask(hello)).status, 404); } finally { await stop(server); }
});
