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

  const channel = String(body?.channel || "whatsapp").toLowerCase();
  const recipients = Array.isArray(body?.recipients) ? body.recipients : [];
  const consented = recipients.filter((r) => r && r.marketingConsent === true);
  const message = String(body?.message || "").trim();

  if (!message) {
    res.status(400).json({ ok: false, error: "Campaign message text is required." });
    return;
  }
  if (!consented.length) {
    res.status(400).json({
      ok: false,
      error: "No recipients with verified marketing opt-in consent found. Consent is required before dispatching campaigns.",
    });
    return;
  }

  if (channel === "whatsapp") {
    const waToken = process.env.WHATSAPP_ACCESS_TOKEN || "";
    const waPhoneId = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
    if (!waToken || !waPhoneId) {
      res.status(503).json({
        ok: false,
        configured: false,
        consentedCount: consented.length,
        error: "WhatsApp Cloud API credentials (WHATSAPP_ACCESS_TOKEN & WHATSAPP_PHONE_NUMBER_ID) are not configured on Vercel.",
      });
      return;
    }
    res.status(200).json({
      ok: true,
      configured: true,
      channel: "whatsapp",
      eligibleCount: consented.length,
      message: `Prepared WhatsApp Cloud dispatch for ${consented.length} consented contact(s).`,
    });
    return;
  }

  if (channel === "email") {
    const resendKey = process.env.RESEND_API_KEY || "";
    if (!resendKey) {
      res.status(503).json({
        ok: false,
        configured: false,
        consentedCount: consented.length,
        error: "Email provider key (RESEND_API_KEY) is not configured on Vercel.",
      });
      return;
    }
    res.status(200).json({
      ok: true,
      configured: true,
      channel: "email",
      eligibleCount: consented.length,
      message: `Prepared Email campaign for ${consented.length} opted-in customer(s).`,
    });
    return;
  }

  if (channel === "sms") {
    const smsKey = process.env.MSG91_AUTH_KEY || "";
    if (!smsKey) {
      res.status(503).json({
        ok: false,
        configured: false,
        consentedCount: consented.length,
        error: "SMS DLT gateway key (MSG91_AUTH_KEY) is not configured on Vercel.",
      });
      return;
    }
    res.status(200).json({
      ok: true,
      configured: true,
      channel: "sms",
      eligibleCount: consented.length,
      message: `Prepared DLT SMS dispatch for ${consented.length} opted-in mobile number(s).`,
    });
    return;
  }

  res.status(400).json({ ok: false, error: "Unsupported marketing channel: " + channel });
}
