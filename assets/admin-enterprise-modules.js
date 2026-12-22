(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  function store() {
    return window.BIGtoyEnterpriseStore;
  }

  function readJSON(k, fb) {
    return store() ? store().readJSON(k, fb) : fb;
  }
  function writeJSON(k, v) {
    return store() ? store().writeJSON(k, v) : false;
  }
  function esc(s) {
    return store() ? store().esc(s) : String(s == null ? "" : s);
  }
  function toast(msg) {
    const el = document.getElementById("panel-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window.__btToastTimer);
    window.__btToastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function isRevenueOrder(o) {
    return o && !["Cancelled", "Refunded"].includes(o.status) && o.paymentStatus !== "Refunded";
  }

  function computeBusinessSnapshot() {
    const s = store();
    const EXT = s.EXT_STORAGE;
    const orders = readJSON("bigtoy_orders", []);
    const accounts = readJSON("bigtoy_accounts", []);
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const analytics = readJSON("bigtoy_analytics", {});
    const cart = readJSON("bigtoy_cart", []);
    const expenses = readJSON(EXT.EXPENSES, []);
    const costs = readJSON(EXT.PRODUCT_COSTS, s.DEFAULT_PRODUCT_COSTS);
    const notifications = readJSON(EXT.NOTIFICATIONS, []);
    const activities = readJSON("bigtoy_admin_activities", []);
    const codSettlements = readJSON(EXT.COD_SETTLEMENTS, []);
    const returnsList = readJSON(EXT.RETURNS_EXCHANGES, []);
    const stockMoves = readJSON(EXT.STOCK_MOVEMENTS, []);
    const siteSettings = window.BIGtoyRuntime ? window.BIGtoyRuntime.getSiteSettings() : {};
    const threshold = Number(siteSettings.lowStockThreshold || 5);

    const now = new Date();
    const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const weekAgo = now.getTime() - 7 * 86400000;
    const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startYear = new Date(now.getFullYear(), 0, 1).getTime();

    let todayRevenue = 0;
    let weeklyRevenue = 0;
    let monthlyRevenue = 0;
    let yearlyRevenue = 0;
    let totalRevenue = 0;
    let totalCogs = 0;
    let pendingPayments = 0;

    const productSales = {};
    const custOrderCount = {};

    orders.forEach((o) => {
      const custKey = o.customerId || o.mobile || o.email || o.customerName || "guest";
      if (isRevenueOrder(o)) {
        custOrderCount[custKey] = (custOrderCount[custKey] || 0) + 1;
      }
      if ((o.paymentMode === "cod" || (o.paymentMethod || "").includes("COD")) && o.status !== "Delivered" && o.status !== "Cancelled" && o.status !== "Refunded") {
        pendingPayments += Number(o.total || 0);
      }
      if (o.status === "Pending") {
        pendingPayments += Number(o.total || 0);
      }
    });

    const activeOrders = orders.filter(isRevenueOrder);
    activeOrders.forEach((o) => {
      const amt = Number(o.total || 0);
      const ts = o.createdAt ? new Date(o.createdAt).getTime() : startToday;
      totalRevenue += amt;
      if (ts >= startToday) todayRevenue += amt;
      if (ts >= weekAgo) weeklyRevenue += amt;
      if (ts >= startMonth) monthlyRevenue += amt;
      if (ts >= startYear) yearlyRevenue += amt;

      (o.items || []).forEach((it) => {
        const matched = window.BIGtoyPricing ? window.BIGtoyPricing.getProductPricing(it.id || it.name) : null;
        const pid = (matched && matched.id) || it.id || it.name;
        const qty = Math.max(1, Number(it.qty || 1));
        const unitCost = Number((costs[pid] && costs[pid].costPrice) || Math.round(Number(it.price || 0) * 0.42));
        const lineRev = Number(it.price || 0) * qty;
        totalCogs += unitCost * qty;
        if (!productSales[pid]) {
          productSales[pid] = { id: pid, name: it.name, qty: 0, revenue: 0, cogs: 0 };
        }
        productSales[pid].qty += qty;
        productSales[pid].revenue += lineRev;
        productSales[pid].cogs += unitCost * qty;
      });
    });

    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const grossProfit = Math.max(0, totalRevenue - totalCogs);
    const netProfit = grossProfit - totalExpenses;
    const aov = activeOrders.length ? Math.round(totalRevenue / activeOrders.length) : 0;

    const custTotals = Object.keys(custOrderCount).length;
    const returningCustomers = Object.values(custOrderCount).filter((n) => n >= 2).length;
    const retentionRate = custTotals > 0 ? Math.round((returningCustomers / custTotals) * 100) : 0;

    const visitors = Number(analytics.totalVisitors || 0);
    const todayKey = new Date().toISOString().slice(0, 10);
    const liveVisitors = Math.max(visitors > 0 ? 1 : 0, Number((analytics.daily && analytics.daily[todayKey]) || 0));
    const conversionRate = visitors > 0 ? ((activeOrders.length / visitors) * 100).toFixed(1) : "0.0";

    const abandonedCartValue = cart.reduce((sum, it) => {
      const p = window.BIGtoyPricing ? window.BIGtoyPricing.getProductPricing(it.name) : { price: it.price || 0 };
      return sum + Number(p.price || it.price || 0) * Number(it.qty || 1);
    }, 0);

    const lowStockItems = products.filter((p) => p.stock === "Out of Stock" || Number(p.stockQty) <= Math.max(threshold, (costs[p.id] && costs[p.id].reorderPoint) || 5));
    const bestSellers = Object.values(productSales).sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
    const mostViewed = Object.entries(analytics.productViews || {}).sort((a, b) => b[1] - a[1]);

    // Build 7-day timeline for Sales & Profit Chart
    const dailySeries = [];
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(now.getTime() - d * 86400000);
      const iso = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
      let dayRev = 0;
      let dayCost = 0;
      activeOrders.forEach((o) => {
        const oIso = o.createdAt ? o.createdAt.slice(0, 10) : todayKey;
        if (oIso === iso) {
          dayRev += Number(o.total || 0);
          dayCost += Number(o.total || 0) * 0.42;
        }
      });
      const dayExp = expenses.filter((e) => (e.date || "").slice(0, 10) === iso).reduce((s2, e) => s2 + Number(e.amount || 0), 0);
      dailySeries.push({ label, revenue: Math.round(dayRev), profit: Math.round(dayRev - dayCost - dayExp) });
    }

    return {
      todayRevenue,
      weeklyRevenue,
      monthlyRevenue,
      yearlyRevenue,
      totalRevenue,
      totalCogs,
      grossProfit,
      netProfit,
      totalExpenses,
      pendingPayments,
      aov,
      returningCustomers,
      retentionRate,
      conversionRate,
      abandonedCartValue,
      liveVisitors,
      visitors,
      lowStockItems,
      bestSellers,
      mostViewed,
      dailySeries,
      notifications,
      activities,
      orders,
      activeOrders,
      products,
      accounts,
      expenses,
      costs,
      codSettlements,
      returnsList,
      stockMoves,
    };
  }

  function buildDualSvgChart(series) {
    const maxVal = Math.max(100, ...series.map((d) => Math.max(d.revenue, Math.abs(d.profit))));
    const w = 620;
    const h = 175;
    const padL = 44;
    const padB = 26;
    const plotH = h - padB - 14;
    const barGroupW = (w - padL - 12) / series.length;

    const bars = series
      .map((d, i) => {
        const gx = padL + i * barGroupW;
        const revH = Math.max(2, Math.round((Math.max(0, d.revenue) / maxVal) * plotH));
        const profH = Math.max(2, Math.round((Math.max(0, d.profit) / maxVal) * plotH));
        const bw = Math.min(18, barGroupW * 0.34);
        return `
          <rect x="${gx + 8}" y="${14 + plotH - revH}" width="${bw}" height="${revH}" rx="3" fill="#E10600"><title>${esc(d.label)} Sales: ₹${d.revenue}</title></rect>
          <rect x="${gx + 10 + bw}" y="${14 + plotH - profH}" width="${bw}" height="${profH}" rx="3" fill="#10B981"><title>${esc(d.label)} Profit: ₹${d.profit}</title></rect>
          <text x="${gx + 8 + bw}" y="${h - 7}" fill="#8A8A8A" font-size="10" text-anchor="middle">${esc(d.label)}</text>
        `;
      })
      .join("");

    return `
      <svg viewBox="0 0 ${w} ${h}" class="w-full h-44 bg-deep-black rounded-xl border border-dark-outline-variant p-2">
        <line x1="${padL}" y1="14" x2="${padL}" y2="${14 + plotH}" stroke="#292929" />
        <line x1="${padL}" y1="${14 + plotH}" x2="${w - 8}" y2="${14 + plotH}" stroke="#292929" />
        <text x="4" y="22" fill="#8A8A8A" font-size="10">₹${maxVal}</text>
        <text x="4" y="${14 + plotH}" fill="#8A8A8A" font-size="10">₹0</text>
        ${bars}
      </svg>`;
  }

  // ==================== #2 ADVANCED DASHBOARD UPGRADE ====================
  function enhanceDashboard(container, navCallback) {
    if (!container || container.querySelector("#bt-enterprise-dashboard")) return;
    const snap = computeBusinessSnapshot();
    const wrap = document.createElement("div");
    wrap.id = "bt-enterprise-dashboard";
    wrap.className = "space-y-6 pt-4 border-t border-dark-outline-variant";
    wrap.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span class="px-2 py-0.5 rounded bg-racing-red/20 border border-racing-red/40 text-bright-red text-[10px] font-bold uppercase tracking-wider">Enterprise Pulse</span>
          <h3 class="font-headline text-lg font-bold text-white mt-1">Real-Time Financial, Profit, Conversion &amp; Activity Analytics</h3>
        </div>
        <div class="flex flex-wrap gap-2 text-xs">
          <button type="button" data-ent-goto="ai" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">Ask BIGtoy AI →</button>
          <button type="button" data-ent-goto="notifications" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">Notifications (${snap.notifications.filter((n) => !n.read).length})</button>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Today Revenue</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.todayRevenue}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Weekly (7d) Rev</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.weeklyRevenue}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Monthly Revenue</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.monthlyRevenue}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Yearly Revenue</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.yearlyRevenue}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Gross Profit</div><div class="font-headline text-lg font-bold text-emerald-400 mt-1">₹${snap.grossProfit}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Net Profit</div><div class="font-headline text-lg font-bold ${snap.netProfit >= 0 ? "text-emerald-400" : "text-bright-red"} mt-1">₹${snap.netProfit}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Total Expenses</div><div class="font-headline text-lg font-bold text-amber-300 mt-1">₹${snap.totalExpenses}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Pending Payments</div><div class="font-headline text-lg font-bold text-amber-300 mt-1">₹${snap.pendingPayments}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Avg Order Value</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.aov}</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Returning / Ret%</div><div class="font-headline text-lg font-bold text-white mt-1">${snap.returningCustomers} (${snap.retentionRate}%)</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Conversion Rate</div><div class="font-headline text-lg font-bold text-emerald-400 mt-1">${snap.conversionRate}%</div></div>
        <div class="panel-card p-3.5"><div class="text-[10px] uppercase text-dark-outline">Abandoned Cart / Live</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.abandonedCartValue} • ${snap.liveVisitors}</div></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div class="lg:col-span-7 panel-card p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-headline text-sm font-bold text-white">7-Day Sales vs Net Profit Chart</h4>
            <div class="flex items-center gap-3 text-[11px]">
              <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#E10600] inline-block"></span> Sales</span>
              <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#10B981] inline-block"></span> Est. Profit</span>
            </div>
          </div>
          ${buildDualSvgChart(snap.dailySeries)}
        </div>

        <div class="lg:col-span-5 panel-card p-5 space-y-3">
          <h4 class="font-headline text-sm font-bold text-white">Best Selling &amp; Most Viewed Products</h4>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 space-y-1.5">
              <div class="text-[10px] uppercase text-dark-outline font-bold">Best Sellers</div>
              ${snap.bestSellers.slice(0, 4).map((b) => `<div class="flex justify-between gap-1"><span class="truncate text-white">${esc(b.name)}</span><strong class="text-emerald-400 shrink-0">${b.qty}u</strong></div>`).join("") || `<p class="text-dark-outline">No active orders yet</p>`}
            </div>
            <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 space-y-1.5">
              <div class="text-[10px] uppercase text-dark-outline font-bold">Most Viewed</div>
              ${snap.mostViewed.slice(0, 4).map(([id, cnt]) => `<div class="flex justify-between gap-1"><span class="truncate text-white">${esc(id)}</span><strong class="text-bright-red shrink-0">${cnt}</strong></div>`).join("") || `<p class="text-dark-outline">No views recorded yet</p>`}
            </div>
          </div>
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3">
            <div class="text-[10px] uppercase text-dark-outline font-bold mb-1">Low Stock Alerts (${snap.lowStockItems.length})</div>
            ${snap.lowStockItems.length ? snap.lowStockItems.map((p) => `<div class="text-[11px] text-amber-300">${esc(p.title)} — ${p.stockQty} left</div>`).join("") : `<div class="text-[11px] text-emerald-400">All SKUs healthy above reorder point.</div>`}
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="font-headline text-sm font-bold text-white">Real-Time Order &amp; System Notifications</h4>
            <button type="button" data-ent-goto="notifications" class="text-[11px] text-bright-red hover:underline cursor-pointer">View All</button>
          </div>
          <div class="max-h-44 overflow-y-auto space-y-1.5 text-xs">
            ${snap.notifications.slice(0, 6).map((n) => `<div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 flex items-start justify-between gap-2"><div><strong class="text-white">${esc(n.title)}</strong><div class="text-[11px] text-dark-on-surface-variant">${esc(n.message)}</div></div><span class="text-[10px] text-dark-outline shrink-0">${esc((n.createdAt || "").slice(11, 16))}</span></div>`).join("") || `<p class="text-xs text-dark-outline">Real-time notifications appear as orders or low-stock triggers fire.</p>`}
          </div>
        </div>

        <div class="panel-card p-5 space-y-2">
          <div class="flex items-center justify-between">
            <h4 class="font-headline text-sm font-bold text-white">Recent Admin &amp; Store Activities</h4>
            <button type="button" data-ent-goto="orders" class="text-[11px] text-bright-red hover:underline cursor-pointer">Orders (${snap.orders.length})</button>
          </div>
          <div class="max-h-44 overflow-y-auto space-y-1.5 text-xs">
            ${snap.activities.slice(0, 8).map((a) => `<div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2"><strong>${esc(a.username)}</strong>: ${esc(a.action)} <span class="text-[10px] text-dark-outline float-right">${esc((a.time || "").slice(0, 16).replace("T", " "))}</span></div>`).join("") || `<p class="text-xs text-dark-outline">Activity history is recorded live as you operate the panel.</p>`}
          </div>
        </div>
      </div>
    `;
    container.appendChild(wrap);
    wrap.querySelectorAll("[data-ent-goto]").forEach((btn) => {
      btn.onclick = () => navCallback && navCallback(btn.dataset.entGoto);
    });
  }

  // ==================== #3 PRODUCTS UPGRADE & WAREHOUSE / SUPPLIERS ====================
  function enhanceProducts(container, navCallback) {
    if (!container || container.querySelector("#bt-enterprise-products")) return;
    const s = store();
    const EXT = s.EXT_STORAGE;
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const costs = readJSON(EXT.PRODUCT_COSTS, s.DEFAULT_PRODUCT_COSTS);
    const warehouses = readJSON(EXT.WAREHOUSES, []);
    const moves = readJSON(EXT.STOCK_MOVEMENTS, []);
    const batches = readJSON(EXT.BATCHES, []);

    const costVal = products.reduce((sum, p) => sum + Number(p.stockQty || 0) * Number((costs[p.id] && costs[p.id].costPrice) || Math.round(p.price * 0.42)), 0);
    const sellVal = products.reduce((sum, p) => sum + Number(p.stockQty || 0) * Number(p.price || 0), 0);

    const sec = document.createElement("div");
    sec.id = "bt-enterprise-products";
    sec.className = "space-y-4 pt-2";
    sec.innerHTML = `
      <div class="panel-card p-5 space-y-4 border-racing-red/40">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-headline text-base font-bold text-white">Enterprise Inventory Intelligence, COGS &amp; Labels</h3>
            <p class="text-xs text-dark-on-surface-variant">Auto stock deduction active on checkout. Total Valuation: <strong class="text-white">₹${costVal}</strong> (Cost) / <strong class="text-emerald-400">₹${sellVal}</strong> (Retail) across ${warehouses.length} warehouse(s) &amp; ${batches.length} batch(es).</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" id="ent-exp-stock-csv" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export CSV</button>
            <button type="button" id="ent-exp-stock-xls" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Excel (.xls)</button>
            <button type="button" id="ent-open-wh-tab" class="px-3 py-1.5 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Warehouses &amp; Transfers →</button>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs min-w-[820px]">
            <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
              <tr>
                <th class="py-2 pr-3">Product &amp; SKU</th>
                <th class="py-2 px-2">Unit Cost (₹)</th>
                <th class="py-2 px-2">Margin %</th>
                <th class="py-2 px-2">Reorder At</th>
                <th class="py-2 px-2">30d Forecast</th>
                <th class="py-2 px-2">Barcode &amp; QR</th>
                <th class="py-2 pl-2 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-dark-outline-variant">
              ${products.map((p) => {
                const c = costs[p.id] || { sku: "BT-" + p.id.toUpperCase().slice(0, 8), costPrice: Math.round(p.price * 0.42), reorderPoint: 10 };
                const marginPct = p.price > 0 ? Math.round(((p.price - Number(c.costPrice || 0)) / p.price) * 100) : 0;
                const dailyVel = Math.max(0.2, (moves.filter((m) => m.productId === p.id && m.delta < 0).reduce((a, b) => a + Math.abs(b.delta), 0) / 30));
                const daysLeft = Math.round(Number(p.stockQty || 0) / dailyVel);
                return `
                  <tr>
                    <td class="py-2.5 pr-3">
                      <div class="font-semibold text-white">${esc(p.title)}</div>
                      <div class="font-mono text-[11px] text-dark-outline">${esc(c.sku)} • ${p.stockQty} units</div>
                    </td>
                    <td class="py-2.5 px-2"><input data-cost-in="${esc(p.id)}" type="number" min="0" value="${Number(c.costPrice || 0)}" class="panel-input !w-20 !py-1" /></td>
                    <td class="py-2.5 px-2 font-bold ${marginPct >= 30 ? "text-emerald-400" : "text-amber-300"}">${marginPct}%</td>
                    <td class="py-2.5 px-2"><input data-reord-in="${esc(p.id)}" type="number" min="1" value="${Number(c.reorderPoint || 10)}" class="panel-input !w-16 !py-1" /></td>
                    <td class="py-2.5 px-2 text-dark-on-surface-variant">${p.stockQty <= 0 ? '<span class="text-bright-red font-bold">Out of Stock</span>' : `~${daysLeft}d runway`}</td>
                    <td class="py-2.5 px-2">
                      <button type="button" data-show-codes="${esc(p.id)}" class="px-2.5 py-1 rounded bg-deep-black border border-dark-outline-variant text-white text-[11px] cursor-pointer hover:border-bright-red">View Barcode + QR</button>
                    </td>
                    <td class="py-2.5 pl-2 text-right whitespace-nowrap">
                      <button type="button" data-save-cost="${esc(p.id)}" class="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Save Cost</button>
                    </td>
                  </tr>`;
              }).join("")}
            </tbody>
          </table>
        </div>

        <div id="ent-code-preview" class="hidden bg-deep-black border border-dark-outline-variant rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div class="flex flex-wrap items-center gap-4" id="ent-code-preview-inner"></div>
          <button type="button" onclick="document.getElementById('ent-code-preview').classList.add('hidden')" class="px-3 py-1.5 rounded bg-dark-surface-container text-xs text-white cursor-pointer">Close</button>
        </div>
      </div>
    `;
    container.appendChild(sec);

    sec.querySelector("#ent-open-wh-tab").onclick = () => navCallback && navCallback("inventory");
    sec.querySelector("#ent-exp-stock-csv").onclick = () => {
      s.exportExcelCSV("bigtoy-inventory-stock.csv", ["ID", "SKU", "Title", "MRP", "Selling Price", "Cost Price", "Stock Qty", "Status", "Retail Valuation"], products.map((p) => {
        const c = costs[p.id] || {};
        return [p.id, c.sku || p.id, p.title, p.mrp, p.price, c.costPrice || 0, p.stockQty, p.stock, Number(p.stockQty) * Number(p.price)];
      }));
    };
    sec.querySelector("#ent-exp-stock-xls").onclick = () => {
      s.exportExcelCSV("bigtoy-inventory-stock.xls", ["ID", "SKU", "Title", "MRP", "Selling Price", "Cost Price", "Stock Qty", "Status", "Retail Valuation"], products.map((p) => {
        const c = costs[p.id] || {};
        return [p.id, c.sku || p.id, p.title, p.mrp, p.price, c.costPrice || 0, p.stockQty, p.stock, Number(p.stockQty) * Number(p.price)];
      }), true);
    };

    sec.querySelectorAll("[data-save-cost]").forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.dataset.saveCost;
        const nextCosts = readJSON(EXT.PRODUCT_COSTS, s.DEFAULT_PRODUCT_COSTS);
        nextCosts[pid] = {
          ...(nextCosts[pid] || { sku: "BT-" + pid.toUpperCase() }),
          costPrice: Number(sec.querySelector(`[data-cost-in="${pid}"]`).value) || 0,
          reorderPoint: Number(sec.querySelector(`[data-reord-in="${pid}"]`).value) || 10,
        };
        writeJSON(EXT.PRODUCT_COSTS, nextCosts);
        toast("Cost & reorder point saved!");
        sec.remove();
        enhanceProducts(container, navCallback);
      };
    });

    sec.querySelectorAll("[data-show-codes]").forEach((btn) => {
      btn.onclick = () => {
        const pid = btn.dataset.showCodes;
        const prod = products.find((x) => x.id === pid);
        const c = costs[pid] || { sku: "BT-" + pid.toUpperCase() };
        const box = sec.querySelector("#ent-code-preview");
        const inner = sec.querySelector("#ent-code-preview-inner");
        const qrUri = window.BIGtoyQR ? window.BIGtoyQR.toDataUri(`https://www.bigtoyautocare.in${prod ? prod.link : "/"}`) : "";
        inner.innerHTML = `
          <div>
            <div class="text-[11px] text-dark-outline mb-1">SKU Barcode (${esc(c.sku)})</div>
            ${s.toBarcodeSvg(c.sku)}
          </div>
          ${qrUri ? `<div><div class="text-[11px] text-dark-outline mb-1">Product QR Code</div><img src="${qrUri}" alt="Product QR" class="w-16 h-16 rounded bg-white p-1" /></div>` : ""}
          <div class="text-xs text-dark-on-surface-variant max-w-xs"><strong class="text-white">${esc(prod ? prod.title : pid)}</strong><br/>Scan QR for direct storefront link or print SKU label for bottle dispatch.</div>
        `;
        box.classList.remove("hidden");
      };
    });
  }

  function renderInventoryWarehouses(container) {
    const s = store();
    const EXT = s.EXT_STORAGE;
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const warehouses = readJSON(EXT.WAREHOUSES, []);
    const moves = readJSON(EXT.STOCK_MOVEMENTS, []);
    const batches = readJSON(EXT.BATCHES, []);

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Inventory, Multi-Warehouse, Batches &amp; Adjustments</h2>
          <p class="text-xs text-dark-on-surface-variant">Manage multiple warehouses, transfer stock atomically, log damaged units, adjust quantities, and inspect stock history.</p>
        </div>
        <div class="flex gap-2">
          <button type="button" id="inv-exp-moves" class="px-3 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Stock History CSV</button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form id="wh-add-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Add Warehouse Location</h3>
          <input name="name" required placeholder="Warehouse Name (e.g. Bhiwandi Hub)" class="panel-input" />
          <div class="grid grid-cols-2 gap-2">
            <input name="code" required placeholder="Code (WH-02)" class="panel-input uppercase" />
            <input name="pincode" required placeholder="PIN (421302)" maxlength="6" class="panel-input" />
          </div>
          <input name="city" required placeholder="City & State" class="panel-input" />
          <button type="submit" class="w-full py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">+ Add Warehouse</button>
        </form>

        <form id="stock-adjust-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Stock Adjustment &amp; Damaged Units</h3>
          <select name="productId" class="panel-input">${products.map((p) => `<option value="${esc(p.id)}">${esc(p.title)} (${p.stockQty})</option>`).join("")}</select>
          <div class="grid grid-cols-2 gap-2">
            <select name="type" class="panel-input">
              <option value="Restock Adjustment">Restock (+ Add)</option>
              <option value="Manual Deduction">Deduction (- Subtract)</option>
              <option value="Damaged Stock">Damaged / Spilled (-)</option>
            </select>
            <input name="qty" type="number" min="1" required placeholder="Quantity" class="panel-input" />
          </div>
          <select name="warehouseId" class="panel-input">${warehouses.map((w) => `<option value="${esc(w.id)}">${esc(w.name)}</option>`).join("")}</select>
          <input name="reason" required placeholder="Reason / Batch Ref (e.g. Leakage in transit)" class="panel-input" />
          <button type="submit" class="w-full py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Apply Stock Adjustment</button>
        </form>

        <form id="stock-transfer-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Inter-Warehouse Stock Transfer</h3>
          <select name="productId" class="panel-input">${products.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("")}</select>
          <div class="grid grid-cols-2 gap-2">
            <select name="fromWh" class="panel-input">${warehouses.map((w) => `<option value="${esc(w.id)}">From: ${esc(w.code)}</option>`).join("")}</select>
            <select name="toWh" class="panel-input">${warehouses.map((w) => `<option value="${esc(w.id)}">To: ${esc(w.code)}</option>`).join("")}</select>
          </div>
          <input name="qty" type="number" min="1" required placeholder="Transfer Qty" class="panel-input" />
          <button type="submit" class="w-full py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white hover:border-bright-red text-xs font-semibold uppercase cursor-pointer">Transfer Stock</button>
        </form>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Active Warehouses (${warehouses.length})</h3>
          <div class="space-y-2 text-xs">
            ${warehouses.map((w) => `
              <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 space-y-1.5">
                <div class="flex items-center justify-between">
                  <strong class="text-white">${esc(w.name)} (${esc(w.code)})</strong>
                  <span class="text-dark-outline">${esc(w.city)} • ${esc(w.pincode)}</span>
                </div>
                <div class="flex flex-wrap gap-2 text-[11px] text-dark-on-surface-variant">
                  ${products.map((p) => `<span class="px-2 py-0.5 rounded bg-dark-surface-container border border-dark-outline-variant">${esc(p.id)}: <strong class="text-white">${Number((w.stockMap && w.stockMap[p.id]) || 0)}</strong></span>`).join("")}
                </div>
              </div>`).join("")}
          </div>
        </div>

        <div class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Batch &amp; Expiry Tracking (${batches.length})</h3>
          <form id="batch-add-form" class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <select name="productId" class="panel-input">${products.map((p) => `<option value="${esc(p.id)}">${esc(p.id)}</option>`).join("")}</select>
            <input name="batchNo" required placeholder="Batch #" class="panel-input uppercase" />
            <input name="expDate" type="date" required class="panel-input" />
            <button type="submit" class="px-3 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Add Batch</button>
          </form>
          <div class="max-h-48 overflow-y-auto space-y-1.5 text-xs">
            ${batches.map((b) => `<div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2 flex justify-between"><span><strong class="text-white">${esc(b.batchNo)}</strong> • ${esc(b.productId)}</span><span class="text-emerald-400">Exp: ${esc(b.expDate)} • Qty: ${b.qty || "-"}</span></div>`).join("")}
          </div>
        </div>
      </div>

      <div class="panel-card p-5 space-y-3">
        <h3 class="font-headline text-sm font-bold text-white">Complete Stock Movement &amp; Damaged Stock Audit Log (${moves.length})</h3>
        <div class="max-h-64 overflow-y-auto space-y-1.5 text-xs">
          ${moves.slice(0, 40).map((m) => `
            <div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span class="px-1.5 py-0.5 rounded ${m.delta >= 0 ? "bg-emerald-500/20 text-emerald-400" : m.type === "Damaged Stock" ? "bg-amber-500/20 text-amber-300" : "bg-racing-red/20 text-bright-red"} font-bold">${esc(m.type)}</span>
                <strong class="text-white ml-2">${esc(m.productName || m.productId)}</strong>
                <span class="text-dark-on-surface-variant ml-1">(${m.delta >= 0 ? "+" : ""}${m.delta} → Now: ${m.resultingQty})</span>
              </div>
              <div class="text-[11px] text-dark-outline">${esc(m.reason)} • ${esc((m.createdAt || "").slice(0, 16).replace("T", " "))}</div>
            </div>`).join("") || `<p class="text-xs text-dark-outline">No stock movements logged yet.</p>`}
        </div>
      </div>
    `;

    container.querySelector("#wh-add-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = readJSON(EXT.WAREHOUSES, []);
      list.push({
        id: "WH-" + Date.now(),
        name: fd.get("name").trim(),
        code: fd.get("code").trim().toUpperCase(),
        city: fd.get("city").trim(),
        pincode: fd.get("pincode").trim(),
        active: true,
        stockMap: {},
      });
      writeJSON(EXT.WAREHOUSES, list);
      toast("Warehouse added!");
      renderInventoryWarehouses(container);
    };

    container.querySelector("#stock-adjust-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pid = fd.get("productId");
      const typ = fd.get("type");
      const qty = Math.max(1, Number(fd.get("qty") || 1));
      const whId = fd.get("warehouseId");
      const reason = fd.get("reason").trim();
      const delta = typ === "Restock Adjustment" ? qty : -qty;

      s.runTransaction(["bigtoy_warehouses", EXT.STOCK_MOVEMENTS, "bigtoy_price_" + pid], () => {
        const cur = window.BIGtoyPricing.getProductPricing(pid);
        const nextQty = Math.max(0, Number(cur.stockQty || 0) + delta);
        const prevOv = readJSON("bigtoy_price_" + pid, {});
        writeJSON("bigtoy_price_" + pid, { ...prevOv, mrp: cur.mrp, price: cur.price, stockQty: nextQty, stock: nextQty <= 0 ? "Out of Stock" : "In Stock" });

        const whs = readJSON(EXT.WAREHOUSES, []);
        const w = whs.find((x) => x.id === whId);
        if (w) {
          w.stockMap = w.stockMap || {};
          w.stockMap[pid] = Math.max(0, Number(w.stockMap[pid] || 0) + delta);
          writeJSON(EXT.WAREHOUSES, whs);
        }
        const mLog = readJSON(EXT.STOCK_MOVEMENTS, []);
        mLog.unshift({ id: "MOV-" + Date.now(), type: typ, productId: pid, productName: cur.title, warehouseId: whId, delta, resultingQty: nextQty, reason, createdAt: new Date().toISOString() });
        writeJSON(EXT.STOCK_MOVEMENTS, mLog.slice(0, 200));
      });
      toast("Stock updated across catalog & warehouse!");
      renderInventoryWarehouses(container);
    };

    container.querySelector("#stock-transfer-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const pid = fd.get("productId");
      const fromId = fd.get("fromWh");
      const toId = fd.get("toWh");
      const qty = Math.max(1, Number(fd.get("qty") || 1));
      if (fromId === toId) {
        toast("Choose two different warehouses.");
        return;
      }
      const whs = readJSON(EXT.WAREHOUSES, []);
      const src = whs.find((w) => w.id === fromId);
      const dst = whs.find((w) => w.id === toId);
      if (!src || !dst) return;
      src.stockMap = src.stockMap || {};
      dst.stockMap = dst.stockMap || {};
      const avail = Number(src.stockMap[pid] || 0);
      if (avail < qty) {
        toast(`Only ${avail} units available in ${src.code}.`);
        return;
      }
      src.stockMap[pid] = avail - qty;
      dst.stockMap[pid] = Number(dst.stockMap[pid] || 0) + qty;
      writeJSON(EXT.WAREHOUSES, whs);
      const mLog = readJSON(EXT.STOCK_MOVEMENTS, []);
      mLog.unshift({ id: "MOV-" + Date.now(), type: "Warehouse Transfer", productId: pid, productName: pid, warehouseId: toId, delta: qty, resultingQty: dst.stockMap[pid], reason: `Transferred ${qty} from ${src.code} to ${dst.code}`, createdAt: new Date().toISOString() });
      writeJSON(EXT.STOCK_MOVEMENTS, mLog.slice(0, 200));
      toast(`Transferred ${qty} units to ${dst.code}!`);
      renderInventoryWarehouses(container);
    };

    container.querySelector("#batch-add-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = readJSON(EXT.BATCHES, []);
      list.unshift({ id: "BAT-" + Date.now(), productId: fd.get("productId"), batchNo: fd.get("batchNo").trim().toUpperCase(), mfgDate: new Date().toISOString().slice(0, 10), expDate: fd.get("expDate"), qty: 25 });
      writeJSON(EXT.BATCHES, list);
      toast("Batch recorded!");
      renderInventoryWarehouses(container);
    };

    container.querySelector("#inv-exp-moves").onclick = () => {
      s.exportExcelCSV("bigtoy-stock-movements.csv", ["Date", "Type", "Product", "Warehouse", "Delta", "Resulting Qty", "Reason"], moves.map((m) => [m.createdAt, m.type, m.productName, m.warehouseId, m.delta, m.resultingQty, m.reason]));
    };
  }

  function renderSuppliersPurchases(container) {
    const s = store();
    const EXT = s.EXT_STORAGE;
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const suppliers = readJSON(EXT.SUPPLIERS, []);
    const pos = readJSON(EXT.PURCHASE_ORDERS, []);
    const warehouses = readJSON(EXT.WAREHOUSES, []);

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">Suppliers &amp; Purchase Orders</h2>
        <p class="text-xs text-dark-on-surface-variant">Manage raw material &amp; packaging suppliers, raise Purchase Orders, and receive stock directly into inventory.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form id="sup-add-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Add Supplier</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input name="name" required placeholder="Supplier Company Name" class="panel-input" />
            <input name="contact" required placeholder="Material Supplied" class="panel-input" />
            <input name="phone" required placeholder="Phone Number" class="panel-input" />
            <input name="gstin" placeholder="Supplier GSTIN" class="panel-input uppercase" />
          </div>
          <input name="city" placeholder="City / Industrial Estate" class="panel-input" />
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">+ Save Supplier</button>
        </form>

        <form id="po-create-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Raise Purchase Order (PO)</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select name="supplierId" class="panel-input">${suppliers.map((sup) => `<option value="${esc(sup.id)}">${esc(sup.name)}</option>`).join("")}</select>
            <select name="productId" class="panel-input">${products.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("")}</select>
            <input name="qty" type="number" min="1" required placeholder="Order Qty (Units)" class="panel-input" />
            <input name="unitCost" type="number" min="1" required placeholder="Unit Cost (₹)" class="panel-input" />
          </div>
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Create Purchase Order</button>
        </form>
      </div>

      <div class="panel-card p-5 space-y-3 overflow-x-auto">
        <h3 class="font-headline text-sm font-bold text-white">Purchase Orders (${pos.length})</h3>
        ${pos.length ? `<table class="w-full text-left text-xs min-w-[700px]">
          <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
            <tr><th class="py-2">PO #</th><th class="py-2">Supplier</th><th class="py-2">Product</th><th class="py-2">Qty × Cost</th><th class="py-2">Total</th><th class="py-2">Status</th><th class="py-2 text-right">Action</th></tr>
          </thead>
          <tbody class="divide-y divide-dark-outline-variant">
            ${pos.map((po, i) => `
              <tr>
                <td class="py-2.5 font-mono text-white">${esc(po.id)}</td>
                <td class="py-2.5">${esc(po.supplierName)}</td>
                <td class="py-2.5">${esc(po.productId)}</td>
                <td class="py-2.5">${po.qty} × ₹${po.unitCost}</td>
                <td class="py-2.5 font-bold text-white">₹${po.total}</td>
                <td class="py-2.5"><span class="px-2 py-0.5 rounded ${po.status === "Received" ? "bg-emerald-500/20 text-emerald-400" : "bg-amber-500/20 text-amber-300"} font-semibold">${esc(po.status)}</span></td>
                <td class="py-2.5 text-right">${po.status !== "Received" ? `<button type="button" data-po-recv="${i}" class="px-3 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Receive into Stock</button>` : `Received`}</td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="text-xs text-dark-outline">No purchase orders created yet.</p>`}
      </div>

      <div class="panel-card p-5 space-y-2">
        <h3 class="font-headline text-sm font-bold text-white">Verified Suppliers Directory (${suppliers.length})</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          ${suppliers.map((sup) => `<div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3"><strong class="text-white">${esc(sup.name)}</strong><div class="text-dark-on-surface-variant">${esc(sup.contact)}</div><div class="font-mono text-[11px] text-dark-outline mt-1">${esc(sup.phone)} • GST: ${esc(sup.gstin || "-")}</div></div>`).join("")}
        </div>
      </div>
    `;

    container.querySelector("#sup-add-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = readJSON(EXT.SUPPLIERS, []);
      list.unshift({ id: "SUP-" + Date.now(), name: fd.get("name").trim(), contact: fd.get("contact").trim(), phone: fd.get("phone").trim(), gstin: fd.get("gstin").trim().toUpperCase(), city: fd.get("city").trim() });
      writeJSON(EXT.SUPPLIERS, list);
      toast("Supplier added!");
      renderSuppliersPurchases(container);
    };

    container.querySelector("#po-create-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const sup = suppliers.find((x) => x.id === fd.get("supplierId"));
      const qty = Math.max(1, Number(fd.get("qty") || 1));
      const unitCost = Math.max(1, Number(fd.get("unitCost") || 1));
      const list = readJSON(EXT.PURCHASE_ORDERS, []);
      list.unshift({ id: "PO-" + Math.floor(10000 + Math.random() * 90000), supplierId: sup?.id || "", supplierName: sup?.name || "Supplier", productId: fd.get("productId"), qty, unitCost, total: qty * unitCost, status: "Ordered", createdAt: new Date().toISOString() });
      writeJSON(EXT.PURCHASE_ORDERS, list);
      toast("Purchase Order raised!");
      renderSuppliersPurchases(container);
    };

    container.querySelectorAll("[data-po-recv]").forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.poRecv);
        const list = readJSON(EXT.PURCHASE_ORDERS, []);
        const po = list[idx];
        if (!po || po.status === "Received") return;
        s.runTransaction([EXT.PURCHASE_ORDERS, EXT.WAREHOUSES, EXT.STOCK_MOVEMENTS, "bigtoy_price_" + po.productId], () => {
          po.status = "Received";
          po.receivedAt = new Date().toISOString();
          writeJSON(EXT.PURCHASE_ORDERS, list);

          const cur = window.BIGtoyPricing.getProductPricing(po.productId);
          const nextQty = Number(cur.stockQty || 0) + Number(po.qty || 0);
          const ov = readJSON("bigtoy_price_" + po.productId, {});
          writeJSON("bigtoy_price_" + po.productId, { ...ov, mrp: cur.mrp, price: cur.price, stockQty: nextQty, stock: "In Stock" });

          const whs = warehouses;
          if (whs[0]) {
            whs[0].stockMap = whs[0].stockMap || {};
            whs[0].stockMap[po.productId] = Number(whs[0].stockMap[po.productId] || 0) + Number(po.qty || 0);
            writeJSON(EXT.WAREHOUSES, whs);
          }
          const mLog = readJSON(EXT.STOCK_MOVEMENTS, []);
          mLog.unshift({ id: "MOV-" + Date.now(), type: "PO Received", productId: po.productId, productName: cur.title, warehouseId: whs[0]?.id || "WH-VIRAR", delta: Number(po.qty), resultingQty: nextQty, reason: `Received via ${po.id}`, createdAt: new Date().toISOString() });
          writeJSON(EXT.STOCK_MOVEMENTS, mLog.slice(0, 200));
        });
        toast(`PO ${po.id} received & stock updated!`);
        renderSuppliersPurchases(container);
      };
    });
  }

  // ==================== #4 ADVANCED ORDERS + RETURNS & EXCHANGES ====================
  function enhanceOrders(container) {
    if (!container || container.querySelector("#bt-enterprise-orders")) return;
    const s = store();
    const orders = readJSON("bigtoy_orders", []);
    const wrap = document.createElement("div");
    wrap.id = "bt-enterprise-orders";
    wrap.className = "panel-card p-5 space-y-4 border-racing-red/40";
    wrap.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-headline text-base font-bold text-white">Enterprise Order Operations, Labels, Timeline &amp; Fraud Screening</h3>
          <p class="text-xs text-dark-on-surface-variant">Filter orders, bulk-update statuses, print thermal shipping labels, edit order details, issue partial cancellations/refunds, and inspect timelines.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" id="ord-bulk-inv-btn" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Bulk Print Invoices</button>
          <button type="button" id="ord-bulk-xls-btn" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Excel (.xls)</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
        <input id="ord-flt-q" placeholder="Filter Order ID, Phone, City..." class="panel-input" />
        <select id="ord-flt-status" class="panel-input">
          <option value="">All Statuses</option>
          ${["Confirmed", "Accepted", "Packed", "Shipped", "Delivered", "Cancelled", "Refund Requested", "Refunded"].map((st) => `<option value="${st}">${st}</option>`).join("")}
        </select>
        <select id="ord-flt-pay" class="panel-input">
          <option value="">All Payment Methods</option>
          <option value="UPI">UPI</option>
          <option value="COD">COD</option>
          <option value="Razorpay">Card / Net Banking</option>
        </select>
        <select id="ord-bulk-status" class="panel-input">
          <option value="">Bulk Set Status...</option>
          ${["Accepted", "Packed", "Shipped", "Delivered"].map((st) => `<option value="${st}">${st}</option>`).join("")}
        </select>
        <button type="button" id="ord-bulk-apply" class="px-3 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Apply to Selected</button>
      </div>

      <div id="ord-ent-list" class="space-y-2 max-h-96 overflow-y-auto"></div>

      <div id="ord-inspector-modal" class="hidden fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4 overflow-y-auto">
        <div class="w-full max-w-2xl bg-dark-surface-container border border-racing-red/60 rounded-2xl p-6 text-white space-y-4 my-auto" id="ord-inspector-body"></div>
      </div>
    `;
    container.appendChild(wrap);

    const renderFiltered = () => {
      const q = (wrap.querySelector("#ord-flt-q").value || "").toLowerCase().trim();
      const st = wrap.querySelector("#ord-flt-status").value;
      const pm = wrap.querySelector("#ord-flt-pay").value.toLowerCase();
      const all = readJSON("bigtoy_orders", []);
      const filtered = all
        .map((o, idx) => ({ o, idx }))
        .filter(({ o }) => {
          const hay = `${o.id} ${o.customerName || o.name || ""} ${o.mobile || ""} ${o.address || ""}`.toLowerCase();
          if (q && !hay.includes(q)) return false;
          if (st && (o.status || "Confirmed") !== st) return false;
          if (pm && !(o.paymentMethod || "").toLowerCase().includes(pm) && !(o.paymentMode || "").toLowerCase().includes(pm)) return false;
          return true;
        });

      const listEl = wrap.querySelector("#ord-ent-list");
      listEl.innerHTML = filtered.length
        ? filtered.map(({ o, idx }) => {
            const highRisk = Number(o.total || 0) >= 3000 || (o.paymentMode === "upi_utr" && !/^\d{12}$/.test(String(o.paymentReference || "")));
            return `
              <div class="bg-deep-black border ${highRisk ? "border-amber-500/60" : "border-dark-outline-variant"} rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <label class="flex items-center gap-2.5 cursor-pointer min-w-0">
                  <input type="checkbox" class="ord-chk rounded border-dark-outline bg-dark-charcoal text-racing-red" data-ord-idx="${idx}" />
                  <div>
                    <div class="font-semibold text-white">${esc(o.id)} • ₹${Number(o.total || 0)} ${highRisk ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px]">Review Risk</span>' : ""}</div>
                    <div class="text-[11px] text-dark-on-surface-variant">${esc(o.customerName || o.name || "Customer")} (${esc(o.mobile || "-")}) • ${esc(o.address || "-")}</div>
                  </div>
                </label>
                <div class="flex flex-wrap gap-1.5">
                  <button type="button" data-ord-inspect="${idx}" class="px-2.5 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">Edit / Timeline / Partial</button>
                  <button type="button" data-ord-label="${idx}" class="px-2.5 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white cursor-pointer">Shipping Label</button>
                </div>
              </div>`;
          }).join("")
        : `<p class="text-xs text-dark-outline">No orders match current filters.</p>`;

      listEl.querySelectorAll("[data-ord-inspect]").forEach((b) => {
        b.onclick = () => openOrderInspector(Number(b.dataset.ordInspect));
      });
      listEl.querySelectorAll("[data-ord-label]").forEach((b) => {
        b.onclick = () => openShippingLabelPrint(Number(b.dataset.ordLabel));
      });
    };

    const openShippingLabelPrint = (idx) => {
      const o = readJSON("bigtoy_orders", [])[idx];
      if (!o) return;
      const modal = wrap.querySelector("#ord-inspector-modal");
      const body = wrap.querySelector("#ord-inspector-body");
      body.innerHTML = `
        <div class="flex items-center justify-between border-b border-dark-outline-variant pb-2">
          <h4 class="font-headline font-bold">Thermal Shipping Label (4×6 Preview)</h4>
          <button type="button" id="lbl-close" class="px-2 py-1 rounded bg-dark-surface-container-high text-xs cursor-pointer">✕ Close</button>
        </div>
        <div class="bg-white text-black p-5 rounded-xl space-y-3 text-xs border-2 border-black">
          <div class="flex justify-between items-start border-b border-black pb-2">
            <div><strong class="text-base">BIGtoy AUTOCARE INDIA</strong><br/>Naringi Gaon, Virar West, Vasai-Virar, MH - 401305<br/>GSTIN: ${esc(o.sellerGstin || "27GGTPP6339C1ZT")}</div>
            <div class="text-right font-mono font-bold text-sm">${(o.paymentMethod || "").includes("COD") ? "COD: ₹" + o.total : "PREPAID"}</div>
          </div>
          <div>
            <div class="text-[10px] uppercase font-bold">Deliver To:</div>
            <div class="text-sm font-bold">${esc(o.customerName || o.name)} (${esc(o.mobile || "-")})</div>
            <div>${esc(o.address || "")}</div>
          </div>
          <div class="border-t border-b border-black py-2">${(o.items || []).map((it) => `${it.qty}× ${esc(it.name)}`).join(", ")}</div>
          <div class="flex justify-center pt-1">${s.toBarcodeSvg(o.trackingId || o.id)}</div>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="window.print()" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Print Label</button>
        </div>
      `;
      modal.classList.remove("hidden");
      body.querySelector("#lbl-close").onclick = () => modal.classList.add("hidden");
    };

    const openOrderInspector = (idx) => {
      const list = readJSON("bigtoy_orders", []);
      const o = list[idx];
      if (!o) return;
      const modal = wrap.querySelector("#ord-inspector-modal");
      const body = wrap.querySelector("#ord-inspector-body");
      const timeline = o.timeline || [{ status: "Order Placed", time: o.createdAt || o.date, note: o.paymentMethod }];
      body.innerHTML = `
        <div class="flex items-center justify-between border-b border-dark-outline-variant pb-3">
          <div><h4 class="font-headline text-lg font-bold">Order ${esc(o.id)} — Edit, Notes &amp; Partial Actions</h4><p class="text-xs text-dark-on-surface-variant">Customer: ${esc(o.customerName || o.name)} • ₹${Number(o.total || 0)}</p></div>
          <button type="button" id="ins-close" class="px-3 py-1 rounded bg-dark-surface-container-high text-xs cursor-pointer">✕ Close</button>
        </div>
        <form id="ins-edit-form" class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div><label class="block text-dark-on-surface-variant mb-1">Delivery Address</label><input name="address" value="${esc(o.address || "")}" class="panel-input" /></div>
          <div><label class="block text-dark-on-surface-variant mb-1">Tracking AWB / Courier</label><input name="trackingId" value="${esc(o.trackingId || "")}" class="panel-input" /></div>
          <div class="sm:col-span-2"><label class="block text-dark-on-surface-variant mb-1">Internal Staff Note</label><textarea name="internalNote" rows="2" class="panel-input">${esc(o.internalNote || "")}</textarea></div>
          <div class="sm:col-span-2 flex flex-wrap gap-2">
            <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold cursor-pointer">Save Edits &amp; Note</button>
            <button type="button" id="ins-part-refund-btn" class="px-3 py-2 rounded-lg bg-amber-600 text-white font-semibold cursor-pointer">Partial Cancel / Refund</button>
            <button type="button" id="ins-ret-btn" class="px-3 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white font-semibold cursor-pointer">Log Return / Exchange</button>
          </div>
        </form>
        <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3 space-y-1.5 text-xs">
          <div class="font-bold text-bright-red uppercase text-[10px]">Order Timeline</div>
          ${timeline.map((t) => `<div class="flex justify-between"><span><strong class="text-white">${esc(t.status)}</strong> ${t.note ? "• " + esc(t.note) : ""}</span><span class="text-dark-outline">${esc((t.time || "").slice(0, 16).replace("T", " "))}</span></div>`).join("")}
        </div>
      `;
      modal.classList.remove("hidden");
      body.querySelector("#ins-close").onclick = () => modal.classList.add("hidden");
      body.querySelector("#ins-edit-form").onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        o.address = fd.get("address").trim();
        o.trackingId = fd.get("trackingId").trim();
        o.internalNote = fd.get("internalNote").trim();
        o.timeline = timeline;
        o.timeline.unshift({ status: "Order Updated", time: new Date().toISOString(), note: o.trackingId ? "AWB " + o.trackingId : "Edited details/notes" });
        writeJSON("bigtoy_orders", list);
        toast("Order updated!");
        modal.classList.add("hidden");
        renderFiltered();
      };
      body.querySelector("#ins-part-refund-btn").onclick = () => {
        const partAmt = prompt("Enter partial refund / cancel amount (₹):", String(Math.round(Number(o.total || 0) / 2)));
        const n = Number(partAmt || 0);
        if (!n || n <= 0) return;
        o.partialRefundAmount = Number(o.partialRefundAmount || 0) + n;
        o.total = Math.max(0, Number(o.total || 0) - n);
        o.refundStatus = "Partial Refund (₹" + o.partialRefundAmount + ")";
        o.timeline = timeline;
        o.timeline.unshift({ status: "Partial Refund ₹" + n, time: new Date().toISOString(), note: "Partial cancellation adjusted" });
        writeJSON("bigtoy_orders", list);
        toast("Partial refund recorded!");
        modal.classList.add("hidden");
        renderFiltered();
      };
      body.querySelector("#ins-ret-btn").onclick = () => {
        const rets = readJSON(s.EXT_STORAGE.RETURNS_EXCHANGES, []);
        rets.unshift({ id: "RET-" + Date.now(), orderId: o.id, customerName: o.customerName || o.name, mobile: o.mobile, type: "Return / Exchange", reason: "Logged from Order Inspector", status: "Requested", refundAmount: o.total, createdAt: new Date().toISOString() });
        writeJSON(s.EXT_STORAGE.RETURNS_EXCHANGES, rets);
        toast("Added to Returns & Refunds hub!");
        modal.classList.add("hidden");
      };
    };

    wrap.querySelector("#ord-flt-q").oninput = renderFiltered;
    wrap.querySelector("#ord-flt-status").onchange = renderFiltered;
    wrap.querySelector("#ord-flt-pay").onchange = renderFiltered;

    wrap.querySelector("#ord-bulk-apply").onclick = () => {
      const targetStatus = wrap.querySelector("#ord-bulk-status").value;
      if (!targetStatus) return;
      const checks = Array.from(wrap.querySelectorAll(".ord-chk:checked")).map((c) => Number(c.dataset.ordIdx));
      if (!checks.length) {
        toast("Select at least one order first.");
        return;
      }
      const list = readJSON("bigtoy_orders", []);
      checks.forEach((i) => {
        if (list[i]) {
          list[i].status = targetStatus;
          list[i].timeline = list[i].timeline || [];
          list[i].timeline.unshift({ status: targetStatus, time: new Date().toISOString(), note: "Bulk updated" });
        }
      });
      writeJSON("bigtoy_orders", list);
      toast(`Updated ${checks.length} orders to ${targetStatus}!`);
      renderFiltered();
    };

    wrap.querySelector("#ord-bulk-xls-btn").onclick = () => {
      const list = readJSON("bigtoy_orders", []);
      s.exportExcelCSV("bigtoy-orders-bulk.xls", ["Order ID", "Date", "Customer", "Mobile", "Address", "Total INR", "Payment", "Status", "Tracking ID"], list.map((o) => [o.id, o.date, o.customerName || o.name, o.mobile, o.address, o.total, o.paymentMethod, o.status, o.trackingId]), true);
    };

    wrap.querySelector("#ord-bulk-inv-btn").onclick = () => {
      const checks = Array.from(wrap.querySelectorAll(".ord-chk:checked")).map((c) => Number(c.dataset.ordIdx));
      const list = readJSON("bigtoy_orders", []);
      const picked = checks.length ? checks.map((i) => list[i]).filter(Boolean) : list;
      if (!picked.length || !window.BIGtoyInvoice) return;
      const combined = picked.map((o) => `<div style="page-break-after:always;margin-bottom:28px;border:1px solid #ddd;padding:18px;border-radius:8px;">${window.BIGtoyInvoice.buildInvoiceBodyHtml(o)}</div>`).join("");
      const win = window.open("", "_blank");
      if (win) {
        win.document.write(`<html><head><title>BIGtoy Bulk GST Invoices</title></head><body style="font-family:sans-serif;padding:20px;">${combined}<script>window.print()</script></body></html>`);
        win.document.close();
      }
    };

    renderFiltered();
  }

  function renderReturnsRefunds(container) {
    const s = store();
    const EXT = s.EXT_STORAGE;
    const returnsList = readJSON(EXT.RETURNS_EXCHANGES, []);
    const orders = readJSON("bigtoy_orders", []);

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">Returns, Exchanges &amp; Partial Refunds Hub</h2>
        <p class="text-xs text-dark-on-surface-variant">Handle customer returns, replacements/exchanges, quality checks, and partial refund disbursements without altering cancelled order records.</p>
      </div>

      <form id="ret-create-form" class="panel-card p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Order</label>
          <select name="orderId" class="panel-input">${orders.length ? orders.map((o) => `<option value="${esc(o.id)}">${esc(o.id)} (₹${o.total})</option>`).join("") : `<option value="MANUAL">Manual Return</option>`}</select>
        </div>
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Request Type</label>
          <select name="type" class="panel-input"><option value="Return">Return &amp; Refund</option><option value="Exchange">Product Exchange</option><option value="Partial Refund">Partial Refund</option></select>
        </div>
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Refund / Adjustment ₹</label>
          <input name="amount" type="number" min="0" value="0" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Reason</label>
          <input name="reason" required placeholder="e.g. Damaged nozzle / wrong scent" class="panel-input" />
        </div>
        <button type="submit" class="py-2.5 px-4 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">+ Log Return</button>
      </form>

      <div class="panel-card p-5 overflow-x-auto">
        ${returnsList.length ? `<table class="w-full text-left text-xs min-w-[720px]">
          <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
            <tr><th class="py-2">Return ID</th><th class="py-2">Order</th><th class="py-2">Type</th><th class="py-2">Reason</th><th class="py-2">Status</th><th class="py-2 text-right">Update</th></tr>
          </thead>
          <tbody class="divide-y divide-dark-outline-variant">
            ${returnsList.map((r, i) => `
              <tr>
                <td class="py-2.5 font-mono text-white">${esc(r.id)}</td>
                <td class="py-2.5">${esc(r.orderId)} (${esc(r.customerName || "Customer")})</td>
                <td class="py-2.5">${esc(r.type)} • ₹${Number(r.refundAmount || 0)}</td>
                <td class="py-2.5">${esc(r.reason)}</td>
                <td class="py-2.5">
                  <select data-ret-st="${i}" class="panel-input !w-36 !py-1">
                    ${["Requested", "Pickup Scheduled", "QC Passed", "Exchange Dispatched", "Refunded", "Rejected"].map((st) => `<option value="${st}" ${r.status === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </td>
                <td class="py-2.5 text-right"><button type="button" data-ret-save="${i}" class="px-3 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Save</button></td>
              </tr>`).join("")}
          </tbody>
        </table>` : `<p class="text-xs text-dark-outline">No returns or exchanges logged yet.</p>`}
      </div>
    `;

    container.querySelector("#ret-create-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const oid = fd.get("orderId");
      const ord = orders.find((o) => o.id === oid);
      const list = readJSON(EXT.RETURNS_EXCHANGES, []);
      list.unshift({ id: "RET-" + Math.floor(1000 + Math.random() * 9000), orderId: oid, customerName: ord?.customerName || "Customer", type: fd.get("type"), refundAmount: Number(fd.get("amount") || 0), reason: fd.get("reason").trim(), status: "Requested", createdAt: new Date().toISOString() });
      writeJSON(EXT.RETURNS_EXCHANGES, list);
      toast("Return / Exchange logged!");
      renderReturnsRefunds(container);
    };

    container.querySelectorAll("[data-ret-save]").forEach((b) => {
      b.onclick = () => {
        const i = Number(b.dataset.retSave);
        const list = readJSON(EXT.RETURNS_EXCHANGES, []);
        list[i].status = container.querySelector(`[data-ret-st="${i}"]`).value;
        writeJSON(EXT.RETURNS_EXCHANGES, list);
        toast("Return status updated!");
      };
    });
  }

  // ==================== #8 FINANCE & ACCOUNTING UPGRADES ====================
  function enhancePayments(container) {
    if (!container || container.querySelector("#bt-enterprise-finance")) return;
    const s = store();
    const EXT = s.EXT_STORAGE;
    const snap = computeBusinessSnapshot();
    const expenses = readJSON(EXT.EXPENSES, []);
    const supPays = readJSON(EXT.SUPPLIER_PAYMENTS, []);
    const codList = readJSON(EXT.COD_SETTLEMENTS, []);

    const wrap = document.createElement("div");
    wrap.id = "bt-enterprise-finance";
    wrap.className = "space-y-4 pt-2";
    wrap.innerHTML = `
      <div class="panel-card p-5 space-y-4 border-racing-red/40">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-headline text-base font-bold text-white">Profit &amp; Loss, Expenses, COD Settlement &amp; Cash Flow Accounting</h3>
            <p class="text-xs text-dark-on-surface-variant">Real-time Profit &amp; Loss derived from active orders, COGS (${snap.totalCogs}), and recorded expenses (${snap.totalExpenses}).</p>
          </div>
          <div class="flex gap-2">
            <button type="button" id="fin-exp-csv" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Financial CSV</button>
            <button type="button" id="fin-exp-xls" class="px-3 py-1.5 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Export Excel (.xls)</button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3"><div class="text-dark-outline uppercase text-[10px]">Cost of Goods (COGS)</div><div class="font-headline text-lg font-bold text-white mt-1">₹${snap.totalCogs}</div></div>
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3"><div class="text-dark-outline uppercase text-[10px]">Gross Profit</div><div class="font-headline text-lg font-bold text-emerald-400 mt-1">₹${snap.grossProfit}</div></div>
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3"><div class="text-dark-outline uppercase text-[10px]">Operating Expenses</div><div class="font-headline text-lg font-bold text-amber-300 mt-1">₹${snap.totalExpenses}</div></div>
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3"><div class="text-dark-outline uppercase text-[10px]">Net Cash Flow / Profit</div><div class="font-headline text-lg font-bold ${snap.netProfit >= 0 ? "text-emerald-400" : "text-bright-red"} mt-1">₹${snap.netProfit}</div></div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form id="fin-expense-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2.5 text-xs">
            <div class="font-bold text-white">Add Business Expense / Courier / Ad Spend</div>
            <div class="grid grid-cols-2 gap-2">
              <input name="title" required placeholder="Expense (e.g. Meta Ads / Boxes)" class="panel-input" />
              <input name="amount" type="number" min="1" required placeholder="Amount (₹)" class="panel-input" />
              <select name="category" class="panel-input"><option>Packaging</option><option>Courier &amp; Shipping</option><option>Marketing &amp; Ads</option><option>Raw Material</option><option>Rent &amp; Utilities</option></select>
              <input name="date" type="date" value="${new Date().toISOString().slice(0, 10)}" class="panel-input" />
            </div>
            <button type="submit" class="px-3.5 py-1.5 rounded-lg btn-red text-white font-semibold cursor-pointer">+ Record Expense</button>
            <div class="max-h-32 overflow-y-auto space-y-1 pt-1">
              ${expenses.map((ex, i) => `<div class="flex justify-between items-center border-b border-dark-outline-variant py-1"><span>${esc(ex.title)} (${esc(ex.category)})</span><span><strong class="text-amber-300">₹${ex.amount}</strong> <button type="button" data-del-exp="${i}" class="text-bright-red ml-2 cursor-pointer">×</button></span></div>`).join("") || `<p class="text-dark-outline">No expenses recorded yet.</p>`}
            </div>
          </form>

          <form id="fin-suppay-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2.5 text-xs">
            <div class="font-bold text-white">Supplier Payments &amp; COD Settlement Ledger</div>
            <div class="grid grid-cols-2 gap-2">
              <select name="kind" class="panel-input"><option value="supplier">Supplier Payment</option><option value="cod">COD Courier Remittance</option></select>
              <input name="party" required placeholder="Supplier / Courier Name" class="panel-input" />
              <input name="amount" type="number" min="1" required placeholder="Amount (₹)" class="panel-input" />
              <input name="ref" placeholder="UTR / Remittance Ref" class="panel-input" />
            </div>
            <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">+ Log Settlement</button>
            <div class="max-h-32 overflow-y-auto space-y-1 pt-1">
              ${[...supPays.map((x) => `SUP: ${x.party} ₹${x.amount} (${x.ref})`), ...codList.map((x) => `COD: ${x.party} ₹${x.amount} (${x.ref})`)].map((line) => `<div class="border-b border-dark-outline-variant py-1 text-dark-on-surface-variant">${esc(line)}</div>`).join("") || `<p class="text-dark-outline">No supplier or COD remittances logged yet.</p>`}
            </div>
          </form>
        </div>

        <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-2 text-xs">
          <div class="font-bold text-white">Payment Gateway &amp; Order Reconciliation (${snap.orders.length} Orders)</div>
          <div class="max-h-40 overflow-y-auto">
            <table class="w-full text-left">
              <thead class="text-dark-outline border-b border-dark-outline-variant"><tr><th class="py-1">Order</th><th class="py-1">Mode</th><th class="py-1">Gateway / UTR Ref</th><th class="py-1">Status</th><th class="py-1 text-right">Amount</th></tr></thead>
              <tbody class="divide-y divide-dark-outline-variant">
                ${snap.orders.slice(0, 20).map((o) => `<tr><td class="py-1 text-white font-mono">${esc(o.id)}</td><td class="py-1">${esc(o.paymentMethod || o.paymentMode)}</td><td class="py-1 font-mono">${esc(o.paymentReference || "-")}</td><td class="py-1">${esc(o.paymentStatus || o.status)}</td><td class="py-1 text-right font-bold text-white">₹${Number(o.total || 0)}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
    container.appendChild(wrap);

    wrap.querySelector("#fin-expense-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = readJSON(EXT.EXPENSES, []);
      list.unshift({ id: "EXP-" + Date.now(), title: fd.get("title").trim(), amount: Number(fd.get("amount") || 0), category: fd.get("category"), date: fd.get("date") });
      writeJSON(EXT.EXPENSES, list);
      toast("Expense saved!");
      wrap.remove();
      enhancePayments(container);
    };
    wrap.querySelectorAll("[data-del-exp]").forEach((b) => {
      b.onclick = () => {
        const list = readJSON(EXT.EXPENSES, []);
        list.splice(Number(b.dataset.delExp), 1);
        writeJSON(EXT.EXPENSES, list);
        wrap.remove();
        enhancePayments(container);
      };
    });
    wrap.querySelector("#fin-suppay-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const key = fd.get("kind") === "cod" ? EXT.COD_SETTLEMENTS : EXT.SUPPLIER_PAYMENTS;
      const list = readJSON(key, []);
      list.unshift({ id: "SET-" + Date.now(), party: fd.get("party").trim(), amount: Number(fd.get("amount") || 0), ref: fd.get("ref").trim() || "-", date: new Date().toISOString().slice(0, 10) });
      writeJSON(key, list);
      toast("Settlement recorded!");
      wrap.remove();
      enhancePayments(container);
    };
    wrap.querySelector("#fin-exp-csv").onclick = () => {
      s.exportExcelCSV("bigtoy-financial-report.csv", ["Metric", "Amount INR"], [["Total Revenue", snap.totalRevenue], ["COGS", snap.totalCogs], ["Gross Profit", snap.grossProfit], ["Operating Expenses", snap.totalExpenses], ["Net Profit", snap.netProfit], ["Pending COD/Payments", snap.pendingPayments]]);
    };
    wrap.querySelector("#fin-exp-xls").onclick = () => {
      s.exportExcelCSV("bigtoy-financial-report.xls", ["Metric", "Amount INR"], [["Total Revenue", snap.totalRevenue], ["COGS", snap.totalCogs], ["Gross Profit", snap.grossProfit], ["Operating Expenses", snap.totalExpenses], ["Net Profit", snap.netProfit], ["Pending COD/Payments", snap.pendingPayments]], true);
    };
  }

  function enhanceGstInvoices(container) {
    if (!container || container.querySelector("#bt-enterprise-notes")) return;
    const s = store();
    const EXT = s.EXT_STORAGE;
    const notes = readJSON(EXT.CREDIT_DEBIT_NOTES, []);
    const orders = readJSON("bigtoy_orders", []);

    const box = document.createElement("div");
    box.id = "bt-enterprise-notes";
    box.className = "panel-card p-5 space-y-4 border-racing-red/40";
    box.innerHTML = `
      <div>
        <h3 class="font-headline text-base font-bold text-white">4. GST Credit Notes &amp; Debit Notes (B2B / Return Tax Adjustments)</h3>
        <p class="text-xs text-dark-on-surface-variant">Issue compliant GST Credit Notes (on refunds/returns) and Debit Notes (on price adjustments) linked to invoices.</p>
      </div>
      <form id="gst-note-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs items-end">
        <div><label class="block text-dark-on-surface-variant mb-1">Note Type</label><select name="noteType" class="panel-input"><option value="Credit Note">Credit Note (CN)</option><option value="Debit Note">Debit Note (DN)</option></select></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Against Order</label><select name="orderId" class="panel-input">${orders.length ? orders.map((o) => `<option value="${esc(o.id)}">${esc(o.id)} (${esc(o.customerName || o.name)})</option>`).join("") : `<option value="GENERAL">General Adjustment</option>`}</select></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Amount (Incl. GST ₹)</label><input name="amount" type="number" min="1" required class="panel-input" /></div>
        <div><label class="block text-dark-on-surface-variant mb-1">Reason</label><input name="reason" required placeholder="Return / Rate difference" class="panel-input" /></div>
        <button type="submit" class="py-2.5 px-3 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">+ Issue Note</button>
      </form>
      <div class="space-y-1.5 text-xs">
        ${notes.map((n) => `<div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 flex justify-between items-center"><span><strong class="text-white">${esc(n.noteNo)}</strong> (${esc(n.noteType)}) • Order ${esc(n.orderId)} • ₹${n.amount} — ${esc(n.reason)}</span><button type="button" onclick="window.print()" class="text-bright-red hover:underline cursor-pointer">Print</button></div>`).join("") || `<p class="text-xs text-dark-outline">No GST Credit or Debit Notes issued yet.</p>`}
      </div>
    `;
    container.appendChild(box);

    box.querySelector("#gst-note-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const t = fd.get("noteType");
      const prefix = t === "Credit Note" ? "CN-" : "DN-";
      const list = readJSON(EXT.CREDIT_DEBIT_NOTES, []);
      list.unshift({ id: Date.now(), noteNo: prefix + Math.floor(10000 + Math.random() * 90000), noteType: t, orderId: fd.get("orderId"), amount: Number(fd.get("amount") || 0), reason: fd.get("reason").trim(), date: new Date().toISOString().slice(0, 10) });
      writeJSON(EXT.CREDIT_DEBIT_NOTES, list);
      toast(`${t} issued!`);
      box.remove();
      enhanceGstInvoices(container);
    };
  }

  window.BIGtoyEnterpriseOps = {
    computeBusinessSnapshot,
    enhanceDashboard,
    enhanceProducts,
    renderInventoryWarehouses,
    renderSuppliersPurchases,
    enhanceOrders,
    renderReturnsRefunds,
    enhancePayments,
    enhanceGstInvoices,
  };
})();
