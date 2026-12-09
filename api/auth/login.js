import crypto from "node:crypto";
import { normalizeIndianMobile } from "./register.js";

const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function verifyPassword(password, storedHash) {
  if (!storedHash || !String(storedHash).includes(":")) return false;
  const [salt, keyHex] = String(storedHash).split(":");
  const derived = crypto.scryptSync(String(password), salt, 64);
  const storedBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ ok: false, error: "Method not allowed" });
    return;
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ ok: false, error: "Invalid JSON payload" });
      return;
    }
  }

  const identifierRaw = String(body?.identifier || "").trim();
  const password = String(body?.password || "");
  if (!identifierRaw || !password) {
    res.status(400).json({
      ok: false,
      error: "Please enter your email or 10-digit mobile number and password.",
    });
  return;
  }

  const normalizedMobile = normalizeIndianMobile(identifierRaw);
  const isMobile = INDIAN_MOBILE_RE.test(normalizedMobile);
  const isEmail = EMAIL_RE.test(identifierRaw.toLowerCase());

  if (!isMobile && !isEmail) {
    res.status(400).json({
      ok: false,
      error: "Enter a valid email address or 10-digit Indian mobile number.",
    });
    return;
  }

  res.status(200).json({
    ok: true,
    identifierType: isMobile ? "mobile" : "email",
    identifier: isMobile ? normalizedMobile : identifierRaw.toLowerCase(),
  });
}
