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
    },
    "full-image": {
      label: "Full Banner Photo Only",
      desc: "Clean Edge-to-Edge Poster",
      defaultImg: "/uploads/20-03bf53.png",
    },
    "split-bleed": {
      label: "Cinematic Split Card",
      desc: "Action Photo + Offer Text",
      defaultImg: "/uploads/18-a299e3.png",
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
      enabled: true,
      autoplay: true,
      slideSpeedMs: 4000,
      pauseOnHover: true,
      sectionTitle: "",
      enabledModes: getDefaultEnabledModes(),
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
    return {
      id: String(s.id || "slide-" + (idx + 1) + "-" + Date.now()),
      active: s.active !== false,
      mode: normalizeMode(s.mode),
      image: sanitizeImageUrl(s.image),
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
      enabled: raw.enabled !== false,
      autoplay: raw.autoplay !== false,
      slideSpeedMs,
      pauseOnHover: raw.pauseOnHover !== false,
      sectionTitle: String(raw.sectionTitle || "").trim(),
      enabledModes: normalizeEnabledModes(raw.enabledModes),
      slides,
    };

    // Upgrade older v1 saved configs once to include sample Full Banner & Cinematic test slides
    if (schemaVersion < CURRENT_SCHEMA_VERSION) {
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

  function saveConfig(nextConfig) {
    const normalized = normalizeConfig({ ...nextConfig, schemaVersion: CURRENT_SCHEMA_VERSION });
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      } catch (err) {
        return {
          ok: false,
          error: "Browser storage is full. Please upload smaller banner images or remove unused slides.",
          config: normalized,
        };
      }
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("bigtoy:offer-slider-updated", { detail: normalized }));
    }
    return { ok: true, config: normalized };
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

  function renderSlideInner(slide) {
    if (slide.mode === "full-image") {
      const alt = slide.title || slide.badge || "BIGtoy Autocare Offer Banner";
      return `
        <img src="${esc(slide.image)}" alt="${esc(alt)}" draggable="false" class="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]" />
      `;
    }

    if (slide.mode === "split-bleed") {
      const alt = slide.title || "BIGtoy Autocare Offer";
      return `
        <div class="absolute inset-0" style="background:${esc(slide.themeBg)}"></div>
        <img src="${esc(slide.image)}" alt="${esc(alt)}" draggable="false" class="absolute inset-y-0 right-0 w-[64%] h-full object-cover object-center opacity-95 transition-transform duration-300 group-hover:scale-105" />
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
          <img src="${esc(slide.image)}" alt="${esc(alt)}" draggable="false" class="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" />
        </div>
      </div>
    `;
  }

  let activeTimer = null;
  let activeCleanup = null;

  function mountStorefront(containerOrId) {
    const container =
      typeof containerOrId === "string"
        ? document.getElementById(containerOrId)
        : containerOrId;
    if (!container) return;

    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }

    injectStyles();
    const cfg = getConfig();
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
    if (editSlide) return { ...editSlide };
    return {
      active: true,
      mode: "offer-card",
      image: "/uploads/17-7655e7.png",
      link: "/product-detail/ProductDetail.html",
      badge: "",
      title: "",
      priceText: "",
      subtitle: "",
      themeBg: THEME_GRADIENTS.lavender,
    };
  }

  function mountAdminManager(container, opts) {
    if (!container) return;
    const toastFn = (opts && opts.toast) || function () {};
    let editingIndex = -1;
    let highlightSlideId = "";
    let feedbackMsg = null;
    let listFilter = "all";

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
      const formDefaults = buildFormDraftDefaults(editSlide);

      container.innerHTML = `
        <div id="offer-slider-admin-card" class="panel-card p-5 space-y-4 border-racing-red/40">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-dark-outline-variant pb-3">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h3 class="font-headline text-base font-bold text-white">Hero Offer Banner Slider (Below 360° Bottle)</h3>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cfg.enabled ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40" : "bg-dark-surface-container text-dark-outline border border-dark-outline-variant"}">
                  ${cfg.enabled ? `${visibleSlides.length} Active Slides • ${cfg.autoplay ? speedSec + "s Auto-Slide" : "Manual"}` : "Slider Hidden"}
                </span>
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
              <div class="flex items-center justify-between">
                <strong class="text-sm text-white">${editSlide ? `Edit Slide #${editingIndex + 1}` : "+ Add New Offer Slide"}</strong>
                ${editSlide ? `<button type="button" id="os-cancel-edit" class="text-xs text-dark-on-surface-variant hover:text-white underline cursor-pointer">Cancel Edit</button>` : ""}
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

              <!-- Image Picker: Upload, Studio Preset, or URL -->
              <div class="bg-dark-surface-container border border-dark-outline-variant rounded-lg p-3 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-semibold text-white">Banner Photo / Product Image</span>
                  <span id="os-upload-status" class="text-[11px] text-emerald-400"></span>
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

      let pendingUpload = null;
      let customImageTouched = Boolean(editSlide);

      function refreshLivePreview() {
        if (!slideForm || !livePreview) return;
        const fd = new FormData(slideForm);
        const draft = normalizeSlide(
          {
            active: Boolean(fd.get("active")),
            mode: fd.get("mode"),
            image: fd.get("image"),
            link: fd.get("link"),
            badge: fd.get("badge"),
            title: fd.get("title"),
            priceText: fd.get("priceText"),
            subtitle: fd.get("subtitle"),
            themeBg: fd.get("themeBg"),
          },
          0
        );
        livePreview.innerHTML = renderSlideInner(draft);
        if (previewModeTag && MODE_META[draft.mode]) {
          previewModeTag.textContent = MODE_META[draft.mode].label;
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
        toastFn(res.ok ? "Offer slider settings saved!" : res.error);
        draw();
      };

      container.querySelectorAll("[data-os-mode-toggle]").forEach((btn) => {
        btn.onclick = () => {
          const modeKey = normalizeMode(btn.dataset.osModeToggle);
          const cur = getConfig();
          const nextModes = {
            ...normalizeEnabledModes(cur.enabledModes),
            [modeKey]: cur.enabledModes[modeKey] === false,
          };
          saveConfig({ ...cur, enabledModes: nextModes });
          const label = MODE_META[modeKey].label;
          toastFn(`${label}: ${nextModes[modeKey] ? "Enabled" : "Disabled"}`);
          draw();
        };
      });

      if (modeSel) {
        modeSel.onchange = () => {
          const nextMode = normalizeMode(modeSel.value);
          if (txtWrap) txtWrap.classList.toggle("opacity-55", nextMode === "full-image");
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
            ? `${modeTitle} slide updated!`
            : `${modeTitle} slide added (#${nextSlides.length})!`,
        };
        toastFn(feedbackMsg.text);
        editingIndex = -1;
        draw();

        const listEl = container.querySelector("#os-slides-list");
        const rowEl = container.querySelector(`[data-slide-row-id="${CSS.escape ? CSS.escape(nextSlide.id) : nextSlide.id}"]`);
        if (listEl && rowEl) {
          rowEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };

      container.querySelector("#os-reset-defaults").onclick = () => {
        editingIndex = -1;
        highlightSlideId = "";
        listFilter = "all";
        saveConfig(getDefaultConfig());
        feedbackMsg = { ok: true, text: "Restored 6 default test slides (Offer Card, Full Banner & Cinematic)!" };
        toastFn(feedbackMsg.text);
        draw();
      };

      container.querySelector("#os-show-all").onclick = () => {
        const cur = getConfig();
        cur.slides.forEach((s) => { s.active = true; });
        saveConfig(cur);
        toastFn("All saved slides are now shown on the homepage.");
        draw();
      };

      container.querySelector("#os-hide-all").onclick = () => {
        const cur = getConfig();
        cur.slides.forEach((s) => { s.active = false; });
        saveConfig(cur);
        toastFn("All slides removed from the homepage (kept in saved library).");
        draw();
      };

      container.querySelector("#os-clear-all").onclick = () => {
        editingIndex = -1;
        highlightSlideId = "";
        saveConfig({ ...getConfig(), slides: [] });
        feedbackMsg = { ok: true, text: "All slides deleted permanently." };
        toastFn("All slides deleted.");
        draw();
      };

      container.querySelectorAll("[data-os-filter]").forEach((b) => {
        b.onclick = () => {
          listFilter = b.dataset.osFilter || "all";
          draw();
        };
      });

      container.querySelectorAll("[data-os-up]").forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.osUp);
          const cur = getConfig();
          if (idx > 0 && cur.slides[idx]) {
            const arr = [...cur.slides];
            [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
            saveConfig({ ...cur, slides: arr });
            if (editingIndex === idx) editingIndex = idx - 1;
            draw();
          }
        };
      });

      container.querySelectorAll("[data-os-down]").forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.osDown);
          const cur = getConfig();
          if (idx < cur.slides.length - 1) {
            const arr = [...cur.slides];
            [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
            saveConfig({ ...cur, slides: arr });
            if (editingIndex === idx) editingIndex = idx + 1;
            draw();
          }
        };
      });

      container.querySelectorAll("[data-os-toggle]").forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.osToggle);
          const cur = getConfig();
          if (cur.slides[idx]) {
            cur.slides[idx].active = !cur.slides[idx].active;
            saveConfig(cur);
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
          feedbackMsg = null;
          draw();
        };
      });

      container.querySelectorAll("[data-os-del]").forEach((b) => {
        b.onclick = () => {
          const idx = Number(b.dataset.osDel);
          const cur = getConfig();
          cur.slides.splice(idx, 1);
          saveConfig(cur);
          if (editingIndex === idx) editingIndex = -1;
          else if (editingIndex > idx) editingIndex -= 1;
          feedbackMsg = { ok: true, text: "Offer slide deleted." };
          toastFn("Offer slide removed.");
          draw();
        };
      });
    }

    draw();
  }

  function autoMountHomepage() {
    const target = document.getElementById("hero-offer-slider");
    if (!target) return;
    mountStorefront(target);
  }

  window.BIGtoyOfferSlider = {
    STORAGE_KEY,
    STUDIO_IMAGES,
    THEME_GRADIENTS,
    MODE_META,
    getConfig,
    saveConfig,
    mountStorefront,
    mountAdminManager,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", autoMountHomepage);
  } else {
    autoMountHomepage();
  }

  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) autoMountHomepage();
  });
})();
