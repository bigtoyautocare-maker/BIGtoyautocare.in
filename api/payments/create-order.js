import { computeAuthoritativeTotals } from "../orders/create.js";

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

  const totals = computeAuthoritativeTotals(body?.items, body?.coupon);
  if (!totals.ok) {
    res.status(400).json({ ok: false, error: totals.error });
    return;
  }

  const keyId = process.env.RAZORPAY_KEY_ID || "";
  const keySecret = process.env.RAZORPAY_KEY_SECRET || "";
  const receipt = "BTREC-" + Date.now();

  if (keyId && keySecret) {
    try {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: totals.total * 100,
          currency: "INR",
          receipt,
        }),
      });
      const rpData = await rpRes.json();
      if (!rpRes.ok || !rpData.id) {
        res.status(502).json({
          ok: false,
          error: rpData?.error?.description || "Unable to initialize Razorpay order.",
        });
        return;
      }
      res.status(200).json({
        ok: true,
        gateway: "razorpay",
        keyId,
        razorpayOrderId: rpData.id,
        amount: totals.total,
        amountPaise: rpData.amount,
        currency: "INR",
        referenceId: receipt,
      });
      return;
    } catch {
      res.status(502).json({ ok: false, error: "Payment gateway unreachable. Try again." });
      return;
    }
  }

  res.status(200).json({
    ok: true,
    gateway: "upi_direct",
    amount: totals.total,
    subtotal: totals.subtotal,
    discountAmount: totals.discountAmount,
    currency: "INR",
    referenceId: receipt,
  });
}
