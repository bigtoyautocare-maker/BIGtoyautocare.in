(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const DEFAULT_GSTIN = "27GGTPP6339C1ZT";
  const DEFAULT_GST_PERCENT = 18;
  const GST_SETTINGS_KEY = "bigtoy_gst_settings";

  const DEFAULT_GST_SETTINGS = {
    sellerName: "BIGtoy Autocare India",
    sellerAddress: "Naringi Gaon, Virar West, Vasai-Virar, Maharashtra - 401305, India",
    sellerState: "Maharashtra",
    sellerStateCode: "27",
    gstin: DEFAULT_GSTIN,
    gstPercent: DEFAULT_GST_PERCENT,
    gstMode: "inclusive", // 'inclusive' or 'exclusive'
    defaultHsn: "3402",
    invoiceTitle: "Tax Invoice",
    invoicePrefix: "INV-",
    invoiceAccentColor: "#E10600",
    showLogoOnInvoice: true,
    showHsnColumn: true,
    showBuyerGstin: true,
    showPaymentRef: true,
    showAmountInWords: true,
    showDeclaration: true,
    invoiceDeclaration:
      "Declaration: We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct.",
    invoiceSignatory: "Authorized Signatory — BIGtoy Autocare India",
    invoiceFooterNote: "Thank you for your business with BIGtoy Autocare!",
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getGstSettings() {
    const runtime = window.BIGtoyRuntime ? window.BIGtoyRuntime.getSiteSettings() : {};
    let siteSaved = {};
    let gstSaved = {};
    try {
      siteSaved = JSON.parse(localStorage.getItem("bigtoy_site_settings") || "{}");
    } catch (e) {}
    try {
      gstSaved = JSON.parse(localStorage.getItem(GST_SETTINGS_KEY) || "{}");
    } catch (e) {}

    return {
      ...DEFAULT_GST_SETTINGS,
      gstin: (gstSaved.gstin || siteSaved.gstin || runtime.gstin || DEFAULT_GSTIN).toUpperCase(),
      gstPercent: Number(
        gstSaved.gstPercent != null
          ? gstSaved.gstPercent
          : siteSaved.gstPercent != null
          ? siteSaved.gstPercent
          : DEFAULT_GST_PERCENT
      ),
      supportPhone: siteSaved.supportPhone || runtime.supportPhone || "9272000324",
      supportEmail: siteSaved.supportEmail || runtime.supportEmail || "bigtoyautocare@gmail.com",
      ...gstSaved,
    };
  }

  function numberToWordsInr(num) {
    const n = Math.round(Number(num) || 0);
    if (n <= 0) return "Zero Rupees Only";
    const ones = [
      "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
      "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
      "Seventeen", "Eighteen", "Nineteen",
    ];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const twoDigits = (x) => (x < 20 ? ones[x] : `${tens[Math.floor(x / 10)]}${x % 10 ? " " + ones[x % 10] : ""}`);
    const threeDigits = (x) => {
      if (x === 0) return "";
      if (x < 100) return twoDigits(x);
      return `${ones[Math.floor(x / 100)]} Hundred${x % 100 ? " " + twoDigits(x % 100) : ""}`;
    };

    const crore = Math.floor(n / 10000000);
    const lakh = Math.floor((n % 10000000) / 100000);
    const thousand = Math.floor((n % 100000) / 1000);
    const rest = n % 1000;
    const parts = [];
    if (crore) parts.push(`${twoDigits(crore)} Crore`);
    if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
    if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
    if (rest) parts.push(threeDigits(rest));
    return `${parts.join(" ")} Rupees Only`;
  }

  function isIntraState(order, sellerStateCode) {
    const sc = String(sellerStateCode || "27").padStart(2, "0");
    const buyerGst = String(order.buyerGstin || "").trim().toUpperCase();
    if (/^\d{2}/.test(buyerGst)) {
      return buyerGst.slice(0, 2) === sc;
    }
    const addr = String(order.address || "");
    const pinMatch = addr.match(/\b(\d{6})\b/);
    if (pinMatch && sc === "27") {
      const first2 = Number(pinMatch[1].slice(0, 2));
      return first2 >= 40 && first2 <= 44;
    }
    return true;
  }

  function formatMoney(n) {
    return Number(n || 0).toFixed(2);
  }

  function buildInvoiceBodyHtml(order) {
    const cfg = getGstSettings();
    const gstPct = Math.max(0, Number(cfg.gstPercent != null ? cfg.gstPercent : 18));
    const accent = cfg.invoiceAccentColor || "#E10600";
    const prefix = cfg.invoicePrefix != null ? cfg.invoicePrefix : "INV-";
    const invoiceNo = order.invoiceNo || `${prefix}${order.id || "BT"}`;
    const dateStr = order.date || new Date(order.createdAt || Date.now()).toLocaleDateString("en-IN");
    const items = Array.isArray(order.items) && order.items.length
      ? order.items
      : [{ name: "BIGtoy Autocare Order", qty: 1, price: Number(order.total || 0) }];

    const discount = Number(order.discountAmount || 0);
    const baseTotal = Number(order.total || 0);
    const isExclusive = cfg.gstMode === "exclusive";
    const divisor = 1 + gstPct / 100;

    const totalTaxable = isExclusive ? +baseTotal.toFixed(2) : +(baseTotal / divisor).toFixed(2);
    const totalGst = isExclusive
      ? +((totalTaxable * gstPct) / 100).toFixed(2)
      : +(baseTotal - totalTaxable).toFixed(2);
    const grandTotal = isExclusive ? +(totalTaxable + totalGst).toFixed(2) : baseTotal;

    const intraState = isIntraState(order, cfg.sellerStateCode);
    const cgst = +(totalGst / 2).toFixed(2);
    const sgst = +(totalGst - cgst).toFixed(2);
    const hsnVal = cfg.defaultHsn || "3402";

    const rowsHtml = items
      .map((item, idx) => {
        const qty = Math.max(1, Number(item.qty || 1));
        const unitPrice = Number(item.price || 0);
        const linePrice = unitPrice * qty;
        const unitTaxable = isExclusive ? unitPrice : +(unitPrice / divisor).toFixed(2);
        const lineTaxable = isExclusive ? linePrice : +(linePrice / divisor).toFixed(2);
        const lineDisplayTotal = isExclusive ? +(lineTaxable * divisor).toFixed(2) : linePrice;
        return `
          <tr style="border-bottom:1px solid #e5e7eb;">
            <td style="padding:8px 6px;color:#6b7280;">${idx + 1}</td>
            <td style="padding:8px 6px;">
              <div style="font-weight:600;color:#111827;">${esc(item.name || "BIGtoy Product")}</div>
              ${cfg.showHsnColumn ? `<div style="font-size:11px;color:#6b7280;">HSN: ${esc(item.hsn || hsnVal)} • GST ${gstPct}% (${isExclusive ? "Excl." : "Incl."})</div>` : ""}
            </td>
            <td style="padding:8px 6px;text-align:center;">${qty}</td>
            <td style="padding:8px 6px;text-align:right;">₹${formatMoney(unitTaxable)}</td>
            <td style="padding:8px 6px;text-align:right;">₹${formatMoney(lineTaxable)}</td>
            <td style="padding:8px 6px;text-align:right;font-weight:600;">₹${formatMoney(lineDisplayTotal)}</td>
          </tr>`;
      })
      .join("");

    return `
      <div style="font-family:Inter,Arial,sans-serif;color:#111827;font-size:12px;line-height:1.5;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid ${esc(accent)};padding-bottom:14px;margin-bottom:14px;gap:12px;flex-wrap:wrap;">
          <div>
            ${cfg.showLogoOnInvoice ? `<img src="/uploads/bigtoy-logo.png" alt="${esc(cfg.sellerName)}" style="height:34px;margin-bottom:6px;display:block;object-fit:contain;background:#080808;padding:4px 8px;border-radius:6px;" />` : ""}
            <div style="font-size:11px;font-weight:700;letter-spacing:0.12em;color:${esc(accent)};text-transform:uppercase;">${esc(cfg.invoiceTitle || "Tax Invoice")}</div>
            <h2 style="margin:2px 0 4px;font-size:20px;font-weight:800;color:#111827;">${esc(cfg.sellerName)}</h2>
            <div style="color:#4b5563;">${esc(cfg.sellerAddress)}</div>
            <div style="margin-top:4px;font-weight:700;color:#111827;">GSTIN: <span style="font-family:monospace;color:${esc(accent)};">${esc(cfg.gstin)}</span></div>
            <div style="color:#4b5563;">Phone: +91 ${esc(cfg.supportPhone)} • Email: ${esc(cfg.supportEmail)}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700;font-size:13px;">Invoice #: ${esc(invoiceNo)}</div>
            <div>Order ID: <strong>${esc(order.id)}</strong></div>
            <div>Date: ${esc(dateStr)}</div>
            <div>Place of Supply: <strong>${intraState ? `${esc(cfg.sellerState)} (${esc(cfg.sellerStateCode)})` : "Inter-State"}</strong></div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:2px;">Billed / Shipped To</div>
            ${cfg.showBuyerGstin && order.buyerCompany ? `<div style="font-weight:700;">${esc(order.buyerCompany)}</div>` : ""}
            <div style="font-weight:600;">${esc(order.customerName || order.name || "Customer")}</div>
            ${cfg.showBuyerGstin && order.buyerGstin ? `<div style="font-weight:700;color:${esc(accent)};">Buyer GSTIN: <span style="font-family:monospace;">${esc(order.buyerGstin)}</span></div>` : ""}
            <div>Mobile: ${esc(order.mobile || "-")}</div>
            ${order.email ? `<div>Email: ${esc(order.email)}</div>` : ""}
            <div>Address: ${esc(order.address || "-")}</div>
          </div>
          ${
            cfg.showPaymentRef
              ? `<div>
                  <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#6b7280;margin-bottom:2px;">Payment &amp; Dispatch Details</div>
                  <div>Method: <strong>${esc(order.paymentMethod || "Online")}</strong></div>
                  <div>Status: <strong>${esc(order.paymentStatus || "Paid")}</strong></div>
                  ${order.paymentReference ? `<div>Payment / UTR Ref: <span style="font-family:monospace;">${esc(order.paymentReference)}</span></div>` : ""}
                  <div>Order Status: <strong>${esc(order.status || "Confirmed")}</strong></div>
                </div>`
              : ""
          }
        </div>

        <table style="width:100%;border-collapse:collapse;margin-bottom:14px;">
          <thead>
            <tr style="background:#f3f4f6;border-top:1px solid #d1d5db;border-bottom:1px solid #d1d5db;text-align:left;font-size:11px;color:#374151;">
              <th style="padding:8px 6px;">#</th>
              <th style="padding:8px 6px;">Item${cfg.showHsnColumn ? " &amp; HSN" : ""}</th>
              <th style="padding:8px 6px;text-align:center;">Qty</th>
              <th style="padding:8px 6px;text-align:right;">Rate (Excl. Tax)</th>
              <th style="padding:8px 6px;text-align:right;">Taxable Value</th>
              <th style="padding:8px 6px;text-align:right;">Amount (Incl.)</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:14px;border-top:1px solid #e5e7eb;padding-top:12px;">
          <div style="max-width:340px;">
            ${
              cfg.showAmountInWords
                ? `<div style="font-size:11px;color:#6b7280;">Amount Chargeable (in words):</div>
                   <div style="font-weight:700;color:#111827;">INR ${esc(numberToWordsInr(grandTotal))}</div>`
                : ""
            }
            ${
              cfg.showDeclaration
                ? `<div style="font-size:10px;color:#6b7280;margin-top:8px;">${esc(cfg.invoiceDeclaration)}</div>`
                : ""
            }
          </div>
          <table style="min-width:240px;border-collapse:collapse;font-size:12px;">
            ${discount > 0 ? `<tr><td style="padding:3px 6px;color:#15803d;">Coupon Discount (${esc(order.couponCode || "")})</td><td style="padding:3px 6px;text-align:right;color:#15803d;">-₹${formatMoney(discount)}</td></tr>` : ""}
            <tr><td style="padding:3px 6px;color:#4b5563;">Taxable Value</td><td style="padding:3px 6px;text-align:right;">₹${formatMoney(totalTaxable)}</td></tr>
            ${
              intraState
                ? `<tr><td style="padding:3px 6px;color:#4b5563;">CGST (${gstPct / 2}%)</td><td style="padding:3px 6px;text-align:right;">₹${formatMoney(cgst)}</td></tr>
                   <tr><td style="padding:3px 6px;color:#4b5563;">SGST (${gstPct / 2}%)</td><td style="padding:3px 6px;text-align:right;">₹${formatMoney(sgst)}</td></tr>`
                : `<tr><td style="padding:3px 6px;color:#4b5563;">IGST (${gstPct}%)</td><td style="padding:3px 6px;text-align:right;">₹${formatMoney(totalGst)}</td></tr>`
            }
            <tr style="border-top:2px solid #111827;font-size:14px;font-weight:800;">
              <td style="padding:6px;">Grand Total</td>
              <td style="padding:6px;text-align:right;">₹${formatMoney(grandTotal)}</td>
            </tr>
          </table>
        </div>

        <div style="margin-top:18px;padding-top:10px;border-top:1px dashed #d1d5db;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:11px;color:#6b7280;">
          <span>${esc(cfg.invoiceFooterNote)} • GSTIN ${esc(cfg.gstin)}</span>
          <strong style="color:#111827;">${esc(cfg.invoiceSignatory)}</strong>
        </div>
      </div>`;
  }

  function buildStandaloneDocumentHtml(order) {
    const cfg = getGstSettings();
    const invNo = order.invoiceNo || `${cfg.invoicePrefix || "INV-"}${order.id || "BT"}`;
    const accent = cfg.invoiceAccentColor || "#E10600";
    const body = buildInvoiceBodyHtml(order);
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>GST Tax Invoice ${esc(invNo)} — ${esc(cfg.sellerName)}</title>
<style>
  body { margin: 0; padding: 24px; background: #f3f4f6; font-family: Inter, Arial, sans-serif; }
  .sheet { max-width: 820px; margin: 0 auto; background: #fff; padding: 28px; border-radius: 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
  .bar { max-width: 820px; margin: 0 auto 14px; display: flex; justify-content: flex-end; }
  .btn { background: ${esc(accent)}; color: #fff; border: none; border-radius: 6px; padding: 9px 16px; font-weight: 600; cursor: pointer; font-size: 13px; }
  @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; padding: 0; } .bar { display: none; } }
</style>
</head>
<body>
  <div class="bar"><button class="btn" onclick="window.print()">Print / Save as PDF</button></div>
  <div class="sheet">${body}</div>
</body>
</html>`;
  }

  function downloadInvoiceFile(order) {
    if (!order) return;
    const cfg = getGstSettings();
    const invNo = order.invoiceNo || `${cfg.invoicePrefix || "INV-"}${order.id || "BT"}`;
    const html = buildStandaloneDocumentHtml(order);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BIGtoy-Tax-Invoice-${invNo}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function ensureStorefrontInvoiceModal() {
    let modal = document.getElementById("bt-invoice-modal");
    if (modal) return modal;
    if (!document.getElementById("bt-invoice-print-style")) {
      const st = document.createElement("style");
      st.id = "bt-invoice-print-style";
      st.textContent = `@media print { body * { visibility: hidden !important; } #bt-invoice-modal, #bt-invoice-modal * { visibility: visible !important; } #bt-invoice-modal { position: absolute !important; inset: 0 !important; background: #fff !important; padding: 16px !important; } .bt-no-print { display: none !important; } }`;
      document.head.appendChild(st);
    }
    modal = document.createElement("div");
    modal.id = "bt-invoice-modal";
    modal.style.cssText =
      "display:none;position:fixed;inset:0;z-index:130;background:rgba(0,0,0,0.82);padding:16px;overflow-y:auto;align-items:center;justify-content:center;";
    modal.innerHTML = `
      <div style="background:#fff;color:#111827;border-radius:14px;max-width:760px;width:100%;padding:24px;box-shadow:0 24px 60px rgba(0,0,0,0.5);margin:auto;">
        <div id="bt-invoice-body"></div>
        <div class="bt-no-print" style="margin-top:18px;padding-top:14px;border-top:1px solid #e5e7eb;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;">
          <button type="button" id="bt-inv-close" style="padding:8px 14px;border-radius:8px;border:1px solid #d1d5db;background:#fff;color:#374151;font-size:12px;font-weight:600;cursor:pointer;">Close</button>
          <button type="button" id="bt-inv-dl" style="padding:8px 14px;border-radius:8px;border:1px solid #111827;background:#111827;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Download Tax Invoice</button>
          <button type="button" id="bt-inv-print" style="padding:8px 16px;border-radius:8px;border:none;background:#E10600;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">Print / Save PDF</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#bt-inv-close").onclick = () => {
      modal.style.display = "none";
    };
    modal.querySelector("#bt-inv-print").onclick = () => window.print();
    return modal;
  }

  function openInvoiceModal(order) {
    if (!order) return;
    const adminModal = document.getElementById("invoice-modal");
    const adminBody = document.getElementById("invoice-body");
    if (adminModal && adminBody) {
      adminBody.innerHTML = buildInvoiceBodyHtml(order);
      window.__btCurrentInvoiceOrder = order;
      adminModal.classList.remove("hidden");
      return;
    }

    const modal = ensureStorefrontInvoiceModal();
    modal.querySelector("#bt-invoice-body").innerHTML = buildInvoiceBodyHtml(order);
    modal.querySelector("#bt-inv-dl").onclick = () => downloadInvoiceFile(order);
    modal.style.display = "flex";
  }

  function openInvoiceByOrderId(orderId) {
    try {
      const orders = JSON.parse(localStorage.getItem("bigtoy_orders") || "[]");
      const order = orders.find((o) => o.id === orderId);
      if (order) openInvoiceModal(order);
    } catch (e) {}
  }

  function downloadInvoiceByOrderId(orderId) {
    try {
      const orders = JSON.parse(localStorage.getItem("bigtoy_orders") || "[]");
      const order = orders.find((o) => o.id === orderId);
      if (order) downloadInvoiceFile(order);
    } catch (e) {}
  }

  window.BIGtoyInvoice = {
    DEFAULT_GSTIN,
    GST_SETTINGS_KEY,
    DEFAULT_GST_SETTINGS,
    getGstSettings,
    getInvoiceSettings: getGstSettings,
    buildInvoiceBodyHtml,
    buildStandaloneDocumentHtml,
    downloadInvoiceFile,
    openInvoiceModal,
    openInvoiceByOrderId,
    downloadInvoiceByOrderId,
  };
})();
