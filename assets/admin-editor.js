(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const OWNER_USERNAME = "nitpatil555";
  const OWNER_PASS_SHA256 =
    "4a22e54594ee1cfce5e448c6fa7aa7e5638b563d15fb94128173e0c60257d2b1";
  const ADMIN_SESSION_KEY = "bigtoy_admin_session";
  const STAFF_ACCOUNTS_KEY = "bigtoy_staff_accounts";
  const ADMIN_SECURITY_KEY = "bigtoy_admin_security";
  const ACTIVITY_LOG_KEY = "bigtoy_admin_activities";
  const LOGIN_HISTORY_KEY = "bigtoy_admin_logins";
  const PAGE_TEXT_KEY = "bigtoy_page_text::" + window.location.pathname;
  const PAGE_IMG_KEY = "bigtoy_page_imgs::" + window.location.pathname;

  let inlineMode = false;
  let activeImageTarget = null;

  function getAdminSession() {
    if (typeof localStorage === "undefined") return null;
    try {
      const s = JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY) || "null");
      if (s && s.role && ["owner", "manager", "staff"].includes(s.role)) return s;
    } catch (e) {}
    return null;
  }

  function isAdmin() {
    const s = getAdminSession();
    return Boolean(s && (s.role === "owner" || s.role === "manager"));
  }

  function isAnyPanelUser() {
    return Boolean(getAdminSession());
  }

  function recordLoginAndActivity(username, role, action) {
    if (typeof localStorage === "undefined") return;
    try {
      if (action === "login") {
        const logins = JSON.parse(localStorage.getItem(LOGIN_HISTORY_KEY) || "[]");
        logins.unshift({ username, role, time: new Date().toISOString() });
        localStorage.setItem(LOGIN_HISTORY_KEY, JSON.stringify(logins.slice(0, 50)));
      }
      const logs = JSON.parse(localStorage.getItem(ACTIVITY_LOG_KEY) || "[]");
      logs.unshift({ username, role, action, time: new Date().toISOString() });
      localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(logs.slice(0, 80)));
    } catch (e) {}
  }

  async function sha256Hex(text) {
    if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return "";
  }

  async function loginAdmin(username, password, twoFactorPin) {
    const cleanUser = String(username || "").trim().toLowerCase();
    const rawPass = String(password || "");
    if (!cleanUser || !rawPass) {
      return { ok: false, error: "Enter user ID and password." };
    }

    const hash = await sha256Hex(rawPass);

    // Check custom Owner security overrides (password change / 2FA PIN)
    let sec = {};
    try {
      sec = JSON.parse(localStorage.getItem(ADMIN_SECURITY_KEY) || "{}");
    } catch (e) {}

    if (cleanUser === OWNER_USERNAME) {
      const expectedHash = sec.ownerPassSha256 || sec.ownerPassHash || OWNER_PASS_SHA256;
      let valid = hash === expectedHash;

      if (!valid && !sec.ownerPassSha256 && !sec.ownerPassHash) {
        try {
          const res = await fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: cleanUser, password: rawPass }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.ok) valid = true;
          }
        } catch (e) {}
      }

      if (!valid) {
        return { ok: false, error: "Invalid owner ID or password." };
      }

      if (sec.twoFactorEnabled && (sec.twoFactorPinHash || sec.twoFactorPin)) {
        const pinClean = String(twoFactorPin || "").trim();
        const pinHash = pinClean ? await sha256Hex(pinClean) : "";
        const pinValid = sec.twoFactorPinHash
          ? pinHash === sec.twoFactorPinHash
          : pinClean === String(sec.twoFactorPin);
        if (!pinValid) {
          return { ok: false, needs2FA: true, error: "Enter your valid Owner 2FA PIN." };
        }
      }

      const admin = {
        id: "OWNER-NITPATIL555",
        username: OWNER_USERNAME,
        role: "owner",
        fullName: "Nitesh Patil (Owner)",
        signedInAt: new Date().toISOString(),
      };
      saveAdminSession(admin);
      recordLoginAndActivity(admin.username, admin.role, "login");
      return { ok: true, admin };
    }

    // Check Staff / Admin / Manager accounts created in Owner Panel
    try {
      const staff = JSON.parse(localStorage.getItem(STAFF_ACCOUNTS_KEY) || "[]");
      const found = staff.find(
        (u) => (u.username || "").toLowerCase() === cleanUser && u.active !== false
      );
      const storedHash = found && (found.passwordHash || found.passHash);
      if (found && storedHash === hash) {
        const admin = {
          id: found.id,
          username: found.username,
          role: found.role || "staff",
          fullName: found.fullName || found.username,
          assignedTasks: found.assignedTasks || [],
          signedInAt: new Date().toISOString(),
        };
        saveAdminSession(admin);
        recordLoginAndActivity(admin.username, admin.role, "login");
        return { ok: true, admin };
      }
    } catch (e) {}

    return { ok: false, error: "Invalid owner/staff ID or password." };
  }

  function saveAdminSession(admin) {
    try {
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(admin));
    } catch (e) {}
    applyAdminVisibility();
    mountAdminToolbar();
  }

  function logoutAdmin() {
    inlineMode = false;
    try {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    } catch (e) {}
    document.querySelectorAll("[contenteditable='true']").forEach((el) => {
      el.removeAttribute("contenteditable");
      el.style.outline = "";
    });
    const bar = document.getElementById("bigtoy-admin-bar");
    if (bar) bar.remove();
    const prodModal = document.getElementById("bigtoy-admin-product-modal");
    if (prodModal) prodModal.remove();
    applyAdminVisibility();
  }

  function applyAdminVisibility() {
    const allowed = isAdmin();
    document.querySelectorAll("[data-admin-only]").forEach((el) => {
      if (el.id === "admin-edit-box") {
        if (!allowed) el.classList.add("hidden");
        return;
      }
      el.classList.toggle("hidden", !allowed);
    });
  }

  // Persist & hydrate inline text/image overrides
  function getEditableTextNodes() {
    return Array.from(
      document.querySelectorAll(
        "main h1, main h2, main h3, main p, main summary, [data-editable-text]"
      )
    ).filter((el) => !el.closest("#bigtoy-admin-bar") && !el.closest("#bigtoy-admin-product-modal"));
  }

  function getEditableImages() {
    return Array.from(document.querySelectorAll("main img, footer img")).filter(
      (img) => !img.closest("#bigtoy-admin-bar") && !img.closest("#bigtoy-admin-product-modal")
    );
  }

  function hydratePageOverrides() {
    if (typeof localStorage === "undefined") return;
    try {
      const savedText = JSON.parse(localStorage.getItem(PAGE_TEXT_KEY) || "{}");
      const nodes = getEditableTextNodes();
      Object.entries(savedText).forEach(([idx, val]) => {
        if (nodes[idx] && typeof val === "string") {
          nodes[idx].textContent = val;
        }
      });
    } catch (e) {}

    try {
      const savedImgs = JSON.parse(localStorage.getItem(PAGE_IMG_KEY) || "{}");
      const imgs = getEditableImages();
      Object.entries(savedImgs).forEach(([idx, src]) => {
        if (imgs[idx] && typeof src === "string") {
          imgs[idx].src = src;
        }
      });
    } catch (e) {}
  }

  function saveInlineText(idx, text) {
    try {
      const saved = JSON.parse(localStorage.getItem(PAGE_TEXT_KEY) || "{}");
      saved[idx] = text;
      localStorage.setItem(PAGE_TEXT_KEY, JSON.stringify(saved));
    } catch (e) {}
  }

  function saveInlineImage(idx, src) {
    try {
      const saved = JSON.parse(localStorage.getItem(PAGE_IMG_KEY) || "{}");
      saved[idx] = src;
      localStorage.setItem(PAGE_IMG_KEY, JSON.stringify(saved));
    } catch (e) {}
  }

  function toggleInlineEditMode() {
    if (!isAdmin()) return;
    inlineMode = !inlineMode;
    const btn = document.getElementById("bigtoy-inline-toggle");
    if (btn) {
      btn.textContent = inlineMode ? "Inline Text & Image: ON" : "Edit Text & Images";
      btn.style.background = inlineMode ? "#E10600" : "rgba(255,255,255,0.08)";
    }

    const textNodes = getEditableTextNodes();
    textNodes.forEach((el, idx) => {
      if (inlineMode) {
        el.setAttribute("contenteditable", "true");
        el.style.outline = "1px dashed rgba(255, 37, 37, 0.55)";
        el.style.outlineOffset = "3px";
        if (!el.dataset.inlineBound) {
          el.dataset.inlineBound = "1";
          el.addEventListener("blur", () => {
            saveInlineText(idx, el.textContent);
          });
        }
      } else {
        el.removeAttribute("contenteditable");
        el.style.outline = "";
      }
    });

    const imgs = getEditableImages();
    imgs.forEach((img, idx) => {
      if (inlineMode) {
        img.style.outline = "2px dashed rgba(255, 37, 37, 0.7)";
        img.style.cursor = "pointer";
        img.title = "Owner Edit: Click to change this image";
        if (!img.dataset.imgEditBound) {
          img.dataset.imgEditBound = "1";
          img.addEventListener("click", (e) => {
            if (!inlineMode || !isAdmin()) return;
            e.preventDefault();
            e.stopPropagation();
            activeImageTarget = { img, idx };
            openImageSwapDialog(img.getAttribute("src") || "");
          });
        }
      } else {
        img.style.outline = "";
        img.style.cursor = "";
        img.title = "";
      }
    });
  }

  function openImageSwapDialog(currentSrc) {
    let modal = document.getElementById("bigtoy-img-swap-modal");
    if (modal) modal.remove();
    modal = document.createElement("div");
    modal.id = "bigtoy-img-swap-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:120;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML = `
      <div style="width:min(440px,95vw);background:#151515;border:1px solid #292929;border-radius:14px;padding:20px;color:#fff;font-family:inherit;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-size:16px;">Change Image</strong>
          <button type="button" id="swap-close" style="background:#262626;color:#fff;border:none;border-radius:999px;width:28px;height:28px;cursor:pointer;">✕</button>
        </div>
        <label style="font-size:12px;color:#B8B8B8;">Image URL / Path</label>
        <input id="swap-url-input" type="text" value="${currentSrc.replace(/"/g, "&quot;")}" style="padding:10px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;" />
        <label style="font-size:12px;color:#B8B8B8;">Or Upload Local Image</label>
        <input id="swap-file-input" type="file" accept="image/*" style="font-size:12px;color:#B8B8B8;" />
        <button type="button" id="swap-apply" style="padding:10px;border-radius:8px;border:none;background:linear-gradient(135deg,#E10600,#B30500);color:#fff;font-weight:600;cursor:pointer;">Apply Image</button>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#swap-close").onclick = () => modal.remove();

    const fileInput = modal.querySelector("#swap-file-input");
    const urlInput = modal.querySelector("#swap-url-input");
    fileInput.onchange = () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") urlInput.value = reader.result;
      };
      reader.readAsDataURL(f);
    };
    modal.querySelector("#swap-apply").onclick = () => {
      const newSrc = urlInput.value.trim();
      if (newSrc && activeImageTarget) {
        activeImageTarget.img.src = newSrc;
        saveInlineImage(activeImageTarget.idx, newSrc);
      }
      modal.remove();
    };
  }

  function openProductEditorModal(defaultId) {
    if (!isAdmin() || !window.BIGtoyPricing) return;
    let modal = document.getElementById("bigtoy-admin-product-modal");
    if (modal) modal.remove();

    const ids = Object.keys(window.BIGtoyPricing.CATALOG);
    const initialId = defaultId && window.BIGtoyPricing.CATALOG[defaultId] ? defaultId : ids[0];

    modal = document.createElement("div");
    modal.id = "bigtoy-admin-product-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:120;background:rgba(0,0,0,0.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML = `
      <div style="width:min(520px,96vw);max-height:92vh;overflow-y:auto;background:#151515;border:1px solid #E10600;border-radius:16px;padding:22px;color:#fff;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:11px;letter-spacing:0.14em;color:#FF2525;font-weight:700;">OWNER EDIT MODE • ${OWNER_USERNAME}</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:700;">Edit Product (Price / MRP / Stock / Image / Text)</h3>
          </div>
          <button type="button" id="adm-prod-close" style="background:#262626;color:#fff;border:none;border-radius:999px;width:30px;height:30px;cursor:pointer;">✕</button>
        </div>

        <label style="font-size:12px;color:#B8B8B8;">Select Product</label>
        <select id="adm-prod-select" style="padding:10px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;">
          ${ids
            .map((id) => `<option value="${id}" ${id === initialId ? "selected" : ""}>${window.BIGtoyPricing.CATALOG[id].name}</option>`)
            .join("")}
        </select>

        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
          <div>
            <label style="font-size:11px;color:#B8B8B8;">Selling Price (₹)</label>
            <input id="adm-prod-price" type="number" style="width:100%;margin-top:4px;padding:9px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;" />
          </div>
          <div>
            <label style="font-size:11px;color:#B8B8B8;">MRP (₹)</label>
            <input id="adm-prod-mrp" type="number" style="width:100%;margin-top:4px;padding:9px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;" />
          </div>
          <div>
            <label style="font-size:11px;color:#B8B8B8;">Stock Status</label>
            <select id="adm-prod-stock" style="width:100%;margin-top:4px;padding:9px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;">
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div id="adm-discount-preview" style="font-size:12px;color:#FF2525;font-weight:600;"></div>

        <div>
          <label style="font-size:11px;color:#B8B8B8;">Product Title / Name</label>
          <input id="adm-prod-title" type="text" style="width:100%;margin-top:4px;padding:9px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;" />
        </div>

        <div>
          <label style="font-size:11px;color:#B8B8B8;">Short Description</label>
          <input id="adm-prod-desc" type="text" style="width:100%;margin-top:4px;padding:9px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;" />
        </div>

        <div>
          <label style="font-size:11px;color:#B8B8B8;">Product Image URL / Path (or upload file below)</label>
          <input id="adm-prod-img" type="text" style="width:100%;margin-top:4px;padding:9px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:13px;" />
          <input id="adm-prod-file" type="file" accept="image/*" style="margin-top:6px;font-size:12px;color:#B8B8B8;" />
        </div>

        <div style="display:flex;gap:8px;padding-top:4px;">
          <button type="button" id="adm-prod-save" style="flex:1;padding:11px;border-radius:8px;border:none;background:linear-gradient(135deg,#E10600,#B30500);color:#fff;font-weight:700;cursor:pointer;text-transform:uppercase;font-size:13px;">Save Changes</button>
          <button type="button" id="adm-prod-reset" style="padding:11px 14px;border-radius:8px;border:1px solid #292929;background:#1E1E1E;color:#B8B8B8;font-weight:600;cursor:pointer;font-size:12px;">Reset Product</button>
        </div>
      </div>`;
    document.body.appendChild(modal);

    const sel = modal.querySelector("#adm-prod-select");
    const priceIn = modal.querySelector("#adm-prod-price");
    const mrpIn = modal.querySelector("#adm-prod-mrp");
    const stockIn = modal.querySelector("#adm-prod-stock");
    const titleIn = modal.querySelector("#adm-prod-title");
    const descIn = modal.querySelector("#adm-prod-desc");
    const imgIn = modal.querySelector("#adm-prod-img");
    const fileIn = modal.querySelector("#adm-prod-file");
    const prevEl = modal.querySelector("#adm-discount-preview");

    function updatePreview() {
      const pct = window.BIGtoyPricing.calcDiscountPercent(mrpIn.value, priceIn.value);
      prevEl.textContent = pct > 0 ? `Calculated Badge: ${pct}% OFF` : "No discount badge (MRP ≤ Selling Price)";
    }

    function populateFields(id) {
      const p = window.BIGtoyPricing.getProductPricing(id);
      priceIn.value = p.price;
      mrpIn.value = p.mrp;
      stockIn.value = p.stock || "In Stock";
      titleIn.value = p.title || "";
      descIn.value = p.shortDesc || "";
      imgIn.value = p.img || "";
      updatePreview();
    }

    populateFields(initialId);
    sel.onchange = () => populateFields(sel.value);
    priceIn.oninput = updatePreview;
    mrpIn.oninput = updatePreview;

    fileIn.onchange = () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") imgIn.value = reader.result;
      };
      reader.readAsDataURL(f);
    };

    modal.querySelector("#adm-prod-close").onclick = () => modal.remove();
    modal.querySelector("#adm-prod-reset").onclick = () => {
      try {
        localStorage.removeItem("bigtoy_price_" + sel.value);
      } catch (e) {}
      window.BIGtoyPricing.hydrateCatalogOverrides();
      populateFields(sel.value);
      if (typeof window.loadAdminPrice === "function") window.loadAdminPrice();
    };
    modal.querySelector("#adm-prod-save").onclick = () => {
      const id = sel.value;
      const payload = {
        price: Number(priceIn.value) || window.BIGtoyPricing.CATALOG[id].price,
        mrp: Number(mrpIn.value) || window.BIGtoyPricing.CATALOG[id].mrp,
        stock: stockIn.value || "In Stock",
        title: titleIn.value.trim(),
        shortDesc: descIn.value.trim(),
        img: imgIn.value.trim(),
      };
      try {
        localStorage.setItem("bigtoy_price_" + id, JSON.stringify(payload));
      } catch (e) {}
      window.BIGtoyPricing.hydrateCatalogOverrides();
      if (typeof window.loadAdminPrice === "function") window.loadAdminPrice();
      if (typeof window.filterCatalog === "function") window.filterCatalog();
      modal.remove();
    };
  }

  function openAdminLoginModal() {
    let modal = document.getElementById("bigtoy-admin-login-modal");
    if (modal) modal.remove();
    modal = document.createElement("div");
    modal.id = "bigtoy-admin-login-modal";
    modal.style.cssText =
      "position:fixed;inset:0;z-index:120;background:rgba(0,0,0,0.82);display:flex;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML = `
      <form id="bigtoy-owner-login-form" style="width:min(380px,94vw);background:#151515;border:1px solid #292929;border-radius:16px;padding:22px;color:#fff;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:11px;letter-spacing:0.14em;color:#FF2525;font-weight:700;">OWNER ACCESS</div>
            <h3 style="margin:2px 0 0;font-size:18px;font-weight:700;">Admin Edit Mode Login</h3>
          </div>
          <button type="button" id="adm-login-close" style="background:#262626;color:#fff;border:none;border-radius:999px;width:28px;height:28px;cursor:pointer;">✕</button>
        </div>
        <input id="adm-login-id" type="text" required placeholder="Owner ID" autocomplete="username" style="padding:10px 12px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:14px;" />
        <input id="adm-login-pass" type="password" required placeholder="Password" autocomplete="current-password" style="padding:10px 12px;border-radius:8px;background:#080808;border:1px solid #292929;color:#fff;font-size:14px;" />
        <p id="adm-login-err" style="display:none;margin:0;font-size:12px;color:#FF2525;"></p>
        <button type="submit" style="padding:11px;border-radius:8px;border:none;background:linear-gradient(135deg,#E10600,#B30500);color:#fff;font-weight:700;cursor:pointer;text-transform:uppercase;font-size:13px;">Unlock Edit Mode</button>
      </form>`;
    document.body.appendChild(modal);
    modal.querySelector("#adm-login-close").onclick = () => modal.remove();

    modal.querySelector("#bigtoy-owner-login-form").onsubmit = async (e) => {
      e.preventDefault();
      const errEl = modal.querySelector("#adm-login-err");
      errEl.style.display = "none";
      const res = await loginAdmin(
        modal.querySelector("#adm-login-id").value,
        modal.querySelector("#adm-login-pass").value
      );
      if (!res.ok) {
        errEl.textContent = res.error || "Invalid credentials.";
        errEl.style.display = "block";
        return;
      }
      modal.remove();
    };
  }

  function mountAdminToolbar() {
    const session = getAdminSession();
    if (!session) return;
    if (window.location.pathname.startsWith("/admin")) return;
    if (document.getElementById("bigtoy-admin-bar")) return;

    const canEditContent = session.role === "owner" || session.role === "manager";
    const bar = document.createElement("div");
    bar.id = "bigtoy-admin-bar";
    bar.style.cssText =
      "position:fixed;bottom:14px;left:14px;z-index:110;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;background:rgba(15,15,20,0.94);border:1px solid rgba(225,6,0,0.65);backdrop-filter:blur(12px);color:#fff;font-size:12px;box-shadow:0 12px 32px rgba(0,0,0,0.6);";
    bar.innerHTML = `
      <span style="display:inline-flex;align-items:center;gap:6px;font-weight:700;color:#FF2525;padding-left:4px;">
        <span style="width:7px;height:7px;border-radius:50%;background:#16A34A;"></span>
        ${session.role.toUpperCase()}: ${session.username}
      </span>
      <a href="/admin/index.html" style="padding:5px 10px;border-radius:999px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.12);color:#fff;font-weight:600;text-decoration:none;font-size:11px;">Owner Panel →</a>
      ${canEditContent ? `<button type="button" id="bigtoy-prod-edit-btn" style="padding:5px 10px;border-radius:999px;border:1px solid #292929;background:linear-gradient(135deg,#E10600,#B30500);color:#fff;font-weight:600;cursor:pointer;font-size:11px;">Edit Products</button>` : ""}
      ${session.role === "owner" ? `<button type="button" id="bigtoy-inline-toggle" style="padding:5px 10px;border-radius:999px;border:1px solid #292929;background:rgba(255,255,255,0.08);color:#fff;font-weight:600;cursor:pointer;font-size:11px;">Edit Text &amp; Images</button>` : ""}
      ${session.role === "owner" ? `<button type="button" id="bigtoy-reset-page-btn" style="padding:5px 10px;border-radius:999px;border:1px solid #292929;background:transparent;color:#B8B8B8;cursor:pointer;font-size:11px;">Reset Page</button>` : ""}
      <button type="button" id="bigtoy-admin-logout" style="padding:5px 10px;border-radius:999px;border:1px solid #292929;background:#262626;color:#fff;font-weight:600;cursor:pointer;font-size:11px;">Exit Admin</button>
    `;
    document.body.appendChild(bar);

    const prodBtn = bar.querySelector("#bigtoy-prod-edit-btn");
    if (prodBtn) {
      prodBtn.onclick = () => openProductEditorModal(window.PRODUCT_ID || null);
    }
    const inlineBtn = bar.querySelector("#bigtoy-inline-toggle");
    if (inlineBtn) inlineBtn.onclick = toggleInlineEditMode;
    const resetBtn = bar.querySelector("#bigtoy-reset-page-btn");
    if (resetBtn) {
      resetBtn.onclick = () => {
        try {
          localStorage.removeItem(PAGE_TEXT_KEY);
          localStorage.removeItem(PAGE_IMG_KEY);
        } catch (e) {}
        window.location.reload();
      };
    }
    bar.querySelector("#bigtoy-admin-logout").onclick = logoutAdmin;
  }

  function init() {
    hydratePageOverrides();
    if (window.BIGtoyPricing && window.BIGtoyPricing.hydrateCatalogOverrides) {
      window.BIGtoyPricing.hydrateCatalogOverrides();
    }
    applyAdminVisibility();
    mountAdminToolbar();
  }

  window.BIGtoyAdmin = {
    isAdmin,
    isAnyPanelUser,
    getAdminSession,
    sha256Hex,
    recordLoginAndActivity,
    loginAdmin,
    logoutAdmin,
    openAdminLoginModal,
    openProductEditorModal,
    applyAdminVisibility,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
