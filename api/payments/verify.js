import crypto from "node:crypto";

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

  const secret = process.env.RAZORPAY_KEY_SECRET || "";
  if (!secret) {
    res.status(503).json({ ok: false, error: "Razorpay server secret is not configured." });
    return;
  }

  const rpOrderId = String(body?.razorpay_order_id || "");
  const rpPayId = String(body?.razorpay_payment_id || "");
  const rpSig = String(body?.razorpay_signature || "");

  if (!rpOrderId || !rpPayId || !rpSig) {
    res.status(400).json({ ok: false, error: "Incomplete payment verification parameters." });
    return;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${rpOrderId}|${rpPayId}`)
    .digest("hex");

  const sigBuf = Buffer.from(rpSig, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    res.status(403).json({ ok: false, error: "Payment signature mismatch." });
    return;
  }

  res.status(200).json({ ok: true, verified: true, paymentId: rpPayId });
}
