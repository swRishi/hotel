// Six-digit codes from an authenticator app (TOTP, RFC 6238)
import crypto from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_SECONDS = 30;

export function newSecret() {
  return Array.from(crypto.randomBytes(32), (byte) => ALPHABET[byte % 32]).join("");
}

function decode(secret) {
  let bits = "";
  for (const char of secret) bits += ALPHABET.indexOf(char).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g).map((byte) => parseInt(byte, 2)));
}

export function codeAt(secret, step) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash = crypto.createHmac("sha1", decode(secret)).update(counter).digest();
  const number = hash.readUInt32BE(hash[19] & 15) & 0x7fffffff;
  return String(number % 1000000).padStart(6, "0");
}

export const currentStep = () => Math.floor(Date.now() / 1000 / STEP_SECONDS);

// Returns the matching time step, or null. Clocks may differ by 30 seconds.
// A code that was already used (step not after lastStep) is refused.
export function matchStep(secret, code, lastStep = 0) {
  if (!/^\d{6}$/.test(code)) return null;
  const now = currentStep();
  for (const step of [now, now - 1, now + 1]) {
    if (step > lastStep && crypto.timingSafeEqual(Buffer.from(codeAt(secret, step)), Buffer.from(code))) return step;
  }
  return null;
}
