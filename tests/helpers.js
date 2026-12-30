// Starts the real server against TEST_MONGO_URI. Never use a live database here.
import { spawn } from "node:child_process";
export const PORT = 4010;
export const BASE = `http://127.0.0.1:${PORT}`;
export const ADMIN = { email: "test@example.com", password: "only-for-tests-123" };

export async function startServer(env = {}) {
  const uri = process.env.TEST_MONGO_URI;
  if (!uri || !/127\.0\.0\.1|localhost/.test(uri)) throw new Error("Set TEST_MONGO_URI to a local test database");
  const child = spawn(process.execPath, ["server.js"], {
    env: { PATH: process.env.PATH, PORT, MONGO_URI: uri, JWT_SECRET: "x".repeat(64), ADMIN_EMAIL: ADMIN.email, ADMIN_PASSWORD: ADMIN.password, ALLOWED_ORIGINS: "https://allowed.example", ...env },
    stdio: ["ignore", "inherit", "inherit"],
  });
  for (let i = 0; i < 100; i++) {
    const ok = await fetch(`${BASE}/api/health`).then((r) => r.ok || env.EXPECT_DOWN, () => false);
    if (ok) return child;
    await new Promise((r) => setTimeout(r, 150));
  }
  child.kill();
  throw new Error("Server did not start");
}
