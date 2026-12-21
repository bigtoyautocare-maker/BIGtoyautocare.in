import crypto from "node:crypto";

const OWNER_USERNAME = "nitpatil555";
const OWNER_PASSWORD_SHA256 =
  "4a22e54594ee1cfce5e448c6fa7aa7e5638b563d15fb94128173e0c60257d2b1";

function safeEqualHex(a, b) {
  const bufA = Buffer.from(String(a || ""), "utf8");
  const bufB = Buffer.from(String(b || ""), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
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

  const username = String(body?.username || "").trim();
  const password = String(body?.password || "");

  if (!username || !password) {
    res.status(400).json({ ok: false, error: "Username and password are required." });
    return;
  }

  const digest = crypto.createHash("sha256").update(password).digest("hex");
  const userOk = safeEqualHex(username.toLowerCase(), OWNER_USERNAME);
  const passOk = safeEqualHex(digest, OWNER_PASSWORD_SHA256);

  if (!userOk || !passOk) {
    res.status(401).json({ ok: false, error: "Invalid owner ID or password." });
    return;
  }

  res.status(200).json({
    ok: true,
    admin: {
      id: "OWNER-NITPATIL555",
      username: OWNER_USERNAME,
      role: "owner",
      fullName: "Nitesh Patil (Owner)",
      signedInAt: new Date().toISOString(),
    },
  });
}
