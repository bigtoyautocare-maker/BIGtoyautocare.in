(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const THEME_STORAGE_KEY = "bigtoy_festive_theme";

  const SVG_SNOW_CRYSTAL = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"><path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17M10 4.2l2 2 2-2M10 19.8l2-2 2 2M5.6 9.4l2.4-.5-.5-2.4M18.4 14.6l-2.4.5.5 2.4M18.4 9.4l-2.4-.5.5-2.4M5.6 14.6l2.4.5-.5 2.4"/></svg>`;
  const SVG_STAR_4 = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 1.5L14.2 9.8L22.5 12L14.2 14.2L12 22.5L9.8 14.2L1.5 12L9.8 9.8Z"/></svg>`;

  // Branded SVG Studio Badges (minimal, crisp, luxury automotive aesthetic)
  const BADGE_WINTER = `<svg viewBox="0 0 48 48" width="40" height="40" fill="none"><circle cx="24" cy="24" r="22" stroke="rgba(255,255,255,0.2)" stroke-width="1"/><path d="M24 9L33 21H27.5L36 31H29L37 39H11L19 31H12L20.5 21H15L24 9Z" stroke="#E2E8F0" stroke-width="1.5" stroke-linejoin="round" fill="rgba(255,255,255,0.04)"/><circle cx="24" cy="24" r="2" fill="#E10600"/><circle cx="20" cy="34" r="1.6" fill="#FDE68A"/><circle cx="28" cy="34" r="1.6" fill="#E10600"/></svg>`;
  const BADGE_GOLD = `<svg viewBox="0 0 48 48" width="40" height="40" fill="none"><circle cx="24" cy="24" r="22" stroke="rgba(212,175,55,0.35)" stroke-width="1"/><path d="M24 9L26.6 21.4L39 24L26.6 26.6L24 39L21.4 26.6L9 24L21.4 21.4Z" fill="url(#gStar)"/><defs><linearGradient id="gStar" x1="9" y1="9" x2="39" y2="39"><stop stop-color="#FEF08A"/><stop offset="1" stop-color="#D4AF37"/></linearGradient></defs></svg>`;
  const BADGE_AMBER = `<svg viewBox="0 0 48 48" width="40" height="40" fill="none"><circle cx="24" cy="24" r="22" stroke="rgba(245,158,11,0.35)" stroke-width="1"/><path d="M24 11C26.5 16 28.5 19.5 26.8 23.2C25.8 25.4 22.2 25.4 21.2 23.2C19.5 19.5 21.5 16 24 11Z" fill="#FBBF24"/><path d="M11 28C13.8 35.5 18.8 39 24 39C29.2 39 34.2 35.5 37 28C32 30.2 28 31 24 31C20 31 16 30.2 11 28Z" stroke="#F59E0B" stroke-width="1.5" fill="rgba(245,158,11,0.12)"/></svg>`;
  const BADGE_PRISM = `<svg viewBox="0 0 48 48" width="40" height="40" fill="none"><circle cx="24" cy="24" r="22" stroke="rgba(236,72,153,0.35)" stroke-width="1"/><circle cx="20" cy="26" r="8.5" stroke="#EC4899" stroke-width="1.5" fill="rgba(236,72,153,0.12)"/><circle cx="28" cy="22" r="8.5" stroke="#3B82F6" stroke-width="1.5" fill="rgba(59,130,246,0.12)"/></svg>`;
  const BADGE_INDIA = `<svg viewBox="0 0 48 48" width="40" height="40" fill="none"><circle cx="24" cy="24" r="22" stroke="rgba(255,255,255,0.25)" stroke-width="1"/><rect x="11" y="16" width="26" height="3.5" rx="1.75" fill="#FF9933"/><rect x="11" y="22.25" width="26" height="3.5" rx="1.75" fill="#FFFFFF"/><rect x="11" y="28.5" width="26" height="3.5" rx="1.75" fill="#138808"/><circle cx="24" cy="24" r="2.2" stroke="#1D4ED8" stroke-width="1.2"/></svg>`;
  const BADGE_TRACK = `<svg viewBox="0 0 48 48" width="40" height="40" fill="none"><circle cx="24" cy="24" r="22" stroke="rgba(225,6,0,0.45)" stroke-width="1"/><path d="M13 31L21 17H27L19 31H13ZM24 31L32 17H36L28 31H24Z" fill="#E10600"/></svg>`;

  const THEME_PRESETS = {
    christmas: {
      id: "christmas",
      name: "Winter Atelier (Frost & Crimson)",
      badge: "Holiday Edition",
      description: "Brushed platinum & racing-red studio rim glow with delicate crystalline snowfall and edition watermark.",
      defaultGreeting: "BIGtoy WINTER ATELIER  •  HOLIDAY EDITION DETAILING & GIFTING",
      swatch: "linear-gradient(135deg, #08080A 0%, #1E293B 55%, #E10600 100%)",
      accentColor: "#E10600",
      secondaryColor: "#E2E8F0",
      topBorderGradient: "linear-gradient(90deg, rgba(226,232,240,0.15), #E10600, #FDE68A, #E10600, rgba(226,232,240,0.15))",
      topAmbient: "radial-gradient(ellipse 75% 180px at 50% 0%, rgba(225,6,0,0.16), rgba(226,232,240,0.05) 55%, transparent 100%)",
      cardBorderHover: "rgba(226, 232, 240, 0.45)",
      cardGlow: "0 14px 36px -8px rgba(225, 6, 0, 0.25), 0 0 22px rgba(226, 232, 240, 0.08)",
      particleType: "snow",
      particleColors: ["#FFFFFF", "#E2E8F0", "#CBD5E1"],
      editionTag: "WINTER EDITION",
      badgeSvg: BADGE_WINTER,
    },
    newyear: {
      id: "newyear",
      name: "Carbon & Champagne Gold",
      badge: "New Year Edition",
      description: "24K champagne-gold hairline trim, warm metallic bokeh motes & luxury gold card rim illumination.",
      defaultGreeting: "BIGtoy CARBON & GOLD EDITION  •  ENGINEERED FOR SHOWROOM GLOSS",
      swatch: "linear-gradient(135deg, #080808 0%, #272010 55%, #D4AF37 100%)",
      accentColor: "#D4AF37",
      secondaryColor: "#FEF08A",
      topBorderGradient: "linear-gradient(90deg, transparent, #D4AF37, #FEF08A, #D4AF37, transparent)",
      topAmbient: "radial-gradient(ellipse 75% 170px at 50% 0%, rgba(212,175,55,0.14), transparent 100%)",
      cardBorderHover: "rgba(212, 175, 55, 0.55)",
      cardGlow: "0 14px 36px -8px rgba(212, 175, 55, 0.22)",
      particleType: "star",
      particleColors: ["#FEF08A", "#D4AF37", "#FFFFFF"],
      editionTag: "GOLD EDITION",
      badgeSvg: BADGE_GOLD,
    },
    diwali: {
      id: "diwali",
      name: "Royal Amber Radiance",
      badge: "Diwali Edition",
      description: "Warm architectural copper-gold glow, slow rising ember bokeh & bespoke vector lamp crest.",
      defaultGreeting: "BIGtoy ROYAL AMBER EDITION  •  FESTIVE RADIANCE FOR EVERY DRIVE",
      swatch: "linear-gradient(135deg, #090705 0%, #3B1F08 55%, #F59E0B 100%)",
      accentColor: "#F59E0B",
      secondaryColor: "#FDE68A",
      topBorderGradient: "linear-gradient(90deg, transparent, #F59E0B, #FDE68A, #E10600, transparent)",
      topAmbient: "radial-gradient(ellipse 75% 180px at 50% 0%, rgba(245,158,11,0.16), transparent 100%)",
      cardBorderHover: "rgba(245, 158, 11, 0.55)",
      cardGlow: "0 14px 36px -8px rgba(245, 158, 11, 0.24)",
      particleType: "bokeh",
      particleColors: ["#FBBF24", "#F59E0B", "#FEF08A"],
      editionTag: "FESTIVAL EDITION",
      badgeSvg: BADGE_AMBER,
    },
    holi: {
      id: "holi",
      name: "Prismatic Snow Foam",
      badge: "Holi Edition",
      description: "Signature Pink & Blue Snow Foam studio aura with iridescent pearl trim & soft color mist bokeh.",
      defaultGreeting: "BIGtoy PRISMATIC FOAM EDITION  •  PINK & BLUE SNOW FOAM STUDIO",
      swatch: "linear-gradient(135deg, #08080A 0%, #831843 50%, #2563EB 100%)",
      accentColor: "#EC4899",
      secondaryColor: "#3B82F6",
      topBorderGradient: "linear-gradient(90deg, #EC4899, #8B5CF6, #3B82F6, #FACC15, #EC4899)",
      topAmbient: "radial-gradient(ellipse 75% 170px at 50% 0%, rgba(236,72,153,0.13), rgba(59,130,246,0.08) 55%, transparent 100%)",
      cardBorderHover: "rgba(236, 72, 153, 0.5)",
      cardGlow: "0 14px 34px -8px rgba(236, 72, 153, 0.22), 0 0 24px rgba(59, 130, 246, 0.14)",
      particleType: "bokeh",
      particleColors: ["#EC4899", "#3B82F6", "#A855F7", "#FACC15"],
      editionTag: "PRISM EDITION",
      badgeSvg: BADGE_PRISM,
    },
    republic: {
      id: "republic",
      name: "Sovereign India Heritage",
      badge: "National Pride",
      description: "Precision motorsport tricolor hairline pinstripe with silver light motes & Virar Studio seal.",
      defaultGreeting: "BIGtoy INDIA HERITAGE EDITION  •  FORMULATED IN MAHARASHTRA",
      swatch: "linear-gradient(135deg, #FF9933 0%, #1F2937 50%, #138808 100%)",
      accentColor: "#FF9933",
      secondaryColor: "#138808",
      topBorderGradient: "linear-gradient(90deg, #FF9933 0%, #FF9933 33%, #FFFFFF 34%, #FFFFFF 66%, #138808 67%, #138808 100%)",
      topAmbient: "radial-gradient(ellipse 75% 150px at 50% 0%, rgba(255,153,51,0.10), rgba(19,136,8,0.07) 60%, transparent 100%)",
      cardBorderHover: "rgba(255, 255, 255, 0.4)",
      cardGlow: "0 14px 34px -8px rgba(255, 153, 51, 0.16)",
      particleType: "bokeh",
      particleColors: ["#FF9933", "#FFFFFF", "#138808"],
      editionTag: "INDIA HERITAGE",
      badgeSvg: BADGE_INDIA,
    },
    motorsport: {
      id: "motorsport",
      name: "Stealth Track Redline",
      badge: "Motorsport Drop",
      description: "Pure BIGtoy Racing Red studio underglow, carbon edge sheen & performance aura.",
      defaultGreeting: "BIGtoy TRACK REDLINE EDITION  •  HIGH-LUBRICITY AUTOMOTIVE LAB",
      swatch: "linear-gradient(135deg, #050507 0%, #3F0705 55%, #E10600 100%)",
      accentColor: "#E10600",
      secondaryColor: "#FF2525",
      topBorderGradient: "linear-gradient(90deg, transparent, #E10600, #FF2525, #E10600, transparent)",
      topAmbient: "radial-gradient(ellipse 75% 170px at 50% 0%, rgba(225,6,0,0.18), transparent 100%)",
      cardBorderHover: "rgba(255, 37, 37, 0.65)",
      cardGlow: "0 14px 36px -8px rgba(225, 6, 0, 0.3)",
      particleType: "bokeh",
      particleColors: ["#E10600", "#FF2525", "#FFFFFF"],
      editionTag: "REDLINE LAB",
      badgeSvg: BADGE_TRACK,
    },
  };

  function getDefaultConfig() {
    return {
      enabled: true,
      preset: "christmas",
      intensity: "medium",
      showParticles: true,
      showDecorations: true,
      showGreeting: true,
      greetingText: "",
    };
  }

  function getThemeConfig() {
    const def = getDefaultConfig();
    if (typeof localStorage === "undefined") return def;
    try {
      const saved = JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) || "{}");
      return { ...def, ...saved };
    } catch (e) {
      return def;
    }
  }

  function saveThemeConfig(cfg) {
    if (typeof localStorage === "undefined") return;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  function ensureBaseKeyframes() {
    if (document.getElementById("bt-festive-style")) return;
    const style = document.createElement("style");
    style.id = "bt-festive-style";
    style.textContent = `
      @keyframes btLuxuryDrift {
        0% { transform: translate3d(0, -8vh, 0) rotate(0deg); opacity: 0; }
        12% { opacity: var(--bt-op, 0.55); }
        88% { opacity: var(--bt-op, 0.55); }
        100% { transform: translate3d(var(--bt-drift, 24px), 106vh, 0) rotate(140deg); opacity: 0; }
      }
      @keyframes btSealBreath {
        0%, 100% { opacity: 0.88; transform: translate3d(0, 0, 0); }
        50% { opacity: 1; transform: translate3d(0, -2px, 0); }
      }
      @media (prefers-reduced-motion: reduce) {
        .bt-festive-particle, #bt-festive-edition-seal { animation: none !important; }
      }
      @media (max-width: 767px) {
        #bt-festive-edition-seal { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function clearThemeLayer() {
    const existing = document.getElementById("bigtoy-festive-layer");
    if (existing) existing.remove();
    const vars = document.getElementById("bt-festive-brand-vars");
    if (vars) vars.remove();
    const banner = document.getElementById("bigtoy-festive-greeting");
    if (banner) banner.remove();
  }

  function injectBrandSurfaceCSS(preset) {
    let varsEl = document.getElementById("bt-festive-brand-vars");
    if (!varsEl) {
      varsEl = document.createElement("style");
      varsEl.id = "bt-festive-brand-vars";
      document.head.appendChild(varsEl);
    }
    // Elevate existing product cards, headers, and panels into the active theme palette
    varsEl.textContent = `
      .showcase-card, .tilt-card {
        transition: border-color 220ms ease, box-shadow 260ms ease, transform 220ms ease !important;
      }
      .showcase-card:hover, .tilt-card:hover {
        border-color: ${preset.cardBorderHover} !important;
        box-shadow: ${preset.cardGlow} !important;
      }
      .top-announcement {
        border-bottom: 1px solid ${preset.cardBorderHover} !important;
        background: linear-gradient(90deg, rgba(8,8,10,0.88), rgba(18,16,22,0.88), rgba(8,8,10,0.88)) !important;
      }
      .top-nav {
        box-shadow: 0 14px 36px rgba(0,0,0,0.55), inset 0 1px 0 ${preset.cardBorderHover} !important;
      }
    `;
  }

  function renderThemeInto(targetContainer, cfgOverride, isMiniPreview) {
    const cfg = cfgOverride || getThemeConfig();
    if (!cfg || !cfg.enabled || !THEME_PRESETS[cfg.preset]) {
      return;
    }

    ensureBaseKeyframes();
    const preset = THEME_PRESETS[cfg.preset];
    if (!isMiniPreview) {
      injectBrandSurfaceCSS(preset);
    }

    const counts = { subtle: 14, medium: 24, festive: 38 };
    const particleCount = isMiniPreview ? 14 : (counts[cfg.intensity] || 24);

    const layer = document.createElement("div");
    layer.id = isMiniPreview ? "bt-festive-preview-layer" : "bigtoy-festive-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = isMiniPreview
      ? "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;"
      : "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:38;";

    // 1. Precision Studio Rim Hairline + Atmospheric Top Illumination
    const topLine = document.createElement("div");
    topLine.style.cssText = `position:absolute;top:0;left:0;right:0;height:2px;background:${preset.topBorderGradient};opacity:0.95;`;
    layer.appendChild(topLine);

    if (preset.topAmbient) {
      const aura = document.createElement("div");
      aura.style.cssText = `position:absolute;top:0;left:0;right:0;height:190px;background:${preset.topAmbient};`;
      layer.appendChild(aura);
    }

    // 2. Refined Depth-Layered Particles (subtle bokeh & micro-crystalline snowflakes)
    if (cfg.showParticles !== false) {
      for (let i = 0; i < particleCount; i++) {
        const p = document.createElement("span");
        p.className = "bt-festive-particle";
        const color = preset.particleColors[i % preset.particleColors.length];
        const left = ((i * 41) % 97) + 1.5;
        const isHero = i % 5 === 0;
        const dur = isMiniPreview
          ? 6 + (i % 4)
          : isHero
          ? 9 + (i % 4)
          : 13 + (i % 7);
        const delay = -((i * 1.55) % dur);
        const drift = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 22))) + "px";
        const op = (isHero ? 0.52 : 0.22 + (i % 3) * 0.08).toFixed(2);

        if (preset.particleType === "snow" && i % 4 === 0) {
          const sz = isHero ? 13 : 9;
          p.innerHTML = SVG_SNOW_CRYSTAL;
          p.style.cssText = `position:absolute;top:-8%;left:${left}%;font-size:${sz}px;color:${color};--bt-drift:${drift};--bt-op:${op};opacity:0;filter:drop-shadow(0 0 6px rgba(255,255,255,0.35));animation:btLuxuryDrift ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
        } else if (preset.particleType === "star" && i % 3 === 0) {
          const sz = isHero ? 10 : 7;
          p.innerHTML = SVG_STAR_4;
          p.style.cssText = `position:absolute;top:-8%;left:${left}%;font-size:${sz}px;color:${color};--bt-drift:${drift};--bt-op:${op};opacity:0;filter:drop-shadow(0 0 7px ${color});animation:btLuxuryDrift ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
        } else {
          const dot = isHero ? 5 : 3;
          p.style.cssText = `position:absolute;top:-8%;left:${left}%;width:${dot}px;height:${dot}px;border-radius:50%;background:${color};box-shadow:0 0 ${dot * 3}px ${color};filter:blur(${isHero ? "0.2px" : "0.8px"});--bt-drift:${drift};--bt-op:${op};opacity:0;animation:btLuxuryDrift ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
        }
        layer.appendChild(p);
      }
    }

    // 3. Branded Frosted Glass "Studio Edition" Monogram Seal (single clean corner watermark on desktop)
    if (cfg.showDecorations !== false) {
      const seal = document.createElement("div");
      seal.id = isMiniPreview ? "" : "bt-festive-edition-seal";
      seal.style.cssText = isMiniPreview
        ? `position:absolute;bottom:10px;right:12px;display:inline-flex;align-items:center;gap:8px;padding:5px 10px;border-radius:999px;background:rgba(10,10,14,0.82);border:1px solid ${preset.cardBorderHover};backdrop-filter:blur(12px);box-shadow:${preset.cardGlow};`
        : `position:fixed;bottom:16px;right:18px;display:inline-flex;align-items:center;gap:9px;padding:6px 13px 6px 8px;border-radius:999px;background:rgba(10,10,14,0.82);border:1px solid ${preset.cardBorderHover};backdrop-filter:blur(14px);box-shadow:${preset.cardGlow};pointer-events:none;animation:btSealBreath 4.5s ease-in-out infinite;`;
      seal.innerHTML = `
        <span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:rgba(255,255,255,0.04);[&>svg]:w-6 [&>svg]:h-6;">${preset.badgeSvg}</span>
        <span style="display:flex;flex-direction:column;line-height:1.15;">
          <span style="font-family:Syne,sans-serif;font-size:10px;font-weight:700;letter-spacing:0.14em;color:#FFFFFF;">${preset.editionTag}</span>
          <span style="font-family:Inter,sans-serif;font-size:9px;font-weight:500;letter-spacing:0.08em;color:${preset.secondaryColor};">BIGtoy AUTOCARE</span>
        </span>`;
      layer.appendChild(seal);
    }

    targetContainer.appendChild(layer);

    if (!isMiniPreview && cfg.showGreeting !== false) {
      const greeting = cfg.greetingText && cfg.greetingText.trim()
        ? cfg.greetingText.trim()
        : preset.defaultGreeting;
      const annEl = document.querySelector(".top-announcement p");
      if (annEl) {
        if (!annEl.dataset.originalText) annEl.dataset.originalText = annEl.textContent;
        annEl.textContent = greeting;
      }
    }
  }

  function applyFestiveTheme() {
    clearThemeLayer();
    const annEl = document.querySelector(".top-announcement p");
    const cfg = getThemeConfig();
    if (!cfg.enabled && annEl && annEl.dataset.originalText) {
      annEl.textContent = annEl.dataset.originalText;
    }

    if (window.location.pathname.startsWith("/admin")) {
      return;
    }
    if (!cfg.enabled) return;
    renderThemeInto(document.body, cfg, false);
  }

  window.BIGtoyThemes = {
    THEME_STORAGE_KEY,
    THEME_PRESETS,
    getDefaultConfig,
    getThemeConfig,
    saveThemeConfig,
    applyFestiveTheme,
    renderThemeInto,
    clearThemeLayer,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyFestiveTheme);
  } else {
    applyFestiveTheme();
  }
})();
