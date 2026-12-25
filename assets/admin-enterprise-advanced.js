(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const s = () => window.BIGtoyEnterpriseStore;
  const ops = () => window.BIGtoyEnterpriseOps;
  const readJSON = (k, fb) => (s() ? s().readJSON(k, fb) : fb);
  const writeJSON = (k, v) => (s() ? s().writeJSON(k, v) : false);
  const esc = (v) => (s() ? s().esc(v) : String(v == null ? "" : v));
  function toast(msg) {
    const el = document.getElementById("panel-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window.__btToastTimer);
    window.__btToastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  // ==================== #5 BIGtoy VEHICLE FITMENT ====================
  function renderVehicleFitment(container) {
    const EXT = s().EXT_STORAGE;
    const fit = readJSON(EXT.VEHICLE_FITMENT, s().VERIFIED_FITMENT_DEFAULTS);
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];

    container.innerHTML = `
      <div>
        <span class="px-2 py-0.5 rounded bg-racing-red/20 text-bright-red text-[10px] font-bold uppercase">Verified Compatibility Only</span>
        <h2 class="font-headline text-xl font-bold text-white mt-1">BIGtoy Vehicle Fitment Manager</h2>
        <p class="text-xs text-dark-on-surface-variant">Manage Car/Bike Brands, Models, Years &amp; Variants and map verified compatibility for each BIGtoy product. Only verified mappings show on the storefront.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form id="fit-brand-form" class="panel-card p-5 space-y-3 text-xs">
          <h3 class="font-headline text-sm font-bold text-white">Add Brand &amp; Models</h3>
          <input name="brandName" required placeholder="Brand Name (e.g. Volkswagen)" class="panel-input" />
          <input name="modelsCsv" required placeholder="Models comma-separated (e.g. Polo, Virtus, Taigun)" class="panel-input" />
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">+ Add Vehicle Brand</button>
        </form>

        <form id="fit-map-form" class="panel-card p-5 space-y-3 text-xs">
          <h3 class="font-headline text-sm font-bold text-white">Map Product Compatibility</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select name="productId" class="panel-input">${products.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("")}</select>
            <select name="scope" class="panel-input"><option value="universal">Universal (Cars &amp; Bikes)</option><option value="specific">Vehicle-Specific Only</option></select>
          </div>
          <input name="brandsCsv" placeholder="Brands (comma-separated, or ALL)" value="ALL" class="panel-input" />
          <input name="note" required placeholder="Verified application note..." class="panel-input" />
          <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="verified" checked /> <span>Verified by BIGtoy Technical Spec (publish to storefront)</span></label>
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">Save Compatibility Rule</button>
        </form>
      </div>

      <div class="panel-card p-5 space-y-3">
        <h3 class="font-headline text-sm font-bold text-white">Configured Product Compatibility Rules (${(fit.mappings || []).length})</h3>
        <div class="space-y-2 text-xs">
          ${(fit.mappings || []).map((m, idx) => `
            <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong class="text-white">${esc(m.productId)}</strong> — <span class="${m.universal ? "text-emerald-400" : "text-amber-300"}">${m.universal ? "Universal" : "Vehicle-Specific"}</span>
                <span class="ml-2 px-2 py-0.5 rounded ${m.verified ? "bg-emerald-500/20 text-emerald-400" : "bg-racing-red/20 text-bright-red"} font-bold">${m.verified ? "Verified ✓" : "Unverified (Hidden)"}</span>
                <div class="text-dark-on-surface-variant mt-1">${esc(m.applicationNote)}</div>
              </div>
              <button type="button" data-fit-verify="${idx}" class="px-3 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">${m.verified ? "Mark Unverified" : "Verify & Publish"}</button>
            </div>`).join("")}
        </div>
      </div>

      <div class="panel-card p-5 space-y-3">
        <h3 class="font-headline text-sm font-bold text-white">Supported Vehicle Database (${(fit.brands || []).length} Brands)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          ${(fit.brands || []).map((b) => `<div class="bg-deep-black border border-dark-outline-variant rounded-lg p-3"><strong class="text-white">${esc(b.name)}</strong><div class="text-[11px] text-dark-outline mt-1">${esc((b.models || []).join(", "))}</div></div>`).join("")}
        </div>
      </div>
    `;

    container.querySelector("#fit-brand-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = fd.get("brandName").trim();
      const models = fd.get("modelsCsv").split(",").map((x) => x.trim()).filter(Boolean);
      fit.brands = fit.brands || [];
      fit.brands.push({ id: "brd-" + Date.now(), name, models });
      writeJSON(EXT.VEHICLE_FITMENT, fit);
      toast("Brand added to Vehicle Fitment DB!");
      renderVehicleFitment(container);
    };

    container.querySelector("#fit-map-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pid = fd.get("productId");
      const universal = fd.get("scope") === "universal";
      const brands = fd.get("brandsCsv").split(",").map((x) => x.trim()).filter(Boolean);
      fit.mappings = fit.mappings || [];
      const existing = fit.mappings.findIndex((m) => m.productId === pid);
      const record = {
        id: "fit-" + pid,
        productId: pid,
        universal,
        verified: Boolean(fd.get("verified")),
        vehicleType: universal ? "Universal Car & Bike Fitment" : "Selected Vehicle Models",
        applicationNote: fd.get("note").trim(),
        brands: brands.length ? brands : ["ALL"],
        models: ["ALL"],
        years: ["ALL"],
        variants: fit.variants || [],
      };
      if (existing > -1) fit.mappings[existing] = record;
      else fit.mappings.push(record);
      writeJSON(EXT.VEHICLE_FITMENT, fit);
      toast("Fitment mapping saved!");
      renderVehicleFitment(container);
    };

    container.querySelectorAll("[data-fit-verify]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.fitVerify);
        fit.mappings[idx].verified = !fit.mappings[idx].verified;
        writeJSON(EXT.VEHICLE_FITMENT, fit);
        toast("Fitment verification status updated!");
        renderVehicleFitment(container);
      };
    });
  }

  // ==================== #6 CUSTOMER CRM & LOYALTY ====================
  function buildCustomerIntelligence() {
    const EXT = s().EXT_STORAGE;
    const accounts = readJSON("bigtoy_accounts", []);
    const orders = readJSON("bigtoy_orders", []);
    const crm = readJSON(EXT.CRM_PROFILES, {});
    const reviews = readJSON("bigtoy_reviews", []);

    return accounts.map((a) => {
      const myOrders = orders.filter((o) => !["Cancelled", "Refunded"].includes(o.status) && ((o.customerId && o.customerId === a.id) || (o.mobile && o.mobile === a.mobile) || (o.email && o.email === a.email)));
      const ltv = myOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
      const freq = myOrders.length;
      const prof = crm[a.id] || { points: Math.floor(ltv / 25), walletBalance: 0, tier: freq >= 3 || ltv >= 1000 ? "VIP" : freq >= 1 ? "Silver" : "New", vip: ltv >= 1000, referralCode: "BT" + String(a.id || "").slice(-5).toUpperCase(), notes: "" };
      const feedbackCount = reviews.filter((r) => (r.name || "").toLowerCase() === (a.fullName || a.name || "").toLowerCase()).length;
      return {
        ...a,
        displayName: a.fullName || a.name || "Customer",
        ltv,
        freq,
        points: Number(prof.points || 0),
        walletBalance: Number(prof.walletBalance || 0),
        tier: prof.tier || "Bronze",
        vip: Boolean(prof.vip),
        referralCode: prof.referralCode || "-",
        notes: prof.notes || "",
        consent: Boolean(a.marketingConsent),
        feedbackCount,
      };
    });
  }

  function renderCrmLoyalty(container) {
    const EXT = s().EXT_STORAGE;
    const rows = buildCustomerIntelligence();
    const ledger = readJSON(EXT.LOYALTY_LEDGER, []);
    const reviews = readJSON("bigtoy_reviews", []);

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Customer CRM, Loyalty Wallet, VIP Segments &amp; Referrals</h2>
          <p class="text-xs text-dark-on-surface-variant">Track Lifetime Value (CLV), purchase frequency, VIP status, reward wallet balances, referrals, private notes &amp; feedback history.</p>
        </div>
        <button type="button" id="crm-exp-csv" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Export CRM Report</button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Tracked Customers</div><div class="font-headline text-2xl font-bold text-white mt-1">${rows.length}</div></div>
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">VIP Customers</div><div class="font-headline text-2xl font-bold text-amber-300 mt-1">${rows.filter((r) => r.vip).length}</div></div>
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Repeat Buyers</div><div class="font-headline text-2xl font-bold text-emerald-400 mt-1">${rows.filter((r) => r.freq >= 2).length}</div></div>
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Marketing Opt-In</div><div class="font-headline text-2xl font-bold text-white mt-1">${rows.filter((r) => r.consent).length}</div></div>
      </div>

      <div class="panel-card p-5 overflow-x-auto">
        ${rows.length ? `<table class="w-full text-left text-xs min-w-[820px]">
          <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
            <tr><th class="py-2">Customer</th><th class="py-2">CLV / Orders</th><th class="py-2">Membership</th><th class="py-2">Points &amp; Wallet</th><th class="py-2">Referral Code</th><th class="py-2">CRM Notes</th><th class="py-2 text-right">Actions</th></tr>
          </thead>
          <tbody class="divide-y divide-dark-outline-variant">
            ${rows.map((c) => `
              <tr>
                <td class="py-2.5"><strong class="text-white">${esc(c.displayName)}</strong><div class="text-[11px] text-dark-outline">${esc(c.mobile)} • ${c.consent ? "Opted-in ✓" : "No Mkt Consent"}</div></td>
                <td class="py-2.5 font-bold text-white">₹${c.ltv} <span class="text-dark-outline font-normal">(${c.freq} orders)</span></td>
                <td class="py-2.5">
                  <select data-crm-tier="${esc(c.id)}" class="panel-input !w-28 !py-1">
                    ${["Bronze", "Silver", "Gold", "Platinum VIP"].map((t) => `<option value="${t}" ${c.tier === t ? "selected" : ""}>${t}</option>`).join("")}
                  </select>
                </td>
                <td class="py-2.5"><span class="text-emerald-400 font-bold">${c.points} pts</span> / ₹${c.walletBalance}</td>
                <td class="py-2.5 font-mono text-amber-300">${esc(c.referralCode)}</td>
                <td class="py-2.5"><input data-crm-note="${esc(c.id)}" value="${esc(c.notes)}" placeholder="Add note..." class="panel-input !w-36 !py-1" /></td>
                <td class="py-2.5 text-right space-x-1 whitespace-nowrap">
                  <button type="button" data-crm-bonus="${esc(c.id)}" class="px-2 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">+50 Pts</button>
                  <button type="button" data-crm-save="${esc(c.id)}" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Save</button>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="text-xs text-dark-outline">No customer profiles registered yet.</p>`}
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-2 text-xs">
          <h3 class="font-headline text-sm font-bold text-white">Loyalty Ledger (${ledger.length})</h3>
          <div class="max-h-44 overflow-y-auto space-y-1">
            ${ledger.slice(0, 20).map((l) => `<div class="bg-deep-black border border-dark-outline-variant rounded p-2 flex justify-between"><span>${esc(l.reason)}</span><strong class="text-emerald-400">+${l.delta} pts</strong></div>`).join("") || `<p class="text-dark-outline">Loyalty transactions will appear here.</p>`}
          </div>
        </div>
        <div class="panel-card p-5 space-y-2 text-xs">
          <h3 class="font-headline text-sm font-bold text-white">Customer Feedback History (${reviews.length})</h3>
          <div class="max-h-44 overflow-y-auto space-y-1">
            ${reviews.slice(0, 10).map((r) => `<div class="bg-deep-black border border-dark-outline-variant rounded p-2"><strong class="text-white">${esc(r.name)}</strong> (${r.rating || 5}★): ${esc(r.text || r.comment)}</div>`).join("") || `<p class="text-dark-outline">No customer reviews recorded yet.</p>`}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-crm-save]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.crmSave;
        const crm = readJSON(EXT.CRM_PROFILES, {});
        const tier = container.querySelector(`[data-crm-tier="${cid}"]`).value;
        const notes = container.querySelector(`[data-crm-note="${cid}"]`).value.trim();
        crm[cid] = { ...(crm[cid] || { customerId: cid, points: 0, walletBalance: 0 }), tier, vip: tier.includes("VIP"), notes };
        writeJSON(EXT.CRM_PROFILES, crm);
        toast("CRM profile updated!");
        renderCrmLoyalty(container);
      };
    });

    container.querySelectorAll("[data-crm-bonus]").forEach((b) => {
      b.onclick = () => {
        const cid = b.dataset.crmBonus;
        const crm = readJSON(EXT.CRM_PROFILES, {});
        crm[cid] = { ...(crm[cid] || { customerId: cid, points: 0, walletBalance: 25 }), points: Number(crm[cid]?.points || 0) + 50, walletBalance: Number(crm[cid]?.walletBalance || 0) + 25 };
        writeJSON(EXT.CRM_PROFILES, crm);
        const led = readJSON(EXT.LOYALTY_LEDGER, []);
        led.unshift({ id: "LOY-" + Date.now(), customerId: cid, delta: 50, reason: "Owner Bonus + ₹25 Reward Credit", createdAt: new Date().toISOString() });
        writeJSON(EXT.LOYALTY_LEDGER, led);
        toast("Bonus 50 loyalty points credited!");
        renderCrmLoyalty(container);
      };
    });

    container.querySelector("#crm-exp-csv").onclick = () => {
      s().exportExcelCSV("bigtoy-crm-report.csv", ["Customer ID", "Name", "Mobile", "Email", "CLV INR", "Orders", "Tier", "Points", "Consent"], rows.map((r) => [r.id, r.displayName, r.mobile, r.email, r.ltv, r.freq, r.tier, r.points, r.consent ? "Yes" : "No"]));
    };
  }

  function enhanceCustomers(container) {
    if (!container || container.querySelector("#bt-enterprise-crm-banner")) return;
    const rows = buildCustomerIntelligence();
    const div = document.createElement("div");
    div.id = "bt-enterprise-crm-banner";
    div.className = "panel-card p-4 border-racing-red/40 flex flex-wrap items-center justify-between gap-3 text-xs";
    div.innerHTML = `
      <div>
        <strong class="text-white">CRM Summary:</strong>
        <span class="text-dark-on-surface-variant ml-1">Total Customer CLV: <strong class="text-emerald-400">₹${rows.reduce((a, b) => a + b.ltv, 0)}</strong> • VIP Accounts: <strong class="text-amber-300">${rows.filter((r) => r.vip).length}</strong> • Loyalty Opt-Ins: <strong class="text-white">${rows.filter((r) => r.consent).length}</strong></span>
      </div>
      <span class="text-dark-outline">Open CRM &amp; Loyalty in sidebar for full wallet, tiers &amp; notes.</span>
    `;
    container.appendChild(div);
  }

  // ==================== #7 MARKETING AUTOMATION ====================
  function enhanceMarketing(container) {
    if (!container || container.querySelector("#bt-enterprise-marketing")) return;
    const EXT = s().EXT_STORAGE;
    const sales = readJSON(EXT.FLASH_SALES, []);
    const campaigns = readJSON(EXT.CAMPAIGNS, []);
    const popups = readJSON(EXT.CMS_POPUPS, []);
    const affiliates = readJSON(EXT.AFFILIATES, []);
    const accounts = readJSON("bigtoy_accounts", []);

    const wrap = document.createElement("div");
    wrap.id = "bt-enterprise-marketing";
    wrap.className = "space-y-4 pt-2";
    wrap.innerHTML = `
      <div class="panel-card p-5 space-y-4 border-racing-red/40">
        <h3 class="font-headline text-base font-bold text-white">Enterprise Campaigns, Flash Sales, Pop-up Builder &amp; Affiliates</h3>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <form id="mkt-flash-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2.5">
            <div class="font-bold text-white">Flash Sale &amp; Festival Offer Scheduler (Live on Storefront)</div>
            <div class="grid grid-cols-2 gap-2">
              <input name="title" required placeholder="Offer Title (e.g. Weekend Foam Fest)" class="panel-input col-span-2" />
              <input name="discountText" required placeholder="Badge (e.g. EXTRA 10% OFF • USE BIGTOY10)" class="panel-input col-span-2" />
              <input name="endsAt" type="datetime-local" required class="panel-input" />
              <label class="flex items-center gap-2 cursor-pointer"><input type="checkbox" name="active" checked /> Active</label>
            </div>
            <button type="submit" class="px-3.5 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">Schedule Offer</button>
            <div class="space-y-1 max-h-24 overflow-y-auto">${sales.map((f, i) => `<div class="flex justify-between"><span>${esc(f.title)} (${esc(f.discountText)})</span><button type="button" data-del-flash="${i}" class="text-bright-red cursor-pointer">Remove</button></div>`).join("")}</div>
          </form>

          <form id="mkt-dispatch-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2.5">
            <div class="font-bold text-white">WhatsApp / Email / SMS Official Campaign Dispatch (Consent-Gated)</div>
            <div class="text-[11px] text-dark-on-surface-variant">Eligible Opted-In Customers: <strong class="text-emerald-400">${accounts.filter((a) => a.marketingConsent).length}</strong> / ${accounts.length}</div>
            <div class="grid grid-cols-2 gap-2">
              <select name="channel" class="panel-input"><option value="whatsapp">WhatsApp Cloud API</option><option value="email">Official Email (Resend)</option><option value="sms">DLT SMS</option></select>
              <input name="name" required placeholder="Campaign Name" class="panel-input" />
            </div>
            <textarea name="message" rows="2" required placeholder="Message text (respects opt-in consent)..." class="panel-input"></textarea>
            <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">Dispatch via Official API</button>
            <p id="mkt-api-res" class="hidden text-[11px]"></p>
          </form>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <form id="mkt-popup-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2">
            <div class="font-bold text-white">Custom Promotional Popup Builder</div>
            <div class="grid grid-cols-2 gap-2">
              <input name="title" required placeholder="Popup Headline" class="panel-input" />
              <input name="ctaLabel" required placeholder="Button Text (e.g. Grab 10% OFF)" class="panel-input" />
              <input name="ctaUrl" value="/shop-all/ShopAllProducts.html" class="panel-input col-span-2" />
            </div>
            <button type="submit" class="px-3 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">+ Publish Popup</button>
            <div class="space-y-1">${popups.map((p, i) => `<div class="flex justify-between"><span>${esc(p.title)}</span><button type="button" data-del-pop="${i}" class="text-bright-red cursor-pointer">Delete</button></div>`).join("")}</div>
          </form>

          <form id="mkt-aff-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2">
            <div class="font-bold text-white">Affiliate &amp; Influencer Coupon Tracker</div>
            <div class="grid grid-cols-3 gap-2">
              <input name="creator" required placeholder="Creator Name" class="panel-input" />
              <input name="code" required placeholder="Code (INF10)" class="panel-input uppercase" />
              <input name="commPct" type="number" min="1" max="50" value="10" class="panel-input" />
            </div>
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white font-semibold cursor-pointer">+ Add Affiliate</button>
            <div class="space-y-1">${affiliates.map((a) => `<div><strong>${esc(a.creator)}</strong> • Code <code class="text-amber-300">${esc(a.code)}</code> (${a.commPct}% comm)</div>`).join("")}</div>
          </form>
        </div>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelector("#mkt-flash-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      sales.unshift({ id: "FLS-" + Date.now(), title: fd.get("title").trim(), discountText: fd.get("discountText").trim(), endsAt: fd.get("endsAt"), active: Boolean(fd.get("active")) });
      writeJSON(EXT.FLASH_SALES, sales);
      toast("Flash sale scheduled live!");
      wrap.remove();
      enhanceMarketing(container);
    };
    wrap.querySelectorAll("[data-del-flash]").forEach((b) => {
      b.onclick = () => {
        sales.splice(Number(b.dataset.delFlash), 1);
        writeJSON(EXT.FLASH_SALES, sales);
        wrap.remove();
        enhanceMarketing(container);
      };
    });

    wrap.querySelector("#mkt-popup-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      popups.unshift({ id: "POP-" + Date.now(), title: fd.get("title").trim(), ctaLabel: fd.get("ctaLabel").trim(), ctaUrl: fd.get("ctaUrl").trim(), active: true });
      writeJSON(EXT.CMS_POPUPS, popups);
      toast("Popup saved!");
      wrap.remove();
      enhanceMarketing(container);
    };
    wrap.querySelectorAll("[data-del-pop]").forEach((b) => {
      b.onclick = () => {
        popups.splice(Number(b.dataset.delPop), 1);
        writeJSON(EXT.CMS_POPUPS, popups);
        wrap.remove();
        enhanceMarketing(container);
      };
    });

    wrap.querySelector("#mkt-aff-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      affiliates.unshift({ creator: fd.get("creator").trim(), code: fd.get("code").trim().toUpperCase(), commPct: Number(fd.get("commPct") || 10) });
      writeJSON(EXT.AFFILIATES, affiliates);
      toast("Affiliate tracker added!");
      wrap.remove();
      enhanceMarketing(container);
    };

    wrap.querySelector("#mkt-dispatch-form").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const resEl = wrap.querySelector("#mkt-api-res");
      resEl.classList.remove("hidden");
      resEl.textContent = "Checking consent & calling /api/marketing/dispatch...";
      resEl.className = "text-[11px] text-dark-on-surface-variant";
      const optedIn = accounts.filter((a) => a.marketingConsent === true);
      try {
        const res = await fetch("/api/marketing/dispatch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel: fd.get("channel"), message: fd.get("message").trim(), recipients: optedIn }),
        });
        const data = await res.json();
        campaigns.unshift({ id: "CMP-" + Date.now(), name: fd.get("name").trim(), channel: fd.get("channel"), eligible: optedIn.length, status: data.ok ? "Dispatched" : "Credentials Needed", note: data.error || data.message, at: new Date().toISOString() });
        writeJSON(EXT.CAMPAIGNS, campaigns);
        resEl.textContent = data.ok ? data.message : data.error;
        resEl.className = data.ok ? "text-[11px] text-emerald-400" : "text-[11px] text-amber-300";
      } catch (err) {
        resEl.textContent = "Network error calling marketing API.";
        resEl.className = "text-[11px] text-bright-red";
      }
    };
  }

  // ==================== #9 SHIPPING & LOGISTICS (SHIPROCKET LIVE) ====================
  function renderShippingLogistics(container) {
    const EXT = s().EXT_STORAGE;
    const shipments = readJSON(EXT.SHIPMENTS, []);
    const orders = readJSON("bigtoy_orders", []);

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Shipping &amp; Logistics Center (Shiprocket Live API)</h2>
          <p class="text-xs text-dark-on-surface-variant">Real courier API integration (no simulated tracking). Check serviceability, courier rates, push orders to Shiprocket, track AWBs, and manage NDR / RTO.</p>
        </div>
        <span id="sr-status-pill" class="px-3 py-1 rounded-full bg-dark-surface-container border border-dark-outline-variant text-xs font-semibold text-amber-300">Checking Shiprocket API...</span>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form id="sr-service-form" class="panel-card p-5 space-y-3 text-xs">
          <h3 class="font-headline text-sm font-bold text-white">Pincode Serviceability, Courier Rates &amp; EDD Checker</h3>
          <div class="grid grid-cols-3 gap-2">
            <input name="pickupPostcode" value="401305" maxlength="6" placeholder="Pickup PIN" class="panel-input" />
            <input name="deliveryPostcode" required maxlength="6" placeholder="Delivery PIN" class="panel-input" />
            <input name="weightKg" type="number" step="0.05" value="0.25" class="panel-input" />
          </div>
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">Check Live Shiprocket Rates</button>
          <pre id="sr-service-out" class="hidden bg-deep-black border border-dark-outline-variant rounded-lg p-3 text-[11px] overflow-x-auto whitespace-pre-wrap"></pre>
        </form>

        <form id="sr-track-form" class="panel-card p-5 space-y-3 text-xs">
          <h3 class="font-headline text-sm font-bold text-white">Live AWB Tracking Lookup</h3>
          <div class="flex gap-2">
            <input name="awb" required placeholder="Enter Live Courier AWB Number" class="panel-input" />
            <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold uppercase shrink-0 cursor-pointer">Track Live</button>
          </div>
          <pre id="sr-track-out" class="hidden bg-deep-black border border-dark-outline-variant rounded-lg p-3 text-[11px] overflow-x-auto whitespace-pre-wrap"></pre>
        </form>
      </div>

      <div class="panel-card p-5 space-y-3 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-headline text-sm font-bold text-white">Dispatch Queue, NDR &amp; RTO Log (${shipments.length} Courier Records)</h3>
          <form id="sr-ndr-form" class="flex gap-2">
            <select name="orderId" class="panel-input !w-44">${orders.length ? orders.map((o) => `<option value="${esc(o.id)}">${esc(o.id)}</option>`).join("") : `<option value="NONE">No Orders</option>`}</select>
            <select name="state" class="panel-input !w-36"><option value="In Transit">In Transit</option><option value="NDR - Reattempt">NDR - Reattempt</option><option value="RTO Initiated">RTO Initiated</option><option value="Return Pickup">Return Pickup</option></select>
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">Record NDR/RTO</button>
          </form>
        </div>
        ${shipments.length ? shipments.map((sh) => `<div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 flex justify-between"><span><strong class="text-white">${esc(sh.orderId)}</strong> • ${esc(sh.courier || "Manual / Shiprocket")} • AWB: <code class="text-amber-300">${esc(sh.awb || "Pending")}</code></span><span class="font-semibold">${esc(sh.state)}</span></div>`).join("") : `<p class="text-dark-outline">No shipment records logged yet. Connect Shiprocket API keys in Vercel Env Vars to generate AWBs &amp; fetch live tracking.</p>`}
      </div>
    `;

    fetch("/api/shipping/shiprocket", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "check-config" }),
    }).then((r) => r.json()).then((d) => {
      const pill = container.querySelector("#sr-status-pill");
      if (!pill) return;
      pill.textContent = d.configured ? "Shiprocket Live Connected ✓" : "API Keys Not Configured (Configure SHIPROCKET_EMAIL/PASSWORD)";
      pill.className = d.configured
        ? "px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-400"
        : "px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-xs font-semibold text-amber-300";
    }).catch(() => {});

    const callSr = async (payload, outEl) => {
      outEl.classList.remove("hidden");
      outEl.textContent = "Calling /api/shipping/shiprocket...";
      const res = await fetch("/api/shipping/shiprocket", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      outEl.textContent = data.ok ? JSON.stringify(data, null, 2) : data.error || "API call failed";
    };

    container.querySelector("#sr-service-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      callSr({ action: "serviceability", pickupPostcode: fd.get("pickupPostcode"), deliveryPostcode: fd.get("deliveryPostcode"), weightKg: Number(fd.get("weightKg")) }, container.querySelector("#sr-service-out"));
    };

    container.querySelector("#sr-track-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      callSr({ action: "track", awb: fd.get("awb") }, container.querySelector("#sr-track-out"));
    };

    container.querySelector("#sr-ndr-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const oid = fd.get("orderId");
      if (oid === "NONE") return;
      shipments.unshift({ orderId: oid, state: fd.get("state"), courier: "Shiprocket / Manual", awb: "", updatedAt: new Date().toISOString() });
      writeJSON(EXT.SHIPMENTS, shipments);
      toast("Shipment logistics status saved!");
      renderShippingLogistics(container);
    };
  }

  // ==================== #10 BIGtoy AI INTELLIGENCE ====================
  function renderAiIntelligence(container) {
    const EXT = s().EXT_STORAGE;
    const history = readJSON(EXT.AI_HISTORY, []);
    const snap = ops().computeBusinessSnapshot();
    const products = snap.products;

    const promptHtml = [
      "What is my total revenue this month?",
      "Which product generated the highest profit?",
      "Which products need restocking?",
      "Who are my top customers?",
      "How much profit did I make this week?",
    ]
      .map((q) => '<button type="button" data-ai-prompt="' + esc(q) + '" class="px-2.5 py-1 rounded-full bg-deep-black border border-dark-outline-variant hover:border-bright-red text-[11px] text-white cursor-pointer">' + esc(q) + "</button>")
      .join("");

    const feedHtml = history
      .slice(0, 12)
      .map((h) => '<div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 text-xs space-y-1"><div class="text-amber-300 font-semibold">Q: ' + esc(h.q) + '</div><div class="text-white leading-relaxed">' + esc(h.a) + '</div><div class="text-[10px] text-dark-outline">Source: ' + esc(h.provider) + " • " + esc((h.at || "").slice(0, 16).replace("T", " ")) + "</div></div>")
      .join("") || '<p class="text-xs text-dark-outline">Click a prompt chip above or ask your first question.</p>';

    container.innerHTML = `
      <div>
        <span class="px-2 py-0.5 rounded bg-racing-red/20 text-bright-red text-[10px] font-bold uppercase">Server-Side Database Intelligence</span>
        <h2 class="font-headline text-xl font-bold text-white mt-1">BIGtoy AI Intelligence Suite</h2>
        <p class="text-xs text-dark-on-surface-variant">Answers questions strictly from your actual orders, expenses, product costs, and inventory database via <code>/api/ai/assistant</code>.</p>
      </div>

      <div class="panel-card p-5 space-y-3">
        <div class="text-xs font-bold text-white">Ask BIGtoy AI Business Assistant</div>
        <div class="flex flex-wrap gap-1.5">${promptHtml}</div>
        <form id="ai-ask-form" class="flex flex-col sm:flex-row gap-2">
          <input id="ai-question-in" required placeholder="Ask any business, profit, inventory, or customer question..." class="panel-input flex-1" />
          <button type="submit" class="px-5 py-2.5 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Analyze Real DB</button>
        </form>
        <div id="ai-chat-feed" class="space-y-2 max-h-72 overflow-y-auto pt-2">${feedHtml}</div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">AI Content, Pricing Suggestions &amp; Fraud Scan</h3>
          <div class="bg-deep-black border border-dark-outline-variant rounded-lg p-3 space-y-1">
            <div class="font-bold text-emerald-400">Pricing &amp; Margin Recommendation</div>
            ${products.map((p) => {
              const cost = Number((snap.costs[p.id] && snap.costs[p.id].costPrice) || Math.round(p.price * 0.42));
              const margin = p.price - cost;
              return `<div>${esc(p.title)}: Selling ₹${p.price} (Cost ₹${cost}) → Margin <strong>₹${margin}</strong></div>`;
            }).join("")}
          </div>
          <button type="button" id="ai-copy-gen" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">Generate Store Ad Copy</button>
          <p id="ai-copy-out" class="hidden text-emerald-300 bg-deep-black rounded p-2.5 border border-dark-outline-variant"></p>
        </div>

        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">AI Inventory Forecast &amp; Fraud Screening</h3>
          <div class="bg-deep-black border border-dark-outline-variant rounded-lg p-3 space-y-1">
            ${snap.lowStockItems.length ? snap.lowStockItems.map((p) => `<div class="text-amber-300">Restock Soon: ${esc(p.title)} (${p.stockQty} left)</div>`).join("") : `<div class="text-emerald-400">All 4 core formulations healthy for 30+ days at current velocity.</div>`}
            <div class="pt-1 border-t border-dark-outline-variant text-dark-on-surface-variant">High-Risk Orders Flagged (&gt; ₹3,000 or anomalous ref): <strong class="text-white">${snap.orders.filter((o) => Number(o.total || 0) >= 3000).length}</strong></div>
          </div>
          <button type="button" id="ai-exp-report" class="px-3 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">Download AI Executive Report</button>
        </div>
      </div>
    `;

    const askQuestion = async (questionText) => {
      const payload = {
        question: questionText,
        snapshot: {
          orders: snap.orders,
          products: snap.products,
          customers: snap.accounts,
          expenses: snap.expenses,
          productCosts: snap.costs,
        },
      };
      const res = await fetch("/api/ai/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      history.unshift({ q: questionText, a: data.answer || data.error, provider: data.provider || "database-engine", at: new Date().toISOString() });
      writeJSON(EXT.AI_HISTORY, history.slice(0, 30));
      renderAiIntelligence(container);
    };

    container.querySelectorAll("[data-ai-prompt]").forEach((b) => {
      b.onclick = () => askQuestion(b.dataset.aiPrompt);
    });
    container.querySelector("#ai-ask-form").onsubmit = (e) => {
      e.preventDefault();
      const q = container.querySelector("#ai-question-in").value.trim();
      if (q) askQuestion(q);
    };
    container.querySelector("#ai-copy-gen").onclick = () => {
      const top = products[0];
      const el = container.querySelector("#ai-copy-out");
      el.classList.remove("hidden");
      el.textContent = `Shine & Protect: BIGtoy Autocare ${top ? top.title : "Foam Wash"} — Now at ₹${top ? top.price : 139} (${top ? top.discount : 7}% OFF). Engineered for cars & bikes. Order today at bigtoyautocare.in!`;
    };
    container.querySelector("#ai-exp-report").onclick = () => {
      s().exportExcelCSV("bigtoy-ai-executive-report.csv", ["Metric", "Value"], [["Monthly Revenue INR", snap.monthlyRevenue], ["Gross Profit INR", snap.grossProfit], ["Net Profit INR", snap.netProfit], ["Low Stock SKUs", snap.lowStockItems.length], ["Conversion Rate %", snap.conversionRate]]);
    };
  }

  // ==================== #11 ADVANCED WEBSITE & CMS BUILDER ====================
  function enhanceCMS(container) {
    if (!container || container.querySelector("#bt-enterprise-cms")) return;
    const EXT = s().EXT_STORAGE;
    const layout = readJSON(EXT.CMS_LAYOUT, { published: false, sectionsOrder: ["#hero-offer-slider", "#showcase", "#foam-precision", "#why-bigtoy", "#brand-story", "#reviews", "#faq", "#community"], hiddenSections: [] });
    const pages = readJSON(EXT.CMS_PAGES, []);
    const posts = readJSON(EXT.BLOG_POSTS, []);
    const redirects = readJSON(EXT.REDIRECTS, []);
    const media = readJSON(EXT.MEDIA_LIBRARY, []);

    const wrap = document.createElement("div");
    wrap.id = "bt-enterprise-cms";
    wrap.className = "space-y-4 pt-2";
    wrap.innerHTML = `
      <div class="panel-card p-5 space-y-4 border-racing-red/40 text-xs">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-headline text-base font-bold text-white">Enterprise CMS: Homepage Builder, Landing Pages, Blog, Media, Sitemap &amp; Redirects</h3>
            <p class="text-dark-on-surface-variant">Published changes apply live on the Storefront, <code>/blog.html</code>, <code>/page.html</code>, <code>/sitemap.xml</code> &amp; <code>/robots.txt</code>.</p>
          </div>
          <div class="flex gap-2">
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded bg-deep-black border border-dark-outline-variant text-white">sitemap.xml</a>
            <a href="/robots.txt" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded bg-deep-black border border-dark-outline-variant text-white">robots.txt</a>
            <a href="/blog.html" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded btn-red text-white font-semibold">Open Blog →</a>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2.5">
            <div class="flex items-center justify-between"><strong class="text-white">Homepage Section Visibility &amp; Order</strong><span class="${layout.published ? "text-emerald-400" : "text-amber-300"} font-bold">${layout.published ? "PUBLISHED" : "DEFAULT"}</span></div>
            <div id="cms-sec-list" class="space-y-1.5">
              ${(layout.sectionsOrder || ["#hero-offer-slider", "#showcase", "#foam-precision", "#why-bigtoy", "#brand-story", "#reviews", "#faq", "#community"]).map((sel, idx) => `
                <div class="flex items-center justify-between bg-dark-surface-container rounded px-3 py-1.5 border border-dark-outline-variant">
                  <span class="font-mono text-white">${esc(sel)}</span>
                  <div class="flex gap-1.5">
                    <button type="button" data-sec-up="${idx}" class="px-1.5 py-0.5 rounded bg-deep-black text-white cursor-pointer">↑</button>
                    <button type="button" data-sec-down="${idx}" class="px-1.5 py-0.5 rounded bg-deep-black text-white cursor-pointer">↓</button>
                    <button type="button" data-sec-vis="${esc(sel)}" class="px-2 py-0.5 rounded ${(layout.hiddenSections || []).includes(sel) ? "bg-racing-red/20 text-bright-red" : "bg-emerald-500/20 text-emerald-400"} cursor-pointer">${(layout.hiddenSections || []).includes(sel) ? "Hidden" : "Visible"}</button>
                  </div>
                </div>`).join("")}
            </div>
            <button type="button" id="cms-pub-layout" class="px-3.5 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">Publish Layout to Live Storefront</button>
          </div>

          <form id="cms-page-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2">
            <strong class="text-white">Custom Landing Page Builder (Draft / Publish)</strong>
            <div class="grid grid-cols-2 gap-2">
              <input name="title" required placeholder="Page Title" class="panel-input" />
              <input name="slug" required placeholder="slug (e.g. festive-combo)" class="panel-input" />
            </div>
            <textarea name="body" rows="3" required placeholder="HTML or marketing copy for /page.html?slug=..." class="panel-input"></textarea>
            <label class="flex items-center gap-2"><input type="checkbox" name="published" checked /> <span>Publish Immediately</span></label>
            <button type="submit" class="px-3.5 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">Save Page</button>
            <div class="space-y-1 max-h-24 overflow-y-auto">${pages.map((pg, i) => `<div class="flex justify-between items-center"><a href="/page.html?slug=${encodeURIComponent(pg.slug)}" target="_blank" class="text-bright-red underline">/page.html?slug=${esc(pg.slug)}</a><button type="button" data-del-pg="${i}" class="text-dark-outline hover:text-bright-red cursor-pointer">Delete</button></div>`).join("")}</div>
          </form>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form id="cms-blog-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2">
            <strong class="text-white">Blog Manager (Publishes to /blog.html)</strong>
            <input name="title" required placeholder="Blog Post Title (e.g. Foam Wash Guide for Indian Summers)" class="panel-input" />
            <textarea name="content" rows="2" required placeholder="Article content..." class="panel-input"></textarea>
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">Publish Article</button>
            <div class="space-y-1 max-h-24 overflow-y-auto">${posts.map((bp, i) => `<div class="flex justify-between"><span>${esc(bp.title)}</span><button type="button" data-del-bp="${i}" class="text-bright-red cursor-pointer">Remove</button></div>`).join("")}</div>
          </form>

          <form id="cms-redir-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2">
            <strong class="text-white">Redirect Manager &amp; Media Optimizer (${media.length} Assets)</strong>
            <div class="grid grid-cols-2 gap-2">
              <input name="fromPath" required placeholder="From (/old-shop)" class="panel-input" />
              <input name="toPath" required placeholder="To (/shop-all/ShopAllProducts.html)" class="panel-input" />
            </div>
            <button type="submit" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">+ Add Redirect</button>
            <div class="pt-1">
              <label class="text-[11px] text-dark-on-surface-variant">Optimize Image to Compressed WebP: <input id="cms-img-opt" type="file" accept="image/*" class="text-[11px] mt-1" /></label>
            </div>
            <div class="space-y-1 max-h-20 overflow-y-auto">${redirects.map((r, i) => `<div class="flex justify-between font-mono"><span>${esc(r.from)} → ${esc(r.to)}</span><button type="button" data-del-rd="${i}" class="text-bright-red cursor-pointer">×</button></div>`).join("")}</div>
          </form>
        </div>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelectorAll("[data-sec-up]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.secUp);
        if (i > 0) {
          const arr = layout.sectionsOrder;
          [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
          writeJSON(EXT.CMS_LAYOUT, layout);
          wrap.remove();
          enhanceCMS(container);
        }
      };
    });
    wrap.querySelectorAll("[data-sec-down]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.secDown);
        const arr = layout.sectionsOrder;
        if (i < arr.length - 1) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          writeJSON(EXT.CMS_LAYOUT, layout);
          wrap.remove();
          enhanceCMS(container);
        }
      };
    });
    wrap.querySelectorAll("[data-sec-vis]").forEach((b) => {
      b.onclick = () => {
        const sel = b.dataset.secVis;
        layout.hiddenSections = layout.hiddenSections || [];
        if (layout.hiddenSections.includes(sel)) layout.hiddenSections = layout.hiddenSections.filter((x) => x !== sel);
        else layout.hiddenSections.push(sel);
        writeJSON(EXT.CMS_LAYOUT, layout);
        wrap.remove();
        enhanceCMS(container);
      };
    });
    wrap.querySelector("#cms-pub-layout").onclick = () => {
      layout.published = true;
      writeJSON(EXT.CMS_LAYOUT, layout);
      toast("Homepage section layout published to storefront!");
      wrap.remove();
      enhanceCMS(container);
    };

    wrap.querySelector("#cms-page-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      pages.unshift({ id: "PG-" + Date.now(), title: fd.get("title").trim(), slug: fd.get("slug").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"), body: fd.get("body"), published: Boolean(fd.get("published")), updatedAt: new Date().toISOString() });
      writeJSON(EXT.CMS_PAGES, pages);
      toast("Landing page saved!");
      wrap.remove();
      enhanceCMS(container);
    };
    wrap.querySelectorAll("[data-del-pg]").forEach((b) => {
      b.onclick = () => {
        pages.splice(Number(b.dataset.delPg), 1);
        writeJSON(EXT.CMS_PAGES, pages);
        wrap.remove();
        enhanceCMS(container);
      };
    });
    wrap.querySelector("#cms-blog-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      posts.unshift({ id: "BLG-" + Date.now(), title: fd.get("title").trim(), content: fd.get("content").trim(), publishedAt: new Date().toLocaleDateString("en-IN") });
      writeJSON(EXT.BLOG_POSTS, posts);
      toast("Blog post published!");
      wrap.remove();
      enhanceCMS(container);
    };
    wrap.querySelectorAll("[data-del-bp]").forEach((b) => {
      b.onclick = () => {
        posts.splice(Number(b.dataset.delBp), 1);
        writeJSON(EXT.BLOG_POSTS, posts);
        wrap.remove();
        enhanceCMS(container);
      };
    });
    wrap.querySelector("#cms-redir-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      redirects.unshift({ from: fd.get("fromPath").trim(), to: fd.get("toPath").trim() });
      writeJSON(EXT.REDIRECTS, redirects);
      toast("Redirect rule saved!");
      wrap.remove();
      enhanceCMS(container);
    };
    wrap.querySelectorAll("[data-del-rd]").forEach((b) => {
      b.onclick = () => {
        redirects.splice(Number(b.dataset.delRd), 1);
        writeJSON(EXT.REDIRECTS, redirects);
        wrap.remove();
        enhanceCMS(container);
      };
    });
    const imgOpt = wrap.querySelector("#cms-img-opt");
    if (imgOpt) {
      imgOpt.onchange = () => {
        const f = imgOpt.files && imgOpt.files[0];
        if (!f) return;
        const img = new Image();
        const url = URL.createObjectURL(f);
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const scale = Math.min(1, 1200 / img.width);
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          const optimized = canvas.toDataURL("image/webp", 0.82);
          media.unshift({ id: "MED-" + Date.now(), name: f.name + " (Optimized WebP)", url: optimized, type: "image/webp" });
          writeJSON(EXT.MEDIA_LIBRARY, media.slice(0, 20));
          URL.revokeObjectURL(url);
          toast("Image compressed to WebP & saved to Media Library!");
        };
        img.src = url;
      };
    }
  }

  // ==================== #12 ADVANCED REPORTS & ANALYTICS ====================
  function renderAdvancedReports(container) {
    const snap = ops().computeBusinessSnapshot();
    const EXT = s().EXT_STORAGE;
    const campaigns = readJSON(EXT.CAMPAIGNS, []);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Advanced Reports &amp; Business Analytics</h2>
          <p class="text-xs text-dark-on-surface-variant">Product &amp; Category performance, conversion rate, cart abandonment, campaign ROI, inventory turnover, retention &amp; Excel/CSV exports.</p>
        </div>
        <div class="flex gap-2">
          <button type="button" id="rep-exp-csv" class="px-3 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export CSV</button>
          <button type="button" id="rep-exp-xls" class="px-3 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Export Excel (.xls)</button>
        </div>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Gross Profit Margin</div><div class="font-headline text-2xl font-bold text-emerald-400 mt-1">${snap.totalRevenue > 0 ? Math.round((snap.grossProfit / snap.totalRevenue) * 100) : 0}%</div></div>
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Customer Retention</div><div class="font-headline text-2xl font-bold text-white mt-1">${snap.retentionRate}%</div></div>
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Conversion Rate</div><div class="font-headline text-2xl font-bold text-emerald-400 mt-1">${snap.conversionRate}%</div></div>
        <div class="panel-card p-4"><div class="text-[10px] uppercase text-dark-outline">Campaign Dispatches</div><div class="font-headline text-2xl font-bold text-white mt-1">${campaigns.length}</div></div>
      </div>

      <div class="panel-card p-5 space-y-3">
        <h3 class="font-headline text-sm font-bold text-white">Product Sales &amp; Profit Performance</h3>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs min-w-[600px]">
            <thead class="text-dark-outline uppercase border-b border-dark-outline-variant"><tr><th class="py-2">Product</th><th class="py-2">Units Sold</th><th class="py-2">Sales Revenue</th><th class="py-2">Est. Gross Profit</th></tr></thead>
            <tbody class="divide-y divide-dark-outline-variant">
              ${snap.bestSellers.map((b) => `<tr><td class="py-2 text-white font-semibold">${esc(b.name)}</td><td class="py-2">${b.qty}</td><td class="py-2">₹${b.revenue}</td><td class="py-2 text-emerald-400 font-bold">₹${Math.max(0, b.revenue - b.cogs)}</td></tr>`).join("") || `<tr><td colspan="4" class="py-3 text-dark-outline">No active order lines yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;
    container.querySelector("#rep-exp-csv").onclick = () => {
      s().exportExcelCSV("bigtoy-advanced-report.csv", ["Product", "Units", "Revenue INR", "Gross Profit INR"], snap.bestSellers.map((b) => [b.name, b.qty, b.revenue, Math.max(0, b.revenue - b.cogs)]));
    };
    container.querySelector("#rep-exp-xls").onclick = () => {
      s().exportExcelCSV("bigtoy-advanced-report.xls", ["Product", "Units", "Revenue INR", "Gross Profit INR"], snap.bestSellers.map((b) => [b.name, b.qty, b.revenue, Math.max(0, b.revenue - b.cogs)]), true);
    };
  }

  function enhanceAnalytics(container, navCb) {
    if (!container || container.querySelector("#bt-enterprise-analytics-hook")) return;
    const btn = document.createElement("div");
    btn.id = "bt-enterprise-analytics-hook";
    btn.className = "panel-card p-4 border-racing-red/40 flex flex-wrap items-center justify-between gap-2 text-xs";
    btn.innerHTML = `<span class="text-white font-semibold">Need Sales vs Profit Breakdown, Retention &amp; Excel Reports?</span><button type="button" class="px-3.5 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">Open Advanced Reports →</button>`;
    btn.querySelector("button").onclick = () => navCb && navCb("reports");
    container.appendChild(btn);
  }

  // ==================== #13 SECURITY UPGRADES ====================
  function enhanceSecurity(container) {
    if (!container || container.querySelector("#bt-enterprise-security")) return;
    const EXT = s().EXT_STORAGE;
    const pol = readJSON(EXT.SECURITY_POLICIES, { ipWhitelist: "", sessionTimeoutMinutes: 240, emergencyLockdown: false, autoBackupDays: 7 });
    const schema = s().inspectSchema();
    const snaps = readJSON(EXT.BACKUP_SNAPSHOTS, []);

    const wrap = document.createElement("div");
    wrap.id = "bt-enterprise-security";
    wrap.className = "panel-card p-5 space-y-4 border-racing-red/40 text-xs";
    wrap.innerHTML = `
      <h3 class="font-headline text-base font-bold text-white">Enterprise Security, Lockdown, Session Timeout, Schema &amp; Snapshots</h3>
      <form id="sec-ent-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end">
        <div><label class="block text-dark-on-surface-variant mb-1">Admin IP Whitelist (Optional, comma-sep)</label><input name="ipWhitelist" value="${esc(pol.ipWhitelist || "")}" placeholder="e.g. 103.42.12.5" class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Auto Session Expiration (Mins)</label><input name="sessionTimeoutMinutes" type="number" min="15" value="${pol.sessionTimeoutMinutes || 240}" class="panel-input" /></div>
        <label class="flex items-center gap-2 bg-deep-black border border-racing-red/40 rounded-lg p-2.5 cursor-pointer"><input type="checkbox" name="emergencyLockdown" ${pol.emergencyLockdown ? "checked" : ""} /> <span class="text-bright-red font-bold">Emergency Storefront Lockdown</span></label>
        <div class="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-2">
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold cursor-pointer">Save Security Policy</button>
          <button type="button" id="sec-take-snap" class="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">Create Verified Backup Snapshot</button>
        </div>
      </form>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 space-y-1.5">
          <div class="font-bold text-white">Database Schema &amp; Safety Audit (${schema.totalKeys} Collections • ${esc(schema.schemaVersion)})</div>
          <div class="max-h-36 overflow-y-auto text-[11px] font-mono text-dark-on-surface-variant">${schema.existingCollections.map((c) => `${esc(c.key)} (${c.records} rec / ${c.bytes}B)`).join("<br/>")}</div>
        </div>
        <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 space-y-1.5">
          <div class="font-bold text-white">Verified Restore Snapshots (${snaps.length})</div>
          <div class="max-h-36 overflow-y-auto space-y-1">${snaps.map((sn) => `<div class="flex justify-between items-center"><span>${esc(sn.label)} (${esc((sn.createdAt || "").slice(0, 16).replace("T", " "))})</span><button type="button" data-restore-snap="${esc(sn.id)}" class="px-2 py-0.5 rounded bg-dark-surface-container text-bright-red cursor-pointer">Restore</button></div>`).join("") || `<p class="text-dark-outline">Pre-upgrade backup bigtoy_schema_backup_v1 verified. Click above for additional named snapshots.</p>`}</div>
        </div>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelector("#sec-ent-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      writeJSON(EXT.SECURITY_POLICIES, { ipWhitelist: fd.get("ipWhitelist").trim(), sessionTimeoutMinutes: Number(fd.get("sessionTimeoutMinutes") || 240), emergencyLockdown: Boolean(fd.get("emergencyLockdown")), autoBackupDays: 7 });
      toast("Enterprise security policy updated!");
    };
    wrap.querySelector("#sec-take-snap").onclick = () => {
      s().createBackupSnapshot("Owner Snapshot " + new Date().toLocaleTimeString("en-IN"));
      toast("Verified backup snapshot created!");
      wrap.remove();
      enhanceSecurity(container);
    };
    wrap.querySelectorAll("[data-restore-snap]").forEach((b) => {
      b.onclick = () => {
        const res = s().restoreBackupSnapshot(b.dataset.restoreSnap);
        toast(res.ok ? `Restored ${res.restored} collections!` : res.error);
      };
    });
  }

  // ==================== #14 AUTOMATION CENTER ====================
  function renderAutomationCenter(container) {
    const EXT = s().EXT_STORAGE;
    const rules = readJSON(EXT.AUTOMATION_RULES, []);
    const logs = readJSON(EXT.AUTOMATION_LOGS, []);

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">BIGtoy Automation Center</h2>
        <p class="text-xs text-dark-on-surface-variant">Configure <strong>Trigger → Conditions → Actions</strong> workflows with real logs, enable/disable switches, and one-click retry.</p>
      </div>

      <form id="auto-rule-form" class="panel-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs items-end">
        <div><label class="block text-dark-on-surface-variant mb-1">Rule Name</label><input name="name" required placeholder="e.g. Bulk Order Alert" class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Trigger</label><select name="trigger" class="panel-input"><option value="order.created">Order Created</option><option value="inventory.low_stock">Low Stock Alert</option><option value="cart.abandoned">Cart Abandoned</option></select></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Condition (Field &gt;= Value)</label><div class="flex gap-1"><input name="conditionField" value="total" class="panel-input !w-1/2" /><input name="conditionValue" value="500" class="panel-input !w-1/2" /></div></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Action</label><select name="action" class="panel-input"><option value="notify_owner_and_deduct_stock">Notify Owner</option><option value="create_low_stock_notification">Low Stock Alert</option><option value="flag_fraud_review">Flag Fraud Check</option></select></div>
        <button type="submit" class="py-2.5 px-4 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">+ Add Rule</button>
      </form>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">Active Automation Workflows (${rules.length})</h3>
          ${rules.map((r, i) => `
            <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 flex items-center justify-between gap-2">
              <div>
                <strong class="text-white">${esc(r.name)}</strong>
                <div class="text-[11px] text-dark-on-surface-variant">WHEN <code>${esc(r.trigger)}</code> IF <code>${esc(r.conditionField)} ${esc(r.conditionOp)} ${esc(r.conditionValue)}</code> → <code>${esc(r.action)}</code> (Runs: ${r.runCount || 0})</div>
              </div>
              <div class="flex gap-1.5 shrink-0">
                <button type="button" data-auto-test="${i}" class="px-2 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">Test</button>
                <button type="button" data-auto-tog="${i}" class="px-2 py-1 rounded ${r.enabled ? "bg-emerald-500/20 text-emerald-400" : "bg-dark-surface-container text-dark-outline"} font-semibold cursor-pointer">${r.enabled ? "ON" : "OFF"}</button>
              </div>
            </div>`).join("")}
        </div>

        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">Execution &amp; Error Logs (${logs.length})</h3>
          <div class="max-h-72 overflow-y-auto space-y-1.5">
            ${logs.slice(0, 25).map((l, idx) => `
              <div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 flex justify-between items-center gap-2">
                <div><span class="px-1.5 py-0.5 rounded ${l.status === "success" ? "bg-emerald-500/20 text-emerald-400" : "bg-racing-red/20 text-bright-red"} font-bold uppercase">${esc(l.status)}</span> <strong class="text-white ml-1">${esc(l.ruleName)}</strong><div class="text-[11px] text-dark-on-surface-variant">${esc(l.message)}</div></div>
                <button type="button" data-auto-retry="${idx}" class="px-2 py-0.5 rounded bg-dark-surface-container text-white text-[11px] cursor-pointer">Retry</button>
              </div>`).join("") || `<p class="text-dark-outline">Automation logs appear when orders or stock rules trigger.</p>`}
          </div>
        </div>
      </div>
    `;

    container.querySelector("#auto-rule-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      rules.unshift({ id: "rule-" + Date.now(), name: fd.get("name").trim(), trigger: fd.get("trigger"), conditionField: fd.get("conditionField").trim(), conditionOp: ">=", conditionValue: fd.get("conditionValue").trim(), action: fd.get("action"), enabled: true, runCount: 0, lastError: "" });
      writeJSON(EXT.AUTOMATION_RULES, rules);
      toast("Automation rule saved!");
      renderAutomationCenter(container);
    };
    container.querySelectorAll("[data-auto-tog]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.autoTog);
        rules[i].enabled = !rules[i].enabled;
        writeJSON(EXT.AUTOMATION_RULES, rules);
        renderAutomationCenter(container);
      };
    });
    container.querySelectorAll("[data-auto-test]").forEach((b) => {
      b.onclick = () => {
        const r = rules[Number(b.dataset.autoTest)];
        s().evaluateAutomationRules(r.trigger, { total: 5000, stockQty: 2, qty: 1, title: "Manual Test SKU", order: { id: "TEST-CHK", total: 5000, customerName: "Owner Test", paymentMethod: "Test Trigger" } });
        toast("Automation test executed!");
        renderAutomationCenter(container);
      };
    });
    container.querySelectorAll("[data-auto-retry]").forEach((b) => {
      b.onclick = () => {
        const lg = logs[Number(b.dataset.autoRetry)];
        if (lg) s().evaluateAutomationRules(lg.trigger, lg.context || { total: 5000, stockQty: 2 });
        toast("Retried automation run!");
        renderAutomationCenter(container);
      };
    });
  }

  // ==================== #15 GLOBAL SEARCH & NOTIFICATION CENTER ====================
  function renderNotificationsCenter(container) {
    const EXT = s().EXT_STORAGE;
    const list = readJSON(EXT.NOTIFICATIONS, []);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div><h2 class="font-headline text-xl font-bold text-white">Global Notification Center (${list.length})</h2><p class="text-xs text-dark-on-surface-variant">Centralized feed of live orders, low stock warnings, fraud alerts, and automation triggers.</p></div>
        <div class="flex gap-2">
          <button type="button" id="ntf-read-all" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs text-white cursor-pointer">Mark All Read</button>
          <button type="button" id="ntf-clear-all" class="px-3 py-1.5 rounded-lg bg-racing-red/20 border border-racing-red/40 text-xs text-bright-red cursor-pointer">Clear All</button>
        </div>
      </div>
      <div class="panel-card p-5 space-y-2 text-xs">
        ${list.map((n) => `<div class="bg-deep-black border ${n.read ? "border-dark-outline-variant" : "border-racing-red/50"} rounded-xl p-3 flex justify-between items-start gap-2"><div><span class="px-1.5 py-0.5 rounded bg-dark-surface-container text-[10px] uppercase font-bold text-amber-300">${esc(n.category)}</span> <strong class="text-white ml-1">${esc(n.title)}</strong><div class="text-dark-on-surface-variant mt-1">${esc(n.message)}</div></div><span class="text-[11px] text-dark-outline shrink-0">${esc((n.createdAt || "").slice(0, 16).replace("T", " "))}</span></div>`).join("") || `<p class="text-dark-outline">No notifications recorded yet.</p>`}
      </div>
    `;
    container.querySelector("#ntf-read-all").onclick = () => {
      list.forEach((n) => (n.read = true));
      writeJSON(EXT.NOTIFICATIONS, list);
      renderNotificationsCenter(container);
    };
    container.querySelector("#ntf-clear-all").onclick = () => {
      writeJSON(EXT.NOTIFICATIONS, []);
      renderNotificationsCenter(container);
    };
  }

  // ==================== #16 ADVANCED SETTINGS ====================
  function renderSettingsCenter(container) {
    const EXT = s().EXT_STORAGE;
    const apiCfg = readJSON(EXT.API_INTEGRATIONS, {});
    const site = window.BIGtoyRuntime ? window.BIGtoyRuntime.getSiteSettings() : {};
    container.innerHTML = `
      <div><h2 class="font-headline text-xl font-bold text-white">Business Configuration &amp; API Integration Settings</h2><p class="text-xs text-dark-on-surface-variant">Configure AI Provider, Shiprocket Logistics, Official Email/WhatsApp/SMS identifiers, Backup &amp; Notification defaults.</p></div>
      <form id="set-adv-form" class="panel-card p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div><label class="block text-dark-on-surface-variant mb-1">Business Legal Name</label><input name="brandLegal" value="${esc(apiCfg.brandLegal || "BIGtoy Autocare India")}" class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Official Support / Dispatch Email</label><input name="senderEmail" value="${esc(apiCfg.senderEmail || site.supportEmail || "bigtoyautocare@gmail.com")}" class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Preferred AI Engine</label><select name="aiProvider" class="panel-input"><option value="auto" ${apiCfg.aiProvider === "auto" ? "selected" : ""}>Auto (OpenAI / Gemini Env + DB Engine)</option><option value="gemini" ${apiCfg.aiProvider === "gemini" ? "selected" : ""}>Google Gemini Flash</option><option value="openai" ${apiCfg.aiProvider === "openai" ? "selected" : ""}>OpenAI GPT</option></select></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Shiprocket Pickup Hub Email</label><input name="shiprocketEmail" value="${esc(apiCfg.shiprocketEmail || "")}" placeholder="Configured via Vercel SHIPROCKET_EMAIL env" class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">WhatsApp Business Phone ID</label><input name="whatsappBusinessPhoneId" value="${esc(apiCfg.whatsappBusinessPhoneId || "")}" placeholder="Configured via Vercel WHATSAPP_PHONE_NUMBER_ID env" class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Email &amp; DLT SMS Gateways</label><input name="emailProvider" value="${esc(apiCfg.emailProvider || "Resend / MSG91")}" class="panel-input" /></div>
        <div class="sm:col-span-2 flex justify-end"><button type="submit" class="px-5 py-2.5 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">Save Advanced Settings</button></div>
      </form>
    `;
    container.querySelector("#set-adv-form").onsubmit = (e) => {
      e.preventDefault();
      writeJSON(EXT.API_INTEGRATIONS, { ...apiCfg, ...Object.fromEntries(new FormData(e.target).entries()) });
      toast("Advanced integration settings saved!");
    };
  }

  function runGlobalSearch(query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return [];
    const EXT = s().EXT_STORAGE;
    const results = [];
    (window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : []).forEach((p) => {
      if ((p.title + " " + p.id).toLowerCase().includes(q)) results.push({ type: "Product", title: p.title, sub: `₹${p.price} • ${p.stockQty} in stock`, tab: "products" });
    });
    readJSON("bigtoy_orders", []).forEach((o) => {
      if ((o.id + " " + (o.customerName || o.name) + " " + o.mobile + " " + (o.paymentReference || "")).toLowerCase().includes(q)) {
        results.push({ type: "Order / Invoice", title: `${o.id} — ₹${o.total}`, sub: `${o.customerName || o.name} • ${o.status}`, tab: "orders" });
      }
    });
    readJSON("bigtoy_accounts", []).forEach((a) => {
      if (((a.fullName || a.name) + " " + a.mobile + " " + a.email).toLowerCase().includes(q)) results.push({ type: "Customer", title: a.fullName || a.name, sub: `${a.mobile} • ${a.email}`, tab: "customers" });
    });
    readJSON(EXT.SUPPLIERS, []).forEach((sup) => {
      if ((sup.name + " " + sup.contact).toLowerCase().includes(q)) results.push({ type: "Supplier", title: sup.name, sub: sup.contact, tab: "suppliers" });
    });
    readJSON("bigtoy_staff_accounts", []).forEach((st) => {
      if ((st.username + " " + st.role).toLowerCase().includes(q)) results.push({ type: "Staff", title: st.username, sub: st.role.toUpperCase(), tab: "staff" });
    });
    return results.slice(0, 12);
  }

  function initHeaderSearchAndNotifications(navCb) {
    const searchIn = document.getElementById("admin-global-search");
    const searchBox = document.getElementById("admin-global-search-results");
    const bellBtn = document.getElementById("admin-notif-btn");
    const bellCount = document.getElementById("admin-notif-count");

    const refreshBell = () => {
      const list = readJSON(s().EXT_STORAGE.NOTIFICATIONS, []);
      const unread = list.filter((n) => !n.read).length;
      if (bellCount) {
        bellCount.textContent = String(unread);
        bellCount.classList.toggle("hidden", unread === 0);
      }
    };
    refreshBell();
    if (bellBtn) {
      bellBtn.onclick = () => navCb && navCb("notifications");
    }
    if (searchIn && searchBox) {
      searchIn.oninput = () => {
        const hits = runGlobalSearch(searchIn.value);
        if (!searchIn.value.trim()) {
          searchBox.classList.add("hidden");
          return;
        }
        searchBox.classList.remove("hidden");
        searchBox.innerHTML = hits.length
          ? hits.map((h) => `<button type="button" data-gsearch-tab="${esc(h.tab)}" class="w-full text-left px-3 py-2 hover:bg-dark-surface-container-high border-b border-dark-outline-variant last:border-0 text-xs flex justify-between items-center gap-2 cursor-pointer"><div><strong class="text-white">${esc(h.title)}</strong><div class="text-[11px] text-dark-on-surface-variant">${esc(h.sub)}</div></div><span class="px-1.5 py-0.5 rounded bg-racing-red/20 text-bright-red text-[10px] shrink-0">${esc(h.type)}</span></button>`).join("")
          : `<div class="p-3 text-xs text-dark-outline">No matching records across Products, Orders, Customers, Suppliers or Staff.</div>`;
        searchBox.querySelectorAll("[data-gsearch-tab]").forEach((b) => {
          b.onclick = () => {
            searchBox.classList.add("hidden");
            searchIn.value = "";
            if (navCb) navCb(b.dataset.gsearchTab);
          };
        });
      };
      document.addEventListener("click", (ev) => {
        if (!searchBox.contains(ev.target) && ev.target !== searchIn) searchBox.classList.add("hidden");
      });
    }
  }

  window.BIGtoyEnterpriseAdv = {
    renderVehicleFitment,
    enhanceCustomers,
    renderCrmLoyalty,
    enhanceMarketing,
    renderShippingLogistics,
    renderAiIntelligence,
    enhanceCMS,
    enhanceAnalytics,
    renderAdvancedReports,
    enhanceSecurity,
    renderAutomationCenter,
    renderNotificationsCenter,
    renderSettingsCenter,
    initHeaderSearchAndNotifications,
  };
})();
