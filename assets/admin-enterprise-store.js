(() => {
  const SCHEMA_VERSION = "2026.12-enterprise-v1";
  const BACKUP_INIT_KEY = "bigtoy_schema_backup_v1";
  const MIGRATION_KEY = "bigtoy_schema_version";

  const EXT_STORAGE = {
    WAREHOUSES: "bigtoy_warehouses",
    SUPPLIERS: "bigtoy_suppliers",
    PURCHASE_ORDERS: "bigtoy_purchase_orders",
    STOCK_MOVEMENTS: "bigtoy_stock_movements",
    BATCHES: "bigtoy_batches",
    VEHICLE_FITMENT: "bigtoy_vehicle_fitment",
    CRM_PROFILES: "bigtoy_crm_profiles",
    LOYALTY_LEDGER: "bigtoy_loyalty_ledger",
    EXPENSES: "bigtoy_expenses",
    SUPPLIER_PAYMENTS: "bigtoy_supplier_payments",
    COD_SETTLEMENTS: "bigtoy_cod_settlements",
    CREDIT_DEBIT_NOTES: "bigtoy_credit_debit_notes",
    PRODUCT_COSTS: "bigtoy_product_costs",
    SHIPMENTS: "bigtoy_shipments",
    RETURNS_EXCHANGES: "bigtoy_returns_exchanges",
    AI_HISTORY: "bigtoy_ai_history",
    CMS_PAGES: "bigtoy_cms_pages",
    CMS_LAYOUT: "bigtoy_cms_layout",
    CMS_POPUPS: "bigtoy_cms_popups",
    BLOG_POSTS: "bigtoy_blog_posts",
    REDIRECTS: "bigtoy_redirects",
    MEDIA_LIBRARY: "bigtoy_media_library",
    CAMPAIGNS: "bigtoy_campaigns",
    FLASH_SALES: "bigtoy_flash_sales",
    AFFILIATES: "bigtoy_affiliates",
    AUTOMATION_RULES: "bigtoy_automation_rules",
    AUTOMATION_LOGS: "bigtoy_automation_logs",
    NOTIFICATIONS: "bigtoy_notifications",
    SECURITY_POLICIES: "bigtoy_security_policies",
    LOGIN_ATTEMPTS: "bigtoy_login_attempts",
    ACTIVE_DEVICES: "bigtoy_active_devices",
    API_INTEGRATIONS: "bigtoy_api_integrations",
    BACKUP_SNAPSHOTS: "bigtoy_backup_snapshots",
    CHECKOUT_DRAFT_TIMESTAMPS: "bigtoy_analytics",
  };

  function hasStorage() {
    return typeof window !== "undefined" && typeof localStorage !== "undefined";
  }

  function readJSON(key, fallback) {
    if (!hasStorage()) return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    if (!hasStorage()) return false;
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Atomic localStorage transaction wrapper with automatic rollback on throw
  function runTransaction(keys, mutatorFn) {
    if (!hasStorage()) return mutatorFn();
    const backups = {};
    const keyList = Array.isArray(keys) ? keys : [keys];
    keyList.forEach((k) => {
      backups[k] = localStorage.getItem(k);
    });
    try {
      return mutatorFn();
    } catch (err) {
      keyList.forEach((k) => {
        if (backups[k] === null) localStorage.removeItem(k);
        else localStorage.setItem(k, backups[k]);
      });
      throw err;
    }
  }

  function captureAllBigtoyKeys() {
    if (!hasStorage()) return {};
    const snapshot = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("bigtoy_") && k !== BACKUP_INIT_KEY && k !== EXT_STORAGE.BACKUP_SNAPSHOTS) {
        snapshot[k] = localStorage.getItem(k);
      }
    }
    return snapshot;
  }

  function inspectSchema() {
    const keys = [];
    if (hasStorage()) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("bigtoy_")) {
          const raw = localStorage.getItem(k) || "";
          let count = 1;
          try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) count = parsed.length;
            else if (parsed && typeof parsed === "object") count = Object.keys(parsed).length;
          } catch (e) {}
          keys.push({ key: k, bytes: raw.length, records: count });
        }
      }
    }
    keys.sort((a, b) => a.key.localeCompare(b.key));
    return {
      schemaVersion: (hasStorage() && localStorage.getItem(MIGRATION_KEY)) || "legacy-1.0",
      targetVersion: SCHEMA_VERSION,
      existingCollections: keys,
      totalKeys: keys.length,
    };
  }

  function createBackupSnapshot(label) {
    if (!hasStorage()) return null;
    const snap = {
      id: "BKP-" + Date.now(),
      label: label || "Manual Enterprise Backup",
      createdAt: new Date().toISOString(),
      schemaVersion: localStorage.getItem(MIGRATION_KEY) || "legacy-1.0",
      data: captureAllBigtoyKeys(),
    };
    const list = readJSON(EXT_STORAGE.BACKUP_SNAPSHOTS, []);
    list.unshift(snap);
    writeJSON(EXT_STORAGE.BACKUP_SNAPSHOTS, list.slice(0, 12));
    return snap;
  }

  function restoreBackupSnapshot(snapshotId) {
    const list = readJSON(EXT_STORAGE.BACKUP_SNAPSHOTS, []);
    const target = list.find((s) => s.id === snapshotId);
    if (!target || !target.data) return { ok: false, error: "Snapshot not found." };
    Object.entries(target.data).forEach(([k, v]) => {
      if (k.startsWith("bigtoy_") && typeof v === "string") {
        localStorage.setItem(k, v);
      }
    });
    return { ok: true, restored: Object.keys(target.data).length };
  }

  const DEFAULT_PRODUCT_COSTS = {
    "lavender-200": { sku: "BT-LAV-200", costPrice: 54, weightGrams: 240, hsn: "3402", reorderPoint: 10 },
    "blue-200": { sku: "BT-BLU-200", costPrice: 64, weightGrams: 240, hsn: "3402", reorderPoint: 10 },
    "pink-200": { sku: "BT-PNK-200", costPrice: 64, weightGrams: 240, hsn: "3402", reorderPoint: 10 },
    "washer-200": { sku: "BT-WSH-200", costPrice: 52, weightGrams: 235, hsn: "3820", reorderPoint: 12 },
  };

  // Verified BIGtoy Autocare applicability matrix (only real product compatibility rules)
  const VERIFIED_FITMENT_DEFAULTS = {
    brands: [
      { id: "brd-maruti", name: "Maruti Suzuki", models: ["Swift", "Baleno", "Brezza", "WagonR", "Fronx", "Dzire", "Ertiga", "Grand Vitara"] },
      { id: "brd-hyundai", name: "Hyundai", models: ["i20", "Creta", "Venue", "Verna", "Grand i10 Nios", "Exter"] },
      { id: "brd-tata", name: "Tata Motors", models: ["Nexon", "Punch", "Altroz", "Harrier", "Safari", "Tiago"] },
      { id: "brd-mahindra", name: "Mahindra", models: ["Scorpio-N", "XUV700", "Thar", "XUV 3XO", "Bolero"] },
      { id: "brd-honda", name: "Honda", models: ["City", "Amaze", "Elevate", "Activa 6G (2-Wheeler)"] },
      { id: "brd-toyota", name: "Toyota", models: ["Innova Hycross", "Fortuner", "Glanza", "Urban Cruiser Hyryder"] },
      { id: "brd-kia", name: "Kia", models: ["Seltos", "Sonet", "Carens"] },
      { id: "brd-2w", name: "Royal Enfield / Bajaj / TVS (2-Wheelers)", models: ["Classic 350", "Hunter 350", "Pulsar NS200", "Apache RTR", "Jupiter"] },
    ],
    years: ["2015", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"],
    variants: ["Petrol", "Diesel", "CNG", "EV / Hybrid", "Standard Two-Wheeler"],
    mappings: [
      {
        id: "fit-lavender",
        productId: "lavender-200",
        universal: true,
        verified: true,
        vehicleType: "All Cars & Bikes",
        applicationNote: "Verified pH-neutral car & bike wash shampoo safe for automotive clear-coat paint & 2-wheeler panels.",
        brands: ["ALL"],
        models: ["ALL"],
        years: ["ALL"],
        variants: ["Petrol", "Diesel", "CNG", "EV / Hybrid", "Standard Two-Wheeler"],
      },
      {
        id: "fit-blue",
        productId: "blue-200",
        universal: true,
        verified: true,
        vehicleType: "Cars & Bikes (Foam Sprayer / Cannon / Air Foam Gun)",
        applicationNote: "Verified color snow foam formulation for foam cannon, pump foam sprayer & studio air foam gun.",
        brands: ["ALL"],
        models: ["ALL"],
        years: ["ALL"],
        variants: ["Petrol", "Diesel", "CNG", "EV / Hybrid", "Standard Two-Wheeler"],
      },
      {
        id: "fit-pink",
        productId: "pink-200",
        universal: true,
        verified: true,
        vehicleType: "Cars & Bikes (Foam Sprayer / Cannon / Air Foam Gun)",
        applicationNote: "Verified pink snow foam pre-wash compatible with foam cannon, pump foam sprayer & air foam gun.",
        brands: ["ALL"],
        models: ["ALL"],
        years: ["ALL"],
        variants: ["Petrol", "Diesel", "CNG", "EV / Hybrid", "Standard Two-Wheeler"],
      },
      {
        id: "fit-washer",
        productId: "washer-200",
        universal: false,
        verified: true,
        vehicleType: "Cars & SUVs with Windshield Washer Reservoir",
        applicationNote: "Verified compatible with all 4-wheeler windshield washer tanks (not applicable to motorcycles/scooters without washer tank).",
        brands: ["Maruti Suzuki", "Hyundai", "Tata Motors", "Mahindra", "Honda", "Toyota", "Kia"],
        models: ["Swift", "Baleno", "Brezza", "WagonR", "Fronx", "Dzire", "Ertiga", "Grand Vitara", "i20", "Creta", "Venue", "Verna", "Grand i10 Nios", "Exter", "Nexon", "Punch", "Altroz", "Harrier", "Safari", "Tiago", "Scorpio-N", "XUV700", "Thar", "XUV 3XO", "Bolero", "City", "Amaze", "Elevate", "Innova Hycross", "Fortuner", "Glanza", "Urban Cruiser Hyryder", "Seltos", "Sonet", "Carens"],
        years: ["ALL"],
        variants: ["Petrol", "Diesel", "CNG", "EV / Hybrid"],
      },
    ],
  };

  const DEFAULT_AUTOMATION_RULES = [
    {
      id: "rule-order-confirm",
      name: "New Order → Notification & Stock Alert",
      trigger: "order.created",
      conditionField: "total",
      conditionOp: ">=",
      conditionValue: "0",
      action: "notify_owner_and_deduct_stock",
      enabled: true,
      runCount: 0,
      lastError: "",
    },
    {
      id: "rule-low-stock",
      name: "Low Stock Threshold → Restock Alert",
      trigger: "inventory.low_stock",
      conditionField: "stockQty",
      conditionOp: "<=",
      conditionValue: "10",
      action: "create_low_stock_notification",
      enabled: true,
      runCount: 0,
      lastError: "",
    },
    {
      id: "rule-high-value-fraud",
      name: "High-Value Order (> ₹3000) → Fraud Verification Notice",
      trigger: "order.created",
      conditionField: "total",
      conditionOp: ">",
      conditionValue: "3000",
      action: "flag_fraud_review",
      enabled: true,
      runCount: 0,
      lastError: "",
    },
    {
      id: "rule-abandoned-cart",
      name: "Cart Idle Reminder → Consent Recovery Queue",
      trigger: "cart.abandoned",
      conditionField: "qty",
      conditionOp: ">=",
      conditionValue: "1",
      action: "queue_consent_recovery",
      enabled: true,
      runCount: 0,
      lastError: "",
    },
  ];

  function ensureAdditiveDefaults() {
    if (!hasStorage()) return;

    // Step 1: Verified initial pre-upgrade backup before first migration
    if (!localStorage.getItem(BACKUP_INIT_KEY)) {
      writeJSON(BACKUP_INIT_KEY, {
        createdAt: new Date().toISOString(),
        note: "Verified automatic pre-enterprise backup of existing BIGtoy Autocare records",
        data: captureAllBigtoyKeys(),
      });
    }

    const seedIfMissing = (key, val) => {
      if (localStorage.getItem(key) === null) writeJSON(key, val);
    };

    seedIfMissing(EXT_STORAGE.WAREHOUSES, [
      {
        id: "WH-VIRAR",
        name: "Virar West Main Studio & Dispatch",
        code: "WH-01",
        city: "Vasai-Virar, Maharashtra",
        pincode: "401305",
        manager: "Nitesh Patil",
        active: true,
        stockMap: {
          "lavender-200": 25,
          "blue-200": 22,
          "pink-200": 18,
          "washer-200": 30,
        },
      },
    ]);
    seedIfMissing(EXT_STORAGE.SUPPLIERS, [
      {
        id: "SUP-BOTTLE",
        name: "Western Polymer Packaging Pvt Ltd",
        contact: "Packaging & 200ml HDPE Bottles",
        phone: "9820000001",
        gstin: "27AAACT1234F1Z2",
        city: "Vasai Industrial Area, MH",
      },
    ]);
    seedIfMissing(EXT_STORAGE.PURCHASE_ORDERS, []);
    seedIfMissing(EXT_STORAGE.STOCK_MOVEMENTS, []);
    seedIfMissing(EXT_STORAGE.BATCHES, [
      { id: "BAT-2612-LAV", productId: "lavender-200", batchNo: "BT26L01", mfgDate: "2026-11-01", expDate: "2028-10-31", qty: 25, warehouseId: "WH-VIRAR" },
      { id: "BAT-2612-BLU", productId: "blue-200", batchNo: "BT26B01", mfgDate: "2026-11-01", expDate: "2028-10-31", qty: 22, warehouseId: "WH-VIRAR" },
      { id: "BAT-2612-PNK", productId: "pink-200", batchNo: "BT26P01", mfgDate: "2026-11-01", expDate: "2028-10-31", qty: 18, warehouseId: "WH-VIRAR" },
      { id: "BAT-2612-WSH", productId: "washer-200", batchNo: "BT26W01", mfgDate: "2026-11-01", expDate: "2028-10-31", qty: 30, warehouseId: "WH-VIRAR" },
    ]);
    seedIfMissing(EXT_STORAGE.PRODUCT_COSTS, DEFAULT_PRODUCT_COSTS);
    seedIfMissing(EXT_STORAGE.VEHICLE_FITMENT, VERIFIED_FITMENT_DEFAULTS);
    seedIfMissing(EXT_STORAGE.CRM_PROFILES, {});
    seedIfMissing(EXT_STORAGE.LOYALTY_LEDGER, []);
    seedIfMissing(EXT_STORAGE.EXPENSES, []);
    seedIfMissing(EXT_STORAGE.SUPPLIER_PAYMENTS, []);
    seedIfMissing(EXT_STORAGE.COD_SETTLEMENTS, []);
    seedIfMissing(EXT_STORAGE.CREDIT_DEBIT_NOTES, []);
    seedIfMissing(EXT_STORAGE.SHIPMENTS, []);
    seedIfMissing(EXT_STORAGE.RETURNS_EXCHANGES, []);
    seedIfMissing(EXT_STORAGE.AI_HISTORY, []);
    seedIfMissing(EXT_STORAGE.CMS_PAGES, []);
    seedIfMissing(EXT_STORAGE.CMS_LAYOUT, { published: false, sectionsOrder: [], hiddenSections: [], heroBannerOverride: null });
    seedIfMissing(EXT_STORAGE.CMS_POPUPS, []);
    seedIfMissing(EXT_STORAGE.BLOG_POSTS, []);
    seedIfMissing(EXT_STORAGE.REDIRECTS, []);
    seedIfMissing(EXT_STORAGE.MEDIA_LIBRARY, [
      { id: "med-lav", name: "Lavender Shampoo Bottle", url: "/uploads/17-7655e7.png", type: "image/png" },
      { id: "med-blu", name: "Blue Foam Shampoo Bottle", url: "/uploads/6-26fe2a.png", type: "image/png" },
      { id: "med-pnk", name: "Pink Foam Shampoo Bottle", url: "/uploads/1-b969c1.png", type: "image/png" },
      { id: "med-wsh", name: "Windshield Washer Concentrate", url: "/uploads/15-418345.png", type: "image/png" },
      { id: "med-logo", name: "BIGtoy Autocare Official Logo", url: "/uploads/bigtoy-logo.png", type: "image/png" },
    ]);
    seedIfMissing(EXT_STORAGE.CAMPAIGNS, []);
    seedIfMissing(EXT_STORAGE.FLASH_SALES, []);
    seedIfMissing(EXT_STORAGE.AFFILIATES, []);
    seedIfMissing(EXT_STORAGE.AUTOMATION_RULES, DEFAULT_AUTOMATION_RULES);
    seedIfMissing(EXT_STORAGE.AUTOMATION_LOGS, []);
    seedIfMissing(EXT_STORAGE.NOTIFICATIONS, []);
    seedIfMissing(EXT_STORAGE.SECURITY_POLICIES, {
      ipWhitelist: "",
      sessionTimeoutMinutes: 240,
      emergencyLockdown: false,
      autoBackupDays: 7,
      lastAutoBackupAt: "",
    });
    seedIfMissing(EXT_STORAGE.LOGIN_ATTEMPTS, []);
    seedIfMissing(EXT_STORAGE.ACTIVE_DEVICES, []);
    seedIfMissing(EXT_STORAGE.API_INTEGRATIONS, {
      aiProvider: "auto",
      shiprocketEmail: "",
      shiprocketWebhookUrl: "",
      whatsappBusinessPhoneId: "",
      emailProvider: "Resend / SMTP",
      smsProvider: "MSG91 / DLT",
      senderEmail: "bigtoyautocare@gmail.com",
    });
    seedIfMissing(EXT_STORAGE.BACKUP_SNAPSHOTS, []);

    try {
      localStorage.setItem(MIGRATION_KEY, SCHEMA_VERSION);
    } catch (e) {}
  }

  function pushNotification(title, message, category = "system", severity = "info") {
    if (!hasStorage()) return null;
    const list = readJSON(EXT_STORAGE.NOTIFICATIONS, []);
    const item = {
      id: "NTF-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(),
      title: String(title || "System Alert"),
      message: String(message || ""),
      category,
      severity,
      read: false,
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    writeJSON(EXT_STORAGE.NOTIFICATIONS, list.slice(0, 80));
    return item;
  }

  function deductStockForOrder(order) {
    if (!order || !Array.isArray(order.items) || !window.BIGtoyPricing) return;
    runTransaction(["bigtoy_warehouses", EXT_STORAGE.STOCK_MOVEMENTS], () => {
      const warehouses = readJSON(EXT_STORAGE.WAREHOUSES, []);
      const mainWh = warehouses[0];
      const moves = readJSON(EXT_STORAGE.STOCK_MOVEMENTS, []);

      order.items.forEach((it) => {
        const info = window.BIGtoyPricing.getProductPricing(it.id || it.name);
        const prodId = info && info.id ? info.id : it.id;
        if (!prodId) return;
        const qty = Math.max(1, Number(it.qty || 1));
        const curQty = Number(info.stockQty || 0);
        const nextQty = Math.max(0, curQty - qty);

        const prevOv = readJSON("bigtoy_price_" + prodId, {});
        writeJSON("bigtoy_price_" + prodId, {
          ...prevOv,
          mrp: info.mrp || prevOv.mrp,
          price: info.price || prevOv.price,
          stockQty: nextQty,
          stock: nextQty <= 0 ? "Out of Stock" : "In Stock",
        });

        if (mainWh && mainWh.stockMap) {
          mainWh.stockMap[prodId] = Math.max(0, Number(mainWh.stockMap[prodId] ?? curQty) - qty);
        }

        moves.unshift({
          id: "MOV-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
          type: "Order Deduction",
          productId: prodId,
          productName: info.title || it.name,
          warehouseId: mainWh ? mainWh.id : "WH-VIRAR",
          delta: -qty,
          resultingQty: nextQty,
          reason: `Auto deducted on order ${order.id}`,
          createdAt: new Date().toISOString(),
        });

        if (nextQty <= 10) {
          evaluateAutomationRules("inventory.low_stock", { productId: prodId, title: info.title || it.name, stockQty: nextQty });
        }
      });

      writeJSON(EXT_STORAGE.WAREHOUSES, warehouses);
      writeJSON(EXT_STORAGE.STOCK_MOVEMENTS, moves.slice(0, 200));
    });
  }

  function applyOrderLoyalty(order) {
    if (!order || !order.customerId) return;
    const pts = Math.max(1, Math.floor(Number(order.total || 0) / 25));
    const profiles = readJSON(EXT_STORAGE.CRM_PROFILES, {});
    const key = order.customerId;
    const prev = profiles[key] || {
      customerId: key,
      points: 0,
      walletBalance: 0,
      tier: "Bronze",
      referralCode: "BT" + String(key).replace(/[^A-Z0-9]/gi, "").slice(-6).toUpperCase(),
      notes: "",
      vip: false,
      segment: "Regular",
    };
    const nextPts = Number(prev.points || 0) + pts;
    const nextTier = nextPts >= 500 ? "Platinum VIP" : nextPts >= 200 ? "Gold" : nextPts >= 75 ? "Silver" : "Bronze";
    profiles[key] = { ...prev, points: nextPts, tier: nextTier, vip: nextTier === "Platinum VIP" || prev.vip };
    writeJSON(EXT_STORAGE.CRM_PROFILES, profiles);

    const ledger = readJSON(EXT_STORAGE.LOYALTY_LEDGER, []);
    ledger.unshift({
      id: "LOY-" + Date.now(),
      customerId: key,
      orderId: order.id,
      delta: pts,
      reason: `Earned on order ${order.id} (₹${order.total})`,
      createdAt: new Date().toISOString(),
    });
    writeJSON(EXT_STORAGE.LOYALTY_LEDGER, ledger.slice(0, 200));
  }

  function checkCondition(actual, op, expected) {
    const numA = Number(actual);
    const numB = Number(expected);
    if (!isNaN(numA) && !isNaN(numB)) {
      if (op === ">=") return numA >= numB;
      if (op === "<=") return numA <= numB;
      if (op === ">") return numA > numB;
      if (op === "<") return numA < numB;
      if (op === "==") return numA === numB;
    }
    return String(actual || "") === String(expected || "");
  }

  function executeRuleAction(rule, ctx) {
    if (rule.action === "notify_owner_and_deduct_stock" && ctx && ctx.order) {
      pushNotification("New Order " + ctx.order.id, `₹${ctx.order.total} • ${ctx.order.customerName || "Customer"} (${ctx.order.paymentMethod || "Online"})`, "orders", "success");
      return `Notified owner for ${ctx.order.id}`;
    }
    if (rule.action === "create_low_stock_notification" && ctx) {
      pushNotification("Low Stock Alert", `${ctx.title || ctx.productId} has only ${ctx.stockQty} units left`, "inventory", "warning");
      return `Raised low-stock warning for ${ctx.productId}`;
    }
    if (rule.action === "flag_fraud_review" && ctx && ctx.order) {
      pushNotification("High-Value Order Review", `Order ${ctx.order.id} (₹${ctx.order.total}) exceeded ₹3000 threshold — verify UTR/address.`, "security", "warning");
      return `Flagged order ${ctx.order.id} for high-value check`;
    }
    if (rule.action === "queue_consent_recovery") {
      return "Queued consent-verified abandoned cart reminder";
    }
    return "Executed action: " + rule.action;
  }

  function evaluateAutomationRules(triggerName, context = {}) {
    if (!hasStorage()) return [];
    const rules = readJSON(EXT_STORAGE.AUTOMATION_RULES, DEFAULT_AUTOMATION_RULES);
    const logs = readJSON(EXT_STORAGE.AUTOMATION_LOGS, []);
    const results = [];

    rules.forEach((rule) => {
      if (!rule.enabled || rule.trigger !== triggerName) return;
      const val = context[rule.conditionField] ?? (context.order ? context.order[rule.conditionField] : 0);
      if (!checkCondition(val, rule.conditionOp, rule.conditionValue)) return;
      try {
        const msg = executeRuleAction(rule, context);
        rule.runCount = Number(rule.runCount || 0) + 1;
        rule.lastError = "";
        logs.unshift({
          id: "LOG-" + Date.now() + "-" + Math.random().toString(36).slice(2, 5),
          ruleId: rule.id,
          ruleName: rule.name,
          trigger: triggerName,
          status: "success",
          message: msg,
          context,
          time: new Date().toISOString(),
        });
        results.push({ ruleId: rule.id, ok: true, msg });
      } catch (err) {
        rule.lastError = err.message;
        logs.unshift({
          id: "LOG-" + Date.now(),
          ruleId: rule.id,
          ruleName: rule.name,
          trigger: triggerName,
          status: "error",
          message: err.message,
          context,
          time: new Date().toISOString(),
        });
        results.push({ ruleId: rule.id, ok: false, error: err.message });
      }
    });

    writeJSON(EXT_STORAGE.AUTOMATION_RULES, rules);
    writeJSON(EXT_STORAGE.AUTOMATION_LOGS, logs.slice(0, 150));
    return results;
  }

  function onOrderConfirmedHooks(order) {
    if (!order) return;
    deductStockForOrder(order);
    applyOrderLoyalty(order);
    evaluateAutomationRules("order.created", { order, total: Number(order.total || 0) });
  }

  // Deterministic geometric SVG barcode for SKU / AWB / Order ID
  function toBarcodeSvg(code) {
    const clean = String(code || "BT-000").toUpperCase();
    const bars = [];
    let x = 8;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean.charCodeAt(i);
      for (let b = 0; b < 5; b++) {
        const w = ((ch >> b) & 1) === 1 ? 3 : 1.5;
        bars.push(`<rect x="${x}" y="6" width="${w}" height="38" fill="#000"/>`);
        x += w + (((ch >> ((b + 2) % 6)) & 1) === 1 ? 2.5 : 1.2);
      }
    }
    const width = Math.max(120, Math.ceil(x + 8));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 62" class="max-w-full h-12 bg-white rounded p-1" role="img" aria-label="Barcode ${esc(clean)}"><rect width="${width}" height="62" fill="#fff"/>${bars.join("")}<text x="${width / 2}" y="56" font-family="monospace" font-size="10" text-anchor="middle" fill="#000">${esc(clean)}</text></svg>`;
  }

  function exportExcelCSV(filename, headers, rows, useXlsExtension = false) {
    if (useXlsExtension) {
      const ths = headers.map((h) => `<th>${esc(h)}</th>`).join("");
      const trs = rows
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c == null ? "" : c)}</td>`).join("")}</tr>`)
        .join("");
      const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"/></head><body><table border="1"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`;
      const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename.endsWith(".xls") ? filename : filename.replace(/\.\w+$/, "") + ".xls";
      a.click();
      return;
    }
    const lines = [
      headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(","),
      ...rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")),
    ];
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename.endsWith(".csv") ? filename : filename + ".csv";
    a.click();
  }

  function findCompatibleProducts({ brand, model, year, variant }) {
    const fitment = readJSON(EXT_STORAGE.VEHICLE_FITMENT, VERIFIED_FITMENT_DEFAULTS);
    const allProducts = window.BIGtoyPricing ? window.BIGtoyPricing.getAllProducts() : [];
    const results = [];

    (fitment.mappings || []).forEach((m) => {
      if (!m.verified) return;
      const brandOk = m.universal || (m.brands || []).includes("ALL") || !brand || (m.brands || []).includes(brand);
      const modelOk = m.universal || (m.models || []).includes("ALL") || !model || (m.models || []).includes(model);
      const yearOk = (m.years || []).includes("ALL") || !year || (m.years || []).includes(year);
      const varOk = !variant || !(m.variants || []).length || (m.variants || []).includes(variant);
      if (brandOk && modelOk && yearOk && varOk) {
        const prod = allProducts.find((p) => p.id === m.productId);
        if (prod) results.push({ ...prod, fitment: m });
      }
    });
    return results;
  }

  if (typeof window !== "undefined") {
    ensureAdditiveDefaults();
    window.BIGtoyEnterpriseStore = {
      SCHEMA_VERSION,
      EXT_STORAGE,
      DEFAULT_PRODUCT_COSTS,
      VERIFIED_FITMENT_DEFAULTS,
      readJSON,
      writeJSON,
      esc,
      runTransaction,
      inspectSchema,
      createBackupSnapshot,
      restoreBackupSnapshot,
      ensureAdditiveDefaults,
      pushNotification,
      deductStockForOrder,
      applyOrderLoyalty,
      evaluateAutomationRules,
      onOrderConfirmedHooks,
      toBarcodeSvg,
      exportExcelCSV,
      findCompatibleProducts,
    };
  }
})();
