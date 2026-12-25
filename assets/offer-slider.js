(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const STORAGE_KEY = "bigtoy_offer_slider";
  const STYLE_ID = "bt-offer-slider-styles";
  const CURRENT_SCHEMA_VERSION = 2;

  const THEME_GRADIENTS = {
    lavender: "linear-gradient(135deg, #251145 0%, #151226 56%, #0a0b12 100%)",
    blue: "linear-gradient(135deg, #08244a 0%, #0d162a 56%, #080b10 100%)",
    pink: "linear-gradient(135deg, #400a2c 0%, #1d0e20 56%, #0b0a10 100%)",
    cyan: "linear-gradient(135deg, #082b3d 0%, #0c1824 56%, #080c12 100%)",
    red: "linear-gradient(135deg, #420707 0%, #1c0f12 56%, #0a0a0d 100%)",
    slate: "linear-gradient(135deg, #1f2430 0%, #141720 56%, #0a0b0f 100%)",
  };

  const MODE_META = {
    "offer-card": {
      label: "Offer Card",
      desc: "Text + Studio Product Photo",
      defaultImg: "/uploads/17-7655e7.png",
      recWidth: 800,
      recHeight: 800,
      recRatio: "1:1 (Square)",
      recNote: "Center bottle photo on clean/white background for best framing inside the studio card.",
    },
    "full-image": {
      label: "Full Banner Photo Only",
      desc: "Clean Edge-to-Edge Poster",
      defaultImg: "/uploads/20-03bf53.png",
      recWidth: 1200,
      recHeight: 510,
      recRatio: "2.35:1 (Wide Banner)",
      recNote: "Keep main headline, logo & bottles inside the center 880×440 px safe zone for Mobile & Desktop.",
    },
    "split-bleed": {
      label: "Cinematic Split Card",
      desc: "Action Photo + Offer Text",
      defaultImg: "/uploads/18-a299e3.png",
      recWidth: 1080,
      recHeight: 720,
      recRatio: "3:2 (Landscape)",
      recNote: "Keep car/bottle focus on the right 60% so left-side offer text stays clear.",
    },
  };

  const STUDIO_IMAGES = [
    { label: "Lavender Shampoo Bottle", url: "/uploads/17-7655e7.png" },
    { label: "Lavender Snow Foam Action", url: "/uploads/18-a299e3.png" },
    { label: "Lavender Features Poster", url: "/uploads/19-31db86.png" },
    { label: "Lavender Foam & Alloy Wheel", url: "/uploads/20-03bf53.png" },
    { label: "Before & After Foam Wash", url: "/uploads/21-ac2611.png" },
    { label: "Lavender Studio Dark Bottle", url: "/uploads/bigtoy-dark-shadow-d7786e.png" },
    { label: "Blue Foam Bottle", url: "/uploads/6-26fe2a.png" },
    { label: "Blue Foam Car Wash", url: "/uploads/7-515022.png" },
    { label: "Blue Foam Effect Poster", url: "/uploads/8-cac8b9.png" },
    { label: "Blue Foam Windshield Rain", url: "/uploads/blue-foam-shampoo-on-a-rainy-windshield-0aa91d.png" },
    { label: "Pink Foam Bottle", url: "/uploads/1-b969c1.png" },
    { label: "Pink Foam Car Wash", url: "/uploads/2-dd9523.png" },
    { label: "Pink Foam Effect Poster", url: "/uploads/3-c21473.png" },
    { label: "Windshield Washer Bottle", url: "/uploads/15-418345.png" },
    { label: "Windshield Visibility Guide", url: "/uploads/16-2e5c8d.png" },
    { label: "Windshield Nozzle Protection", url: "/uploads/18-c66e47.png" },
    { label: "Complete 3-Bottle Studio Trio", url: "/uploads/bigtoy-three-bottles-studio-14c332.png" },
  ];

  const DEFAULT_SLIDES = [
    {
      id: "slide-lavender-offer",
      active: true,
      mode: "offer-card",
      image: "/uploads/17-7655e7.png",
      link: "/product-detail/ProductDetail.html",
      badge: "ULTRA FOAM • 7% OFF",
      title: "Lavender Car & Bike Shampoo",
      priceText: "From ₹139",
      subtitle: "pH Neutral 7.0 • Thick Clinging Snow Foam",
      themeBg: THEME_GRADIENTS.lavender,
    },
    {
      id: "slide-lavender-cinematic",
      active: true,
      mode: "split-bleed",
      image: "/uploads/18-a299e3.png",
      link: "/product-detail/ProductDetail.html",
      badge: "CINEMATIC • SNOW FOAM",
      title: "Ultra Thick Snow Foam Wash",
      priceText: "From ₹139",
      subtitle: "High-Lubricity Lather • Safe on Paint & Wax",
      themeBg: THEME_GRADIENTS.lavender,
    },
    {
      id: "slide-blue-full-poster",
      active: true,
      mode: "full-image",
      image: "/uploads/7-515022.png",
      link: "/product-detail-blue/BlueFoamShampooDetail.html",
      badge: "FULL BANNER • 15% OFF",
      title: "Blue Foam Car & Bike Wash Poster",
      priceText: "From ₹169",
      subtitle: "Studio Action Offer Banner",
      themeBg: THEME_GRADIENTS.blue,
    },
    {
      id: "slide-pink-offer",
      active: true,
      mode: "offer-card",
      image: "/uploads/1-b969c1.png",
      link: "/product-detail-pink/PinkFoamShampooDetail.html",
      badge: "HIGH FOAM • 15% OFF",
      title: "Pink Foam Car & Bike Shampoo",
      priceText: "From ₹169",
      subtitle: "Phosphate-Free • Wax & Ceramic Coat Safe",
      themeBg: THEME_GRADIENTS.pink,
    },
    {
      id: "slide-washer-cinematic",
      active: true,
      mode: "split-bleed",
      image: "/uploads/blue-foam-shampoo-on-a-rainy-windshield-0aa91d.png",
      link: "/product-detail-washer/WindshieldWasherDetail.html",
      badge: "GLASS CARE • 25% OFF",
      title: "Windshield Washer Concentrate",
      priceText: "From ₹149",
      subtitle: "Ammonia-Free • Safe for Tinted Windows",
      themeBg: THEME_GRADIENTS.cyan,
    },
    {
      id: "slide-lavender-full-poster",
      active: true,
      mode: "full-image",
      image: "/uploads/20-03bf53.png",
      link: "/shop-all/ShopAllProducts.html",
      badge: "FULL BANNER • STUDIO",
      title: "Complete Car & Bike Wash Range",
      priceText: "Starting ₹139",
      subtitle: "Shop All Formulations",
      themeBg: THEME_GRADIENTS.red,
    },
  ];

  function getDefaultEnabledModes() {
    return {
      "offer-card": true,
      "full-image": true,
      "split-bleed": true,
    };
  }

  function getDefaultConfig() {
    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt: 0,
      enabled: true,
      autoplay: true,
      slideSpeedMs: 4000,
      pauseOnHover: true,
      sectionTitle: "",
      enabledModes: getDefaultEnabledModes(),
      slides: [],
    };
  }

  function getSampleConfig() {
    return {
      ...getDefaultConfig(),
      slides: DEFAULT_SLIDES.map((s) => ({ ...s })),
    };
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeLinkUrl(raw) {
    const val = String(raw || "").trim();
    if (!val) return "/shop-all/ShopAllProducts.html";
    if (/^(javascript|data|vbscript):/i.test(val)) {
      return "/shop-all/ShopAllProducts.html";
    }
    if (
      val.startsWith("/") ||
      val.startsWith("./") ||
      val.startsWith("../") ||
      val.startsWith("#") ||
      /^https?:\/\//i.test(val)
    ) {
      return val;
    }
    return "/" + val.replace(/^\/+/, "");
  }

  function sanitizeImageUrl(raw) {
    const val = String(raw || "").trim();
    if (!val) return "/uploads/17-7655e7.png";
    if (
      val.startsWith("/") ||
      val.startsWith("./") ||
      val.startsWith("../") ||
      val.startsWith("data:image/") ||
      /^https?:\/\//i.test(val)
    ) {
      return val;
    }
    return "/uploads/17-7655e7.png";
  }

  function sanitizeBg(raw) {
    const val = String(raw || "").trim();
    if (!val || /url\s*\(/i.test(val) || /expression\s*\(/i.test(val) || val.includes(";")) {
      return THEME_GRADIENTS.lavender;
    }
    return val;
  }

  function normalizeMode(rawMode) {
    if (rawMode === "full-image" || rawMode === "split-bleed") return rawMode;
    return "offer-card";
  }

  function normalizeSlide(raw, idx) {
    const s = raw || {};
    const mode = normalizeMode(s.mode);
    const defaultFit = mode === "offer-card" ? "contain" : "cover";
    const imgFit = s.imgFit === "contain" || s.imgFit === "cover" ? s.imgFit : defaultFit;
    const rawX = Number(s.imgPosX);
    const rawY = Number(s.imgPosY);
    const rawZ = Number(s.imgZoom);
    const imgPosX = Number.isFinite(rawX) ? Math.min(100, Math.max(0, Math.round(rawX))) : 50;
    const imgPosY = Number.isFinite(rawY) ? Math.min(100, Math.max(0, Math.round(rawY))) : 50;
    const imgZoom = Number.isFinite(rawZ) ? Math.min(250, Math.max(100, Math.round(rawZ))) : 100;
    return {
      id: String(s.id || "slide-" + (idx + 1) + "-" + Date.now()),
      active: s.active !== false,
      mode,
      image: sanitizeImageUrl(s.image),
      imgFit,
      imgPosX,
      imgPosY,
      imgZoom,
      link: sanitizeLinkUrl(s.link),
      badge: String(s.badge || "").trim(),
      title: String(s.title || "").trim(),
      priceText: String(s.priceText || "").trim(),
      subtitle: String(s.subtitle || "").trim(),
      themeBg: sanitizeBg(s.themeBg || THEME_GRADIENTS.lavender),
    };
  }

  function normalizeEnabledModes(raw) {
    const def = getDefaultEnabledModes();
    if (!raw || typeof raw !== "object") return def;
    return {
      "offer-card": raw["offer-card"] !== false,
      "full-image": raw["full-image"] !== false,
      "split-bleed": raw["split-bleed"] !== false,
    };
  }

  function normalizeConfig(raw) {
    const base = getDefaultConfig();
    if (!raw || typeof raw !== "object") return base;
    const speedRaw = Number(raw.slideSpeedMs);
    const slideSpeedMs = Number.isFinite(speedRaw)
      ? Math.min(30000, Math.max(1000, Math.round(speedRaw)))
      : base.slideSpeedMs;
    const slides = Array.isArray(raw.slides)
      ? raw.slides.map((s, i) => normalizeSlide(s, i))
      : base.slides;
    const schemaVersion = Number(raw.schemaVersion) || 1;
    const normalized = {
      schemaVersion,
      updatedAt: Number(raw.updatedAt) || 0,
      enabled: raw.enabled !== false,
      autoplay: raw.autoplay !== false,
      slideSpeedMs,
      pauseOnHover: raw.pauseOnHover !== false,
      sectionTitle: String(raw.sectionTitle || "").trim(),
      enabledModes: normalizeEnabledModes(raw.enabledModes),
      slides,
    };

    // Upgrade older v1 non-empty saved configs once to include sample Full Banner & Cinematic test slides
    if (schemaVersion < CURRENT_SCHEMA_VERSION) {
      if (normalized.slides.length > 0) {
        const hasSplit = normalized.slides.some((s) => s.mode === "split-bleed");
        const hasFull = normalized.slides.some((s) => s.mode === "full-image");
        if (!hasSplit) {
          normalized.slides.splice(Math.min(1, normalized.slides.length), 0, {
            ...DEFAULT_SLIDES[1],
          });
        }
        if (!hasFull) {
          normalized.slides.splice(Math.min(2, normalized.slides.length), 0, {
            ...DEFAULT_SLIDES[2],
          });
        }
      }
      normalized.schemaVersion = CURRENT_SCHEMA_VERSION;
    }

    return normalized;
  }

  function getConfig() {
    if (typeof localStorage === "undefined") return getDefaultConfig();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return getDefaultConfig();
      const parsed = JSON.parse(saved);
      const prevVer = Number(parsed && parsed.schemaVersion) || 1;
      const cfg = normalizeConfig(parsed);
      if (prevVer < CURRENT_SCHEMA_VERSION) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
        } catch (e) {}
      }
      return cfg;
    } catch (e) {
      return getDefaultConfig();
    }
  }

  function writeLocalConfig(normalized) {
    if (typeof localStorage === "undefined") return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return true;
    } catch (err) {
      return false;
    }
  }

  function pushConfigToServer(normalized) {
    if (typeof fetch !== "function") return Promise.resolve({ ok: false, persistent: false });
    return fetch("/api/offer-slider", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(normalized),
      keepalive: true,
    })
      .then((r) => (r.ok ? r.json() : { ok: false }))
      .catch(() => ({ ok: false }));
  }

  function saveConfig(nextConfig) {
    const normalized = normalizeConfig({
      ...nextConfig,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      updatedAt: Date.now(),
    });
    const localSaved = writeLocalConfig(normalized);
    const serverPromise = pushConfigToServer(normalized);

    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("bigtoy:offer-slider-updated", { detail: normalized }));
    }

    if (!localSaved) {
      return {
        ok: true,
        localWarning: "Browser cache full; synced via server file.",
        serverPromise,
        config: normalized,
      };
    }
    return { ok: true, serverPromise, config: normalized };
  }

  async function syncFromServer() {
    if (typeof fetch !== "function") return { changed: false, config: getConfig() };
    const localCfg = getConfig();
    try {
      const res = await fetch("/api/offer-slider?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) return { changed: false, config: localCfg };
      const data = await res.json();
      if (!data || !data.ok || !data.config) return { changed: false, config: localCfg };

      const serverCfg = normalizeConfig(data.config);
      const localTs = Number(localCfg.updatedAt) || 0;
      const serverTs = Number(serverCfg.updatedAt) || 0;
      const localStr = JSON.stringify(localCfg.slides || []);
      const serverStr = JSON.stringify(serverCfg.slides || []);
      const hasLocalKey = typeof localStorage !== "undefined" && localStorage.getItem(STORAGE_KEY) !== null;

      if (data.persistent) {
        if (localTs > serverTs) {
          pushConfigToServer(localCfg);
          return { changed: false, config: localCfg };
        }
        if (serverTs > localTs) {
          writeLocalConfig(serverCfg);
          return { changed: true, config: serverCfg };
        }
        if (
          !hasLocalKey &&
          localTs === 0 &&
          (serverStr !== localStr ||
            serverCfg.enabled !== localCfg.enabled ||
            serverCfg.slideSpeedMs !== localCfg.slideSpeedMs ||
            serverCfg.sectionTitle !== localCfg.sectionTitle)
        ) {
          writeLocalConfig(serverCfg);
          return { changed: true, config: serverCfg };
        }
      } else if (
        !hasLocalKey &&
        localTs === 0 &&
        (serverStr !== localStr || serverCfg.enabled !== localCfg.enabled || serverCfg.slideSpeedMs !== localCfg.slideSpeedMs)
      ) {
        writeLocalConfig(serverCfg);
        return { changed: true, config: serverCfg };
      }
      return { changed: false, config: localCfg };
    } catch {
      return { changed: false, config: localCfg };
    }
  }

  function getVisibleSlides(cfg) {
    const modes = cfg.enabledModes || getDefaultEnabledModes();
    return (cfg.slides || []).filter(
      (s) => s && s.active !== false && modes[s.mode] !== false
    );
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .bt-offer-shell { position: relative; z-index: 2; }
      .bt-offer-viewport { position: relative; overflow: hidden; border-radius: 18px; isolation: isolate; }
      .bt-offer-track {
        position: relative;
        z-index: 1;
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        scroll-behavior: smooth;
        scrollbar-width: none;
        -ms-overflow-style: none;
        padding: 2px 1px;
        cursor: grab;
      }
      .bt-offer-track:active { cursor: grabbing; }
      .bt-offer-track::-webkit-scrollbar { display: none; }
      .bt-offer-slide {
        position: relative;
        isolation: isolate;
        flex: 0 0 86%;
        height: 176px;
        border-radius: 16px;
        overflow: hidden;
        scroll-snap-align: start;
        border: 1px solid rgba(255, 255, 255, 0.14);
        text-decoration: none;
        display: flex;
        align-items: stretch;
        background: #0d0f18;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.36);
        transition: transform 220ms ease, border-color 220ms ease, box-shadow 220ms ease;
        user-select: none;
        -webkit-user-drag: none;
      }
      .bt-offer-slide:hover {
        border-color: rgba(255, 37, 37, 0.72);
        box-shadow: 0 16px 34px rgba(225, 6, 0, 0.18), 0 12px 28px rgba(0, 0, 0, 0.45);
      }
      .bt-offer-slide[data-count="1"] { flex: 0 0 100%; }
      @media (min-width: 640px) {
        .bt-offer-track { gap: 14px; }
        .bt-offer-slide { flex: 0 0 calc((100% - 14px) / 1.55); height: 196px; }
        .bt-offer-slide[data-count="2"] { flex: 0 0 calc(50% - 7px); }
      }
      @media (min-width: 1024px) {
        .bt-offer-track { gap: 16px; }
        .bt-offer-slide { flex: 0 0 calc((100% - 32px) / 2.35); height: 214px; }
        .bt-offer-slide[data-count="2"] { flex: 0 0 calc(50% - 8px); }
      }
      .bt-offer-arrow {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        z-index: 30;
        width: 36px;
        height: 36px;
        border-radius: 999px;
        background: rgba(10, 10, 14, 0.82);
        border: 1px solid rgba(255, 255, 255, 0.22);
        color: #ffffff;
        display: none;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(8px);
        cursor: pointer;
        transition: background 180ms ease, border-color 180ms ease, transform 180ms ease;
      }
      .bt-offer-arrow:hover {
        background: #E10600;
        border-color: #FF2525;
      }
      @media (min-width: 768px) {
        .bt-offer-arrow { display: inline-flex; left: -14px; }
        .bt-offer-arrow[data-slider-next] { left: auto; right: -14px; }
      }
      @media (min-width: 1024px) {
        .bt-offer-arrow { left: -18px; }
        .bt-offer-arrow[data-slider-next] { left: auto; right: -18px; }
      }
      .bt-offer-dots {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin-top: 12px;
      }
      .bt-offer-dot {
        height: 5px;
        width: 6px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.28);
        border: none;
        padding: 0;
        cursor: pointer;
        transition: width 220ms ease, background 220ms ease;
      }
      .bt-offer-dot.is-active {
        width: 22px;
        background: #ffffff;
      }
    `;
    document.head.appendChild(style);
  }

  function buildImgFrameStyle(slide) {
    const fit = slide.imgFit === "contain" ? "contain" : "cover";
    const x = Number.isFinite(Number(slide.imgPosX)) ? slide.imgPosX : 50;
    const y = Number.isFinite(Number(slide.imgPosY)) ? slide.imgPosY : 50;
    const z = Number.isFinite(Number(slide.imgZoom)) ? Math.max(100, slide.imgZoom) : 100;
    const scaleStr = z !== 100 ? `transform:scale(${(z / 100).toFixed(2)});transform-origin:${x}% ${y}%;` : "";
    return `object-fit:${fit};object-position:${x}% ${y}%;${scaleStr}`;
  }

  function renderSlideInner(slide) {
    const imgStyle = buildImgFrameStyle(slide);

    if (slide.mode === "full-image") {
      const alt = slide.title || slide.badge || "BIGtoy Autocare Offer Banner";
      return `
        <div class="w-full h-full overflow-hidden transition-transform duration-300 group-hover:scale-[1.03]">
          <img src="${esc(slide.image)}" alt="${esc(alt)}" draggable="false" style="${imgStyle}" class="w-full h-full" />
        </div>
      `;
    }

    if (slide.mode === "split-bleed") {
      const alt = slide.title || "BIGtoy Autocare Offer";
      return `
        <div class="absolute inset-0" style="background:${esc(slide.themeBg)}"></div>
        <div class="absolute inset-y-0 right-0 w-[64%] h-full overflow-hidden transition-transform duration-300 group-hover:scale-105">
          <img src="${esc(slide.image)}" alt="${esc(alt)}" draggable="false" style="${imgStyle}" class="w-full h-full opacity-95" />
        </div>
        <div class="absolute inset-0" style="background:linear-gradient(90deg, rgba(8,10,16,0.97) 0%, rgba(8,10,16,0.88) 45%, rgba(8,10,16,0.22) 82%, transparent 100%)"></div>
        <div class="relative z-10 flex flex-col justify-center gap-1 sm:gap-1.5 px-4 py-3 sm:px-7 max-w-[70%] min-w-0">
          ${slide.badge ? `<span class="inline-flex w-fit max-w-full truncate px-2 py-0.5 rounded bg-racing-red text-pure-white font-label text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider">${esc(slide.badge)}</span>` : ""}
          ${slide.title ? `<h3 class="font-headline font-bold text-[15px] sm:text-[18px] lg:text-[20px] text-pure-white leading-tight line-clamp-2">${esc(slide.title)}</h3>` : ""}
          ${slide.priceText ? `<div class="font-headline font-extrabold text-[17px] sm:text-[22px] text-pure-white tabular-nums whitespace-nowrap leading-tight">${esc(slide.priceText)}</div>` : ""}
          ${slide.subtitle ? `<p class="font-body text-[10.5px] sm:text-xs text-white/80 line-clamp-2">${esc(slide.subtitle)}</p>` : ""}
        </div>
      `;
    }

    const alt = slide.title || slide.badge || "BIGtoy Autocare Offer";
    return `
      <div class="absolute inset-0" style="background:${esc(slide.themeBg)}"></div>
      <div class="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
      <div class="relative z-10 w-full flex items-center justify-between gap-2.5 sm:gap-4 px-3.5 py-2.5 sm:px-7 sm:py-4">
        <div class="flex-1 min-w-0 flex flex-col justify-center gap-1 sm:gap-1.5">
          ${slide.badge ? `<span class="inline-flex w-fit max-w-full truncate px-2 py-0.5 rounded bg-white/12 border border-white/20 text-pure-white font-label text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider">${esc(slide.badge)}</span>` : ""}
          ${slide.title ? `<h3 class="font-headline font-bold text-[14.5px] sm:text-[18px] lg:text-[20px] text-pure-white leading-tight line-clamp-2">${esc(slide.title)}</h3>` : ""}
          ${slide.priceText ? `<div class="font-headline font-extrabold text-[16.5px] sm:text-[22px] text-pure-white tabular-nums whitespace-nowrap leading-tight">${esc(slide.priceText)}</div>` : ""}
          ${slide.subtitle ? `<p class="font-body text-[10px] sm:text-xs text-white/75 line-clamp-2">${esc(slide.subtitle)}</p>` : ""}
        </div>
        <div class="h-[88%] aspect-square max-w-[96px] sm:max-w-[144px] lg:max-w-[158px] rounded-xl bg-pure-white p-1.5 sm:p-2 shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0 overflow-hidden">
          <div class="w-full h-full overflow-hidden transition-transform duration-300 group-hover:scale-105">
            <img src="${esc(slide.image)}" alt="${esc(alt)}" draggable="false" style="${imgStyle}" class="w-full h-full" />
          </div>
        </div>
      </div>
    `;
  }

  let activeTimer = null;
  let activeCleanup = null;
  let lastMountedSig = "";

  function getConfigSignature(cfg) {
    const visible = getVisibleSlides(cfg);
    return JSON.stringify({
      enabled: cfg.enabled,
      autoplay: cfg.autoplay,
      slideSpeedMs: cfg.slideSpeedMs,
      pauseOnHover: cfg.pauseOnHover,
      sectionTitle: cfg.sectionTitle,
      slides: visible,
    });
  }

  function mountStorefront(containerOrId, forceRedraw = false) {
    const container =
      typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;
    if (!container) return;

    injectStyles();
    const cfg = getConfig();
    const nextSig = getConfigSignature(cfg);
    if (!forceRedraw && nextSig === lastMountedSig && container.dataset.btMounted === "1") {
      return;
    }
    lastMountedSig = nextSig;
    container.dataset.btMounted = "1";

    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    const slides = getVisibleSlides(cfg);

    if (!cfg.enabled || slides.length === 0) {
      container.innerHTML = "";
      container.classList.add("hidden");
      return;
    }

    container.classList.remove("hidden");
    const count = slides.length;
    container.innerHTML = `
      <div class="bt-offer-shell">
        ${cfg.sectionTitle ? `<div class="flex items-center justify-between mb-3"><h2 class="font-headline text-title-lg sm:text-headline-md text-pure-white">${esc(cfg.sectionTitle)}</h2></div>` : ""}
        <div class="relative">
          <div class="bt-offer-viewport">
            <div class="bt-offer-track" role="region" aria-roledescription="carousel" aria-label="Featured Product Offers">
              ${slides
                .map(
                  (s, idx) => `
                <a href="${esc(s.link)}" data-slide-idx="${idx}" data-count="${count}" class="bt-offer-slide group" aria-label="${esc(s.title || s.badge || "Offer " + (idx + 1))}">
                  ${renderSlideInner(s)}
                </a>`
                )
                .join("")}
            </div>
          </div>
          ${
            count > 1
              ? `
            <button type="button" data-slider-prev aria-label="Previous offer slide" class="bt-offer-arrow">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_left</span>
            </button>
            <button type="button" data-slider-next aria-label="Next offer slide" class="bt-offer-arrow">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">chevron_right</span>
            </button>`
              : ""
          }
        </div>
        ${
          count > 1
            ? `
          <div class="bt-offer-dots" role="tablist" aria-label="Offer slide indicators">
            ${slides
              .map(
                (_, idx) => `
              <button type="button" data-slider-dot="${idx}" aria-label="Go to offer ${idx + 1}" class="bt-offer-dot ${idx === 0 ? "is-active" : ""}"></button>`
              )
              .join("")}
          </div>`
            : ""
        }
      </div>
    `;

    const track = container.querySelector(".bt-offer-track");
    const slideEls = Array.from(container.querySelectorAll(".bt-offer-slide"));
    const dots = Array.from(container.querySelectorAll("[data-slider-dot]"));
    const prevBtn = container.querySelector("[data-slider-prev]");
    const nextBtn = container.querySelector("[data-slider-next]");

    let currentIdx = 0;
    let paused = false;
    let dragging = false;
    let didDrag = false;
    let startX = 0;
    let startScroll = 0;

    function updateDots(idx) {
      currentIdx = idx;
      dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    }

    function goToSlide(idx, smooth = true) {
      if (!track || slideEls.length === 0) return;
      const wrapped = ((idx % slideEls.length) + slideEls.length) % slideEls.length;
      const target = slideEls[wrapped];
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const nextLeft = wrapped === 0 ? 0 : Math.min(maxScroll, target.offsetLeft);
      track.scrollTo({ left: nextLeft, behavior: smooth ? "smooth" : "auto" });
      updateDots(wrapped);
    }

    function syncActiveDotFromScroll() {
      if (!track || slideEls.length === 0) return;
      const curLeft = track.scrollLeft;
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll > 4 && curLeft >= maxScroll - 6) {
        updateDots(slideEls.length - 1);
        return;
      }
      let bestIdx = 0;
      let bestDist = Infinity;
      slideEls.forEach((el, i) => {
        const dist = Math.abs(el.offsetLeft - curLeft);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      updateDots(bestIdx);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => goToSlide(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSlide(currentIdx + 1));
    dots.forEach((dot) => {
      dot.addEventListener("click", () => goToSlide(Number(dot.dataset.sliderDot)));
    });

    let scrollDebounce = null;
    const onScroll = () => {
      clearTimeout(scrollDebounce);
      scrollDebounce = setTimeout(syncActiveDotFromScroll, 80);
    };
    track.addEventListener("scroll", onScroll, { passive: true });

    const onMouseDown = (e) => {
      if (e.button !== 0) return;
      dragging = true;
      didDrag = false;
      startX = e.pageX;
      startScroll = track.scrollLeft;
    };
    const onMouseMove = (e) => {
      if (!dragging) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 8) didDrag = true;
      if (didDrag) track.scrollLeft = startScroll - dx;
    };
    const onMouseUp = () => {
      dragging = false;
    };
    const onSlideClick = (e) => {
      if (didDrag) {
        e.preventDefault();
        didDrag = false;
      }
    };

    track.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    slideEls.forEach((el) => el.addEventListener("click", onSlideClick));

    const onEnter = () => { if (cfg.pauseOnHover) paused = true; };
    const onLeave = () => { paused = false; };
    container.addEventListener("mouseenter", onEnter);
    container.addEventListener("mouseleave", onLeave);
    container.addEventListener("touchstart", onEnter, { passive: true });
    container.addEventListener("touchend", onLeave, { passive: true });

    clearInterval(activeTimer);
    if (cfg.autoplay && count > 1) {
      activeTimer = setInterval(() => {
        if (paused || document.hidden) return;
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const atVisualEnd = maxScroll > 4 && track.scrollLeft >= maxScroll - 8;
        if (atVisualEnd || currentIdx >= slideEls.length - 1) {
          goToSlide(0);
        } else {
          goToSlide(currentIdx + 1);
        }
      }, cfg.slideSpeedMs);
    }

    activeCleanup = () => {
      clearInterval(activeTimer);
      clearTimeout(scrollDebounce);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }

  function generateSampleBannerTemplate(modeKey) {
    const key = normalizeMode(modeKey);
    const meta = MODE_META[key] || MODE_META["full-image"];
    const w = meta.recWidth;
    const h = meta.recHeight;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Dark automotive blueprint canvas
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#0b0d17");
    grad.addColorStop(0.55, "#171122");
    grad.addColorStop(1, "#1e090c");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle alignment gridlines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
    ctx.lineWidth = 1;
    const step = 60;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Outer border guide
    ctx.strokeStyle = "#E10600";
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    // Style-specific safe area guide
    ctx.save();
    ctx.setLineDash([12, 8]);
    ctx.lineWidth = 3;
    if (key === "full-image") {
      const sx = Math.round(w * 0.133);
      const sy = Math.round(h * 0.07);
      const sw = w - sx * 2;
      const sh = h - sy * 2;
      ctx.strokeStyle = "#34d399";
      ctx.strokeRect(sx, sy, sw, sh);
      ctx.fillStyle = "#34d399";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`SAFE ZONE (${sw} × ${sh} px) — KEEP TEXT & LOGOS INSIDE`, w / 2, sy + 28);
    } else if (key === "split-bleed") {
      const splitX = Math.round(w * 0.38);
      ctx.strokeStyle = "#f59e0b";
      ctx.beginPath();
      ctx.moveTo(splitX, 24);
      ctx.lineTo(splitX, h - 24);
      ctx.stroke();
      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 18px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("TEXT OVERLAY FADE (38%)", 32, 46);
      ctx.fillText("PLACE CAR / BOTTLE SUBJECT ON RIGHT (62%)", splitX + 26, 46);
    } else {
      const pad = Math.round(w * 0.08);
      ctx.strokeStyle = "#34d399";
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      ctx.fillStyle = "#34d399";
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`CENTER BOTTLE SAFE BOX (${w - pad * 2} × ${h - pad * 2} px)`, w / 2, pad + 32);
    }
    ctx.restore();

    // Center size readout badge
    ctx.fillStyle = "rgba(8, 10, 16, 0.82)";
    const badgeW = Math.min(w - 80, 560);
    const badgeH = 140;
    const bx = Math.round((w - badgeW) / 2);
    const by = Math.round((h - badgeH) / 2);
    ctx.fillRect(bx, by, badgeW, badgeH);
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, badgeW, badgeH);

    ctx.textAlign = "center";
    ctx.fillStyle = "#FF2525";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(`BIGtoy AUTOCARE • ${meta.label.toUpperCase()} TEMPLATE`, w / 2, by + 38);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 44px sans-serif";
    ctx.fillText(`${w} × ${h} px`, w / 2, by + 88);

    ctx.fillStyle = "#B8B8B8";
    ctx.font = "18px sans-serif";
    ctx.fillText(`Aspect Ratio ${meta.recRatio} • Sample Size Reference`, w / 2, by + 120);

    let previewUrl = "";
    try {
      previewUrl = canvas.toDataURL("image/webp", 0.84);
      if (!previewUrl.startsWith("data:image/webp")) {
        previewUrl = canvas.toDataURL("image/jpeg", 0.84);
      }
    } catch {
      previewUrl = canvas.toDataURL("image/png");
    }

    return {
      dataUrl: canvas.toDataURL("image/png"),
      previewUrl,
      filename: `bigtoy-${key}-template-${w}x${h}.png`,
      width: w,
      height: h,
    };
  }

  function compressBannerFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Unsupported image format."));
        img.onload = () => {
          const maxW = 1280;
          const maxH = 720;
          let w = img.width || 800;
          let h = img.height || 400;
          const scale = Math.min(1, maxW / w, maxH / h);
          w = Math.max(1, Math.round(w * scale));
          h = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          let out = "";
          try {
            out = canvas.toDataURL("image/webp", 0.85);
            if (!out.startsWith("data:image/webp")) {
              out = canvas.toDataURL("image/jpeg", 0.85);
            }
          } catch (e) {
            out = canvas.toDataURL("image/jpeg", 0.85);
          }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getLinkDestinations() {
    const base = [
      { label: "Shop All Products", link: "/shop-all/ShopAllProducts.html" },
      { label: "About BIGtoy Autocare", link: "/about-us.html" },
      { label: "Contact / Bulk Orders", link: "/contact-us.html" },
      { label: "My Account & Tracking", link: "/account-tracking/AccountAndOrders.html" },
    ];
    const prods =
      window.BIGtoyPricing && window.BIGtoyPricing.getAllProducts
        ? window.BIGtoyPricing.getAllProducts()
        : [];
    const prodLinks = prods.map((p) => {
      const rawTitle = String(p.title || p.name || p.id || "Product");
      const shortTitle = rawTitle.length > 48 ? rawTitle.slice(0, 45).trimEnd() + "..." : rawTitle;
      return {
        label: `${shortTitle} (₹${p.price})`,
        link: p.link || "/shop-all/ShopAllProducts.html",
      };
    });
    return [...prodLinks, ...base];
  }

  function buildFormDraftDefaults(editSlide) {
    if (editSlide) return normalizeSlide(editSlide, 0);
    return {
      active: true,
      mode: "offer-card",
      image: "/uploads/17-7655e7.png",
      imgFit: "contain",
      imgPosX: 50,
      imgPosY: 50,
      imgZoom: 100,
      link: "/product-detail/ProductDetail.html",
      badge: "",
      title: "",
      priceText: "",
      subtitle: "",
      themeBg: THEME_GRADIENTS.lavender,
    };
  }

  function openImageCropModal({ imageUrl, mode, onApply, onToast }) {
    const prev = document.getElementById("os-crop-modal");
    if (prev) prev.remove();

    const defaultRatio = mode === "offer-card" ? 1 : mode === "split-bleed" ? 1.5 : 2.35;
    let activeRatio = defaultRatio;
    let rotation = 0;
    let rotatedCanvas = null;
    let box = { x: 0, y: 0, w: 120, h: 80 };
    let imgW = 0;
    let imgH = 0;

    const modal = document.createElement("div");
    modal.id = "os-crop-modal";
    modal.className = "fixed inset-0 z-[120] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5";
    modal.innerHTML = `
      <div class="w-full max-w-3xl bg-dark-surface-container border border-dark-outline-variant rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh] text-xs">
        <div class="px-4 py-3 border-b border-dark-outline-variant flex items-center justify-between gap-2 bg-deep-black">
          <div>
            <strong class="text-sm text-white">Crop &amp; Frame Banner Image</strong>
            <p class="text-[11px] text-dark-on-surface-variant">Drag or pull the red corners to select the exact image area for your offer slide.</p>
          </div>
          <button type="button" id="os-crop-close" aria-label="Close crop modal" class="w-8 h-8 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">✕</button>
        </div>

        <div class="px-4 py-2.5 border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-2 bg-dark-surface-container-high">
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] text-dark-on-surface-variant mr-1">Aspect Ratio:</span>
            ${[
              { label: "Banner (2.35:1)", val: "2.35" },
              { label: "Wide (16:9)", val: "1.7778" },
              { label: "Split (1.5:1)", val: "1.5" },
              { label: "Square (1:1)", val: "1" },
              { label: "Free Crop", val: "free" },
            ]
              .map((r) => {
                const isDef = (r.val === "free" && activeRatio === null) || Math.abs(Number(r.val) - activeRatio) < 0.02;
                return `<button type="button" data-crop-ratio="${r.val}" class="px-2.5 py-1 rounded font-semibold cursor-pointer ${isDef ? "bg-racing-red text-white" : "bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant hover:text-white"}">${r.label}</button>`;
              })
              .join("")}
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" id="os-crop-rot-left" class="px-2.5 py-1 rounded bg-deep-black border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">↺ -90°</button>
            <button type="button" id="os-crop-rot-right" class="px-2.5 py-1 rounded bg-deep-black border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">↻ +90°</button>
            <button type="button" id="os-crop-reset" class="px-2.5 py-1 rounded bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant hover:text-white cursor-pointer">Reset Box</button>
          </div>
        </div>

        <div class="flex-1 min-h-[260px] p-4 bg-[#07080d] flex items-center justify-center overflow-hidden select-none">
          <div id="os-crop-wrap" class="relative inline-block overflow-hidden rounded-lg border border-white/15">
            <img id="os-crop-img" alt="Crop source" draggable="false" class="block max-h-[50vh] max-w-full select-none pointer-events-none" />
            <div id="os-crop-box" style="box-shadow:0 0 0 9999px rgba(0,0,0,0.62);touch-action:none;" class="absolute border-2 border-white cursor-move">
              <div class="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none">
                <div class="border-r border-b border-white/25"></div><div class="border-r border-b border-white/25"></div><div class="border-b border-white/25"></div>
                <div class="border-r border-b border-white/25"></div><div class="border-r border-b border-white/25"></div><div class="border-b border-white/25"></div>
                <div class="border-r border-white/25"></div><div class="border-r border-white/25"></div><div></div>
              </div>
              <span data-crop-handle="nw" style="touch-action:none;" class="absolute -top-2 -left-2 w-4 h-4 rounded-full bg-racing-red border-2 border-white cursor-nwse-resize"></span>
              <span data-crop-handle="ne" style="touch-action:none;" class="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-racing-red border-2 border-white cursor-nesw-resize"></span>
              <span data-crop-handle="sw" style="touch-action:none;" class="absolute -bottom-2 -left-2 w-4 h-4 rounded-full bg-racing-red border-2 border-white cursor-nesw-resize"></span>
              <span data-crop-handle="se" style="touch-action:none;" class="absolute -bottom-2 -right-2 w-4 h-4 rounded-full bg-racing-red border-2 border-white cursor-nwse-resize"></span>
            </div>
          </div>
        </div>

        <div class="px-4 py-3 border-t border-dark-outline-variant bg-deep-black flex flex-wrap items-center justify-between gap-2">
          <div class="space-y-0.5">
            <div id="os-crop-dims" class="font-mono text-white">Loading image...</div>
            <div id="os-crop-err" class="hidden text-bright-red text-[11px]"></div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="os-crop-cancel" class="px-4 py-2 rounded-lg bg-dark-surface-container border border-dark-outline-variant text-white cursor-pointer">Cancel</button>
            <button type="button" id="os-crop-apply" class="px-4 py-2 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer">Apply Crop &amp; Use Photo</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const cropImg = modal.querySelector("#os-crop-img");
    const cropBoxEl = modal.querySelector("#os-crop-box");
    const dimsEl = modal.querySelector("#os-crop-dims");
    const errEl = modal.querySelector("#os-crop-err");

    function updateCropBoxDOM() {
      cropBoxEl.style.left = box.x + "px";
      cropBoxEl.style.top = box.y + "px";
      cropBoxEl.style.width = box.w + "px";
      cropBoxEl.style.height = box.h + "px";
      if (imgW > 0 && rotatedCanvas) {
        const outW = Math.max(1, Math.round((box.w / imgW) * rotatedCanvas.width));
        const outH = Math.max(1, Math.round((box.h / imgH) * rotatedCanvas.height));
        dimsEl.textContent = `Selected Output: ${outW} × ${outH} px`;
      }
    }

    function fitDefaultBox() {
      imgW = cropImg.clientWidth || 300;
      imgH = cropImg.clientHeight || 200;
      if (!activeRatio) {
        box = {
          x: Math.round(imgW * 0.06),
          y: Math.round(imgH * 0.06),
          w: Math.max(40, Math.round(imgW * 0.88)),
          h: Math.max(40, Math.round(imgH * 0.88)),
        };
      } else {
        let w = imgW * 0.88;
        let h = w / activeRatio;
        if (h > imgH * 0.88) {
          h = imgH * 0.88;
          w = h * activeRatio;
        }
        box = {
          x: Math.round((imgW - w) / 2),
          y: Math.round((imgH - h) / 2),
          w: Math.max(40, Math.round(w)),
          h: Math.max(40, Math.round(h)),
        };
      }
      updateCropBoxDOM();
    }

    const baseImage = new Image();
    if (/^https?:\/\//i.test(imageUrl) && !imageUrl.startsWith(window.location.origin)) {
      baseImage.crossOrigin = "anonymous";
    }
    baseImage.onerror = () => {
      errEl.textContent = "Could not load image for cropping. Use a local studio photo or upload from your device.";
      errEl.classList.remove("hidden");
    };
    baseImage.onload = () => rebuildRotatedImage();
    baseImage.src = sanitizeImageUrl(imageUrl);

    function rebuildRotatedImage() {
      const nw = baseImage.naturalWidth || 800;
      const nh = baseImage.naturalHeight || 600;
      const swap = rotation % 180 !== 0;
      const c = document.createElement("canvas");
      c.width = swap ? nh : nw;
      c.height = swap ? nw : nh;
      const ctx = c.getContext("2d");
      ctx.translate(c.width / 2, c.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(baseImage, -nw / 2, -nh / 2);
      rotatedCanvas = c;
      try {
        cropImg.src = c.toDataURL("image/png");
        cropImg.onload = () => fitDefaultBox();
      } catch (e) {
        cropImg.src = sanitizeImageUrl(imageUrl);
        cropImg.onload = () => fitDefaultBox();
        errEl.textContent = "External image blocks canvas crop; use Live Adjust sliders below or upload the image file.";
        errEl.classList.remove("hidden");
      }
    }

    let actionMode = null;
    let dragStart = null;

    function onPointerDown(e) {
      const handleEl = e.target.closest("[data-crop-handle]");
      if (handleEl) {
        actionMode = handleEl.dataset.cropHandle;
      } else if (e.target === cropBoxEl || cropBoxEl.contains(e.target)) {
        actionMode = "move";
      } else {
        return;
      }
      e.preventDefault();
      imgW = cropImg.clientWidth || imgW;
      imgH = cropImg.clientHeight || imgH;
      dragStart = { px: e.clientX, py: e.clientY, box: { ...box } };
    }

    function onPointerMove(e) {
      if (!actionMode || !dragStart) return;
      const dx = e.clientX - dragStart.px;
      const dy = e.clientY - dragStart.py;
      const sb = dragStart.box;
      const minSize = 36;

      if (actionMode === "move") {
        box.x = Math.max(0, Math.min(imgW - sb.w, Math.round(sb.x + dx)));
        box.y = Math.max(0, Math.min(imgH - sb.h, Math.round(sb.y + dy)));
        updateCropBoxDOM();
        return;
      }

      let left = sb.x;
      let top = sb.y;
      let right = sb.x + sb.w;
      let bottom = sb.y + sb.h;

      if (actionMode.includes("w")) left = Math.max(0, Math.min(right - minSize, sb.x + dx));
      if (actionMode.includes("e")) right = Math.min(imgW, Math.max(left + minSize, sb.x + sb.w + dx));
      if (actionMode.includes("n")) top = Math.max(0, Math.min(bottom - minSize, sb.y + dy));
      if (actionMode.includes("s")) bottom = Math.min(imgH, Math.max(top + minSize, sb.y + sb.h + dy));

      let w = right - left;
      let h = bottom - top;

      if (activeRatio) {
        h = w / activeRatio;
        if (actionMode.includes("n")) top = bottom - h;
        if (top < 0) {
          top = 0;
          h = bottom;
          w = h * activeRatio;
          if (actionMode.includes("w")) left = right - w;
        }
        if (top + h > imgH) {
          h = imgH - top;
          w = h * activeRatio;
          if (actionMode.includes("w")) left = right - w;
        }
        if (left < 0) {
          left = 0;
          w = right;
          h = w / activeRatio;
          if (actionMode.includes("n")) top = bottom - h;
        }
        if (left + w > imgW) {
          w = imgW - left;
          h = w / activeRatio;
        }
      }

      if (w >= minSize && h >= minSize) {
        box = { x: Math.round(left), y: Math.round(top), w: Math.round(w), h: Math.round(h) };
        updateCropBoxDOM();
      }
    }

    function onPointerUp() {
      actionMode = null;
      dragStart = null;
    }

    modal.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    function closeModal() {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onEsc);
      modal.remove();
    }
    function onEsc(e) {
      if (e.key === "Escape") closeModal();
    }
    window.addEventListener("keydown", onEsc);

    modal.querySelector("#os-crop-close").onclick = closeModal;
    modal.querySelector("#os-crop-cancel").onclick = closeModal;
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };

    modal.querySelectorAll("[data-crop-ratio]").forEach((btn) => {
      btn.onclick = () => {
        activeRatio = btn.dataset.cropRatio === "free" ? null : Number(btn.dataset.cropRatio);
        modal.querySelectorAll("[data-crop-ratio]").forEach((b) => {
          const active = b === btn;
          b.className = `px-2.5 py-1 rounded font-semibold cursor-pointer ${active ? "bg-racing-red text-white" : "bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant hover:text-white"}`;
        });
        fitDefaultBox();
      };
    });

    modal.querySelector("#os-crop-rot-left").onclick = () => {
      rotation = (rotation + 270) % 360;
      rebuildRotatedImage();
    };
    modal.querySelector("#os-crop-rot-right").onclick = () => {
      rotation = (rotation + 90) % 360;
      rebuildRotatedImage();
    };
    modal.querySelector("#os-crop-reset").onclick = () => fitDefaultBox();

    modal.querySelector("#os-crop-apply").onclick = () => {
      if (!rotatedCanvas || !imgW || !imgH) {
        errEl.textContent = "Image is still loading.";
        errEl.classList.remove("hidden");
        return;
      }
      try {
        const scaleX = rotatedCanvas.width / imgW;
        const scaleY = rotatedCanvas.height / imgH;
        const sx = Math.max(0, Math.round(box.x * scaleX));
        const sy = Math.max(0, Math.round(box.y * scaleY));
        const sw = Math.max(10, Math.min(rotatedCanvas.width - sx, Math.round(box.w * scaleX)));
        const sh = Math.max(10, Math.min(rotatedCanvas.height - sy, Math.round(box.h * scaleY)));

        const maxOutW = 1280;
        const downScale = Math.min(1, maxOutW / sw);
        const outW = Math.max(10, Math.round(sw * downScale));
        const outH = Math.max(10, Math.round(sh * downScale));

        const outCanvas = document.createElement("canvas");
        outCanvas.width = outW;
        outCanvas.height = outH;
        const ctx = outCanvas.getContext("2d");
        ctx.drawImage(rotatedCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

        let croppedUrl = outCanvas.toDataURL("image/webp", 0.88);
        if (!croppedUrl.startsWith("data:image/webp")) {
          croppedUrl = outCanvas.toDataURL("image/jpeg", 0.88);
        }
        const kb = Math.round((croppedUrl.length * 3) / 4 / 1024);
        onApply(croppedUrl, kb, outW, outH);
        if (onToast) onToast(`Cropped image applied (${outW}×${outH}px, ~${kb} KB)!`);
        closeModal();
      } catch (err) {
        errEl.textContent = "Could not export cropped canvas. Upload the photo from your device or use Pan & Zoom sliders.";
        errEl.classList.remove("hidden");
      }
    };
  }

  function mountAdminManager(container, opts) {
    if (!container) return;
    const toastFn = (opts && opts.toast) || function () {};
    let editingIndex = -1;
    let highlightSlideId = "";
    let feedbackMsg = null;
    let listFilter = "all";
    let draftSlide = null;
    let draftTouched = false;
    let syncBadgeText = "Synced with Website ✓";

    // Sync latest saved slider state from server on Admin Panel open
    syncFromServer().then((res) => {
      if (res && res.changed && !draftTouched) {
        draw();
      }
    });

    function captureCurrentDraftFromDOM() {
      const form = container.querySelector("#os-slide-form");
      if (!form) return;
      const fd = new FormData(form);
      draftSlide = normalizeSlide(
        {
          id: editingIndex >= 0 ? getConfig().slides[editingIndex]?.id : undefined,
          active: Boolean(fd.get("active")),
          mode: fd.get("mode"),
          image: fd.get("image"),
          imgFit: fd.get("imgFit"),
          imgPosX: fd.get("imgPosX"),
          imgPosY: fd.get("imgPosY"),
          imgZoom: fd.get("imgZoom"),
          link: fd.get("link"),
          badge: fd.get("badge"),
          title: fd.get("title"),
          priceText: fd.get("priceText"),
          subtitle: fd.get("subtitle"),
          themeBg: fd.get("themeBg"),
        },
        0
      );
    }

    function draw() {
      const cfg = getConfig();
      const speedSec = (cfg.slideSpeedMs / 1000).toFixed(1).replace(/\.0$/, "");
      const visibleSlides = getVisibleSlides(cfg);
      const modes = cfg.enabledModes || getDefaultEnabledModes();
      const livePairs = cfg.slides
        .map((sl, idx) => ({ sl, idx }))
        .filter(({ sl }) => sl && sl.active !== false && modes[sl.mode] !== false);
      const hiddenCount = cfg.slides.length - livePairs.length;
      const filteredPairs = cfg.slides
        .map((sl, idx) => ({ sl, idx }))
        .filter(({ sl }) => {
          const isLive = sl && sl.active !== false && modes[sl.mode] !== false;
          if (listFilter === "live") return isLive;
          if (listFilter === "hidden") return !isLive;
          return true;
        });
      const destList = getLinkDestinations();
      const editSlide = editingIndex >= 0 && cfg.slides[editingIndex] ? cfg.slides[editingIndex] : null;
      const formDefaults = draftSlide ? { ...draftSlide } : buildFormDraftDefaults(editSlide);

      container.innerHTML = `
        <div id="offer-slider-admin-card" class="panel-card p-5 space-y-4 border-racing-red/40">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-dark-outline-variant pb-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="font-headline text-base font-bold text-white">Hero Offer Banner Slider (Below 360° Bottle)</h3>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cfg.enabled ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "bg-dark-surface-container text-dark-outline border border-dark-outline-variant"}">
                  ${cfg.enabled ? `${visibleSlides.length} Active Slides • ${cfg.autoplay ? speedSec + "s Auto-Slide" : "Manual"}` : "Slider Hidden"}
                </span>
                <span id="os-sync-status" class="text-[11px] text-emerald-400 font-medium">${esc(syncBadgeText)}</span>
              </div>
              <p class="text-xs text-dark-on-surface-variant mt-1">Add unlimited Offer Cards, Full Banner Posters, or Cinematic Split banners; enable/disable any style or slide anytime.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button type="button" id="os-reset-defaults" class="px-3 py-1.5 rounded-lg bg-deep-black border border-dark-outline-variant text-xs text-dark-on-surface-variant hover:text-white cursor-pointer">Restore Default Test Slides</button>
              <a href="/#hero-offer-slider" target="_blank" rel="noopener noreferrer" class="px-3 py-1.5 rounded-lg bg-dark-surface-container-high border border-dark-outline-variant text-xs text-white hover:border-bright-red">View Live Slider →</a>
            </div>
          </div>

          <!-- Slider Behavior, Style Enable/Disable & Speed Controls -->
          <form id="os-settings-form" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-3 text-xs">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <label class="flex items-center gap-2 bg-dark-surface-container border border-dark-outline-variant rounded-lg px-3 py-2.5 cursor-pointer">
                <input type="checkbox" name="enabled" ${cfg.enabled ? "checked" : ""} />
                <span class="text-white font-semibold">Show Slider Below 360° Bottle</span>
              </label>
              <label class="flex items-center gap-2 bg-dark-surface-container border border-dark-outline-variant rounded-lg px-3 py-2.5 cursor-pointer">
                <input type="checkbox" name="autoplay" ${cfg.autoplay ? "checked" : ""} />
                <span class="text-white font-semibold">Enable Auto-Slide</span>
              </label>
              <div>
                <label class="block text-[11px] text-dark-on-surface-variant mb-1">Slide Speed (Seconds per slide)</label>
                <div class="flex gap-1.5">
                  <input id="os-speed-input" name="slideSpeedSec" type="number" min="1" max="30" step="0.5" value="${esc(speedSec)}" class="panel-input !w-24 font-mono" />
                  <select id="os-speed-preset" class="panel-input flex-1">
                    <option value="">Presets...</option>
                    <option value="2">Fast (2s)</option>
                    <option value="3">Brisk (3s)</option>
                    <option value="4">Standard (4s)</option>
                    <option value="6">Relaxed (6s)</option>
                    <option value="8">Slow (8s)</option>
                  </select>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <label class="flex items-center gap-1.5 text-[11px] text-dark-on-surface-variant cursor-pointer flex-1">
                  <input type="checkbox" name="pauseOnHover" ${cfg.pauseOnHover ? "checked" : ""} />
                  <span>Pause on Hover</span>
                </label>
                <button type="submit" class="px-4 py-2 rounded-lg btn-red text-white font-semibold uppercase cursor-pointer whitespace-nowrap">Save Settings</button>
              </div>
            </div>

            <!-- Master Enable / Disable Controls per Banner Display Style -->
            <div class="pt-2 border-t border-dark-outline-variant/70 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              ${Object.entries(MODE_META)
                .map(([key, meta]) => {
                  const isOn = modes[key] !== false;
                  return `
                  <div class="flex items-center justify-between gap-2 bg-dark-surface-container border ${isOn ? "border-emerald-500/35" : "border-dark-outline-variant"} rounded-lg px-3 py-2">
                    <div class="min-w-0">
                      <div class="font-semibold text-white truncate">${esc(meta.label)}</div>
                      <div class="text-[10px] text-dark-on-surface-variant truncate">${esc(meta.desc)}</div>
                    </div>
                    <button type="button" data-os-mode-toggle="${esc(key)}" class="px-2.5 py-1 rounded text-[11px] font-bold shrink-0 cursor-pointer ${isOn ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/40" : "bg-deep-black text-bright-red border border-racing-red/40"}">
                      ${isOn ? "Enabled" : "Disabled"}
                    </button>
                  </div>`;
                })
                .join("")}
            </div>

            <div>
              <label class="block text-[11px] text-dark-on-surface-variant mb-1">Optional Heading Above Slider (leave blank for clean Flipkart-style strip)</label>
              <input name="sectionTitle" value="${esc(cfg.sectionTitle)}" placeholder="Leave blank for clean banner strip, or e.g. Featured Offers" class="panel-input" />
            </div>
          </form>

          <!-- Currently Live on Homepage (Direct Remove / Reorder / Keep Controls) -->
          <div id="os-live-home-section" class="bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-3 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full ${cfg.enabled && livePairs.length ? "bg-emerald-400" : "bg-dark-outline"}"></span>
                <strong class="text-sm text-white">Currently Live on Homepage (${cfg.enabled ? livePairs.length : 0} Slides Showing)</strong>
                <span class="text-[11px] text-dark-on-surface-variant">— Keep only the slides you want visible; click <strong>Remove from Home</strong> or <strong>Delete</strong> on any slide below.</span>
              </div>
              <div class="flex flex-wrap items-center gap-1.5">
                <button type="button" id="os-show-all" class="px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold cursor-pointer hover:bg-emerald-600/30">Show All on Home</button>
                <button type="button" id="os-hide-all" class="px-2.5 py-1 rounded bg-dark-surface-container border border-dark-outline-variant text-white font-semibold cursor-pointer hover:border-bright-red">Remove All from Home</button>
                <button type="button" id="os-clear-all" class="px-2.5 py-1 rounded bg-racing-red/15 border border-racing-red/40 text-bright-red font-semibold cursor-pointer hover:bg-racing-red/25">Delete All Slides</button>
              </div>
            </div>

            ${
              !cfg.enabled
                ? `<div class="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-amber-200">Master toggle <strong>"Show Slider Below 360° Bottle"</strong> is currently OFF above, so the offer slider is hidden from homepage visitors.</div>`
                : livePairs.length
                ? `<div id="os-live-home-strip" class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${livePairs
                      .map(({ sl, idx }, pos) => {
                        const modeLabel = (MODE_META[sl.mode] && MODE_META[sl.mode].label) || "Offer Card";
                        return `
                      <div data-live-slide-id="${esc(sl.id)}" class="bg-dark-surface-container border border-dark-outline-variant rounded-xl p-2.5 space-y-2 flex flex-col justify-between">
                        <div class="relative h-[168px] rounded-lg overflow-hidden border border-white/10 bg-[#0d0f18] flex items-stretch pointer-events-none">
                          ${renderSlideInner(sl)}
                        </div>
                        <div class="flex items-center justify-between gap-2 text-[11px]">
                          <span class="font-mono text-emerald-400 font-bold">Home #${pos + 1} • ${esc(modeLabel)}</span>
                          <span class="font-mono text-dark-on-surface-variant truncate max-w-[145px]">${esc(sl.link)}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5 pt-1 border-t border-dark-outline-variant/60">
                          <button type="button" data-os-up="${idx}" title="Move left" class="px-2 py-1 rounded bg-deep-black border border-dark-outline-variant text-white cursor-pointer">←</button>
                          <button type="button" data-os-down="${idx}" title="Move right" class="px-2 py-1 rounded bg-deep-black border border-dark-outline-variant text-white cursor-pointer">→</button>
                          <button type="button" data-os-edit="${idx}" class="px-2 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">Edit</button>
                          <button type="button" data-os-toggle="${idx}" class="ml-auto px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-semibold cursor-pointer hover:bg-amber-500/25">Remove from Home</button>
                          <button type="button" data-os-del="${idx}" class="px-2 py-1 rounded bg-racing-red/15 border border-racing-red/40 text-bright-red font-semibold cursor-pointer hover:bg-racing-red/25">Delete</button>
                        </div>
                      </div>`;
                      })
                      .join("")}
                  </div>`
                : `<div class="rounded-lg border border-dark-outline-variant bg-dark-surface-container px-4 py-4 text-center text-dark-on-surface-variant">No slides are currently shown on the homepage. Click <strong>Show on Home</strong> on any saved slide below or add a new slide.</div>`
            }
          </div>

          <!-- Add / Edit Unlimited Offer Slides -->
          <div class="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <form id="os-slide-form" class="xl:col-span-5 bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-3 text-xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <strong class="text-sm text-white">${editSlide ? `Edit Slide #${editingIndex + 1}` : "+ Add New Offer Slide"}</strong>
                <div class="flex items-center gap-2">
                  ${editSlide ? `<button type="button" id="os-cancel-edit" class="text-xs text-dark-on-surface-variant hover:text-white underline cursor-pointer">Cancel Edit</button>` : ""}
                  <button type="submit" id="os-slide-quick-submit" class="px-3 py-1 rounded-md btn-red text-white font-semibold uppercase tracking-wide cursor-pointer">${editSlide ? "✓ Save Changes" : "+ Save & Add"}</button>
                </div>
              </div>

              <!-- Live Storefront Card Preview -->
              <div class="space-y-1">
                <div class="flex items-center justify-between text-[11px] text-dark-on-surface-variant">
                  <span>Live Banner Preview</span>
                  <span id="os-preview-mode-tag" class="font-mono text-white">${esc(MODE_META[formDefaults.mode].label)}</span>
                </div>
                <div id="os-live-preview" class="relative w-full h-[176px] rounded-2xl overflow-hidden border border-white/15 bg-[#0d0f18] flex items-stretch shadow-lg">
                  ${renderSlideInner(formDefaults)}
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Banner Display Style</label>
                  <select name="mode" id="os-slide-mode" class="panel-input">
                    <option value="offer-card" ${formDefaults.mode === "offer-card" ? "selected" : ""}>Offer Card (Text + Studio Product Photo)${modes["offer-card"] === false ? " [Disabled]" : ""}</option>
                    <option value="full-image" ${formDefaults.mode === "full-image" ? "selected" : ""}>Full Banner Photo Only (Clean Edge-to-Edge Poster)${modes["full-image"] === false ? " [Disabled]" : ""}</option>
                    <option value="split-bleed" ${formDefaults.mode === "split-bleed" ? "selected" : ""}>Cinematic Split Card (Action Photo + Offer Text)${modes["split-bleed"] === false ? " [Disabled]" : ""}</option>
                  </select>
                </div>
                <label class="flex items-center gap-2 bg-dark-surface-container border border-dark-outline-variant rounded-lg px-3 py-2 cursor-pointer">
                  <input id="os-slide-active" type="checkbox" name="active" ${formDefaults.active !== false ? "checked" : ""} />
                  <span class="text-white font-semibold">Slide Enabled</span>
                </label>
              </div>

              <!-- Image Picker: Upload, Crop, Studio Preset, or URL -->
              <div class="bg-dark-surface-container border border-dark-outline-variant rounded-lg p-3 space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="font-semibold text-white">Banner Photo / Product Image</span>
                  <div class="flex items-center gap-2">
                    <span id="os-upload-status" class="text-[11px] text-emerald-400"></span>
                    <button type="button" id="os-open-crop" class="px-2.5 py-1 rounded bg-racing-red text-white font-semibold text-[11px] hover:bg-racing-red-deep cursor-pointer">✂ Crop Image</button>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <img id="os-img-preview" src="${esc(formDefaults.image)}" alt="Slide Preview" class="w-16 h-12 rounded-lg bg-pure-white object-contain border border-dark-outline-variant shrink-0" />
                  <div class="flex-1 space-y-1.5 min-w-0">
                    <input type="file" id="os-file-upload" accept="image/*" class="block w-full text-[11px] text-dark-on-surface-variant file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:bg-racing-red file:text-white file:text-[11px] file:font-semibold cursor-pointer" />
                    <select id="os-studio-picker" class="panel-input !py-1.5 !text-[11px]">
                      <option value="">Or pick a studio product photo...</option>
                      ${STUDIO_IMAGES.map((im) => `<option value="${esc(im.url)}" ${formDefaults.image === im.url ? "selected" : ""}>${esc(im.label)}</option>`).join("")}
                    </select>
                  </div>
                </div>
                <input id="os-img-url" name="image" required value="${esc(formDefaults.image)}" placeholder="Image path (/uploads/...) or URL" class="panel-input !text-[11px] font-mono" />

                <!-- Recommended Example Photo Size Guide & Downloadable Template -->
                <div id="os-size-guide" class="bg-deep-black border border-dark-outline-variant rounded-lg p-2.5 space-y-2 text-[11px]">
                  <div class="flex flex-wrap items-center justify-between gap-1.5">
                    <span class="font-semibold text-white">Banner Size Guide (Design Reference)</span>
                    <span id="os-detected-dims" class="font-mono text-[10.5px] text-dark-on-surface-variant">Checking current photo size...</span>
                  </div>
                  <div class="flex flex-wrap gap-1">
                    ${Object.entries(MODE_META)
                      .map(([key, meta]) => {
                        const isCur = formDefaults.mode === key;
                        return `<button type="button" data-os-size-tab="${esc(key)}" class="px-2 py-1 rounded text-[10.5px] font-semibold cursor-pointer ${isCur ? "bg-racing-red text-white" : "bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-white"}">${esc(meta.label)}: ${meta.recWidth}×${meta.recHeight}</button>`;
                      })
                      .join("")}
                  </div>
                  <div id="os-size-detail" class="bg-dark-surface-container/70 rounded p-2 border border-dark-outline-variant/60 space-y-1">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="text-white font-semibold">Recommended: <code id="os-rec-px" class="text-emerald-400 font-mono">${MODE_META[formDefaults.mode].recWidth} × ${MODE_META[formDefaults.mode].recHeight} px</code></span>
                      <span id="os-rec-ratio" class="text-dark-on-surface-variant font-mono">${esc(MODE_META[formDefaults.mode].recRatio)}</span>
                    </div>
                    <p id="os-rec-note" class="text-[10.5px] text-dark-on-surface-variant leading-snug">${esc(MODE_META[formDefaults.mode].recNote)}</p>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <button type="button" id="os-dl-template" class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white font-semibold hover:border-bright-red cursor-pointer">⬇ Download Sample Size PNG</button>
                    <button type="button" id="os-preview-template" class="flex-1 min-w-[140px] px-2.5 py-1.5 rounded bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 font-semibold hover:bg-emerald-600/30 cursor-pointer">Load Sample into Preview</button>
                  </div>
                </div>

                <!-- Live Adjust Controls: Fit, Pan X/Y, Zoom -->
                <div class="pt-2 border-t border-dark-outline-variant/60 space-y-2">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-[11px] font-semibold text-white">Adjust Framing &amp; Zoom</span>
                    <div class="flex items-center gap-1">
                      <input type="hidden" id="os-img-fit" name="imgFit" value="${esc(formDefaults.imgFit)}" />
                      <button type="button" data-os-fit="cover" class="px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer ${formDefaults.imgFit === "cover" ? "bg-racing-red text-white" : "bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant"}">Fill (Cover)</button>
                      <button type="button" data-os-fit="contain" class="px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer ${formDefaults.imgFit === "contain" ? "bg-racing-red text-white" : "bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant"}">Fit Whole (Contain)</button>
                      <button type="button" id="os-adj-reset" class="px-2 py-0.5 rounded text-[10.5px] bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant hover:text-white cursor-pointer">Reset</button>
                    </div>
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div>
                      <div class="flex justify-between text-[10px] text-dark-on-surface-variant mb-0.5"><span>Left ↔ Right</span><span id="os-val-x" class="font-mono text-white">${formDefaults.imgPosX}%</span></div>
                      <input id="os-img-x" name="imgPosX" type="range" min="0" max="100" value="${formDefaults.imgPosX}" class="w-full accent-[#E10600] cursor-pointer" />
                    </div>
                    <div>
                      <div class="flex justify-between text-[10px] text-dark-on-surface-variant mb-0.5"><span>Top ↕ Bottom</span><span id="os-val-y" class="font-mono text-white">${formDefaults.imgPosY}%</span></div>
                      <input id="os-img-y" name="imgPosY" type="range" min="0" max="100" value="${formDefaults.imgPosY}" class="w-full accent-[#E10600] cursor-pointer" />
                    </div>
                    <div>
                      <div class="flex justify-between text-[10px] text-dark-on-surface-variant mb-0.5"><span>Zoom</span><span id="os-val-z" class="font-mono text-white">${formDefaults.imgZoom}%</span></div>
                      <input id="os-img-zoom" name="imgZoom" type="range" min="100" max="250" step="5" value="${formDefaults.imgZoom}" class="w-full accent-[#E10600] cursor-pointer" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- Click Link Target -->
              <div class="space-y-1.5">
                <label class="block text-[11px] text-dark-on-surface-variant">When Customer Clicks Image → Go To Product / Page Link</label>
                <select id="os-link-picker" class="panel-input">
                  <option value="">Select Product Page or enter custom URL below...</option>
                  ${destList.map((d) => `<option value="${esc(d.link)}" ${formDefaults.link === d.link ? "selected" : ""}>${esc(d.label)}</option>`).join("")}
                </select>
                <input id="os-link-url" name="link" required value="${esc(formDefaults.link)}" placeholder="/product-detail/ProductDetail.html" class="panel-input font-mono !text-[11px]" />
              </div>

              <!-- Offer Text Fields (used in Offer Card & Cinematic Split Card) -->
              <div id="os-text-fields" class="space-y-2 ${formDefaults.mode === "full-image" ? "opacity-55" : ""}">
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block text-[11px] text-dark-on-surface-variant mb-1">Offer Badge</label>
                    <input name="badge" value="${esc(formDefaults.badge)}" placeholder="e.g. FESTIVE • 15% OFF" class="panel-input" />
                  </div>
                  <div>
                    <label class="block text-[11px] text-dark-on-surface-variant mb-1">Price / Offer Text</label>
                    <input name="priceText" value="${esc(formDefaults.priceText)}" placeholder="e.g. From ₹139" class="panel-input" />
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Headline / Product Name</label>
                  <input name="title" value="${esc(formDefaults.title)}" placeholder="e.g. Lavender Ultra Foam Shampoo" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Offer Subtitle</label>
                  <input name="subtitle" value="${esc(formDefaults.subtitle)}" placeholder="e.g. pH Neutral • Safe on Ceramic Coats" class="panel-input" />
                </div>
                <div>
                  <label class="block text-[11px] text-dark-on-surface-variant mb-1">Card Background Gradient</label>
                  <select name="themeBg" class="panel-input">
                    ${Object.entries(THEME_GRADIENTS)
                      .map(([k, val]) => `<option value="${esc(val)}" ${formDefaults.themeBg === val ? "selected" : ""}>${k.charAt(0).toUpperCase() + k.slice(1)} Studio Gradient</option>`)
                      .join("")}
                  </select>
                </div>
              </div>

              ${
                feedbackMsg
                  ? `<div id="os-form-feedback" class="px-3 py-2 rounded-lg text-xs font-medium ${feedbackMsg.ok ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300" : "bg-racing-red/15 border border-racing-red/40 text-bright-red"}">${esc(feedbackMsg.text)}</div>`
                  : `<div id="os-form-feedback" class="hidden"></div>`
              }

              <button id="os-slide-submit" type="submit" class="w-full py-2.5 rounded-lg btn-red text-white font-semibold uppercase tracking-wide cursor-pointer">
                ${editSlide ? "Update Offer Slide" : "+ Add Slide to Offer Slider"}
              </button>
            </form>

            <!-- Active & Hidden Slides Library -->
            <div class="xl:col-span-7 bg-deep-black border border-dark-outline-variant rounded-xl p-4 space-y-3 text-xs">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong class="text-sm text-white">All Saved Offer Slides (${cfg.slides.length})</strong>
                  <span class="ml-2 text-[11px] text-dark-on-surface-variant">${livePairs.length} on Homepage • ${hiddenCount} Removed/Hidden</span>
                </div>
                <div class="flex items-center gap-1">
                  ${[
                    { id: "all", label: `All (${cfg.slides.length})` },
                    { id: "live", label: `Live (${livePairs.length})` },
                    { id: "hidden", label: `Removed (${hiddenCount})` },
                  ]
                    .map(
                      (tab) => `
                    <button type="button" data-os-filter="${tab.id}" class="px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${listFilter === tab.id ? "bg-racing-red text-white" : "bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-white"}">${tab.label}</button>`
                    )
                    .join("")}
                </div>
              </div>
              <div id="os-slides-list" class="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                ${
                  filteredPairs.length
                    ? filteredPairs
                        .map(({ sl, idx: i }) => {
                          const modeEnabled = modes[sl.mode] !== false;
                          const isLive = sl.active !== false && modeEnabled;
                          const isHighlighted = highlightSlideId && sl.id === highlightSlideId;
                          const modeLabel = (MODE_META[sl.mode] && MODE_META[sl.mode].label) || "Offer Card";
                          return `
                  <div data-slide-row-id="${esc(sl.id)}" class="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 bg-dark-surface-container border ${editingIndex === i ? "border-racing-red" : isHighlighted ? "border-emerald-400" : "border-dark-outline-variant"} rounded-xl p-3 ${!isLive ? "opacity-80" : ""}">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                      <span class="font-mono text-[11px] text-dark-outline w-5 shrink-0">#${i + 1}</span>
                      <img src="${esc(sl.image)}" alt="Slide ${i + 1}" class="w-16 h-12 rounded-lg object-cover bg-pure-white border border-dark-outline-variant shrink-0" />
                      <div class="min-w-0">
                        <div class="flex flex-wrap items-center gap-1.5">
                          <strong class="text-white truncate">${esc(sl.title || sl.badge || "Custom Offer Poster #" + (i + 1))}</strong>
                          ${sl.priceText ? `<span class="px-1.5 py-0.5 rounded bg-racing-red/20 text-bright-red text-[10px] font-bold">${esc(sl.priceText)}</span>` : ""}
                          <span class="px-1.5 py-0.5 rounded bg-deep-black border border-dark-outline-variant text-[10px] text-dark-on-surface-variant">${esc(modeLabel)}</span>
                          ${
                            !modeEnabled
                              ? `<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-semibold">Style Disabled</span>`
                              : sl.active
                              ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 text-[10px] font-semibold">Live on Home</span>`
                              : `<span class="px-1.5 py-0.5 rounded bg-deep-black text-dark-outline border border-dark-outline-variant text-[10px] font-semibold">Removed from Home</span>`
                          }
                        </div>
                        <div class="text-[11px] text-dark-on-surface-variant font-mono truncate mt-0.5">→ ${esc(sl.link)}</div>
                      </div>
                    </div>
                    <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button type="button" data-os-up="${i}" title="Move left / up" class="px-2 py-1 rounded bg-deep-black border border-dark-outline-variant text-white cursor-pointer">↑</button>
                      <button type="button" data-os-down="${i}" title="Move right / down" class="px-2 py-1 rounded bg-deep-black border border-dark-outline-variant text-white cursor-pointer">↓</button>
                      <button type="button" data-os-toggle="${i}" class="px-2.5 py-1 rounded ${sl.active ? "bg-amber-500/15 text-amber-300 border border-amber-500/35" : "bg-emerald-600/20 text-emerald-400 border border-emerald-500/35"} font-semibold cursor-pointer">${sl.active ? "Remove from Home" : "Show on Home"}</button>
                      <button type="button" data-os-edit="${i}" class="px-2.5 py-1 rounded bg-dark-surface-container-high border border-dark-outline-variant text-white hover:border-bright-red cursor-pointer">Edit</button>
                      <button type="button" data-os-del="${i}" class="px-2 py-1 rounded text-bright-red hover:bg-racing-red/15 font-semibold cursor-pointer">Delete</button>
                    </div>
                  </div>`;
                        })
                        .join("")
                    : `<p class="text-dark-outline py-6 text-center">${cfg.slides.length ? "No slides match this filter." : 'No slides configured yet. Add an offer slide using the form on the left, or click "Restore Default Test Slides".'}</p>`
                }
              </div>
            </div>
          </div>
        </div>
      `;

      const slideForm = container.querySelector("#os-slide-form");
      const modeSel = container.querySelector("#os-slide-mode");
      const txtWrap = container.querySelector("#os-text-fields");
      const imgUrlInput = container.querySelector("#os-img-url");
      const imgPreview = container.querySelector("#os-img-preview");
      const studioPicker = container.querySelector("#os-studio-picker");
      const uploadInput = container.querySelector("#os-file-upload");
      const uploadStatus = container.querySelector("#os-upload-status");
      const livePreview = container.querySelector("#os-live-preview");
      const previewModeTag = container.querySelector("#os-preview-mode-tag");
      const fitInput = container.querySelector("#os-img-fit");
      const posXInput = container.querySelector("#os-img-x");
      const posYInput = container.querySelector("#os-img-y");
      const zoomInput = container.querySelector("#os-img-zoom");
      const valXEl = container.querySelector("#os-val-x");
      const valYEl = container.querySelector("#os-val-y");
      const valZEl = container.querySelector("#os-val-z");
      const detectedDimsEl = container.querySelector("#os-detected-dims");
      const recPxEl = container.querySelector("#os-rec-px");
      const recRatioEl = container.querySelector("#os-rec-ratio");
      const recNoteEl = container.querySelector("#os-rec-note");

      let activeGuideMode = formDefaults.mode;

      function updateSizeGuideUI(modeKey) {
        activeGuideMode = normalizeMode(modeKey);
        const meta = MODE_META[activeGuideMode] || MODE_META["full-image"];
        if (recPxEl) recPxEl.textContent = `${meta.recWidth} × ${meta.recHeight} px`;
        if (recRatioEl) recRatioEl.textContent = meta.recRatio;
        if (recNoteEl) recNoteEl.textContent = meta.recNote;
        container.querySelectorAll("[data-os-size-tab]").forEach((b) => {
          const on = b.dataset.osSizeTab === activeGuideMode;
          b.className = `px-2 py-1 rounded text-[10.5px] font-semibold cursor-pointer ${on ? "bg-racing-red text-white" : "bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-white"}`;
        });
      }

      function updateDetectedPhotoDims() {
        if (!imgPreview || !detectedDimsEl) return;
        const w = imgPreview.naturalWidth;
        const h = imgPreview.naturalHeight;
        if (!w || !h) {
          detectedDimsEl.textContent = "Photo dimensions unavailable";
          return;
        }
        const meta = MODE_META[activeGuideMode] || MODE_META["full-image"];
        const actualRatio = w / h;
        const targetRatio = meta.recWidth / meta.recHeight;
        const match = Math.abs(actualRatio - targetRatio) <= 0.2;
        detectedDimsEl.textContent = `Current Photo: ${w} × ${h} px${match ? " ✓ Ratio Match" : ""}`;
        detectedDimsEl.className = `font-mono text-[10.5px] ${match ? "text-emerald-400" : "text-dark-on-surface-variant"}`;
      }

      if (imgPreview) {
        imgPreview.addEventListener("load", updateDetectedPhotoDims);
        if (imgPreview.complete) updateDetectedPhotoDims();
      }

      let pendingUpload = null;
      let customImageTouched = Boolean(editSlide);
      let fitTouched = Boolean(editSlide);

      function syncFitButtons(val) {
        if (!fitInput) return;
        fitInput.value = val;
        container.querySelectorAll("[data-os-fit]").forEach((b) => {
          const on = b.dataset.osFit === val;
          b.className = `px-2 py-0.5 rounded text-[10.5px] font-semibold cursor-pointer ${on ? "bg-racing-red text-white" : "bg-deep-black border border-dark-outline-variant text-dark-on-surface-variant"}`;
        });
      }

      function resetAdjustValues(nextFit) {
        if (nextFit) syncFitButtons(nextFit);
        if (posXInput) posXInput.value = "50";
        if (posYInput) posYInput.value = "50";
        if (zoomInput) zoomInput.value = "100";
        if (valXEl) valXEl.textContent = "50%";
        if (valYEl) valYEl.textContent = "50%";
        if (valZEl) valZEl.textContent = "100%";
      }

      function refreshLivePreview() {
        if (!slideForm || !livePreview) return;
        const fd = new FormData(slideForm);
        const draft = normalizeSlide(
          {
            active: Boolean(fd.get("active")),
            mode: fd.get("mode"),
            image: fd.get("image"),
            imgFit: fd.get("imgFit"),
            imgPosX: fd.get("imgPosX"),
            imgPosY: fd.get("imgPosY"),
            imgZoom: fd.get("imgZoom"),
            link: fd.get("link"),
            badge: fd.get("badge"),
            title: fd.get("title"),
            priceText: fd.get("priceText"),
            subtitle: fd.get("subtitle"),
            themeBg: fd.get("themeBg"),
          },
          0
        );
        if (valXEl) valXEl.textContent = draft.imgPosX + "%";
        if (valYEl) valYEl.textContent = draft.imgPosY + "%";
        if (valZEl) valZEl.textContent = draft.imgZoom + "%";
        draftSlide = draft;
        draftTouched = true;
        livePreview.innerHTML = renderSlideInner(draft);
        if (previewModeTag && MODE_META[draft.mode]) {
          previewModeTag.textContent = MODE_META[draft.mode].label;
        }
      }

      function trackServerSync(saveRes) {
        const badgeEl = container.querySelector("#os-sync-status");
        if (saveRes && saveRes.serverPromise) {
          syncBadgeText = "Saving to server...";
          if (badgeEl) badgeEl.textContent = syncBadgeText;
          saveRes.serverPromise.then((sv) => {
            syncBadgeText = sv && sv.persistent ? "Synced to Server & Browser ✓" : "Saved in Browser ✓ (Attach KV for cloud)";
            const liveBadge = container.querySelector("#os-sync-status");
            if (liveBadge) liveBadge.textContent = syncBadgeText;
          });
        }
      }

      const speedInput = container.querySelector("#os-speed-input");
      const speedPreset = container.querySelector("#os-speed-preset");
      if (speedPreset && speedInput) {
        speedPreset.onchange = () => {
          if (speedPreset.value) speedInput.value = speedPreset.value;
        };
      }

      container.querySelector("#os-settings-form").onsubmit = (e) => {
        e.preventDefault();
        if (draftTouched) captureCurrentDraftFromDOM();
        const fd = new FormData(e.target);
        const cur = getConfig();
        const secVal = Number(fd.get("slideSpeedSec"));
        const res = saveConfig({
          ...cur,
          enabled: Boolean(fd.get("enabled")),
          autoplay: Boolean(fd.get("autoplay")),
          pauseOnHover: Boolean(fd.get("pauseOnHover")),
          slideSpeedMs: Number.isFinite(secVal) ? secVal * 1000 : cur.slideSpeedMs,
          sectionTitle: String(fd.get("sectionTitle") || "").trim(),
        });
        trackServerSync(res);
        toastFn(
          draftTouched
            ? "Slider speed settings saved! Click '+ Add / Update Slide' below to save your slide image too."
            : "Offer slider settings saved!"
        );
        draw();
      };

      container.querySelectorAll("[data-os-mode-toggle]").forEach((btn) => {
        btn.onclick = () => {
          if (draftTouched) captureCurrentDraftFromDOM();
          const modeKey = normalizeMode(btn.dataset.osModeToggle);
          const cur = getConfig();
          const nextModes = {
            ...normalizeEnabledModes(cur.enabledModes),
            [modeKey]: cur.enabledModes[modeKey] === false,
          };
          const res = saveConfig({ ...cur, enabledModes: nextModes });
          trackServerSync(res);
          const label = MODE_META[modeKey].label;
          toastFn(`${label}: ${nextModes[modeKey] ? "Enabled" : "Disabled"}`);
          draw();
        };
      });

      if (modeSel) {
        modeSel.onchange = () => {
          const nextMode = normalizeMode(modeSel.value);
          updateSizeGuideUI(nextMode);
          updateDetectedPhotoDims();
          if (txtWrap) txtWrap.classList.toggle("opacity-55", nextMode === "full-image");
          if (!fitTouched) {
            syncFitButtons(nextMode === "offer-card" ? "contain" : "cover");
          }
          // Automatically swap untouched starter image so Full Banner / Cinematic preview looks native immediately
          if (!customImageTouched && editingIndex < 0 && MODE_META[nextMode]) {
            const sampleImg = MODE_META[nextMode].defaultImg;
            imgUrlInput.value = sampleImg;
            imgPreview.src = sampleImg;
            if (studioPicker) studioPicker.value = sampleImg;
            if (nextMode === "split-bleed") {
              const titleInput = slideForm.querySelector('input[name="title"]');
              const badgeInput = slideForm.querySelector('input[name="badge"]');
              const priceInput = slideForm.querySelector('input[name="priceText"]');
              const subInput = slideForm.querySelector('input[name="subtitle"]');
              if (titleInput && !titleInput.value) titleInput.value = "Ultra Thick Foam Wash";
              if (badgeInput && !badgeInput.value) badgeInput.value = "CINEMATIC • SNOW FOAM";
              if (priceInput && !priceInput.value) priceInput.value = "From ₹139";
              if (subInput && !subInput.value) subInput.value = "Rich Clinging Foam • Clear Coat Safe";
            }
          }
          refreshLivePreview();
        };
      }

      container.querySelectorAll("[data-os-size-tab]").forEach((btn) => {
        btn.onclick = () => {
          updateSizeGuideUI(btn.dataset.osSizeTab);
          updateDetectedPhotoDims();
        };
      });

      const dlTemplateBtn = container.querySelector("#os-dl-template");
      if (dlTemplateBtn) {
        dlTemplateBtn.onclick = () => {
          const tpl = generateSampleBannerTemplate(activeGuideMode);
          const a = document.createElement("a");
          a.href = tpl.dataUrl;
          a.download = tpl.filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          toastFn(`Downloaded ${tpl.filename} (${tpl.width}×${tpl.height} px)!`);
        };
      }

      const prevTemplateBtn = container.querySelector("#os-preview-template");
      if (prevTemplateBtn) {
        prevTemplateBtn.onclick = () => {
          const tpl = generateSampleBannerTemplate(activeGuideMode);
          const sampleSrc = tpl.previewUrl || tpl.dataUrl;
          customImageTouched = true;
          fitTouched = true;
          if (imgUrlInput) imgUrlInput.value = sampleSrc;
          if (imgPreview) imgPreview.src = sampleSrc;
          if (uploadStatus) uploadStatus.textContent = `Sample ${tpl.width}×${tpl.height} loaded`;
          if (modeSel) {
            modeSel.value = activeGuideMode;
            if (txtWrap) txtWrap.classList.toggle("opacity-55", activeGuideMode === "full-image");
          }
          resetAdjustValues(activeGuideMode === "offer-card" ? "contain" : "cover");
          refreshLivePreview();
          updateDetectedPhotoDims();
          toastFn(`Loaded sample ${tpl.width}×${tpl.height} px blueprint into Live Preview!`);
        };
      }

      container.querySelectorAll("[data-os-fit]").forEach((btn) => {
        btn.onclick = () => {
          fitTouched = true;
          syncFitButtons(btn.dataset.osFit === "contain" ? "contain" : "cover");
          refreshLivePreview();
        };
      });

      const adjResetBtn = container.querySelector("#os-adj-reset");
      if (adjResetBtn) {
        adjResetBtn.onclick = () => {
          const curMode = normalizeMode(modeSel ? modeSel.value : "offer-card");
          resetAdjustValues(curMode === "offer-card" ? "contain" : "cover");
          refreshLivePreview();
        };
      }

      const openCropBtn = container.querySelector("#os-open-crop");
      if (openCropBtn) {
        openCropBtn.onclick = () => {
          openImageCropModal({
            imageUrl: imgUrlInput ? imgUrlInput.value : formDefaults.image,
            mode: normalizeMode(modeSel ? modeSel.value : "full-image"),
            onToast: toastFn,
            onApply: (croppedDataUrl, kb, outW, outH) => {
              customImageTouched = true;
              fitTouched = true;
              imgUrlInput.value = croppedDataUrl;
              imgPreview.src = croppedDataUrl;
              uploadStatus.textContent = `Cropped ${outW}×${outH} (~${kb} KB)`;
              resetAdjustValues("cover");
              refreshLivePreview();
            },
          });
        };
      }

      if (slideForm) {
        slideForm.querySelectorAll("input, select").forEach((el) => {
          if (el.id !== "os-file-upload" && el.id !== "os-slide-mode") {
            el.addEventListener("input", refreshLivePreview);
            el.addEventListener("change", refreshLivePreview);
          }
        });
      }

      if (studioPicker) {
        studioPicker.onchange = () => {
          if (!studioPicker.value) return;
          customImageTouched = true;
          imgUrlInput.value = studioPicker.value;
          imgPreview.src = studioPicker.value;
          uploadStatus.textContent = "Studio image selected";
          refreshLivePreview();
        };
      }
      if (imgUrlInput) {
        imgUrlInput.oninput = () => {
          customImageTouched = true;
          imgPreview.src = sanitizeImageUrl(imgUrlInput.value);
          refreshLivePreview();
        };
      }
      if (uploadInput) {
        uploadInput.onchange = async () => {
          const file = uploadInput.files && uploadInput.files[0];
          if (!file) return;
          customImageTouched = true;
          uploadStatus.textContent = "Optimizing photo...";
          pendingUpload = compressBannerFile(file)
            .then((dataUrl) => {
              imgUrlInput.value = dataUrl;
              imgPreview.src = dataUrl;
              const kb = Math.round((dataUrl.length * 3) / 4 / 1024);
              uploadStatus.textContent = `Uploaded (~${kb} KB)`;
              refreshLivePreview();
              return dataUrl;
            })
            .catch((err) => {
              uploadStatus.textContent = "Upload failed";
              toastFn(err.message || "Could not process image.");
              return null;
            })
            .finally(() => {
              pendingUpload = null;
            });
          await pendingUpload;
        };
      }

      const linkPicker = container.querySelector("#os-link-picker");
      const linkUrlInput = container.querySelector("#os-link-url");
      if (linkPicker && linkUrlInput) {
        linkPicker.onchange = () => {
          if (linkPicker.value) linkUrlInput.value = linkPicker.value;
          refreshLivePreview();
        };
      }

      const cancelBtn = container.querySelector("#os-cancel-edit");
      if (cancelBtn) {
        cancelBtn.onclick = () => {
          editingIndex = -1;
          draftSlide = null;
          draftTouched = false;
          feedbackMsg = null;
          draw();
        };
      }

      slideForm.onsubmit = async (e) => {
        e.preventDefault();
        if (pendingUpload) {
          await pendingUpload;
        }
        const fd = new FormData(e.target);
        const cur = getConfig();
        const selectedMode = normalizeMode(fd.get("mode"));
        const existing = editingIndex >= 0 ? cur.slides[editingIndex] : null;
        const nextSlide = normalizeSlide(
          {
            id: existing ? existing.id : undefined,
            active: Boolean(fd.get("active")),
            mode: selectedMode,
            image: fd.get("image"),
            imgFit: fd.get("imgFit"),
            imgPosX: fd.get("imgPosX"),
            imgPosY: fd.get("imgPosY"),
            imgZoom: fd.get("imgZoom"),
            link: fd.get("link"),
            badge: fd.get("badge"),
            title: fd.get("title"),
            priceText: fd.get("priceText"),
            subtitle: fd.get("subtitle"),
            themeBg: fd.get("themeBg"),
          },
          editingIndex >= 0 ? editingIndex : cur.slides.length
        );
        const nextSlides = [...cur.slides];
        if (editingIndex >= 0 && nextSlides[editingIndex]) {
          nextSlides[editingIndex] = nextSlide;
        } else {
          nextSlides.push(nextSlide);
        }
        // Automatically ensure the selected display style is enabled when user saves a slide in that style
        const nextModes = { ...normalizeEnabledModes(cur.enabledModes), [selectedMode]: true };
        const res = saveConfig({ ...cur, enabledModes: nextModes, slides: nextSlides });
        trackServerSync(res);
        if (!res.ok) {
          feedbackMsg = { ok: false, text: res.error };
          toastFn(res.error);
          draw();
          return;
        }
        highlightSlideId = nextSlide.id;
        const modeTitle = MODE_META[selectedMode] ? MODE_META[selectedMode].label : "Offer";
        feedbackMsg = {
          ok: true,
          text: editingIndex >= 0
            ? `${modeTitle} slide updated & saved to homepage!`
            : `${modeTitle} slide added (#${nextSlides.length}) & saved to homepage!`,
        };
        toastFn(feedbackMsg.text);
        editingIndex = -1;
        draftSlide = null;
        draftTouched = false;
        draw();

        const listEl = container.querySelector("#os-slides-list");
        const rowEl = container.querySelector(`[data-slide-row-id="${CSS.escape ? CSS.escape(nextSlide.id) : nextSlide.id}"]`);
        if (listEl && rowEl) {
          rowEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };

      container.querySelector("#os-reset-defaults").onclick = () => {
        editingIndex = -1;
        draftSlide = null;
        draftTouched = false;
        highlightSlideId = "";
        listFilter = "all";
        const res = saveConfig(getSampleConfig());
        trackServerSync(res);
        feedbackMsg = { ok: true, text: "Restored 6 default test slides (Offer Card, Full Banner & Cinematic)!" };
        toastFn(feedbackMsg.text);
        draw();
      };

      container.querySelector("#os-show-all").onclick = () => {
        if (draftTouched) captureCurrentDraftFromDOM();
        const cur = getConfig();
        cur.slides.forEach((s) => { s.active = true; });
        trackServerSync(saveConfig(cur));
        toastFn("All saved slides are now shown on the homepage.");
        draw();
      };

      container.querySelector("#os-hide-all").onclick = () => {
        if (draftTouched) captureCurrentDraftFromDOM();
        const cur = getConfig();
        cur.slides.forEach((s) => { s.active = false; });
        trackServerSync(saveConfig(cur));
        toastFn("All slides removed from the homepage (kept in saved library).");
        draw();
      };

      container.querySelector("#os-clear-all").onclick = () => {
        editingIndex = -1;
        draftSlide = null;
        draftTouched = false;
        highlightSlideId = "";
        trackServerSync(saveConfig({ ...getConfig(), slides: [] }));
        feedbackMsg = { ok: true, text: "All slides deleted permanently." };
        toastFn("All slides deleted.");
        draw();
      };

      container.querySelectorAll("[data-os-filter]").forEach((b) => {
        b.onclick = () => {
          if (draftTouched) captureCurrentDraftFromDOM();
          listFilter = b.dataset.osFilter || "all";
          draw();
        };
      });

      container.querySelectorAll("[data-os-up]").forEach((b) => {
        b.onclick = () => {
          if (draftTouched) captureCurrentDraftFromDOM();
          const idx = Number(b.dataset.osUp);
          const cur = getConfig();
          if (idx > 0 && cur.slides[idx]) {
            const arr = [...cur.slides];
            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
            trackServerSync(saveConfig({ ...cur, slides: arr }));
            if (editingIndex === idx) editingIndex = idx - 1;
            draw();
          }
        };
      });

      container.querySelectorAll("[data-os-down]").forEach((b) => {
        b.onclick = () => {
          if (draftTouched) captureCurrentDraftFromDOM();
          const idx = Number(b.dataset.osDown);
          const cur = getConfig();
          if (idx < cur.slides.length - 1) {
            const arr = [...cur.slides];
            [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
            trackServerSync(saveConfig({ ...cur, slides: arr }));
            if (editingIndex === idx) editingIndex = idx + 1;
            draw();
          }
        };
      });

      container.querySelectorAll("[data-os-toggle]").forEach((b) => {
        b.onclick = () => {
          if (draftTouched) captureCurrentDraftFromDOM();
          const idx = Number(b.dataset.osToggle);
          const cur = getConfig();
          if (cur.slides[idx]) {
            cur.slides[idx].active = !cur.slides[idx].active;
            trackServerSync(saveConfig(cur));
            toastFn(
              cur.slides[idx].active
                ? `Slide #${idx + 1} restored to Homepage.`
                : `Slide #${idx + 1} removed from Homepage.`
            );
            draw();
          }
        };
      });

      container.querySelectorAll("[data-os-edit]").forEach((b) => {
        b.onclick = () => {
          editingIndex = Number(b.dataset.osEdit);
          draftSlide = null;
          draftTouched = false;
          feedbackMsg = null;
          draw();
          const formEl = container.querySelector("#os-slide-form");
          if (formEl) formEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };
      });

      container.querySelectorAll("[data-os-del]").forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.osDel);
          const cur = getConfig();
          cur.slides.splice(idx, 1);
          trackServerSync(saveConfig(cur));
          if (editingIndex === idx) {
            editingIndex = -1;
            draftSlide = null;
            draftTouched = false;
          } else {
            if (draftTouched) captureCurrentDraftFromDOM();
            if (editingIndex > idx) editingIndex -= 1;
          }
          feedbackMsg = { ok: true, text: "Offer slide deleted from homepage." };
          toastFn("Offer slide removed permanently.");
          draw();
        };
      });
    }

    draw();
  }

  function autoMountHomepage(forceRedraw = false) {
    const target = document.getElementById("hero-offer-slider");
    if (!target) return;
    mountStorefront(target, forceRedraw);
    syncFromServer().then((res) => {
      if (res && res.changed) {
        mountStorefront(target, true);
      }
    });
  }

  window.BIGtoyOfferSlider = {
    STORAGE_KEY,
    STUDIO_IMAGES,
    THEME_GRADIENTS,
    MODE_META,
    getConfig,
    saveConfig,
    syncFromServer,
    mountStorefront,
    mountAdminManager,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => autoMountHomepage(false));
  } else {
    autoMountHomepage(false);
  }

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) autoMountHomepage(true);
  });
  window.addEventListener("bigtoy:offer-slider-updated", () => autoMountHomepage(true));
  window.addEventListener("pageshow", () => autoMountHomepage(false));
  window.addEventListener("focus", () => autoMountHomepage(false));
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) autoMountHomepage(false);
  });
})();
