(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const SITE_SETTINGS_KEY = "bigtoy_site_settings";
  const ANALYTICS_KEY = "bigtoy_analytics";
  const ERROR_LOGS_KEY = "bigtoy_error_logs";
  const ADMIN_SESSION_KEY = "bigtoy_admin_session";

  function getSiteSettings() {
    const defaults = {
      announcementText: "BIGtoy AUTOCARE INDIA  •  pH-NEUTRAL CAR & BIKE CARE FORMULATIONS",
      seoTitle: "",
      seoDescription: "",
      promoBannerEnabled: false,
      promoBannerText: "Use code BIGTOY10 for 10% OFF your detailing order!",
      popupEnabled: false,
      popupTitle: "Welcome to BIGtoy Autocare",
      popupMessage: "Explore pH-neutral car & bike snow foam shampoos engineered in India.",
      maintenanceMode: false,
      maintenanceMessage: "BIGtoy Autocare is undergoing scheduled maintenance. We will be back shortly!",
      accentColor: "#E10600",
      gaId: "",
      metaPixelId: "",
      gscVerification: "",
      whatsappNumber: "919272000324",
      supportPhone: "9272000324",
      supportEmail: "bigtoyautocare@gmail.com",
      lowStockThreshold: 5,
      gstPercent: 18,
      gstin: "27GGTPP6339C1ZT",
    };
    if (typeof localStorage === "undefined") return defaults;
    try {
      const saved = JSON.parse(localStorage.getItem(SITE_SETTINGS_KEY) || "{}");
      return { ...defaults, ...saved };
    } catch (e) {
      return defaults;
    }
  }

  function isOwnerOrStaff() {
    if (typeof localStorage === "undefined") return false;
    try {
      const s = JSON.parse(localStorage.getItem(ADMIN_SESSION_KEY) || "null");
      return Boolean(s && s.role && ["owner", "manager", "staff"].includes(s.role));
    } catch (e) {
      return false;
    }
  }

  function trackPageVisit() {
    if (typeof localStorage === "undefined") return;
    if (window.location.pathname.startsWith("/admin")) return;
    try {
      const stats = JSON.parse(localStorage.getItem(ANALYTICS_KEY) || "{}");
      const today = new Date().toISOString().slice(0, 10);
      stats.totalVisitors = (stats.totalVisitors || 0) + 1;
      stats.daily = stats.daily || {};
      stats.daily[today] = (stats.daily[today] || 0) + 1;
      stats.productViews = stats.productViews || {};
      if (window.PRODUCT_ID) {
        stats.productViews[window.PRODUCT_ID] = (stats.productViews[window.PRODUCT_ID] || 0) + 1;
      }
      localStorage.setItem(ANALYTICS_KEY, JSON.stringify(stats));
    } catch (e) {}
  }

  function logRuntimeError(message, source) {
    if (typeof localStorage === "undefined") return;
    try {
      const logs = JSON.parse(localStorage.getItem(ERROR_LOGS_KEY) || "[]");
      logs.unshift({
        time: new Date().toISOString(),
        path: window.location.pathname,
        message: String(message || "Unknown error"),
        source: String(source || ""),
      });
      localStorage.setItem(ERROR_LOGS_KEY, JSON.stringify(logs.slice(0, 40)));
    } catch (e) {}
  }

  function applySettingsToPage() {
    const s = getSiteSettings();
    let pol = {};
    try { pol = JSON.parse(localStorage.getItem("bigtoy_security_policies") || "{}"); } catch (e) {}

    // URL Redirect Manager
    if (!window.location.pathname.startsWith("/admin")) {
      try {
        const redirects = JSON.parse(localStorage.getItem("bigtoy_redirects") || "[]");
        const cur = window.location.pathname.toLowerCase();
        const hit = redirects.find((r) => r && r.from && r.from.trim().toLowerCase() === cur);
        if (hit && hit.to && hit.to !== window.location.pathname) {
          window.location.replace(hit.to);
          return;
        }
      } catch (e) {}
    }

    // Maintenance OR Emergency Lockdown gate for public visitors (never blocks /admin or signed-in owner/staff)
    if ((s.maintenanceMode || pol.emergencyLockdown) && !window.location.pathname.startsWith("/admin") && !isOwnerOrStaff()) {
      document.body.innerHTML = `
        <div style="min-height:100vh;background:#080808;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:Inter,sans-serif;">
          <div style="max-width:480px;background:#151515;border:1px solid #292929;border-radius:16px;padding:32px;">
            <img src="/uploads/bigtoy-logo.png" alt="BIGtoy Autocare" style="height:44px;margin:0 auto 18px;display:block;object-fit:contain;" />
            <h1 style="font-size:24px;margin:0 0 10px;font-weight:700;">${pol.emergencyLockdown ? "Store Temporarily Locked" : "Scheduled Maintenance"}</h1>
            <p style="color:#B8B8B8;font-size:15px;line-height:1.6;margin:0 0 20px;">${s.maintenanceMessage}</p>
            <a href="/admin/index.html" style="font-size:12px;color:#8A8A8A;text-decoration:underline;">Owner Access</a>
          </div>
        </div>`;
      return;
    }

    // Google Search Console meta verification + GA4 / Meta Pixel snippets when configured
    if (s.gscVerification && !document.querySelector('meta[name="google-site-verification"]')) {
      const m = document.createElement("meta");
      m.name = "google-site-verification";
      m.content = s.gscVerification;
      document.head.appendChild(m);
    }

    // Active Scheduled Flash Sale Ribbon above #showcase
    if (window.location.pathname === "/") {
      try {
        const flashList = JSON.parse(localStorage.getItem("bigtoy_flash_sales") || "[]");
        const nowTs = Date.now();
        const activeFlash = flashList.find((f) => f && f.active && (!f.endsAt || new Date(f.endsAt).getTime() > nowTs));
        const showcase = document.getElementById("showcase");
        if (activeFlash && showcase && !document.getElementById("bigtoy-flash-banner")) {
          const fl = document.createElement("div");
          fl.id = "bigtoy-flash-banner";
          fl.style.cssText = "margin:0 auto 16px;padding:12px 18px;border-radius:12px;background:linear-gradient(135deg,#E10600,#8B0000);color:#fff;text-align:center;font-size:13px;font-weight:700;letter-spacing:0.04em;";
          fl.textContent = `FLASH OFFER: ${activeFlash.title} — ${activeFlash.discountText}`;
          showcase.insertBefore(fl, showcase.firstChild);
        }
      } catch (e) {}

      // Published CMS Homepage Builder section visibility & order
      try {
        const layout = JSON.parse(localStorage.getItem("bigtoy_cms_layout") || "null");
        if (layout && layout.published) {
          (layout.hiddenSections || []).forEach((sel) => {
            const el = document.querySelector(sel);
            if (el) el.style.display = "none";
          });
          const mainEl = document.querySelector("main");
          if (mainEl && Array.isArray(layout.sectionsOrder)) {
            layout.sectionsOrder.forEach((sel) => {
              const sec = mainEl.querySelector(sel);
              if (sec && sec.parentElement === mainEl) mainEl.appendChild(sec);
            });
          }
        }
      } catch (e) {}

      // Custom Published Promotional Popup (once per session)
      try {
        const popups = JSON.parse(localStorage.getItem("bigtoy_cms_popups") || "[]");
        const customPop = popups.find((p) => p && p.active);
        if (customPop && !sessionStorage.getItem("bigtoy_custom_popup_seen") && !isOwnerOrStaff()) {
          sessionStorage.setItem("bigtoy_custom_popup_seen", "1");
          const cPop = document.createElement("div");
          cPop.style.cssText = "position:fixed;inset:0;z-index:116;background:rgba(0,0,0,0.78);display:flex;align-items:center;justify-content:center;padding:16px;";
          cPop.innerHTML = `<div style="width:min(420px,94vw);background:#151515;border:1px solid #E10600;border-radius:16px;padding:24px;color:#fff;text-align:center;position:relative;"><button type="button" id="cp-close" style="position:absolute;top:10px;right:10px;width:28px;height:28px;border-radius:999px;background:#262626;color:#fff;border:none;cursor:pointer;">✕</button><img src="/uploads/bigtoy-logo.png" alt="BIGtoy" style="height:34px;margin:0 auto 12px;object-fit:contain;"/><h3 style="margin:0 0 14px;font-size:20px;font-weight:700;"></h3><a id="cp-cta" style="display:inline-block;padding:10px 22px;border-radius:8px;background:linear-gradient(135deg,#E10600,#B30500);color:#fff;text-decoration:none;font-weight:600;font-size:13px;"></a></div>`;
          cPop.querySelector("h3").textContent = customPop.title;
          const cta = cPop.querySelector("#cp-cta");
          cta.textContent = customPop.ctaLabel || "Shop Now";
          cta.href = customPop.ctaUrl || "#showcase";
          document.body.appendChild(cPop);
          cPop.querySelector("#cp-close").onclick = () => cPop.remove();
          cta.onclick = () => cPop.remove();
        }
      } catch (e) {}
    }

    // Announcement bar override
    const annEl = document.querySelector(".top-announcement p");
    if (annEl && s.announcementText) {
      annEl.textContent = s.announcementText;
    }

    // SEO title & meta description override
    if (s.seoTitle && window.location.pathname === "/") {
      document.title = s.seoTitle;
    }
    if (s.seoDescription) {
      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.name = "description";
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = s.seoDescription;
    }

    // Promotional Banner (on homepage above #showcase)
    if (s.promoBannerEnabled && s.promoBannerText && window.location.pathname === "/") {
      const showcase = document.getElementById("showcase");
      if (showcase && !document.getElementById("bigtoy-promo-banner")) {
        const banner = document.createElement("div");
        banner.id = "bigtoy-promo-banner";
        banner.style.cssText =
          "margin:0 auto 20px;padding:12px 18px;border-radius:12px;background:linear-gradient(135deg,rgba(225,6,0,0.22),rgba(21,21,21,0.92));border:1px solid rgba(225,6,0,0.5);color:#fff;text-align:center;font-size:14px;font-weight:600;";
        banner.textContent = s.promoBannerText;
        showcase.insertBefore(banner, showcase.firstChild);
      }
    }

    // Promotional Pop-up (once per session)
    if (s.popupEnabled && window.location.pathname === "/" && !isOwnerOrStaff()) {
      try {
        if (!sessionStorage.getItem("bigtoy_popup_seen")) {
          sessionStorage.setItem("bigtoy_popup_seen", "1");
          const pop = document.createElement("div");
          pop.style.cssText =
            "position:fixed;inset:0;z-index:115;background:rgba(0,0,0,0.78);display:flex;align-items:center;justify-content:center;padding:16px;";
          pop.innerHTML = `
            <div style="width:min(420px,94vw);background:#151515;border:1px solid #E10600;border-radius:16px;padding:24px;color:#fff;text-align:center;position:relative;">
              <button type="button" id="promo-pop-close" style="position:absolute;top:10px;right:10px;width:28px;height:28px;border-radius:999px;background:#262626;color:#fff;border:none;cursor:pointer;">✕</button>
              <img src="/uploads/bigtoy-logo.png" alt="BIGtoy Autocare" style="height:34px;margin:0 auto 12px;object-fit:contain;" />
              <h3 style="margin:0 0 8px;font-size:20px;font-weight:700;">${s.popupTitle}</h3>
              <p style="margin:0 0 16px;font-size:14px;color:#B8B8B8;line-height:1.5;">${s.popupMessage}</p>
              <a href="#showcase" id="promo-pop-cta" style="display:inline-block;padding:10px 22px;border-radius:8px;background:linear-gradient(135deg,#E10600,#B30500);color:#fff;text-decoration:none;font-weight:600;font-size:13px;">Shop Now</a>
            </div>`;
          document.body.appendChild(pop);
          pop.querySelector("#promo-pop-close").onclick = () => pop.remove();
          pop.querySelector("#promo-pop-cta").onclick = () => pop.remove();
        }
      } catch (e) {}
    }
  }

  window.addEventListener("error", (ev) => {
    logRuntimeError(ev.message, ev.filename);
  });

  function initSubpageMobileMenu() {
    if (window.location.pathname === "/" || window.location.pathname.startsWith("/admin")) return;
    if (document.getElementById("info-mobile-btn") || document.getElementById("mobile-menu-panel") || document.getElementById("sub-mobile-btn")) return;

    const header = document.querySelector("header");
    if (!header) return;
    const bar = header.firstElementChild;
    const rightGroup = bar ? bar.lastElementChild : null;
    if (!rightGroup) return;

    const path = window.location.pathname.toLowerCase();
    const isActive = (href) => {
      if (href === "/") return path === "/";
      const cleanHref = href.split("#")[0].toLowerCase();
      return path === cleanHref || (cleanHref.length > 1 && path.endsWith(cleanHref));
    };

    const btn = document.createElement("button");
    btn.id = "sub-mobile-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "Toggle navigation menu");
    btn.setAttribute("aria-expanded", "false");
    btn.className = "lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant hover:border-bright-red shrink-0";
    btn.innerHTML = '<span class="material-symbols-outlined text-title-lg" aria-hidden="true">menu</span>';
    rightGroup.appendChild(btn);

    const links = [
      { label: "Home", href: "/" },
      { label: "Shop All", href: "/shop-all/ShopAllProducts.html" },
      { label: "My Account", href: "/account-tracking/AccountAndOrders.html" },
      { label: "Track Order", href: "/account-tracking/AccountAndOrders.html#tracking" },
      { label: "Wishlist", href: "/account-tracking/AccountAndOrders.html#wishlist" },
      { label: "Shopping Cart", href: "/checkout/CartAndCheckout.html" },
      { label: "About Us", href: "/about-us.html" },
      { label: "Contact Us", href: "/contact-us.html" },
      { label: "FAQs", href: "/faqs.html" },
      { label: "Shipping Policy", href: "/shipping-policy.html" },
    ];

    const drawer = document.createElement("nav");
    drawer.id = "sub-mobile-nav";
    drawer.setAttribute("aria-label", "Mobile navigation");
    drawer.className = "hidden lg:hidden border-t border-dark-outline-variant bg-dark-surface-container-lowest/95 backdrop-blur-md px-gutter-md py-4";
    drawer.innerHTML = `<div class="grid grid-cols-2 gap-2">${links
      .map((l) => {
        const active = isActive(l.href) && !l.href.includes("#");
        const cls = active
          ? "px-3 py-2 rounded-lg bg-racing-red/15 border border-racing-red/40 font-label text-label-md text-bright-red"
          : "px-3 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant font-label text-label-md text-pure-white hover:border-bright-red";
        return `<a href="${l.href}" class="${cls}">${l.label}</a>`;
      })
      .join("")}</div>`;
    header.appendChild(drawer);

    const closeDrawer = () => {
      drawer.classList.add("hidden");
      btn.setAttribute("aria-expanded", "false");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = drawer.classList.contains("hidden");
      drawer.classList.toggle("hidden", !willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
    drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeDrawer));
    document.addEventListener("click", (e) => {
      if (!drawer.classList.contains("hidden") && !header.contains(e.target)) closeDrawer();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  window.BIGtoyRuntime = {
    getSiteSettings,
    trackPageVisit,
    applySettingsToPage,
    logRuntimeError,
    initSubpageMobileMenu,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      trackPageVisit();
      applySettingsToPage();
      initSubpageMobileMenu();
    });
  } else {
    trackPageVisit();
    applySettingsToPage();
    initSubpageMobileMenu();
  }
})();
