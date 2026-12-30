// Who is asking? Used to count requests per visitor.
// Render sends all traffic through Cloudflare, which always sets this header itself,
// so a visitor cannot fake it. Without it (local work), the connection's address is used.
import { isIP } from "node:net";

export function visitorKey(req) {
  const header = req.get("CF-Connecting-IP") || "";
  const ip = isIP(header) ? header : req.ip || "unknown";
  if (isIP(ip) !== 6 || ip.startsWith("::ffff:")) return ip;
  // One home or phone can use many IPv6 addresses, but they share the first half
  const [head, tail] = ip.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const full = ip.includes("::") ? [...start, ...Array(8 - start.length - end.length).fill("0"), ...end] : start;
  return `${full.slice(0, 4).join(":")}::/64`;
}
