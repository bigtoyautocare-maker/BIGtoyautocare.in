import crypto from "node:crypto";

export const SERVER_CATALOG = {
  "lavender-200": {
    id: "lavender-200",
    name: "BIGtoy Autocare Lavender Fragrance Car & Bike Shampoo 200ml",
    price: 139,
    mrp: 149,
  },
  "blue-200": {
    id: "blue-200",
    name: "BIGtoy Autocare Blue Foam Car & Bike Shampoo 200ml",
    price: 169,
    mrp: 199,
  },
  "pink-200": {
    id: "pink-200",
    name: "BIGtoy Autocare Pink Foam Car & Bike Shampoo 200ml",
    price: 169,
    mrp: 199,
  },
  "washer-200": {
    id: "washer-200",
    name: "BIGtoy Autocare Windshield Washer Fluid Concentrate Liquid Vehicle Glass Cleaner",
    price: 149,
    mrp: 199,
  },
};

export function findCatalogItem(item) {
  const id = String(item?.id || "").trim();
  if (id && SERVER_CATALOG[id]) return SERVER_CATALOG[id];
  const nameLower = String(item?.name || "").trim().toLowerCase();
  if (!nameLower) return null;
  return (
    Object.values(SERVER_CATALOG).find((p) => p.name.toLowerCase() === nameLower) || null
  );
}

export function computeAuthoritativeTotals(items, coupon) {
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, error: "Your shopping cart is empty." };
  }

  let subtotal = 0;
  const normalizedItems = [];

  for (const raw of items) {
    const qty = Math.floor(Number(raw?.qty || 0));
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      return { ok: false, error: "Invalid item quantity in cart." };
    }
    const base = findCatalogItem(raw);
    const unitPrice = base ? base.price : Math.round(Number(raw?.price || 0));
    const itemName = base ? base.name : String(raw?.name || "").trim();
    if (!itemName || !Number.isFinite(unitPrice) || unitPrice <= 0) {
      return { ok: false, error: "Invalid product pricing detected in cart." };
    }
    subtotal += unitPrice * qty;
    normalizedItems.push({
      id: base ? base.id : String(raw?.id || "custom"),
      name: itemName,
      qty,
      price: unitPrice,
    });
  }

  let discountAmount = 0;
  let couponCode = "";
  if (coupon && coupon.code) {
    const cleanCode = String(coupon.code).trim().toUpperCase();
    if (cleanCode === "BIGTOY10") {
      discountAmount = Math.round(subtotal * 0.1);
      couponCode = cleanCode;
    } else if (coupon.type === "percent" && Number(coupon.value) > 0 && Number(coupon.value) <= 90) {
      discountAmount = Math.round((subtotal * Number(coupon.value)) / 100);
      couponCode = cleanCode;
    } else if (coupon.type === "flat" && Number(coupon.value) > 0) {
      discountAmount = Math.min(subtotal, Math.round(Number(coupon.value)));
      couponCode = cleanCode;
    }
  }

  const total = Math.max(1, subtotal - discountAmount);
  return { ok: true, items: normalizedItems, subtotal, discountAmount, couponCode, total };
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

  const customerId = String(body?.customerSession?.id || "").trim();
  if (!customerId) {
    res.status(401).json({
      ok: false,
      error: "Please login to your BIGtoy account before placing an order.",
    });
    return;
  }

  const shipping = body?.shipping || {};
  const fullName = String(shipping.name || "").trim();
  const mobileDigits = String(shipping.mobile || "").replace(/\D/g, "");
  const mobile =
    mobileDigits.length === 12 && mobileDigits.startsWith("91")
      ? mobileDigits.slice(2)
      : mobileDigits;
  const address = String(shipping.address || "").trim();
  const city = String(shipping.city || "").trim();
  const pin = String(shipping.pin || "").trim();
  const buyerCompany = String(shipping.buyerCompany || "").trim().slice(0, 120);
  const buyerGstin = String(shipping.buyerGstin || "").trim().toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 15);

  if (fullName.length < 2) {
    res.status(400).json({ ok: false, error: "Please enter a valid full name." });
    return;
  }
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    res.status(400).json({ ok: false, error: "Please enter a valid 10-digit Indian mobile number." });
    return;
  }
  if (address.length < 5 || city.length < 2) {
    res.status(400).json({ ok: false, error: "Please enter your complete street address and city." });
    return;
  }
  if (!/^\d{6}$/.test(pin)) {
    res.status(400).json({ ok: false, error: "Please enter a valid 6-digit Indian PIN code." });
    return;
  }
  if (buyerGstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(buyerGstin)) {
    res.status(400).json({ ok: false, error: "Please enter a valid 15-character Buyer GSTIN (or leave blank)." });
    return;
  }

  const totals = computeAuthoritativeTotals(body?.items, body?.coupon);
  if (!totals.ok) {
    res.status(400).json({ ok: false, error: totals.error });
    return;
  }

  const paymentMode = String(body?.paymentMode || "").trim();
  const paymentMethod = String(body?.paymentMethod || "").trim();
  let paymentStatus = "";
  let paymentReference = "";

  if (paymentMode === "razorpay") {
    const secret = process.env.RAZORPAY_KEY_SECRET || "";
    const rpOrderId = String(body?.razorpay?.razorpay_order_id || "");
    const rpPayId = String(body?.razorpay?.razorpay_payment_id || "");
    const rpSig = String(body?.razorpay?.razorpay_signature || "");
    if (!secret || !rpOrderId || !rpPayId || !rpSig) {
      res.status(402).json({ ok: false, error: "Razorpay payment verification failed." });
      return;
    }
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${rpOrderId}|${rpPayId}`)
      .digest("hex");
    const sigBuf = Buffer.from(rpSig, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(403).json({ ok: false, error: "Invalid payment signature." });
      return;
    }
    paymentStatus = "Paid (Razorpay Verified)";
    paymentReference = rpPayId;
  } else if (paymentMode === "upi_utr") {
    const utr = String(body?.utr || "").replace(/\s+/g, "");
    if (!/^\d{12}$/.test(utr)) {
      res.status(402).json({
        ok: false,
        error: "Please enter a valid 12-digit UPI Ref / UTR number after paying.",
      });
      return;
    }
    paymentStatus = `UPI UTR Submitted (${utr})`;
    paymentReference = utr;
  } else if (paymentMode === "cod" && body?.codEnabled === true) {
    paymentStatus = "Cash on Delivery (Pending)";
    paymentReference = "COD";
  } else {
    res.status(402).json({
      ok: false,
      error: "Payment must be completed before placing an order.",
    });
    return;
  }

  const orderId = "BT-" + Math.floor(100000 + Math.random() * 900000);
  const invoiceNo = "INV-" + orderId;
  res.status(201).json({
    ok: true,
    order: {
      id: orderId,
      invoiceNo,
      sellerGstin: process.env.BIGTOY_GSTIN || "27GGTPP6339C1ZT",
      customerId,
      date: new Date().toLocaleDateString("en-IN"),
      name: fullName,
      customerName: fullName,
      buyerCompany,
      buyerGstin,
      mobile,
      email: String(body?.email || "").trim().toLowerCase(),
      address: `${address}, ${city} - ${pin}`,
      items: totals.items,
      subtotal: totals.subtotal,
      couponCode: totals.couponCode,
      discountAmount: totals.discountAmount,
      total: totals.total,
      paymentMethod: paymentMethod || "UPI (GPay / PhonePe / Paytm)",
      paymentMode,
      paymentReference,
      paymentStatus,
      status: "Confirmed",
      createdAt: new Date().toISOString(),
    },
  });
}
