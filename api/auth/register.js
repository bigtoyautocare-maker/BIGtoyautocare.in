import crypto from "node:crypto";

const INDIAN_MOBILE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeIndianMobile(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits;
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function validateRegistrationPayload(body) {
  const fullName = String(body?.fullName || "").trim();
  const mobile = normalizeIndianMobile(body?.mobile);
  const email = String(body?.email || "").trim().toLowerCase();
  const password = String(body?.password || "");

  if (fullName.length < 2) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!INDIAN_MOBILE_RE.test(mobile)) {
    return {
      ok: false,
      error: "Please enter a valid 10-digit Indian mobile number.",
    };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (password.length < 6) {
    return {
      ok: false,
      error: "Password must be at least 6 characters long.",
    };
  }

  return {
    ok: true,
    user: {
      id: "USR-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      fullName,
      mobile,
      email,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    },
  };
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

  const result = validateRegistrationPayload(body);
  if (!result.ok) {
    res.status(400).json({ ok: false, error: result.error });
    return;
  }

  const { passwordHash: _omitted, ...safeUser } = result.user;
  res.status(201).json({ ok: true, user: safeUser });
}
