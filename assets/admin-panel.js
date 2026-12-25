(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const STORAGE = {
    SITE_SETTINGS: "bigtoy_site_settings",
    CUSTOM_PRODUCTS: "bigtoy_custom_products",
    DELETED_PRODUCTS: "bigtoy_deleted_products",
    CATEGORIES: "bigtoy_categories",
    REVIEWS: "bigtoy_reviews",
    ORDERS: "bigtoy_orders",
    ACCOUNTS: "bigtoy_accounts",
    PAYMENTS: "bigtoy_payment_settings",
    COUPONS: "bigtoy_coupons",
    STAFF: "bigtoy_staff_accounts",
    SECURITY: "bigtoy_admin_security",
    ACTIVITIES: "bigtoy_admin_activities",
    LOGINS: "bigtoy_admin_logins",
    ANALYTICS: "bigtoy_analytics",
    ERROR_LOGS: "bigtoy_error_logs",
    CHECKLIST: "bigtoy_owner_checklist",
    INFRA: "bigtoy_infra_vault",
    CART: "bigtoy_cart",
    GST_SETTINGS: "bigtoy_gst_settings",
    FESTIVE_THEME: "bigtoy_festive_theme",
  };

  const ROLE_PERMISSIONS = {
    owner: [
      "overview",
      "cms",
      "themes",
      "products",
      "orders",
      "cancelled",
      "customers",
      "payments",
      "gst",
      "marketing",
      "security",
      "analytics",
      "staff",
      "inventory",
      "suppliers",
      "returns",
      "shipping",
      "fitment",
      "ai",
      "crm",
      "automation",
      "reports",
      "notifications",
      "settings",
    ],
    manager: [
      "overview",
      "cms",
      "themes",
      "products",
      "orders",
      "cancelled",
      "customers",
      "marketing",
      "analytics",
      "inventory",
      "suppliers",
      "returns",
      "shipping",
      "fitment",
      "ai",
      "crm",
      "reports",
      "notifications",
    ],
    staff: [
      "overview",
      "orders",
      "cancelled",
      "products",
      "inventory",
      "returns",
      "shipping",
      "notifications",
    ],
  };

  const NAV_ITEMS = [
    { id: "overview", label: "Dashboard", icon: "dashboard", group: "Core Owner Panel" },
    { id: "orders", label: "Orders", icon: "receipt_long", group: "Core Owner Panel" },
    { id: "cancelled", label: "Cancelled Orders", icon: "cancel_presentation", group: "Core Owner Panel" },
    { id: "products", label: "Products", icon: "inventory_2", group: "Core Owner Panel" },
    { id: "customers", label: "Customers", icon: "group", group: "Core Owner Panel" },
    { id: "payments", label: "Payments", icon: "payments", group: "Core Owner Panel" },
    { id: "gst", label: "GST & Invoices", icon: "description", group: "Core Owner Panel" },
    { id: "marketing", label: "Marketing", icon: "campaign", group: "Core Owner Panel" },
    { id: "themes", label: "Themes", icon: "celebration", group: "Core Owner Panel" },
    { id: "cms", label: "Website & CMS", icon: "web", group: "Core Owner Panel" },
    { id: "analytics", label: "Analytics", icon: "analytics", group: "Core Owner Panel" },
    { id: "security", label: "Security & Tech", icon: "shield_lock", group: "Core Owner Panel" },
    { id: "staff", label: "Staff & Roles", icon: "admin_panel_settings", group: "Core Owner Panel" },
    { id: "inventory", label: "Inventory & Warehouses", icon: "warehouse", group: "Supply & Logistics" },
    { id: "suppliers", label: "Suppliers & Purchases", icon: "local_shipping", group: "Supply & Logistics" },
    { id: "returns", label: "Returns & Refunds", icon: "assignment_return", group: "Supply & Logistics" },
    { id: "shipping", label: "Shipping & Logistics", icon: "package_2", group: "Supply & Logistics" },
    { id: "fitment", label: "Vehicle Fitment", icon: "directions_car", group: "Growth, Fitment & AI" },
    { id: "ai", label: "BIGtoy AI Intelligence", icon: "neurology", group: "Growth, Fitment & AI" },
    { id: "crm", label: "CRM & Loyalty", icon: "loyalty", group: "Growth, Fitment & AI" },
    { id: "automation", label: "Automation Center", icon: "bolt", group: "Automation & Settings" },
    { id: "reports", label: "Advanced Reports", icon: "bar_chart", group: "Automation & Settings" },
    { id: "notifications", label: "Global Notifications", icon: "notifications", group: "Automation & Settings" },
    { id: "settings", label: "Settings", icon: "tune", group: "Automation & Settings" },
  ];

  const DEFAULT_CHECKLIST = [
    { cat: "1. Website & Admin Panel Access", items: ["Super Admin Login", "Complete Dashboard Access", "Website Content Edit", "Homepage Management", "Header & Footer Management", "Banner Management", "Menu & Navigation Management", "Website Theme & Design Control", "Mobile & Desktop Layout Control", "SEO Settings Management"] },
    { cat: "2. Product Management", items: ["Add New Products", "Edit Product Details", "Delete Products", "Upload Product Images & Videos", "Manage Product Prices", "Manage MRP & Selling Price", "Manage Discounts & Offers", "Manage Product Categories", "Manage Product Stock", "Low Stock Notifications", "Product Reviews Management"] },
    { cat: "3. Order Management", items: ["View All Orders", "Accept / Reject Orders", "Update Order Status", "Cancel Orders", "Manage Returns & Refunds", "Download Invoices", "Download Order Reports", "Customer Order History", "Shipping & Tracking Management"] },
    { cat: "4. Customer Management", items: ["View Registered Customers", "Customer Name & Contact Details", "Customer Email & Phone Number", "Customer Address", "Customer Order History", "Block / Unblock Customers", "Manage Customer Accounts", "Export Customer Database"] },
    { cat: "5. Payment & Financial Management", items: ["Payment Gateway Dashboard", "UPI / Card / Net Banking Management", "COD Enable / Disable", "Transaction History", "Payment Status", "Refund Management", "Sales Reports", "Daily / Monthly / Yearly Revenue", "GST & Tax Reports"] },
    { cat: "6. Marketing Management", items: ["Coupon Code Creation", "Discount Management", "Homepage Promotional Banners", "Pop-up Management", "Email Notifications", "WhatsApp Notifications", "Google Analytics", "Meta Pixel", "Google Search Console", "Abandoned Cart Tracking"] },
    { cat: "7. Website Security & Technical Access", items: ["Domain Registrar Login", "Hosting Account Login", "GitHub Repository Owner Access", "Vercel Account Owner Access", "Database Owner Access", "DNS Management", "SSL Certificate Management", "Website Backup & Restore", "Admin Password Management", "Two-Factor Authentication (2FA)", "API Keys Management", "Website Error Logs", "Website Maintenance Control"] },
    { cat: "8. Reports & Analytics", items: ["Total Website Visitors", "Daily Visitors", "Total Orders", "Total Sales", "Conversion Rate", "Best-Selling Products", "Most Viewed Products", "Cart Abandonment Report", "Customer Growth Report", "Download Excel / CSV Reports"] },
    { cat: "9. Staff & Permission Management", items: ["Create Staff Accounts", "Create Admin Accounts", "Assign Different Roles", "Restrict Staff Permissions", "Remove Staff Access", "Track Admin Activities", "Login History"] },
  ];

  let activeTab = "overview";

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(msg) {
    const el = document.getElementById("panel-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window.__btToastTimer);
    window.__btToastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function getSession() {
    return window.BIGtoyAdmin && window.BIGtoyAdmin.getAdminSession();
  }

  function canAccess(tabId) {
    const s = getSession();
    if (!s) return false;
    const allowed = ROLE_PERMISSIONS[s.role] || [];
    return allowed.includes(tabId);
  }

  function logAction(action) {
    const s = getSession();
    if (s && window.BIGtoyAdmin && window.BIGtoyAdmin.recordLoginAndActivity) {
      window.BIGtoyAdmin.recordLoginAndActivity(s.username, s.role, action);
    }
  }

  function getPaymentSettings() {
    return {
      gatewayName: "Razorpay / UPI Direct",
      merchantUpiId: "bigtoyautocare@upi",
      keyId: "",
      mode: "live",
      upiEnabled: true,
      cardEnabled: true,
      netBankingEnabled: true,
      codEnabled: false,
      ...(readJSON(STORAGE.PAYMENTS, {})),
    };
  }

  function getSiteSettings() {
    return window.BIGtoyRuntime
      ? window.BIGtoyRuntime.getSiteSettings()
      : readJSON(STORAGE.SITE_SETTINGS, {});
  }

  function exportCSV(filename, headers, rows) {
    const lines = [
      headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(","),
      ...rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
  }

  function getCancelledOrderCount() {
    const orders = readJSON(STORAGE.ORDERS, []);
    return orders.filter(
      (o) => o.status === "Cancelled" || o.status === "Refund Requested" || o.cancelRequested
    ).length;
  }

  const collapsedGroups = {};

  function navigateToTab(tabId) {
    if (!tabId) return;
    activeTab = tabId;
    renderNav();
    renderActiveTab();
  }

  function renderNav() {
    const nav = document.getElementById("panel-nav");
    if (!nav) return;
    const cancelCount = getCancelledOrderCount();
    const visible = NAV_ITEMS.filter((item) => canAccess(item.id));
    const groups = [];
    visible.forEach((item) => {
      const g = item.group || "Core Owner Panel";
      let entry = groups.find((x) => x.name === g);
      if (!entry) {
        entry = { name: g, items: [] };
        groups.push(entry);
      }
      entry.items.push(item);
    });

    nav.innerHTML = groups
      .map(
        (grp) => `
      <div class="contents lg:block lg:mb-2">
        <button type="button" data-grp-toggle="${esc(grp.name)}" class="hidden lg:flex w-full items-center justify-between px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-dark-outline hover:text-white cursor-pointer">
          <span>${esc(grp.name)}</span>
          <span>${collapsedGroups[grp.name] ? "+" : "−"}</span>
        </button>
        <div class="contents ${collapsedGroups[grp.name] ? "lg:hidden" : "lg:flex lg:flex-col lg:gap-1"}">
          ${grp.items
            .map(
              (item) => `
            <button type="button" data-tab="${item.id}" class="nav-tab ${
                activeTab === item.id ? "active" : "border-transparent text-dark-on-surface-variant hover:text-white hover:bg-dark-surface-container"
              } border rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between gap-2 shrink-0 lg:w-full text-left cursor-pointer transition-colors">
              <span class="flex items-center gap-2.5">
                <span class="material-symbols-outlined text-[18px]">${item.icon}</span>
                <span>${item.label}</span>
              </span>
              ${item.id === "cancelled" && cancelCount > 0 ? `<span class="px-1.5 py-0.5 rounded-full bg-racing-red text-white text-[10px] font-bold">${cancelCount}</span>` : ""}
            </button>`
            )
            .join("")}
        </div>
      </div>`
      )
      .join("");

    nav.querySelectorAll("[data-grp-toggle]").forEach((b) => {
      b.onclick = () => {
        collapsedGroups[b.dataset.grpToggle] = !collapsedGroups[b.dataset.grpToggle];
        renderNav();
      };
    });

    nav.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.onclick = () => {
        navigateToTab(btn.dataset.tab);
      };
    });
  }

  function isRevenueOrder(o) {
    return o && !["Cancelled", "Refunded"].includes(o.status) && o.paymentStatus !== "Refunded";
  }

  function renderOverview(container) {
    const session = getSession();
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const orders = readJSON(STORAGE.ORDERS, []);
    const accounts = readJSON(STORAGE.ACCOUNTS, []);
    const analytics = readJSON(STORAGE.ANALYTICS, {});
    const settings = getSiteSettings();
    const lowStock = products.filter((p) => p.stock === "Out of Stock" || Number(p.stockQty) <= Number(settings.lowStockThreshold || 5));
    const totalSales = orders.filter(isRevenueOrder).reduce((s, o) => s + Number(o.total || 0), 0);

    const quickModules = [
      { id: "orders", title: "Orders", desc: "Accept, ship, invoice & track", stat: `${orders.length} orders`, icon: "receipt_long" },
      { id: "products", title: "Products", desc: "Prices, MRP, discounts & stock", stat: `${products.length} items`, icon: "inventory_2" },
      { id: "customers", title: "Customers", desc: "Accounts, phones & history", stat: `${accounts.length} users`, icon: "group" },
      { id: "payments", title: "Payments", desc: "UPI, cards, COD & GST sales", stat: `₹${totalSales}`, icon: "payments" },
      { id: "gst", title: "GST & Invoices", desc: "Customize GSTIN & Tax Invoice format", stat: esc(settings.gstin || "27GGTPP6339C1ZT"), icon: "description" },
      { id: "themes", title: "Festive Themes", desc: "Christmas snow, gifts & festival ON/OFF", stat: readJSON(STORAGE.FESTIVE_THEME, {}).enabled ? "ACTIVE" : "OFF", icon: "celebration" },
      { id: "marketing", title: "Marketing", desc: "Coupons, banners, pixels & WA", stat: `${readJSON(STORAGE.COUPONS, []).length} coupons`, icon: "campaign" },
      { id: "security", title: "Settings", desc: "Security, 2FA, backup & staff", stat: session.role.toUpperCase(), icon: "settings" },
    ].filter((m) => canAccess(m.id));

    const savedCheck = readJSON(STORAGE.CHECKLIST, null);
    const totalChecklistItems = DEFAULT_CHECKLIST.reduce((n, g) => n + g.items.length, 0);

    container.innerHTML = `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl sm:text-2xl font-bold text-white">BIGtoy Autocare — Owner Panel</h2>
          <p class="text-xs text-dark-on-surface-variant">Logged in as <strong class="text-white">${esc(session.username)}</strong> (${esc(session.role.toUpperCase())} access level).</p>
        </div>
        ${lowStock.length ? `<div class="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-semibold">Low Stock Alert: ${lowStock.length} product(s)</div>` : ""}
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase tracking-wider text-dark-outline">Total Revenue</div>
          <div class="font-headline text-2xl font-bold text-white mt-1">₹${totalSales}</div>
        </div>
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase tracking-wider text-dark-outline">Total Orders</div>
          <div class="font-headline text-2xl font-bold text-white mt-1">${orders.length}</div>
        </div>
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase tracking-wider text-dark-outline">Customers</div>
          <div class="font-headline text-2xl font-bold text-white mt-1">${accounts.length}</div>
        </div>
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase tracking-wider text-dark-outline">Site Visits</div>
          <div class="font-headline text-2xl font-bold text-bright-red mt-1">${analytics.totalVisitors || 0}</div>
        </div>
      </div>

      <div>
        <h3 class="font-headline text-sm uppercase tracking-wider text-dark-on-surface-variant mb-3">Quick Manage Modules</h3>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
          ${quickModules
            .map(
              (m) => `
            <div class="panel-card p-4 flex flex-col justify-between gap-3 hover:border-bright-red transition-colors">
              <div class="flex items-start justify-between gap-2">
                <span class="material-symbols-outlined text-bright-red text-2xl">${m.icon}</span>
                <span class="text-[11px] font-semibold text-dark-on-surface-variant">${esc(m.stat)}</span>
              </div>
              <div>
                <div class="font-headline font-bold text-white text-base">${m.title}</div>
                <div class="text-xs text-dark-on-surface-variant mt-0.5">${m.desc}</div>
              </div>
              <button type="button" data-quick-tab="${m.id}" class="py-2 px-3 rounded-lg btn-red text-white text-xs font-semibold uppercase tracking-wide cursor-pointer text-center">Manage</button>
            </div>`
            )
            .join("")}
        </div>
      </div>

      ${
        session.role === "owner"
          ? `<div class="panel-card p-5 space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 class="font-headline text-base font-bold text-white">Website Owner — Complete Access Checklist</h3>
                  <p class="text-xs text-dark-on-surface-variant">All ${totalChecklistItems} business, security &amp; technical controls tracked in one place.</p>
                </div>
                <button type="button" id="chk-mark-all" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Mark All Implemented</button>
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4" id="owner-checklist-grid"></div>
            </div>`
          : ""
      }
    `;

    container.querySelectorAll("[data-quick-tab]").forEach((b) => {
      b.onclick = () => {
        activeTab = b.dataset.quickTab;
        renderNav();
        renderActiveTab();
      };
    });

    const chkGrid = container.querySelector("#owner-checklist-grid");
    if (chkGrid) {
      const checkedMap = savedCheck || {};
      const renderChk = () => {
        chkGrid.innerHTML = DEFAULT_CHECKLIST.map(
          (grp) => `
          <div class="bg-deep-black border border-dark-outline-variant rounded-xl p-3.5 space-y-2">
            <div class="text-xs font-bold text-bright-red">${esc(grp.cat)}</div>
            <div class="space-y-1.5">
              ${grp.items
                .map((item) => {
                  const key = grp.cat + "::" + item;
                  const isChecked = savedCheck === null ? true : Boolean(checkedMap[key]);
                  return `<label class="flex items-center gap-2 text-xs text-dark-on-surface-variant cursor-pointer hover:text-white">
                    <input type="checkbox" data-chk-key="${esc(key)}" ${isChecked ? "checked" : ""} class="rounded border-dark-outline bg-dark-charcoal text-racing-red focus:ring-0" />
                    <span>${esc(item)}</span>
                  </label>`;
                })
                .join("")}
            </div>
          </div>`
        ).join("");

        chkGrid.querySelectorAll("[data-chk-key]").forEach((cb) => {
          cb.onchange = () => {
            const state = readJSON(STORAGE.CHECKLIST, {});
            if (savedCheck === null) {
              DEFAULT_CHECKLIST.forEach((g) => g.items.forEach((i) => (state[g.cat + "::" + i] = true)));
            }
            state[cb.dataset.chkKey] = cb.checked;
            writeJSON(STORAGE.CHECKLIST, state);
          };
        });
      };
      renderChk();

      const markAllBtn = container.querySelector("#chk-mark-all");
      if (markAllBtn) {
        markAllBtn.onclick = () => {
          const allTrue = {};
          DEFAULT_CHECKLIST.forEach((g) => g.items.forEach((i) => (allTrue[g.cat + "::" + i] = true)));
          writeJSON(STORAGE.CHECKLIST, allTrue);
          renderOverview(container);
          toast("Checklist updated!");
        };
      }
    }
  }

  function renderThemes(container) {
    const themeApi = window.BIGtoyThemes;
    const cfg = themeApi ? themeApi.getThemeConfig() : readJSON(STORAGE.FESTIVE_THEME, { enabled: false, preset: "christmas", intensity: "medium", showParticles: true, showDecorations: true, showGreeting: true, greetingText: "" });
    const presets = themeApi ? Object.values(themeApi.THEME_PRESETS) : [];

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Festive Website Themes Manager</h2>
          <p class="text-xs text-dark-on-surface-variant">Turn festival effects (such as Christmas snow, gifts &amp; tree decorations) ON or OFF across your live storefront anytime.</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="px-3 py-1 rounded-full text-xs font-bold ${cfg.enabled ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "bg-dark-surface-container border border-dark-outline-variant text-dark-outline"}">
            ${cfg.enabled ? "THEME ACTIVE: " + esc((themeApi && themeApi.THEME_PRESETS[cfg.preset]?.name) || cfg.preset) : "THEME OFF (Standard Storefront)"}
          </span>
          <button type="button" id="theme-master-toggle" class="px-4 py-2 rounded-lg ${cfg.enabled ? "bg-dark-surface-container-high border border-racing-red text-bright-red" : "btn-red text-white"} text-xs font-bold uppercase cursor-pointer">
            ${cfg.enabled ? "Turn Theme OFF" : "Turn Theme ON"}
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${presets
          .map((p) => {
            const isSelected = cfg.preset === p.id;
            const isLive = cfg.enabled && isSelected;
            const thumbStyle = p.bgImage
              ? `background-image:linear-gradient(180deg,rgba(6,12,28,0.22),rgba(6,12,28,0.65)),url('${p.bgImage}');background-size:cover;background-position:center;`
              : `background:${p.bgFallback};`;
            return `
              <div class="panel-card overflow-hidden flex flex-col justify-between ${isLive ? "border-racing-red shadow-lg shadow-racing-red/15" : ""}">
                <div class="h-28 w-full relative flex items-end p-3" style="${thumbStyle}">
                  <span class="px-2 py-0.5 rounded bg-black/70 border border-white/15 text-[10px] font-bold uppercase text-amber-300">${esc(p.badge)}</span>
                </div>
                <div class="p-4 flex flex-col justify-between gap-3 flex-1">
                  <div>
                    <div class="font-headline text-base font-bold text-white">${esc(p.name)}</div>
                    <p class="text-[11px] leading-relaxed text-dark-on-surface-variant mt-1">${esc(p.description || p.defaultGreeting)}</p>
                  </div>
                  <button type="button" data-select-preset="${esc(p.id)}" class="py-2 px-3 rounded-lg ${isLive ? "bg-emerald-600 text-white" : "btn-red text-white"} text-xs font-semibold uppercase tracking-wide cursor-pointer">
                    ${isLive ? "Active on Website ✓" : "Apply & Turn ON"}
                  </button>
                </div>
              </div>`;
          })
          .join("")}
      </div>

      <form id="theme-options-form" class="panel-card p-5 space-y-4">
        <h3 class="font-headline text-sm font-bold text-white">Theme Effects &amp; Display Options</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Animation Intensity</label>
            <select name="intensity" class="panel-input">
              <option value="subtle" ${cfg.intensity === "subtle" ? "selected" : ""}>Subtle (Light Snow / Sparkles)</option>
              <option value="medium" ${cfg.intensity === "medium" ? "selected" : ""}>Medium (Balanced Wonderland)</option>
              <option value="festive" ${cfg.intensity === "festive" ? "selected" : ""}>Full Festive Snowfall</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Custom Festive Greeting Bar Text (Optional)</label>
            <input name="greetingText" value="${esc(cfg.greetingText)}" placeholder="Leave blank to use selected theme greeting" class="panel-input" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="showParticles" ${cfg.showParticles !== false ? "checked" : ""} /> <span>Show Falling Snow / Sparkles</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="showDecorations" ${cfg.showDecorations !== false ? "checked" : ""} /> <span>Show Scenic Background &amp; Frosted Glass</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="showGreeting" ${cfg.showGreeting !== false ? "checked" : ""} /> <span>Show Festive Top Greeting</span>
          </label>
        </div>

        <div class="flex justify-end gap-2">
          <button type="submit" class="px-5 py-2.5 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Save Theme Options</button>
        </div>
      </form>

      <div class="panel-card p-5 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="font-headline text-sm font-bold text-white">Live Scenic Background &amp; Frosted Card Preview</h3>
          <a href="/" target="_blank" rel="noopener noreferrer" class="text-xs text-bright-red hover:underline">View on Live Website →</a>
        </div>
        <div id="theme-preview-stage" class="relative h-72 rounded-xl bg-[#050507] border border-dark-outline-variant overflow-hidden flex flex-col justify-between p-4">
          <div class="relative z-10 flex items-center justify-between rounded-xl px-4 py-2 bg-[#080f22]/70 border border-white/15 backdrop-blur-md">
            <img src="/uploads/bigtoy-logo.png" alt="BIGtoy Autocare" class="h-7 w-auto object-contain" />
            <span class="text-[10px] tracking-wider uppercase text-amber-200 hidden sm:inline">${esc((themeApi && themeApi.THEME_PRESETS[cfg.preset]?.defaultGreeting) || "BIGtoy AUTOCARE")}</span>
          </div>
          <div class="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto w-full my-auto">
            <div class="rounded-xl p-3 bg-[#0c152e]/75 border border-white/15 backdrop-blur-md flex items-center gap-3">
              <img src="/uploads/17-7655e7.png" alt="Lavender Shampoo" class="w-12 h-12 rounded-lg bg-white object-contain p-1 shrink-0" />
              <div class="min-w-0 flex-1">
                <div class="text-xs font-bold text-white truncate">Lavender Shampoo 200ml</div>
                <div class="text-[11px] text-dark-on-surface-variant">₹139 <span class="line-through text-dark-outline">₹149</span> <span class="px-1 py-0.5 rounded bg-racing-red text-white text-[9px] font-bold">7% OFF</span></div>
              </div>
            </div>
            <div class="rounded-xl p-3 bg-[#0c152e]/75 border border-white/15 backdrop-blur-md flex items-center gap-3">
              <img src="/uploads/6-26fe2a.png" alt="Blue Foam" class="w-12 h-12 rounded-lg bg-white object-contain p-1 shrink-0" />
              <div class="min-w-0 flex-1">
                <div class="text-xs font-bold text-white truncate">Blue Foam Shampoo 200ml</div>
                <div class="text-[11px] text-dark-on-surface-variant">₹169 <span class="line-through text-dark-outline">₹199</span> <span class="px-1 py-0.5 rounded bg-racing-red text-white text-[9px] font-bold">15% OFF</span></div>
              </div>
            </div>
          </div>
          <p class="relative z-10 text-center text-[11px] text-white/80 drop-shadow">${
            cfg.enabled
              ? "Scenic background scenery shines through frosted glass product cards & sections without changing your layout."
              : "Theme is OFF — standard BIGtoy Obsidian dark background active."
          }</p>
        </div>
      </div>
    `;

    const stage = container.querySelector("#theme-preview-stage");
    if (stage && themeApi && cfg.enabled) {
      themeApi.renderThemeInto(stage, cfg, true);
    }

    container.querySelector("#theme-master-toggle").onclick = () => {
      const next = { ...cfg, enabled: !cfg.enabled };
      if (themeApi) themeApi.saveThemeConfig(next);
      else writeJSON(STORAGE.FESTIVE_THEME, next);
      logAction(`Turned Festive Theme ${next.enabled ? "ON (" + next.preset + ")" : "OFF"}`);
      toast(next.enabled ? "Festive theme turned ON!" : "Festive theme turned OFF!");
      renderThemes(container);
    };

    container.querySelectorAll("[data-select-preset]").forEach((btn) => {
      btn.onclick = () => {
        const next = { ...cfg, enabled: true, preset: btn.dataset.selectPreset };
        if (themeApi) themeApi.saveThemeConfig(next);
        else writeJSON(STORAGE.FESTIVE_THEME, next);
        logAction(`Activated Festive Theme: ${next.preset}`);
        toast(`Activated ${next.preset} theme on website!`);
        renderThemes(container);
      };
    });

    container.querySelector("#theme-options-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = {
        ...cfg,
        intensity: fd.get("intensity") || "medium",
        greetingText: fd.get("greetingText").trim(),
        showParticles: Boolean(fd.get("showParticles")),
        showDecorations: Boolean(fd.get("showDecorations")),
        showGreeting: Boolean(fd.get("showGreeting")),
      };
      if (themeApi) themeApi.saveThemeConfig(next);
      else writeJSON(STORAGE.FESTIVE_THEME, next);
      logAction("Updated festive theme options");
      toast("Theme options saved!");
      renderThemes(container);
    };
  }

  function renderCMS(container) {
    const s = getSiteSettings();
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Website, Header, Footer &amp; SEO Management</h2>
          <p class="text-xs text-dark-on-surface-variant">Control announcement bar, SEO metadata, theme color, support contacts, and launch live visual page editing.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" id="cms-open-offer-slider" class="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white text-xs font-semibold hover:border-bright-red cursor-pointer">Manage Hero Offer Slider →</button>
          <a href="/" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold">Launch Live Storefront Visual Editor →</a>
        </div>
      </div>

      <form id="cms-form" class="grid grid-cols-1 md:grid-cols-2 gap-4 panel-card p-5">
        <div class="md:col-span-2">
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Top Announcement Bar Text</label>
          <input name="announcementText" value="${esc(s.announcementText)}" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Homepage SEO Title</label>
          <input name="seoTitle" value="${esc(s.seoTitle)}" placeholder="BIGtoy Autocare — pH-Neutral Car & Bike Shampoos" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">SEO Meta Description</label>
          <input name="seoDescription" value="${esc(s.seoDescription)}" placeholder="Shop snow foam shampoos & windshield washer fluid..." class="panel-input" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Support Phone / Footer Contact</label>
          <input name="supportPhone" value="${esc(s.supportPhone)}" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Support Email</label>
          <input name="supportEmail" value="${esc(s.supportEmail)}" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Brand Accent Color</label>
          <input type="color" name="accentColor" value="${esc(s.accentColor || "#E10600")}" class="h-10 w-24 rounded bg-deep-black border border-dark-outline-variant p-1" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Low Stock Alert Threshold (Units)</label>
          <input type="number" name="lowStockThreshold" value="${esc(s.lowStockThreshold || 5)}" min="1" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">Business GSTIN (Printed on Tax Invoices)</label>
          <input name="gstin" value="${esc(s.gstin || "27GGTPP6339C1ZT")}" class="panel-input font-mono uppercase" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-dark-on-surface-variant mb-1">GST Rate (%)</label>
          <input type="number" name="gstPercent" value="${esc(s.gstPercent || 18)}" min="0" max="28" class="panel-input" />
        </div>
        <div class="md:col-span-2 flex justify-end">
          <button type="submit" class="px-5 py-2.5 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Save Website &amp; SEO Settings</button>
        </div>
      </form>
    `;

    container.querySelector("#cms-open-offer-slider").onclick = () => {
      navigateToTab("marketing");
      setTimeout(() => {
        const el = document.getElementById("offer-slider-admin-card");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    };

    container.querySelector("#cms-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = {
        ...getSiteSettings(),
        announcementText: fd.get("announcementText").trim(),
        seoTitle: fd.get("seoTitle").trim(),
        seoDescription: fd.get("seoDescription").trim(),
        supportPhone: fd.get("supportPhone").trim(),
        supportEmail: fd.get("supportEmail").trim(),
        accentColor: fd.get("accentColor"),
        lowStockThreshold: Number(fd.get("lowStockThreshold")) || 5,
        gstin: (fd.get("gstin") || "27GGTPP6339C1ZT").trim().toUpperCase(),
        gstPercent: Number(fd.get("gstPercent") || 18),
      };
      writeJSON(STORAGE.SITE_SETTINGS, next);
      logAction("Updated Website CMS & SEO Settings");
      toast("Website & SEO settings saved!");
    };
  }

  function renderProducts(container) {
    const session = getSession();
    const isStaffOnly = session.role === "staff";
    const products = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const cats = readJSON(STORAGE.CATEGORIES, ["shampoo", "glass", "combo", "detailing"]);
    const reviews = readJSON(STORAGE.REVIEWS, []);

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Product, Pricing, Stock &amp; Category Management</h2>
          <p class="text-xs text-dark-on-surface-variant">Discounts auto-calculate as rounded % OFF from MRP &amp; Selling Price. Changes apply live to Storefront, Shop All &amp; Cart.</p>
        </div>
      </div>

      ${
        !isStaffOnly
          ? `<form id="add-product-form" class="panel-card p-5 space-y-3">
              <div class="text-sm font-bold text-white">Add New Product</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Product Name *</label>
                  <input name="title" required placeholder="Product Name" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Category</label>
                  <select name="cat" class="panel-input">${cats.map((c) => `<option value="${esc(c)}">${esc(c.toUpperCase())}</option>`).join("")}</select>
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">MRP (₹) *</label>
                  <input name="mrp" type="number" required min="1" placeholder="MRP (₹)" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Selling Price (₹) *</label>
                  <input name="price" type="number" required min="1" placeholder="Selling Price (₹)" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Initial Stock Qty</label>
                  <input name="stockQty" type="number" min="0" value="25" placeholder="Stock Qty" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Short Spec</label>
                  <input name="shortDesc" placeholder="e.g. 200ml • Snow Foam" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Image URL</label>
                  <input name="img" placeholder="Image URL or /uploads/..." class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Video URL (Optional)</label>
                  <input name="videoUrl" placeholder="Product Video URL" class="panel-input" />
                </div>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-3">
                <label class="text-xs text-dark-on-surface-variant flex items-center gap-2">
                  Or upload image: <input id="new-prod-file" type="file" accept="image/*" class="text-xs" />
                </label>
                <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">+ Add Product</button>
              </div>
            </form>`
          : ""
      }

      <div class="panel-card p-5 overflow-x-auto">
        <table class="w-full text-left text-xs min-w-[780px]">
          <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
            <tr>
              <th class="py-2 pr-3">Product</th>
              <th class="py-2 px-2">MRP (₹)</th>
              <th class="py-2 px-2">Price (₹)</th>
              <th class="py-2 px-2">Discount</th>
              <th class="py-2 px-2">Stock Qty</th>
              <th class="py-2 px-2">Status</th>
              <th class="py-2 pl-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-dark-outline-variant">
            ${products
              .map(
                (p) => `
              <tr>
                <td class="py-3 pr-3">
                  <div class="flex items-center gap-3">
                    <img src="${esc(p.img)}" alt="${esc(p.title)}" class="w-10 h-10 rounded bg-white object-contain p-1 shrink-0" />
                    <div class="min-w-0">
                      <div class="font-semibold text-white truncate max-w-[260px]">${esc(p.title)}</div>
                      <div class="text-[11px] text-dark-outline">${esc(p.cat || "shampoo")} • ${esc(p.id)}</div>
                    </div>
                  </div>
                </td>
                <td class="py-3 px-2"><input data-p-mrp="${esc(p.id)}" type="number" min="1" value="${p.mrp}" ${isStaffOnly ? "disabled" : ""} class="panel-input !w-20 !py-1" /></td>
                <td class="py-3 px-2"><input data-p-price="${esc(p.id)}" type="number" min="1" value="${p.price}" ${isStaffOnly ? "disabled" : ""} class="panel-input !w-20 !py-1" /></td>
                <td class="py-3 px-2"><span class="px-2 py-0.5 rounded bg-racing-red text-white font-bold whitespace-nowrap inline-block">${p.discount}% OFF</span></td>
                <td class="py-3 px-2"><input data-p-qty="${esc(p.id)}" type="number" min="0" value="${p.stockQty}" class="panel-input !w-20 !py-1" /></td>
                <td class="py-3 px-2">
                  <select data-p-stock="${esc(p.id)}" class="panel-input !w-28 !py-1">
                    <option value="In Stock" ${p.stock === "In Stock" ? "selected" : ""}>In Stock</option>
                    <option value="Out of Stock" ${p.stock === "Out of Stock" ? "selected" : ""}>Out of Stock</option>
                  </select>
                </td>
                <td class="py-3 pl-2 text-right space-x-1.5 whitespace-nowrap">
                  <button type="button" data-save-prod="${esc(p.id)}" class="px-3 py-1.5 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Save</button>
                  ${!isStaffOnly ? `<button type="button" data-del-prod="${esc(p.id)}" class="px-2.5 py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant text-bright-red font-semibold cursor-pointer">Delete</button>` : ""}
                </td>
              </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>

      ${
        !isStaffOnly
          ? `<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div class="panel-card p-5 space-y-3">
                <h3 class="font-headline text-sm font-bold text-white">Product Categories</h3>
                <div class="flex flex-wrap gap-2">${cats
                  .map(
                    (c) =>
                      `<span class="px-3 py-1 rounded-full bg-deep-black border border-dark-outline-variant text-xs flex items-center gap-2">${esc(c)} <button type="button" data-del-cat="${esc(c)}" class="text-bright-red cursor-pointer">×</button></span>`
                  )
                  .join("")}</div>
                <form id="add-cat-form" class="flex gap-2">
                  <input name="catName" placeholder="New category slug (e.g. wax)" class="panel-input" />
                  <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer shrink-0">Add</button>
                </form>
              </div>

              <div class="panel-card p-5 space-y-3">
                <h3 class="font-headline text-sm font-bold text-white">Product Reviews Moderation (${reviews.length})</h3>
                <div class="max-h-48 overflow-y-auto space-y-2">
                  ${
                    reviews.length
                      ? reviews
                          .map(
                            (r, idx) => `
                        <div class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 flex items-start justify-between gap-2 text-xs">
                          <div>
                            <div class="font-semibold text-white">${esc(r.name || "Customer")} — ${r.rating || 5}★</div>
                            <div class="text-dark-on-surface-variant">${esc(r.text || r.comment || "")}</div>
                          </div>
                          <button type="button" data-del-rev="${idx}" class="text-bright-red text-[11px] font-semibold cursor-pointer">Remove</button>
                        </div>`
                          )
                          .join("")
                      : `<p class="text-xs text-dark-outline">No customer reviews submitted yet.</p>`
                  }
                </div>
              </div>
            </div>`
          : ""
      }
    `;

    let uploadedImg = "";
    const fileIn = container.querySelector("#new-prod-file");
    if (fileIn) {
      fileIn.onchange = () => {
        const f = fileIn.files && fileIn.files[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => {
          if (typeof r.result === "string") uploadedImg = r.result;
        };
        r.readAsDataURL(f);
      };
    }

    const addForm = container.querySelector("#add-product-form");
    if (addForm) {
      addForm.onsubmit = (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const title = fd.get("title").trim();
        const id = "prod-" + Date.now();
        const custom = readJSON(STORAGE.CUSTOM_PRODUCTS, []);
        custom.push({
          id,
          title,
          cat: fd.get("cat") || "shampoo",
          mrp: Number(fd.get("mrp")) || 199,
          price: Number(fd.get("price")) || 169,
          stockQty: Number(fd.get("stockQty")) || 25,
          stock: Number(fd.get("stockQty")) > 0 ? "In Stock" : "Out of Stock",
          shortDesc: fd.get("shortDesc").trim() || "BIGtoy Autocare Formula",
          img: uploadedImg || fd.get("img").trim() || "/uploads/17-7655e7.png",
          videoUrl: fd.get("videoUrl").trim(),
          link: "/shop-all/ShopAllProducts.html",
        });
        writeJSON(STORAGE.CUSTOM_PRODUCTS, custom);
        logAction("Added product: " + title);
        toast("Product added to live catalog!");
        renderProducts(container);
      };
    }

    container.querySelectorAll("[data-save-prod]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.saveProd;
        const prev = window.BIGtoyPricing.getProductPricing(id);
        const mrp = Number(container.querySelector(`[data-p-mrp="${id}"]`).value) || prev.mrp;
        const price = Number(container.querySelector(`[data-p-price="${id}"]`).value) || prev.price;
        const stockQty = Number(container.querySelector(`[data-p-qty="${id}"]`).value);
        const stockVal = container.querySelector(`[data-p-stock="${id}"]`).value;
        const payload = {
          ...prev,
          mrp,
          price,
          stockQty: isNaN(stockQty) ? prev.stockQty : stockQty,
          stock: stockQty <= 0 ? "Out of Stock" : stockVal,
        };
        writeJSON("bigtoy_price_" + id, payload);
        logAction("Updated product pricing/stock: " + id);
        toast("Product updated!");
        renderProducts(container);
      };
    });

    container.querySelectorAll("[data-del-prod]").forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.delProd;
        const custom = readJSON(STORAGE.CUSTOM_PRODUCTS, []).filter((c) => c.id !== id);
        writeJSON(STORAGE.CUSTOM_PRODUCTS, custom);
        const deleted = readJSON(STORAGE.DELETED_PRODUCTS, []);
        if (!deleted.includes(id)) deleted.push(id);
        writeJSON(STORAGE.DELETED_PRODUCTS, deleted);
        logAction("Deleted product: " + id);
        toast("Product removed from storefront.");
        renderProducts(container);
      };
    });

    const catForm = container.querySelector("#add-cat-form");
    if (catForm) {
      catForm.onsubmit = (e) => {
        e.preventDefault();
        const val = new FormData(e.target).get("catName").trim().toLowerCase();
        if (!val) return;
        const list = readJSON(STORAGE.CATEGORIES, ["shampoo", "glass", "combo", "detailing"]);
        if (!list.includes(val)) list.push(val);
        writeJSON(STORAGE.CATEGORIES, list);
        renderProducts(container);
      };
    }

    container.querySelectorAll("[data-del-cat]").forEach((b) => {
      b.onclick = () => {
        const list = readJSON(STORAGE.CATEGORIES, []).filter((c) => c !== b.dataset.delCat);
        writeJSON(STORAGE.CATEGORIES, list);
        renderProducts(container);
      };
    });

    container.querySelectorAll("[data-del-rev]").forEach((b) => {
      b.onclick = () => {
        const revs = readJSON(STORAGE.REVIEWS, []);
        revs.splice(Number(b.dataset.delRev), 1);
        writeJSON(STORAGE.REVIEWS, revs);
        renderProducts(container);
      };
    });
  }

  function renderCancelledOrders(container) {
    const allOrders = readJSON(STORAGE.ORDERS, []);
    const cancelledList = allOrders
      .map((o, idx) => ({ o, idx }))
      .filter(({ o }) =>
        o.status === "Cancelled" ||
        o.status === "Refund Requested" ||
        o.status === "Refunded" ||
        Boolean(o.cancelRequested)
      );

    const pendingRefundItems = cancelledList.filter(
      ({ o }) => o.refundStatus !== "Refunded" && o.status !== "Refunded" && !(o.paymentMethod || "").includes("COD")
    );
    const pendingRefundTotal = pendingRefundItems.reduce((s, { o }) => s + Number(o.total || 0), 0);
    const refundedTotal = cancelledList
      .filter(({ o }) => o.refundStatus === "Refunded" || o.status === "Refunded")
      .reduce((s, { o }) => s + Number(o.total || 0), 0);

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Cancelled Orders &amp; Customer Refund Queue</h2>
          <p class="text-xs text-dark-on-surface-variant">Separate list of customer self-cancellations (&lt;12h) and WhatsApp cancel requests (&gt;12h) with payment/UTR details for fast refunds.</p>
        </div>
        <button type="button" id="export-cancelled-csv" class="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Cancelled &amp; Refunds CSV</button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Total Cancelled / Requests</div><div class="font-headline text-2xl font-bold text-white mt-1">${cancelledList.length}</div></div>
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Pending Refunds</div><div class="font-headline text-2xl font-bold text-bright-red mt-1">${pendingRefundItems.length}</div></div>
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Refund Due Amount</div><div class="font-headline text-2xl font-bold text-amber-400 mt-1">₹${pendingRefundTotal}</div></div>
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Completed Refunds</div><div class="font-headline text-2xl font-bold text-emerald-400 mt-1">₹${refundedTotal}</div></div>
      </div>

      <div class="panel-card p-5 overflow-x-auto">
        ${
          cancelledList.length
            ? `<table class="w-full text-left text-xs min-w-[960px]">
                <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
                  <tr>
                    <th class="py-2 pr-3">Order ID &amp; Time</th>
                    <th class="py-2 px-2">Customer &amp; Contact</th>
                    <th class="py-2 px-2">Amount &amp; Paid Ref (UTR)</th>
                    <th class="py-2 px-2">Cancel Type &amp; Reason</th>
                    <th class="py-2 px-2">Refund Status</th>
                    <th class="py-2 px-2">Refund Ref / UTR</th>
                    <th class="py-2 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-dark-outline-variant">
                  ${cancelledList
                    .map(({ o, idx }) => {
                      const mobDigits = String(o.mobile || "").replace(/\D/g, "");
                      const waMob = mobDigits.length === 10 ? "91" + mobDigits : mobDigits;
                      const refStatus = o.status === "Refunded" ? "Refunded" : (o.refundStatus || ((o.paymentMethod || "").includes("COD") ? "Not Applicable (COD)" : "Refund Pending"));
                      return `
                        <tr>
                          <td class="py-3 pr-3 font-semibold text-white">${esc(o.id)}<div class="text-[11px] text-dark-outline">${esc(o.cancelledAt ? o.cancelledAt.slice(0, 16).replace("T", " ") : (o.date || ""))}</div></td>
                          <td class="py-3 px-2">
                            <div class="font-semibold text-white">${esc(o.customerName || o.name || "Customer")}</div>
                            <div class="text-[11px] text-dark-on-surface-variant">${esc(o.mobile || o.email || "-")}</div>
                            ${waMob ? `<a href="https://wa.me/${esc(waMob)}" target="_blank" rel="noopener noreferrer" class="text-[11px] text-emerald-400 hover:underline">WhatsApp Customer →</a>` : ""}
                          </td>
                          <td class="py-3 px-2">
                            <div class="font-bold text-white">₹${Number(o.total || 0)}</div>
                            <div class="text-[11px] text-dark-on-surface-variant">${esc(o.paymentMethod || "Online")}</div>
                            ${o.paymentReference ? `<div class="text-[11px] font-mono text-amber-300">UTR: ${esc(o.paymentReference)}</div>` : ""}
                          </td>
                          <td class="py-3 px-2 max-w-[220px]">
                            <span class="px-1.5 py-0.5 rounded ${o.cancelRequested && o.status !== "Cancelled" && o.status !== "Refunded" ? "bg-amber-500/20 text-amber-300" : "bg-racing-red/20 text-bright-red"} text-[10px] font-semibold">${esc(o.cancelType || o.status || "Cancelled")}</span>
                            <div class="text-[11px] text-dark-on-surface-variant mt-1 break-words">${esc(o.cancelReason || "No reason specified")}</div>
                          </td>
                          <td class="py-3 px-2">
                            <select data-ref-status="${idx}" class="panel-input !w-36 !py-1">
                              ${["Refund Pending", "Processing", "Refunded", "Not Applicable (COD)"]
                                .map((st) => `<option value="${st}" ${refStatus === st ? "selected" : ""}>${st}</option>`)
                                .join("")}
                            </select>
                          </td>
                          <td class="py-3 px-2"><input data-ref-utr="${idx}" value="${esc(o.refundRef || "")}" placeholder="Refund UTR / Txn ID" class="panel-input !w-44 !py-1" /></td>
                          <td class="py-3 pl-2 text-right space-x-1.5 whitespace-nowrap">
                            ${o.status === "Refund Requested" ? `<button type="button" data-approve-cancel="${idx}" class="px-2.5 py-1.5 rounded bg-amber-600 text-white font-semibold cursor-pointer">Approve Cancel</button>` : ""}
                            <button type="button" data-mark-refunded="${idx}" class="px-2.5 py-1.5 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Mark Refunded</button>
                            <button type="button" data-ref-save="${idx}" class="px-2.5 py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white font-semibold cursor-pointer">Save</button>
                          </td>
                        </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>`
            : `<p class="text-xs text-dark-outline">No cancelled orders or refund requests yet.</p>`
        }
      </div>
    `;

    const expBtn = container.querySelector("#export-cancelled-csv");
    if (expBtn) {
      expBtn.onclick = () => {
        exportCSV(
          "bigtoy-cancelled-refunds.csv",
          ["Order ID", "Customer", "Mobile", "Amount", "Payment Method", "Paid Ref/UTR", "Cancel Type", "Cancel Reason", "Refund Status", "Refund Ref"],
          cancelledList.map(({ o }) => [o.id, o.customerName || o.name, o.mobile, o.total, o.paymentMethod, o.paymentReference, o.cancelType, o.cancelReason, o.refundStatus, o.refundRef])
        );
      };
    }

    container.querySelectorAll("[data-ref-save]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.refSave);
        const list = readJSON(STORAGE.ORDERS, []);
        if (!list[idx]) return;
        const rStatus = container.querySelector(`[data-ref-status="${idx}"]`).value;
        const rUtr = container.querySelector(`[data-ref-utr="${idx}"]`).value.trim();
        list[idx].refundStatus = rStatus;
        list[idx].refundRef = rUtr;
        if (rStatus === "Refunded") {
          list[idx].status = "Refunded";
          list[idx].paymentStatus = "Refunded";
        }
        writeJSON(STORAGE.ORDERS, list);
        logAction(`Updated refund for ${list[idx].id} -> ${rStatus}`);
        toast("Refund details saved!");
        renderNav();
        renderCancelledOrders(container);
      };
    });

    container.querySelectorAll("[data-approve-cancel]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.approveCancel);
        const list = readJSON(STORAGE.ORDERS, []);
        if (!list[idx]) return;
        list[idx].status = "Cancelled";
        list[idx].cancelledAt = new Date().toISOString();
        list[idx].refundStatus = (list[idx].paymentMethod || "").includes("COD") ? "Not Applicable (COD)" : "Refund Pending";
        writeJSON(STORAGE.ORDERS, list);
        logAction(`Approved WhatsApp cancel request for ${list[idx].id}`);
        toast("Order cancelled & moved to Refund Pending!");
        renderNav();
        renderCancelledOrders(container);
      };
    });

    container.querySelectorAll("[data-mark-refunded]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.markRefunded);
        const list = readJSON(STORAGE.ORDERS, []);
        if (!list[idx]) return;
        const rUtr = container.querySelector(`[data-ref-utr="${idx}"]`).value.trim();
        list[idx].status = "Refunded";
        list[idx].refundStatus = "Refunded";
        list[idx].paymentStatus = "Refunded";
        if (rUtr) list[idx].refundRef = rUtr;
        list[idx].refundedAt = new Date().toISOString();
        writeJSON(STORAGE.ORDERS, list);
        logAction(`Marked order ${list[idx].id} as Refunded`);
        toast("Order marked as Refunded!");
        renderNav();
        renderCancelledOrders(container);
      };
    });
  }

  function renderOrders(container) {
    const orders = readJSON(STORAGE.ORDERS, []);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Order, Shipping, Return &amp; Invoice Management</h2>
          <p class="text-xs text-dark-on-surface-variant">Accept or cancel orders, update shipping tracking, process refunds, and generate printable GST invoices.</p>
        </div>
        <button type="button" id="export-orders-csv" class="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Orders CSV</button>
      </div>

      <div class="panel-card p-5 overflow-x-auto">
        ${
          orders.length
            ? `<table class="w-full text-left text-xs min-w-[880px]">
                <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
                  <tr>
                    <th class="py-2 pr-3">Order ID</th>
                    <th class="py-2 px-2">Customer &amp; Mobile</th>
                    <th class="py-2 px-2">Amount</th>
                    <th class="py-2 px-2">Payment</th>
                    <th class="py-2 px-2">Order Status</th>
                    <th class="py-2 px-2">Tracking ID</th>
                    <th class="py-2 pl-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-dark-outline-variant">
                  ${orders
                    .map(
                      (o, i) => `
                    <tr>
                      <td class="py-3 pr-3 font-semibold text-white">${esc(o.id)}<div class="text-[11px] text-dark-outline">${esc(o.date || "")}</div></td>
                      <td class="py-3 px-2">${esc(o.name || "Customer")}<div class="text-[11px] text-dark-on-surface-variant">${esc(o.mobile || o.email || "-")}</div></td>
                      <td class="py-3 px-2 font-bold text-white">₹${Number(o.total || 0)}</td>
                      <td class="py-3 px-2">${esc(o.paymentMethod || "Online")}<div class="text-[11px] text-emerald-400">${esc(o.paymentStatus || "Paid")}</div></td>
                      <td class="py-3 px-2">
                        <select data-ord-status="${i}" class="panel-input !w-32 !py-1">
                          ${["Pending", "Accepted", "Packed", "Shipped", "Delivered", "Cancelled", "Refund Requested", "Refunded"]
                            .map((st) => `<option value="${st}" ${(o.status || "Pending") === st ? "selected" : ""}>${st}</option>`)
                            .join("")}
                        </select>
                      </td>
                      <td class="py-3 px-2"><input data-ord-track="${i}" value="${esc(o.trackingId || "")}" placeholder="AWB / Courier" class="panel-input !w-32 !py-1" /></td>
                      <td class="py-3 pl-2 text-right space-x-1.5 whitespace-nowrap">
                        <button type="button" data-ord-save="${i}" class="px-2.5 py-1.5 rounded bg-emerald-600 text-white font-semibold cursor-pointer">Save</button>
                        <button type="button" data-ord-inv="${i}" class="px-2.5 py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white font-semibold cursor-pointer">Invoice</button>
                        <button type="button" data-ord-dl="${i}" class="px-2.5 py-1.5 rounded bg-racing-red text-white font-semibold cursor-pointer">Download GST</button>
                      </td>
                    </tr>`
                    )
                    .join("")}
                </tbody>
              </table>`
            : `<p class="text-xs text-dark-outline">No orders have been placed yet.</p>`
        }
      </div>
    `;

    const expBtn = container.querySelector("#export-orders-csv");
    if (expBtn) {
      expBtn.onclick = () => {
        exportCSV(
          "bigtoy-orders.csv",
          ["Order ID", "Date", "Customer", "Mobile", "Email", "Address", "Total", "Payment", "Status", "Tracking ID"],
          orders.map((o) => [o.id, o.date, o.name, o.mobile, o.email, o.address, o.total, o.paymentMethod, o.status, o.trackingId])
        );
      };
    }

    container.querySelectorAll("[data-ord-save]").forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.ordSave);
        const list = readJSON(STORAGE.ORDERS, []);
        if (!list[idx]) return;
        list[idx].status = container.querySelector(`[data-ord-status="${idx}"]`).value;
        list[idx].trackingId = container.querySelector(`[data-ord-track="${idx}"]`).value.trim();
        if (list[idx].status === "Cancelled") {
          list[idx].cancelledAt = list[idx].cancelledAt || new Date().toISOString();
          list[idx].cancelType = list[idx].cancelType || "Admin Cancelled";
          list[idx].refundStatus = list[idx].refundStatus || ((list[idx].paymentMethod || "").includes("COD") ? "Not Applicable (COD)" : "Refund Pending");
        }
        if (list[idx].status === "Refunded") {
          list[idx].paymentStatus = "Refunded";
          list[idx].refundStatus = "Refunded";
        }
        writeJSON(STORAGE.ORDERS, list);
        logAction(`Updated order ${list[idx].id} -> ${list[idx].status}`);
        renderNav();
        toast("Order updated!");
      };
    });

    container.querySelectorAll("[data-ord-inv]").forEach((btn) => {
      btn.onclick = () => {
        const o = orders[Number(btn.dataset.ordInv)];
        if (!o) return;
        if (window.BIGtoyInvoice) {
          window.BIGtoyInvoice.openInvoiceModal(o);
        }
      };
    });

    container.querySelectorAll("[data-ord-dl]").forEach((btn) => {
      btn.onclick = () => {
        const o = orders[Number(btn.dataset.ordDl)];
        if (!o) return;
        if (window.BIGtoyInvoice) {
          window.BIGtoyInvoice.downloadInvoiceFile(o);
          toast("GST Tax Invoice downloaded!");
        }
      };
    });
  }

  function renderCustomers(container) {
    const accounts = readJSON(STORAGE.ACCOUNTS, []);
    const orders = readJSON(STORAGE.ORDERS, []);
    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Customer Accounts &amp; Database</h2>
          <p class="text-xs text-dark-on-surface-variant">Inspect registered users, phone numbers, addresses, order history, and block/unblock access.</p>
        </div>
        <button type="button" id="export-cust-csv" class="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Export Customer CSV</button>
      </div>

      <div class="panel-card p-5 overflow-x-auto">
        ${
          accounts.length
            ? `<table class="w-full text-left text-xs min-w-[720px]">
                <thead class="text-dark-outline uppercase border-b border-dark-outline-variant">
                  <tr>
                    <th class="py-2 pr-3">Name</th>
                    <th class="py-2 px-2">Mobile</th>
                    <th class="py-2 px-2">Email</th>
                    <th class="py-2 px-2">Orders</th>
                    <th class="py-2 px-2">Status</th>
                    <th class="py-2 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-dark-outline-variant">
                  ${accounts
                    .map((a, idx) => {
                      const ordCount = orders.filter((o) => o.email === a.email || o.mobile === a.mobile).length;
                      const custName = a.fullName || a.name || "Customer";
                      return `<tr>
                        <td class="py-3 pr-3 font-semibold text-white">${esc(custName)}</td>
                        <td class="py-3 px-2">${esc(a.mobile || "-")}</td>
                        <td class="py-3 px-2">${esc(a.email)}</td>
                        <td class="py-3 px-2">${ordCount}</td>
                        <td class="py-3 px-2"><span class="px-2 py-0.5 rounded ${a.blocked ? "bg-racing-red/20 text-bright-red" : "bg-emerald-500/20 text-emerald-400"} font-semibold">${a.blocked ? "Blocked" : "Active"}</span></td>
                        <td class="py-3 pl-2 text-right">
                          <button type="button" data-toggle-block="${idx}" class="px-3 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white font-semibold cursor-pointer">${a.blocked ? "Unblock" : "Block"}</button>
                        </td>
                      </tr>`;
                    })
                    .join("")}
                </tbody>
              </table>`
            : `<p class="text-xs text-dark-outline">No customer accounts registered in this browser yet.</p>`
        }
      </div>
    `;

    const exp = container.querySelector("#export-cust-csv");
    if (exp) {
      exp.onclick = () => {
        exportCSV(
          "bigtoy-customers.csv",
          ["Name", "Mobile", "Email", "Blocked", "Created At"],
          accounts.map((a) => [a.fullName || a.name || "", a.mobile, a.email, a.blocked ? "Yes" : "No", a.createdAt || ""])
        );
      };
    }

    container.querySelectorAll("[data-toggle-block]").forEach((btn) => {
      btn.onclick = () => {
        const list = readJSON(STORAGE.ACCOUNTS, []);
        const idx = Number(btn.dataset.toggleBlock);
        if (!list[idx]) return;
        list[idx].blocked = !list[idx].blocked;
        writeJSON(STORAGE.ACCOUNTS, list);
        logAction(`${list[idx].blocked ? "Blocked" : "Unblocked"} customer: ${list[idx].email}`);
        toast("Customer access updated!");
        renderCustomers(container);
      };
    });
  }

  function renderGstInvoices(container) {
    const cfg = window.BIGtoyInvoice
      ? window.BIGtoyInvoice.getGstSettings()
      : {
          sellerName: "BIGtoy Autocare India",
          sellerAddress: "Naringi Gaon, Virar West, Vasai-Virar, Maharashtra - 401305, India",
          sellerState: "Maharashtra",
          sellerStateCode: "27",
          gstin: "27GGTPP6339C1ZT",
          gstPercent: 18,
          gstMode: "inclusive",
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

    const orders = readJSON(STORAGE.ORDERS, []);
    const sampleOrder = orders[0] || {
      id: "BT-SAMPLE-01",
      date: new Date().toLocaleDateString("en-IN"),
      customerName: "Sample Bulk Studio",
      buyerCompany: "Apex Detailing Pvt Ltd",
      buyerGstin: "27ABCDE1234F1Z5",
      mobile: "9876543210",
      address: "Naringi Gaon, Virar West, Vasai-Virar - 401305",
      items: [{ name: "BIGtoy Autocare Blue Foam Car & Bike Shampoo 200ml", qty: 5, price: 169 }],
      total: 845,
      paymentMethod: "UPI (GPay / PhonePe / Paytm)",
      paymentStatus: "Paid",
      paymentReference: "435612345678",
      status: "Confirmed",
    };

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">GST Settings &amp; Tax Invoice Customizer</h2>
          <p class="text-xs text-dark-on-surface-variant">Edit GSTIN, tax rate, inclusive/exclusive mode, Tax Invoice layout, or fix details on any individual order invoice.</p>
        </div>
        <button type="button" id="gst-reset-btn" class="px-3.5 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Reset Default Format</button>
      </div>

      <form id="gst-template-form" class="panel-card p-5 space-y-4">
        <h3 class="font-headline text-sm font-bold text-white">1. Seller GST Profile &amp; Tax Invoice Format</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Business / Seller Legal Name</label>
            <input name="sellerName" value="${esc(cfg.sellerName)}" required class="panel-input" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Seller GSTIN (15 chars)</label>
            <input name="gstin" value="${esc(cfg.gstin)}" maxlength="15" required class="panel-input font-mono uppercase" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Seller State &amp; State Code</label>
            <div class="grid grid-cols-3 gap-2">
              <input name="sellerState" value="${esc(cfg.sellerState)}" class="panel-input col-span-2" placeholder="Maharashtra" />
              <input name="sellerStateCode" value="${esc(cfg.sellerStateCode)}" maxlength="2" class="panel-input font-mono" placeholder="27" />
            </div>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs text-dark-on-surface-variant mb-1">Business Address (Printed on Invoice)</label>
            <input name="sellerAddress" value="${esc(cfg.sellerAddress)}" required class="panel-input" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Default HSN Code</label>
            <input name="defaultHsn" value="${esc(cfg.defaultHsn)}" class="panel-input font-mono" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">GST Rate (%)</label>
            <input name="gstPercent" type="number" min="0" max="28" step="0.5" value="${esc(cfg.gstPercent)}" class="panel-input" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">GST Calculation Mode</label>
            <select name="gstMode" class="panel-input">
              <option value="inclusive" ${cfg.gstMode !== "exclusive" ? "selected" : ""}>Inclusive (Prices include GST)</option>
              <option value="exclusive" ${cfg.gstMode === "exclusive" ? "selected" : ""}>Exclusive (Add GST extra on invoice)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Header Title</label>
            <input name="invoiceTitle" value="${esc(cfg.invoiceTitle)}" class="panel-input" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Number Prefix</label>
            <input name="invoicePrefix" value="${esc(cfg.invoicePrefix)}" class="panel-input font-mono" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Accent Color</label>
            <input name="invoiceAccentColor" type="color" value="${esc(cfg.invoiceAccentColor || "#E10600")}" class="h-10 w-24 rounded bg-deep-black border border-dark-outline-variant p-1" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Signatory Label</label>
            <input name="invoiceSignatory" value="${esc(cfg.invoiceSignatory)}" class="panel-input" />
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" name="showLogoOnInvoice" ${cfg.showLogoOnInvoice ? "checked" : ""} /> <span>Show BIGtoy Logo</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" name="showHsnColumn" ${cfg.showHsnColumn ? "checked" : ""} /> <span>Show HSN &amp; Tax Rate</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" name="showBuyerGstin" ${cfg.showBuyerGstin ? "checked" : ""} /> <span>Show B2B Company &amp; GSTIN</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" name="showPaymentRef" ${cfg.showPaymentRef ? "checked" : ""} /> <span>Show Payment &amp; UTR Ref</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" name="showAmountInWords" ${cfg.showAmountInWords ? "checked" : ""} /> <span>Show Amount in Words</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 cursor-pointer">
            <input type="checkbox" name="showDeclaration" ${cfg.showDeclaration ? "checked" : ""} /> <span>Show Declaration Text</span>
          </label>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Declaration Text</label>
            <textarea name="invoiceDeclaration" rows="2" class="panel-input">${esc(cfg.invoiceDeclaration)}</textarea>
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Footer Note</label>
            <textarea name="invoiceFooterNote" rows="2" class="panel-input">${esc(cfg.invoiceFooterNote)}</textarea>
          </div>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="px-5 py-2.5 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Save GST &amp; Invoice Format</button>
        </div>
      </form>

      <div class="panel-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-headline text-sm font-bold text-white">2. Edit / Fix Individual Order Invoice Details</h3>
            <p class="text-xs text-dark-on-surface-variant">Select any placed order to fix Invoice #, Buyer Name, Company, Buyer GSTIN, Address, or Total if something was entered wrong.</p>
          </div>
        </div>
        ${
          orders.length
            ? `<div class="space-y-3" id="order-inv-fix-wrap">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                  <div class="sm:col-span-2">
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Select Order to Correct Invoice</label>
                    <select id="gst-order-select" class="panel-input">
                      ${orders.map((o, idx) => `<option value="${idx}">${esc(o.id)} — ${esc(o.customerName || o.name || "Customer")} (₹${Number(o.total || 0)})</option>`).join("")}
                    </select>
                  </div>
                </div>
                <form id="gst-order-edit-form" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Number</label>
                    <input name="invoiceNo" class="panel-input font-mono" />
                  </div>
                  <div>
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Invoice Date</label>
                    <input name="date" class="panel-input" />
                  </div>
                  <div>
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Buyer Name</label>
                    <input name="customerName" class="panel-input" />
                  </div>
                  <div>
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Buyer Company (Bulk B2B)</label>
                    <input name="buyerCompany" class="panel-input" />
                  </div>
                  <div>
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Buyer GSTIN (15 chars)</label>
                    <input name="buyerGstin" maxlength="15" class="panel-input font-mono uppercase" />
                  </div>
                  <div>
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Grand Total (₹)</label>
                    <input name="total" type="number" min="1" class="panel-input" />
                  </div>
                  <div class="sm:col-span-2 lg:col-span-3">
                    <label class="block text-xs text-dark-on-surface-variant mb-1">Billing / Shipping Address</label>
                    <input name="address" class="panel-input" />
                  </div>
                  <div class="sm:col-span-2 lg:col-span-3 flex flex-wrap gap-2 justify-end">
                    <button type="submit" class="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold uppercase cursor-pointer">Save Corrected Order Invoice</button>
                    <button type="button" id="gst-order-preview-btn" class="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-white text-xs font-semibold uppercase cursor-pointer">View Invoice</button>
                    <button type="button" id="gst-order-dl-btn" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Download Corrected GST Invoice</button>
                  </div>
                </form>
              </div>`
            : `<p class="text-xs text-dark-outline">No customer orders placed yet. Once an order is placed, you can customize or fix its individual Tax Invoice right here.</p>`
        }
      </div>

      <div class="panel-card p-5 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-headline text-sm font-bold text-white">3. Live Tax Invoice Preview</h3>
          <button type="button" id="gst-sample-dl" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold text-white cursor-pointer">Download Sample Invoice</button>
        </div>
        <div id="gst-live-preview" class="bg-white text-black rounded-xl p-5 sm:p-7 overflow-x-auto">
          ${window.BIGtoyInvoice ? window.BIGtoyInvoice.buildInvoiceBodyHtml(sampleOrder) : ""}
        </div>
      </div>
    `;

    container.querySelector("#gst-reset-btn").onclick = () => {
      try {
        localStorage.removeItem(STORAGE.GST_SETTINGS);
      } catch (e) {}
      writeJSON(STORAGE.SITE_SETTINGS, {
        ...getSiteSettings(),
        gstin: "27GGTPP6339C1ZT",
        gstPercent: 18,
      });
      logAction("Reset GST & Tax Invoice format to defaults");
      toast("GST & Invoice format reset to defaults!");
      renderGstInvoices(container);
    };

    container.querySelector("#gst-template-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const nextGst = {
        sellerName: fd.get("sellerName").trim() || "BIGtoy Autocare India",
        gstin: (fd.get("gstin") || "27GGTPP6339C1ZT").trim().toUpperCase(),
        sellerState: fd.get("sellerState").trim() || "Maharashtra",
        sellerStateCode: fd.get("sellerStateCode").trim() || "27",
        sellerAddress: fd.get("sellerAddress").trim(),
        defaultHsn: fd.get("defaultHsn").trim() || "3402",
        gstPercent: Number(fd.get("gstPercent") || 18),
        gstMode: fd.get("gstMode") || "inclusive",
        invoiceTitle: fd.get("invoiceTitle").trim() || "Tax Invoice",
        invoicePrefix: fd.get("invoicePrefix") != null ? fd.get("invoicePrefix").trim() : "INV-",
        invoiceAccentColor: fd.get("invoiceAccentColor") || "#E10600",
        invoiceSignatory: fd.get("invoiceSignatory").trim(),
        invoiceDeclaration: fd.get("invoiceDeclaration").trim(),
        invoiceFooterNote: fd.get("invoiceFooterNote").trim(),
        showLogoOnInvoice: Boolean(fd.get("showLogoOnInvoice")),
        showHsnColumn: Boolean(fd.get("showHsnColumn")),
        showBuyerGstin: Boolean(fd.get("showBuyerGstin")),
        showPaymentRef: Boolean(fd.get("showPaymentRef")),
        showAmountInWords: Boolean(fd.get("showAmountInWords")),
        showDeclaration: Boolean(fd.get("showDeclaration")),
      };
      writeJSON(STORAGE.GST_SETTINGS, nextGst);
      writeJSON(STORAGE.SITE_SETTINGS, {
        ...getSiteSettings(),
        gstin: nextGst.gstin,
        gstPercent: nextGst.gstPercent,
      });
      logAction(`Updated GST & Tax Invoice format (GSTIN: ${nextGst.gstin}, ${nextGst.gstPercent}%)`);
      toast("GST & Tax Invoice format saved!");
      renderGstInvoices(container);
    };

    const sampleDl = container.querySelector("#gst-sample-dl");
    if (sampleDl && window.BIGtoyInvoice) {
      sampleDl.onclick = () => window.BIGtoyInvoice.downloadInvoiceFile(sampleOrder);
    }

    const ordSel = container.querySelector("#gst-order-select");
    const ordForm = container.querySelector("#gst-order-edit-form");
    if (ordSel && ordForm) {
      const populateOrdForm = () => {
        const list = readJSON(STORAGE.ORDERS, []);
        const o = list[Number(ordSel.value)];
        if (!o) return;
        const prefix = cfg.invoicePrefix != null ? cfg.invoicePrefix : "INV-";
        ordForm.invoiceNo.value = o.invoiceNo || `${prefix}${o.id}`;
        ordForm.date.value = o.date || "";
        ordForm.customerName.value = o.customerName || o.name || "";
        ordForm.buyerCompany.value = o.buyerCompany || "";
        ordForm.buyerGstin.value = o.buyerGstin || "";
        ordForm.total.value = Number(o.total || 0);
        ordForm.address.value = o.address || "";
      };
      populateOrdForm();
      ordSel.onchange = populateOrdForm;

      ordForm.onsubmit = (e) => {
        e.preventDefault();
        const list = readJSON(STORAGE.ORDERS, []);
        const idx = Number(ordSel.value);
        if (!list[idx]) return;
        list[idx].invoiceNo = ordForm.invoiceNo.value.trim();
        list[idx].date = ordForm.date.value.trim();
        list[idx].customerName = ordForm.customerName.value.trim();
        list[idx].name = list[idx].customerName;
        list[idx].buyerCompany = ordForm.buyerCompany.value.trim();
        list[idx].buyerGstin = ordForm.buyerGstin.value.trim().toUpperCase();
        list[idx].total = Number(ordForm.total.value) || list[idx].total;
        list[idx].address = ordForm.address.value.trim();
        writeJSON(STORAGE.ORDERS, list);
        logAction(`Corrected Tax Invoice fields for ${list[idx].id}`);
        toast("Order Tax Invoice details updated!");
        renderGstInvoices(container);
      };

      container.querySelector("#gst-order-preview-btn").onclick = () => {
        const list = readJSON(STORAGE.ORDERS, []);
        const o = list[Number(ordSel.value)];
        if (o && window.BIGtoyInvoice) window.BIGtoyInvoice.openInvoiceModal(o);
      };
      container.querySelector("#gst-order-dl-btn").onclick = () => {
        const list = readJSON(STORAGE.ORDERS, []);
        const o = list[Number(ordSel.value)];
        if (o && window.BIGtoyInvoice) {
          window.BIGtoyInvoice.downloadInvoiceFile(o);
          toast("Corrected GST Tax Invoice downloaded!");
        }
      };
    }
  }

  function renderPayments(container) {
    const p = getPaymentSettings();
    const orders = readJSON(STORAGE.ORDERS, []);
    const gstPct = Number(getSiteSettings().gstPercent || 18);
    const paidOrders = orders.filter(isRevenueOrder);
    const gross = paidOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const taxable = Math.round(gross / (1 + gstPct / 100));
    const gstCollected = gross - taxable;

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">Payment Gateway, COD Control &amp; Financial Reports</h2>
        <p class="text-xs text-dark-on-surface-variant">Owner-only controls synced live with Cart &amp; Checkout.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase text-dark-outline">Gross Revenue</div>
          <div class="font-headline text-2xl font-bold text-white mt-1">₹${gross}</div>
        </div>
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase text-dark-outline">Taxable Value</div>
          <div class="font-headline text-2xl font-bold text-white mt-1">₹${taxable}</div>
        </div>
        <div class="panel-card p-4">
          <div class="text-[11px] uppercase text-dark-outline">GST Output (${gstPct}%)</div>
          <div class="font-headline text-2xl font-bold text-emerald-400 mt-1">₹${gstCollected}</div>
        </div>
      </div>

      <form id="pay-settings-form" class="panel-card p-5 space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Gateway Provider</label>
            <input name="gatewayName" value="${esc(p.gatewayName)}" class="panel-input" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Merchant UPI ID</label>
            <input name="merchantUpiId" value="${esc(p.merchantUpiId)}" class="panel-input" />
          </div>
          <div>
            <label class="block text-xs text-dark-on-surface-variant mb-1">Gateway Key ID</label>
            <input name="keyId" value="${esc(p.keyId)}" placeholder="rzp_live_..." class="panel-input" />
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="upiEnabled" ${p.upiEnabled ? "checked" : ""} /> <span>UPI (GPay/PhonePe)</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="cardEnabled" ${p.cardEnabled ? "checked" : ""} /> <span>Credit / Debit Card</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="netBankingEnabled" ${p.netBankingEnabled ? "checked" : ""} /> <span>Net Banking</span>
          </label>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-racing-red/40 rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="codEnabled" ${p.codEnabled ? "checked" : ""} /> <span class="font-semibold text-white">Enable Cash on Delivery</span>
          </label>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="px-5 py-2.5 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Save Payment Controls</button>
        </div>
      </form>
    `;

    container.querySelector("#pay-settings-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const next = {
        ...p,
        gatewayName: fd.get("gatewayName").trim(),
        merchantUpiId: fd.get("merchantUpiId").trim(),
        keyId: fd.get("keyId").trim(),
        upiEnabled: Boolean(fd.get("upiEnabled")),
        cardEnabled: Boolean(fd.get("cardEnabled")),
        netBankingEnabled: Boolean(fd.get("netBankingEnabled")),
        codEnabled: Boolean(fd.get("codEnabled")),
      };
      writeJSON(STORAGE.PAYMENTS, next);
      logAction("Updated payment methods / COD: " + (next.codEnabled ? "ON" : "OFF"));
      toast("Payment settings updated live on checkout!");
    };
  }

  function renderMarketing(container) {
    const s = getSiteSettings();
    const coupons = readJSON(STORAGE.COUPONS, [
      { code: "BIGTOY10", type: "percent", value: 10, active: true },
    ]);
    const cart = readJSON(STORAGE.CART, []);

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">Coupons, Offer Slider, Banners, Pop-ups &amp; Tracking</h2>
        <p class="text-xs text-dark-on-surface-variant">Manage the Hero Offer Banner Slider (photos, slide speed, product links), discount coupons, pop-ups, and Analytics IDs.</p>
      </div>

      <div id="offer-slider-admin-root"></div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Coupon Codes</h3>
          <form id="coupon-form" class="flex flex-wrap gap-2">
            <input name="code" required placeholder="CODE (e.g. WASH15)" class="panel-input !w-36 uppercase" />
            <select name="type" class="panel-input !w-28"><option value="percent">% OFF</option><option value="flat">₹ Flat</option></select>
            <input name="value" type="number" required min="1" placeholder="Value" class="panel-input !w-24" />
            <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Create</button>
          </form>
          <div class="space-y-2">
            ${coupons
              .map(
                (c, i) => `
              <div class="flex items-center justify-between bg-deep-black border border-dark-outline-variant rounded-lg px-3 py-2 text-xs">
                <div><strong class="text-white">${esc(c.code)}</strong> — ${c.type === "percent" ? c.value + "% OFF" : "₹" + c.value + " OFF"}</div>
                <div class="flex gap-2">
                  <button type="button" data-cp-toggle="${i}" class="px-2 py-1 rounded ${c.active ? "bg-emerald-600/20 text-emerald-400" : "bg-dark-surface-container text-dark-outline"} font-semibold cursor-pointer">${c.active ? "Active" : "Paused"}</button>
                  <button type="button" data-cp-del="${i}" class="text-bright-red font-semibold cursor-pointer">Delete</button>
                </div>
              </div>`
              )
              .join("")}
          </div>
          <div class="pt-2 border-t border-dark-outline-variant text-xs text-dark-on-surface-variant">
            Abandoned / Active Cart Items in Browser: <strong class="text-white">${cart.reduce((n, x) => n + Number(x.qty || 1), 0)}</strong>
          </div>
        </div>

        <form id="mkt-settings-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Banners, Pop-up, WhatsApp &amp; Pixels</h3>
          <label class="flex items-center gap-2 text-xs cursor-pointer"><input type="checkbox" name="promoBannerEnabled" ${s.promoBannerEnabled ? "checked" : ""} /> Show Homepage Promo Banner</label>
          <input name="promoBannerText" value="${esc(s.promoBannerText)}" placeholder="Promo Banner Text" class="panel-input" />
          <label class="flex items-center gap-2 text-xs cursor-pointer"><input type="checkbox" name="popupEnabled" ${s.popupEnabled ? "checked" : ""} /> Enable Welcome Promo Pop-up</label>
          <input name="popupTitle" value="${esc(s.popupTitle)}" placeholder="Pop-up Title" class="panel-input" />
          <input name="popupMessage" value="${esc(s.popupMessage)}" placeholder="Pop-up Message" class="panel-input" />
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input name="gaId" value="${esc(s.gaId)}" placeholder="Google Analytics ID (G-...)" class="panel-input" />
            <input name="metaPixelId" value="${esc(s.metaPixelId)}" placeholder="Meta Pixel ID" class="panel-input" />
            <input name="gscVerification" value="${esc(s.gscVerification)}" placeholder="Search Console Token" class="panel-input" />
            <input name="whatsappNumber" value="${esc(s.whatsappNumber)}" placeholder="WhatsApp Number" class="panel-input" />
          </div>
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Save Marketing Settings</button>
        </form>
      </div>
    `;

    if (window.BIGtoyOfferSlider) {
      window.BIGtoyOfferSlider.mountAdminManager(container.querySelector("#offer-slider-admin-root"), {
        toast: (msg) => {
          logAction("Offer Slider: " + msg);
          toast(msg);
        },
      });
    }

    container.querySelector("#coupon-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const list = readJSON(STORAGE.COUPONS, []);
      list.push({
        code: fd.get("code").trim().toUpperCase(),
        type: fd.get("type"),
        value: Number(fd.get("value")) || 10,
        active: true,
      });
      writeJSON(STORAGE.COUPONS, list);
      logAction("Created coupon: " + fd.get("code").trim().toUpperCase());
      toast("Coupon created!");
      renderMarketing(container);
    };

    container.querySelectorAll("[data-cp-toggle]").forEach((b) => {
      b.onclick = () => {
        const list = readJSON(STORAGE.COUPONS, coupons);
        const i = Number(b.dataset.cpToggle);
        list[i].active = !list[i].active;
        writeJSON(STORAGE.COUPONS, list);
        renderMarketing(container);
      };
    });

    container.querySelectorAll("[data-cp-del]").forEach((b) => {
      b.onclick = () => {
        const list = readJSON(STORAGE.COUPONS, coupons);
        list.splice(Number(b.dataset.cpDel), 1);
        writeJSON(STORAGE.COUPONS, list);
        renderMarketing(container);
      };
    });

    container.querySelector("#mkt-settings-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      writeJSON(STORAGE.SITE_SETTINGS, {
        ...getSiteSettings(),
        promoBannerEnabled: Boolean(fd.get("promoBannerEnabled")),
        promoBannerText: fd.get("promoBannerText").trim(),
        popupEnabled: Boolean(fd.get("popupEnabled")),
        popupTitle: fd.get("popupTitle").trim(),
        popupMessage: fd.get("popupMessage").trim(),
        gaId: fd.get("gaId").trim(),
        metaPixelId: fd.get("metaPixelId").trim(),
        gscVerification: fd.get("gscVerification").trim(),
        whatsappNumber: fd.get("whatsappNumber").trim(),
      });
      toast("Marketing settings saved!");
    };
  }

  function renderSecurity(container) {
    const s = getSiteSettings();
    const sec = readJSON(STORAGE.SECURITY, { twoFactorEnabled: false });
    const infra = readJSON(STORAGE.INFRA, {
      domainRegistrar: "bigtoyautocare.in",
      githubRepo: "https://github.com/bigtoyautocare-maker/BIGtoyautocare.in.git",
      vercelProject: "BIGtoyautocare.in (Vercel Owner)",
      databaseProvider: "Upstash / Vercel KV / Local Store",
      sslStatus: "Auto-managed TLS (HTTPS)",
      apiKeys: "",
    });
    const errorLogs = readJSON(STORAGE.ERROR_LOGS, []);

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">Security, Infrastructure Vault, Backups &amp; Maintenance</h2>
        <p class="text-xs text-dark-on-surface-variant">Owner-only technical control center.</p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <form id="sec-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Maintenance Mode, Password &amp; 2FA PIN</h3>
          <label class="flex items-center gap-2 text-xs bg-deep-black border border-dark-outline-variant rounded-lg p-3 cursor-pointer">
            <input type="checkbox" name="maintenanceMode" ${s.maintenanceMode ? "checked" : ""} />
            <span class="font-semibold text-white">Enable Storefront Maintenance Mode (blocks public visitors)</span>
          </label>
          <input name="maintenanceMessage" value="${esc(s.maintenanceMessage)}" placeholder="Maintenance Message" class="panel-input" />
          <div class="pt-2 border-t border-dark-outline-variant space-y-2">
            <div class="text-xs font-semibold text-dark-on-surface-variant">Change Owner Password (optional)</div>
            <input type="password" name="newOwnerPass" placeholder="New Owner Password (leave empty to keep current)" class="panel-input" />
            <label class="flex items-center gap-2 text-xs cursor-pointer"><input type="checkbox" name="twoFactorEnabled" ${sec.twoFactorEnabled ? "checked" : ""} /> Require 2FA PIN on Owner Login</label>
            <input type="password" name="twoFactorPin" placeholder="Set / Update 4-6 digit 2FA PIN" class="panel-input" />
          </div>
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Update Security Controls</button>
        </form>

        <form id="infra-form" class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Technical Ownership &amp; API Keys Record</h3>
          <input name="domainRegistrar" value="${esc(infra.domainRegistrar)}" placeholder="Domain & Registrar" class="panel-input" />
          <input name="githubRepo" value="${esc(infra.githubRepo)}" placeholder="GitHub Repo URL" class="panel-input" />
          <input name="vercelProject" value="${esc(infra.vercelProject)}" placeholder="Vercel Hosting Account" class="panel-input" />
          <input name="databaseProvider" value="${esc(infra.databaseProvider)}" placeholder="Database / DNS / SSL Notes" class="panel-input" />
          <textarea name="apiKeys" rows="2" placeholder="Encrypted/Internal API Key References (WhatsApp / Mail / Payment)" class="panel-input">${esc(infra.apiKeys)}</textarea>
          <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Save Infrastructure Notes</button>
        </form>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-3">
          <h3 class="font-headline text-sm font-bold text-white">Website Backup &amp; Restore</h3>
          <p class="text-xs text-dark-on-surface-variant">Export a complete JSON snapshot of products, orders, accounts, coupons, settings, and staff, or restore from a saved file.</p>
          <div class="flex flex-wrap gap-3 items-center">
            <button type="button" id="backup-download-btn" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Download Full JSON Backup</button>
            <label class="px-4 py-2 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs font-semibold cursor-pointer">
              Restore Backup File <input id="backup-restore-in" type="file" accept=".json" class="hidden" />
            </label>
          </div>
        </div>

        <div class="panel-card p-5 space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-headline text-sm font-bold text-white">Website Error Logs (${errorLogs.length})</h3>
            <button type="button" id="clear-err-logs" class="text-xs text-bright-red cursor-pointer">Clear Logs</button>
          </div>
          <div class="max-h-40 overflow-y-auto space-y-1.5 text-[11px]">
            ${
              errorLogs.length
                ? errorLogs.map((l) => `<div class="bg-deep-black border border-dark-outline-variant rounded p-2"><span class="text-dark-outline">${esc(l.time)}</span> • <strong>${esc(l.path)}</strong>: ${esc(l.message)}</div>`).join("")
                : `<p class="text-dark-outline">No runtime JavaScript errors logged.</p>`
            }
          </div>
        </div>
      </div>
    `;

    container.querySelector("#sec-form").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      writeJSON(STORAGE.SITE_SETTINGS, {
        ...getSiteSettings(),
        maintenanceMode: Boolean(fd.get("maintenanceMode")),
        maintenanceMessage: fd.get("maintenanceMessage").trim(),
      });
      const nextSec = { ...sec, twoFactorEnabled: Boolean(fd.get("twoFactorEnabled")) };
      const newPass = fd.get("newOwnerPass").trim();
      if (newPass && window.BIGtoyAdmin) {
        nextSec.ownerPassSha256 = await window.BIGtoyAdmin.sha256Hex(newPass);
      }
      const newPin = fd.get("twoFactorPin").trim();
      if (newPin && window.BIGtoyAdmin) {
        nextSec.twoFactorPinHash = await window.BIGtoyAdmin.sha256Hex(newPin);
      }
      writeJSON(STORAGE.SECURITY, nextSec);
      logAction("Updated Security / Maintenance Settings");
      toast("Security settings updated!");
    };

    container.querySelector("#infra-form").onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      writeJSON(STORAGE.INFRA, Object.fromEntries(fd.entries()));
      toast("Infrastructure notes saved!");
    };

    container.querySelector("#backup-download-btn").onclick = () => {
      const snap = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("bigtoy_")) snap[k] = localStorage.getItem(k);
      }
      const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "bigtoy-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      toast("Backup downloaded!");
    };

    container.querySelector("#backup-restore-in").onchange = (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          Object.keys(data).forEach((k) => {
            if (k.startsWith("bigtoy_")) localStorage.setItem(k, data[k]);
          });
          toast("Backup restored!");
          renderSecurity(container);
        } catch (err) {
          toast("Invalid backup JSON file.");
        }
      };
      r.readAsText(f);
    };

    container.querySelector("#clear-err-logs").onclick = () => {
      writeJSON(STORAGE.ERROR_LOGS, []);
      renderSecurity(container);
    };
  }

  function renderAnalytics(container) {
    const analytics = readJSON(STORAGE.ANALYTICS, {});
    const orders = readJSON(STORAGE.ORDERS, []);
    const accounts = readJSON(STORAGE.ACCOUNTS, []);
    const visitors = Number(analytics.totalVisitors || 0);
    const todayCount = (analytics.daily && analytics.daily[new Date().toISOString().slice(0, 10)]) || 0;
    const convRate = visitors > 0 ? ((orders.length / visitors) * 100).toFixed(1) : "0.0";
    const totalSales = orders.reduce((s, o) => s + Number(o.total || 0), 0);

    container.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-headline text-xl font-bold text-white">Reports &amp; Store Analytics</h2>
          <p class="text-xs text-dark-on-surface-variant">Visitors, conversion rate, top products, customer growth &amp; downloadable CSV summary.</p>
        </div>
        <button type="button" id="export-analytics-csv" class="px-4 py-2 rounded-lg btn-red text-white text-xs font-semibold cursor-pointer">Download Analytics CSV</button>
      </div>

      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Total Visitors</div><div class="font-headline text-2xl font-bold text-white mt-1">${visitors}</div></div>
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Daily Visitors</div><div class="font-headline text-2xl font-bold text-white mt-1">${todayCount}</div></div>
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Conversion Rate</div><div class="font-headline text-2xl font-bold text-emerald-400 mt-1">${convRate}%</div></div>
        <div class="panel-card p-4"><div class="text-[11px] uppercase text-dark-outline">Total Sales</div><div class="font-headline text-2xl font-bold text-bright-red mt-1">₹${totalSales}</div></div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">Most Viewed Products</h3>
          ${
            analytics.productViews && Object.keys(analytics.productViews).length
              ? Object.entries(analytics.productViews)
                  .sort((a, b) => b[1] - a[1])
                  .map(([id, views]) => `<div class="flex justify-between text-xs py-1.5 border-b border-dark-outline-variant"><span>${esc(id)}</span><strong class="text-white">${views} views</strong></div>`)
                  .join("")
              : `<p class="text-xs text-dark-outline">Product page views will appear as visitors browse formulations.</p>`
          }
        </div>
        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">Customer Growth &amp; Retention</h3>
          <div class="text-xs text-dark-on-surface-variant">Registered Customers: <strong class="text-white">${accounts.length}</strong></div>
          <div class="text-xs text-dark-on-surface-variant">Completed Orders: <strong class="text-white">${orders.filter((o) => o.status !== "Cancelled").length}</strong></div>
        </div>
      </div>
    `;

    container.querySelector("#export-analytics-csv").onclick = () => {
      exportCSV(
        "bigtoy-analytics-report.csv",
        ["Metric", "Value"],
        [
          ["Total Visitors", visitors],
          ["Today Visitors", todayCount],
          ["Total Orders", orders.length],
          ["Total Sales INR", totalSales],
          ["Conversion Rate %", convRate],
          ["Registered Customers", accounts.length],
        ]
      );
    };
  }

  function renderStaff(container) {
    const staff = readJSON(STORAGE.STAFF, []);
    const logins = readJSON(STORAGE.LOGINS, []);
    const activities = readJSON(STORAGE.ACTIVITIES, []);

    container.innerHTML = `
      <div>
        <h2 class="font-headline text-xl font-bold text-white">Staff, Manager Accounts &amp; Activity Audit Logs</h2>
        <p class="text-xs text-dark-on-surface-variant">Role hierarchy: <strong>Owner</strong> (100% control) &gt; <strong>Manager</strong> (Catalog, Orders, Customers, Marketing) &gt; <strong>Staff</strong> (Orders &amp; Stock only).</p>
      </div>

      <form id="staff-form" class="panel-card p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Username</label>
          <input name="username" required placeholder="e.g. manager01" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Password</label>
          <input name="password" type="password" required placeholder="Set Password" class="panel-input" />
        </div>
        <div>
          <label class="block text-xs text-dark-on-surface-variant mb-1">Role Level</label>
          <select name="role" class="panel-input">
            <option value="staff">Staff (Orders &amp; Stock only)</option>
            <option value="manager">Admin / Manager</option>
          </select>
        </div>
        <button type="submit" class="py-2.5 px-4 rounded-lg btn-red text-white text-xs font-semibold uppercase cursor-pointer">Create Account</button>
      </form>

      <div class="panel-card p-5 space-y-2">
        <h3 class="font-headline text-sm font-bold text-white">Active Staff &amp; Manager Accounts (${staff.length})</h3>
        ${
          staff.length
            ? staff
                .map(
                  (u, idx) => `
              <div class="flex flex-wrap items-center justify-between gap-2 bg-deep-black border border-dark-outline-variant rounded-lg p-3 text-xs">
                <div><strong class="text-white">${esc(u.username)}</strong> — <span class="uppercase text-bright-red font-semibold">${esc(u.role)}</span></div>
                <div class="flex gap-2">
                  <button type="button" data-staff-toggle="${idx}" class="px-2.5 py-1 rounded ${u.active !== false ? "bg-emerald-600/20 text-emerald-400" : "bg-dark-surface-container text-dark-outline"} font-semibold cursor-pointer">${u.active !== false ? "Active" : "Suspended"}</button>
                  <button type="button" data-staff-del="${idx}" class="px-2.5 py-1 rounded bg-racing-red/20 text-bright-red font-semibold cursor-pointer">Remove</button>
                </div>
              </div>`
                )
                .join("")
            : `<p class="text-xs text-dark-outline">No extra Staff or Manager accounts created yet. Only Owner (nitpatil555) is active.</p>`
        }
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">Login History</h3>
          <div class="max-h-56 overflow-y-auto space-y-1.5 text-[11px]">
            ${logins.map((l) => `<div class="bg-deep-black border border-dark-outline-variant rounded p-2"><strong>${esc(l.username)}</strong> (${esc(l.role)}) • <span class="text-dark-outline">${esc(l.time)}</span></div>`).join("") || `<p class="text-dark-outline">No logins recorded yet.</p>`}
          </div>
        </div>
        <div class="panel-card p-5 space-y-2">
          <h3 class="font-headline text-sm font-bold text-white">Admin Activity Log</h3>
          <div class="max-h-56 overflow-y-auto space-y-1.5 text-[11px]">
            ${activities.map((a) => `<div class="bg-deep-black border border-dark-outline-variant rounded p-2"><strong>${esc(a.username)}</strong>: ${esc(a.action)} • <span class="text-dark-outline">${esc(a.time)}</span></div>`).join("") || `<p class="text-dark-outline">No activities logged yet.</p>`}
          </div>
        </div>
      </div>
    `;

    container.querySelector("#staff-form").onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const username = fd.get("username").trim();
      const password = fd.get("password");
      const role = fd.get("role");
      const passwordHash = window.BIGtoyAdmin ? await window.BIGtoyAdmin.sha256Hex(password) : "";
      const list = readJSON(STORAGE.STAFF, []);
      list.push({
        id: "STAFF-" + Date.now(),
        username,
        fullName: username,
        role,
        passwordHash,
        active: true,
        createdAt: new Date().toISOString(),
      });
      writeJSON(STORAGE.STAFF, list);
      logAction(`Created ${role} account: ${username}`);
      toast("Account created!");
      renderStaff(container);
    };

    container.querySelectorAll("[data-staff-toggle]").forEach((b) => {
      b.onclick = () => {
        const list = readJSON(STORAGE.STAFF, []);
        const i = Number(b.dataset.staffToggle);
        list[i].active = list[i].active === false;
        writeJSON(STORAGE.STAFF, list);
        renderStaff(container);
      };
    });

    container.querySelectorAll("[data-staff-del]").forEach((b) => {
      b.onclick = () => {
        const list = readJSON(STORAGE.STAFF, []);
        const removed = list.splice(Number(b.dataset.staffDel), 1)[0];
        writeJSON(STORAGE.STAFF, list);
        if (removed) logAction("Removed staff account: " + removed.username);
        toast("Staff access removed!");
        renderStaff(container);
      };
    });
  }

  function applyEnterpriseEnhancements(tabId, content) {
    const ops = window.BIGtoyEnterpriseOps;
    const adv = window.BIGtoyEnterpriseAdv;
    if (tabId === "overview" && ops && ops.enhanceDashboard) ops.enhanceDashboard(content, navigateToTab);
    else if (tabId === "products" && ops && ops.enhanceProducts) ops.enhanceProducts(content, navigateToTab);
    else if (tabId === "orders" && ops && ops.enhanceOrders) ops.enhanceOrders(content);
    else if (tabId === "payments" && ops && ops.enhancePayments) ops.enhancePayments(content);
    else if (tabId === "gst" && ops && ops.enhanceGstInvoices) ops.enhanceGstInvoices(content);
    else if (tabId === "customers" && adv && adv.enhanceCustomers) adv.enhanceCustomers(content);
    else if (tabId === "marketing" && adv && adv.enhanceMarketing) adv.enhanceMarketing(content);
    else if (tabId === "cms" && adv && adv.enhanceCMS) adv.enhanceCMS(content);
    else if (tabId === "analytics" && adv && adv.enhanceAnalytics) adv.enhanceAnalytics(content, navigateToTab);
    else if (tabId === "security" && adv && adv.enhanceSecurity) adv.enhanceSecurity(content);
  }

  function renderActiveTab() {
    const content = document.getElementById("panel-content");
    if (!content) return;
    if (!canAccess(activeTab)) activeTab = "overview";

    const ops = window.BIGtoyEnterpriseOps || {};
    const adv = window.BIGtoyEnterpriseAdv || {};

    const renderers = {
      overview: renderOverview,
      cms: renderCMS,
      themes: renderThemes,
      products: renderProducts,
      orders: renderOrders,
      cancelled: renderCancelledOrders,
      customers: renderCustomers,
      payments: renderPayments,
      gst: renderGstInvoices,
      marketing: renderMarketing,
      security: renderSecurity,
      analytics: renderAnalytics,
      staff: renderStaff,
      inventory: ops.renderInventoryWarehouses || renderProducts,
      suppliers: ops.renderSuppliersPurchases || renderProducts,
      returns: ops.renderReturnsRefunds || renderCancelledOrders,
      shipping: adv.renderShippingLogistics || renderOrders,
      fitment: adv.renderVehicleFitment || renderProducts,
      ai: adv.renderAiIntelligence || renderAnalytics,
      crm: adv.renderCrmLoyalty || renderCustomers,
      automation: adv.renderAutomationCenter || renderOverview,
      reports: adv.renderAdvancedReports || renderAnalytics,
      notifications: adv.renderNotificationsCenter || renderOverview,
      settings: adv.renderSettingsCenter || renderSecurity,
    };
    const fn = renderers[activeTab] || renderOverview;
    fn(content);
    applyEnterpriseEnhancements(activeTab, content);
    if (adv.initHeaderSearchAndNotifications) adv.initHeaderSearchAndNotifications(navigateToTab);
  }

  function syncShellState() {
    const session = getSession();
    const loginView = document.getElementById("admin-login-view");
    const dashView = document.getElementById("admin-dashboard-view");
    const sec = readJSON(STORAGE.SECURITY, {});
    const twoFaWrap = document.getElementById("panel-2fa-wrap");
    if (twoFaWrap) twoFaWrap.classList.toggle("hidden", !sec.twoFactorEnabled);

    if (!session) {
      loginView.classList.remove("hidden");
      dashView.classList.add("hidden");
      return;
    }

    loginView.classList.add("hidden");
    dashView.classList.remove("hidden");
    document.getElementById("panel-user-label").textContent = session.username;
    document.getElementById("panel-role-pill").textContent = session.role.toUpperCase();
    renderNav();
    renderActiveTab();
  }

  function initPanel() {
    const form = document.getElementById("panel-login-form");
    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const err = document.getElementById("panel-login-error");
        err.classList.add("hidden");
        const user = document.getElementById("panel-login-user").value;
        const pass = document.getElementById("panel-login-pass").value;
        const pin = document.getElementById("panel-login-pin").value;
        const res = await window.BIGtoyAdmin.loginAdmin(user, pass, pin);
        if (!res.ok) {
          err.textContent = res.error || "Invalid credentials.";
          err.classList.remove("hidden");
          return;
        }
        syncShellState();
      };
    }

    const logoutBtn = document.getElementById("panel-logout-btn");
    if (logoutBtn) {
      logoutBtn.onclick = () => {
        window.BIGtoyAdmin.logoutAdmin();
        activeTab = "overview";
        if (form) form.reset();
        const err = document.getElementById("panel-login-error");
        if (err) err.classList.add("hidden");
        syncShellState();
      };
    }

    const invClose = document.getElementById("invoice-close-btn");
    if (invClose) {
      invClose.onclick = () => document.getElementById("invoice-modal").classList.add("hidden");
    }
    const invDl = document.getElementById("invoice-download-btn");
    if (invDl) {
      invDl.onclick = () => {
        if (window.BIGtoyInvoice && window.__btCurrentInvoiceOrder) {
          window.BIGtoyInvoice.downloadInvoiceFile(window.__btCurrentInvoiceOrder);
          toast("GST Tax Invoice downloaded!");
        }
      };
    }

    syncShellState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPanel);
  } else {
    initPanel();
  }
})();
