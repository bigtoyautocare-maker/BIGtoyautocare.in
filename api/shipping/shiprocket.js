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

  const action = String(body?.action || "check-config").trim();
  const srEmail = process.env.SHIPROCKET_EMAIL || "";
  const srPassword = process.env.SHIPROCKET_PASSWORD || "";
  const srTokenEnv = process.env.SHIPROCKET_TOKEN || "";

  if (action === "check-config") {
    res.status(200).json({
      ok: true,
      configured: Boolean(srTokenEnv || (srEmail && srPassword)),
      mode: srTokenEnv || (srEmail && srPassword) ? "live-api" : "unconfigured",
      supportedProviders: ["Shiprocket", "Delhivery (via Shiprocket)", "BlueDart (via Shiprocket)", "DTDC (via Shiprocket)"],
    });
    return;
  }

  async function getShiprocketToken() {
    if (srTokenEnv) return srTokenEnv;
    if (!srEmail || !srPassword) return null;
    const authRes = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: srEmail, password: srPassword }),
    });
    const authData = await authRes.json();
    if (!authRes.ok || !authData.token) {
      throw new Error(authData.message || "Shiprocket authentication failed.");
    }
    return authData.token;
  }

  const token = await getShiprocketToken().catch((err) => ({ err: err.message }));
  if (!token) {
    res.status(503).json({
      ok: false,
      configured: false,
      error:
        "Shiprocket live courier API credentials are not configured on the server (set SHIPROCKET_EMAIL & SHIPROCKET_PASSWORD or SHIPROCKET_TOKEN in Vercel Environment Variables). No fake tracking data will be generated.",
    });
    return;
  }
  if (typeof token === "object" && token.err) {
    res.status(502).json({ ok: false, configured: true, error: token.err });
    return;
  }

  try {
    if (action === "serviceability") {
      const pickup = String(body?.pickupPostcode || "401305").replace(/\D/g, "").slice(0, 6);
      const delivery = String(body?.deliveryPostcode || "").replace(/\D/g, "").slice(0, 6);
      const weight = Number(body?.weightKg || 0.25);
      const cod = body?.cod ? 1 : 0;
      if (!/^\d{6}$/.test(delivery)) {
        res.status(400).json({ ok: false, error: "Valid 6-digit delivery PIN code is required." });
        return;
      }
      const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${delivery}&weight=${weight}&cod=${cod}`;
      const srRes = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const srJson = await srRes.json();
      res.status(srRes.ok ? 200 : 502).json({ ok: srRes.ok, data: srJson });
      return;
    }

    if (action === "track") {
      const awb = String(body?.awb || "").trim();
      if (!awb) {
        res.status(400).json({ ok: false, error: "AWB tracking number is required." });
        return;
      }
      const url = `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${encodeURIComponent(awb)}`;
      const srRes = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      const srJson = await srRes.json();
      res.status(srRes.ok ? 200 : 502).json({ ok: srRes.ok, tracking: srJson });
      return;
    }

    if (action === "create-order") {
      const order = body?.order;
      if (!order || !order.id) {
        res.status(400).json({ ok: false, error: "Order payload is required." });
        return;
      }
      const srRes = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body.shiprocketPayload || {}),
      });
      const srJson = await srRes.json();
      res.status(srRes.ok ? 200 : 502).json({ ok: srRes.ok, shipment: srJson });
      return;
    }

    res.status(400).json({ ok: false, error: "Unsupported logistics action: " + action });
  } catch (err) {
    res.status(502).json({ ok: false, error: err.message || "Shiprocket API request failed." });
  }
}
