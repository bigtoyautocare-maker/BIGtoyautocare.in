(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const THEME_STORAGE_KEY = "bigtoy_festive_theme";

  // Crisp luxury inline SVG vector art (zero cartoon emojis)
  const SVG_SNOWFLAKE = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2v20M4.93 7l14.14 10M19.07 7L4.93 17M10 4l2 2 2-2M10 20l2-2 2 2M5.5 9.5l2.5-.5-.5-2.5M18.5 14.5l-2.5.5.5 2.5M18.5 9.5l-2.5-.5.5-2.5M5.5 14.5l2.5.5-.5 2.5"/></svg>`;
  const SVG_STARBURST = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z"/></svg>`;
  const SVG_SPARK = `<svg viewBox="0 0 16 16" width="1em" height="1em" fill="currentColor"><circle cx="8" cy="8" r="3.5"/></svg>`;

  const SVG_PINE_GIFT = `
    <svg viewBox="0 0 110 92" width="106" height="88" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="btTreeGrad" x1="36" y1="8" x2="36" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E5E7EB" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#9CA3AF" stop-opacity="0.35"/>
        </linearGradient>
        <radialGradient id="btTreeGlow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stop-color="#E10600" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#E10600" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="38" cy="44" r="36" fill="url(#btTreeGlow)"/>
      <!-- Minimalist Pine Tree Wireframe -->
      <path d="M38 11L40.2 15.6L45 16.2L41.4 19.6L42.3 24.4L38 22L33.7 24.4L34.6 19.6L31 16.2L35.8 15.6L38 11Z" fill="#FCD34D" opacity="0.95"/>
      <path d="M38 22L53 41H43L59 58H46L63 75H13L30 58H17L33 41H23L38 22Z" stroke="url(#btTreeGrad)" stroke-width="1.6" stroke-linejoin="round" fill="rgba(255,255,255,0.03)"/>
      <line x1="38" y1="75" x2="38" y2="84" stroke="#9CA3AF" stroke-width="2" stroke-linecap="round"/>
      <!-- Glowing Ornament Dots -->
      <circle cx="34" cy="47" r="2" fill="#E10600"/>
      <circle cx="44" cy="54" r="2" fill="#FCD34D"/>
      <circle cx="29" cy="66" r="2.2" fill="#E10600"/>
      <circle cx="48" cy="68" r="1.8" fill="#F8FAFC"/>
      <!-- Luxury Wrapped Gift Box -->
      <g transform="translate(62 50)">
        <rect x="2" y="10" width="32" height="24" rx="3" fill="rgba(21,21,24,0.88)" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"/>
        <rect x="0" y="6" width="36" height="6" rx="2" fill="rgba(21,21,24,0.95)" stroke="rgba(255,255,255,0.6)" stroke-width="1.3"/>
        <line x1="18" y1="6" x2="18" y2="34" stroke="#E10600" stroke-width="2.6"/>
        <line x1="2" y1="20" x2="34" y2="20" stroke="#E10600" stroke-width="2"/>
        <path d="M18 6C14 1 9 2 10 5.5C11 7 16 6.5 18 6ZM18 6C22 1 27 2 26 5.5C25 7 20 6.5 18 6Z" stroke="#E10600" stroke-width="1.5" fill="none"/>
      </g>
    </svg>`;

  const SVG_ORNAMENT_PAIR = `
    <svg viewBox="0 0 88 92" width="84" height="88" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="btOrbGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stop-color="#E10600" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#E10600" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="52" cy="56" r="32" fill="url(#btOrbGlow)"/>
      <!-- Tall Gift Silhouette -->
      <rect x="46" y="42" width="28" height="36" rx="3" fill="rgba(16,16,20,0.88)" stroke="rgba(255,255,255,0.45)" stroke-width="1.4"/>
      <rect x="44" y="38" width="32" height="6" rx="2" fill="rgba(20,20,26,0.95)" stroke="rgba(255,255,255,0.6)" stroke-width="1.3"/>
      <line x1="60" y1="38" x2="60" y2="78" stroke="#E10600" stroke-width="2.4"/>
      <path d="M60 38C56 32 51 33 52 36.5C53 38 58 37.5 60 38ZM60 38C64 32 69 33 68 36.5C67 38 62 37.5 60 38Z" stroke="#FCD34D" stroke-width="1.4"/>
      <!-- Small Front Box -->
      <rect x="14" y="56" width="24" height="22" rx="2.5" fill="rgba(16,16,20,0.9)" stroke="rgba(255,255,255,0.4)" stroke-width="1.3"/>
      <line x1="26" y1="56" x2="26" y2="78" stroke="#FCD34D" stroke-width="2"/>
      <line x1="14" y1="67" x2="38" y2="67" stroke="#FCD34D" stroke-width="1.6"/>
    </svg>`;

  const SVG_DIYA = `
    <svg viewBox="0 0 84 74" width="76" height="66" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="btFlameGlow" cx="50%" cy="35%" r="50%">
          <stop offset="0%" stop-color="#F59E0B" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#F59E0B" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="42" cy="26" r="26" fill="url(#btFlameGlow)"/>
      <path d="M42 12C46 20 49 25 46.5 31C45 34.5 39 34.5 37.5 31C35 25 38 20 42 12Z" fill="#FBBF24" stroke="#FEF08A" stroke-width="1"/>
      <path d="M16 40C20 53 30 60 42 60C54 60 64 53 68 40C59 44 50 45 42 45C34 45 25 44 16 40Z" fill="rgba(24,20,16,0.92)" stroke="#F59E0B" stroke-width="1.6"/>
      <ellipse cx="42" cy="40" rx="26" ry="4.5" stroke="#FCD34D" stroke-width="1.2" fill="rgba(245,158,11,0.12)"/>
    </svg>`;

  const SVG_NEWYEAR = `
    <svg viewBox="0 0 88 80" width="80" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="44" cy="40" r="28" stroke="rgba(250,204,21,0.28)" stroke-width="1" stroke-dasharray="3 4"/>
      <path d="M44 10L47 37L74 40L47 43L44 70L41 43L14 40L41 37L44 10Z" fill="rgba(253,224,71,0.85)"/>
      <circle cx="22" cy="22" r="2" fill="#FFFFFF"/>
      <circle cx="68" cy="20" r="2.2" fill="#FACC15"/>
      <circle cx="66" cy="62" r="1.8" fill="#FFFFFF"/>
    </svg>`;

  const SVG_HOLI = `
    <svg viewBox="0 0 88 80" width="80" height="72" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="34" cy="44" r="18" fill="rgba(236,72,153,0.22)" stroke="#EC4899" stroke-width="1.2"/>
      <circle cx="52" cy="36" r="15" fill="rgba(59,130,246,0.22)" stroke="#3B82F6" stroke-width="1.2"/>
      <circle cx="48" cy="54" r="10" fill="rgba(250,204,21,0.22)" stroke="#FACC15" stroke-width="1.2"/>
    </svg>`;

  const SVG_REPUBLIC = `
    <svg viewBox="0 0 92 72" width="84" height="66" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="12" y="16" width="68" height="40" rx="6" fill="rgba(15,15,20,0.85)" stroke="rgba(255,255,255,0.22)" stroke-width="1.2"/>
      <rect x="18" y="22" width="56" height="6" rx="3" fill="#FF9933" opacity="0.9"/>
      <rect x="18" y="33" width="56" height="6" rx="3" fill="#FFFFFF" opacity="0.92"/>
      <rect x="18" y="44" width="56" height="6" rx="3" fill="#138808" opacity="0.9"/>
      <circle cx="46" cy="36" r="3" stroke="#1D4ED8" stroke-width="1.2"/>
    </svg>`;

  function buildChristmasFairyGarland(count) {
    const bulbs = [];
    const colors = ["#FDE68A", "#FFFFFF", "#E10600", "#FDE68A"];
    for (let i = 0; i < count; i++) {
      const x = ((i + 0.5) / count) * 100;
      const y = i % 2 === 0 ? 7 : 12;
      const c = colors[i % colors.length];
      const delay = (i * 0.25).toFixed(2);
      bulbs.push(`
        <div style="position:absolute;left:${x.toFixed(1)}%;top:${y}px;width:5px;height:5px;border-radius:50%;background:${c};box-shadow:0 0 10px 2px ${c};opacity:0.75;animation:btFestiveTwinkle 2.4s ease-in-out ${delay}s infinite;"></div>
      `);
    }
    return `
      <div style="position:absolute;top:0;left:0;right:0;height:24px;border-top:1px solid rgba(255,255,255,0.14);background:linear-gradient(180deg,rgba(225,6,0,0.09) 0%,transparent 100%);">
        ${bulbs.join("")}
      </div>`;
  }

  const THEME_PRESETS = {
    christmas: {
      id: "christmas",
      name: "Winter Frost & Gifts",
      badge: "Holiday Edition",
      description: "Layered crystalline snowfall, subtle warm fairy lights & frosted vector pine/gift art.",
      defaultGreeting: "SEASON'S GREETINGS  •  WINTER STUDIO & GIFT EDITION",
      particleType: "snow",
      particleColors: ["#FFFFFF", "#E2E8F0", "#CBD5E1"],
      cornerLeftHtml: SVG_PINE_GIFT,
      cornerRightHtml: SVG_ORNAMENT_PAIR,
      cardIconSvg: SVG_PINE_GIFT,
      topAura: "linear-gradient(180deg, rgba(225,6,0,0.08) 0%, rgba(148,163,184,0.03) 70px, transparent 150px)",
      topGarland: true,
    },
    newyear: {
      id: "newyear",
      name: "Midnight Gold Sparkle",
      badge: "New Year Edition",
      description: "Soft champagne bokeh orbs, metallic 4-point starlight & minimalist celebration aura.",
      defaultGreeting: "HAPPY NEW YEAR  •  ENGINEERED FOR SHOWROOM GLOSS",
      particleType: "starburst",
      particleColors: ["#FDE68A", "#F59E0B", "#FFFFFF"],
      cornerLeftHtml: SVG_NEWYEAR,
      cornerRightHtml: SVG_NEWYEAR,
      cardIconSvg: SVG_NEWYEAR,
      topAura: "linear-gradient(180deg, rgba(250,204,21,0.09) 0%, transparent 140px)",
      topGarland: false,
    },
    diwali: {
      id: "diwali",
      name: "Royal Brass & Warm Glow",
      badge: "Diwali Edition",
      description: "Warm golden ember motes & bespoke vector brass diya art along lower margins.",
      defaultGreeting: "FESTIVAL OF LIGHTS  •  BIGtoy AUTOCARE CELEBRATION",
      particleType: "bokeh",
      particleColors: ["#FBBF24", "#F59E0B", "#FEF08A"],
      cornerLeftHtml: SVG_DIYA,
      cornerRightHtml: SVG_DIYA,
      cardIconSvg: SVG_DIYA,
      topAura: "linear-gradient(180deg, rgba(245,158,11,0.10) 0%, transparent 150px)",
      topGarland: false,
    },
    holi: {
      id: "holi",
      name: "Studio Pigment Mist",
      badge: "Holi Edition",
      description: "Out-of-focus magenta, cobalt & gold studio mist bokeh matching BIGtoy Foam hues.",
      defaultGreeting: "CELEBRATE IN COLOR  •  PINK & BLUE SNOW FOAM EDITION",
      particleType: "bokeh",
      particleColors: ["#EC4899", "#3B82F6", "#FACC15", "#A855F7"],
      cornerLeftHtml: SVG_HOLI,
      cornerRightHtml: SVG_HOLI,
      cardIconSvg: SVG_HOLI,
      topAura: "linear-gradient(180deg, rgba(236,72,153,0.08) 0%, rgba(59,130,246,0.04) 70px, transparent 150px)",
      topGarland: false,
    },
    republic: {
      id: "republic",
      name: "Sovereign Tricolor",
      badge: "Made in India",
      description: "Refined tricolor hairline top trim, gentle light motes & studio India crest.",
      defaultGreeting: "PROUDLY FORMULATED IN INDIA  •  BIGtoy AUTOCARE",
      particleType: "bokeh",
      particleColors: ["#FF9933", "#FFFFFF", "#138808"],
      cornerLeftHtml: SVG_REPUBLIC,
      cornerRightHtml: "",
      cardIconSvg: SVG_REPUBLIC,
      topAura: "linear-gradient(90deg, rgba(255,153,51,0.45) 0%, rgba(255,255,255,0.45) 50%, rgba(19,136,8,0.45) 100%)",
      topHairline: true,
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

  function ensureStyles() {
    if (document.getElementById("bt-festive-style")) return;
    const style = document.createElement("style");
    style.id = "bt-festive-style";
    style.textContent = `
      @keyframes btFestiveFall {
        0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
        12% { opacity: var(--bt-op, 0.72); }
        88% { opacity: var(--bt-op, 0.72); }
        100% { transform: translate3d(var(--bt-drift, 28px), 108vh, 0) rotate(180deg); opacity: 0; }
      }
      @keyframes btFestiveFloatSlow {
        0%, 100% { transform: translate3d(0, 0, 0); }
        50% { transform: translate3d(0, -5px, 0); }
      }
      @keyframes btFestiveTwinkle {
        0%, 100% { opacity: 0.35; transform: scale(0.88); }
        50% { opacity: 0.95; transform: scale(1.12); }
      }
      @media (prefers-reduced-motion: reduce) {
        .bt-festive-particle, .bt-festive-corner { animation: none !important; }
      }
      @media (max-width: 767px) {
        #bt-festive-corner-left, #bt-festive-corner-right {
          opacity: 0.65 !important;
          transform: scale(0.68);
          transform-origin: bottom;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function clearThemeLayer() {
    const existing = document.getElementById("bigtoy-festive-layer");
    if (existing) existing.remove();
    const banner = document.getElementById("bigtoy-festive-greeting");
    if (banner) banner.remove();
  }

  function renderThemeInto(targetContainer, cfgOverride, isMiniPreview) {
    const cfg = cfgOverride || getThemeConfig();
    if (!cfg || !cfg.enabled || !THEME_PRESETS[cfg.preset]) {
      return;
    }

    ensureStyles();
    const preset = THEME_PRESETS[cfg.preset];
    const counts = { subtle: 16, medium: 28, festive: 44 };
    const particleCount = isMiniPreview ? 16 : (counts[cfg.intensity] || 28);

    const layer = document.createElement("div");
    layer.id = isMiniPreview ? "bt-festive-preview-layer" : "bigtoy-festive-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = isMiniPreview
      ? "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;"
      : "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:38;";

    // Subtle luxury top ambient aura
    if (preset.topAura) {
      const aura = document.createElement("div");
      aura.style.cssText = preset.topHairline
        ? `position:absolute;top:0;left:0;right:0;height:2px;background:${preset.topAura};`
        : `position:absolute;top:0;left:0;right:0;height:150px;background:${preset.topAura};`;
      layer.appendChild(aura);
    }

    // Layered depth snowfall / luminous bokeh / vector starlight particles
    if (cfg.showParticles !== false) {
      for (let i = 0; i < particleCount; i++) {
        const p = document.createElement("span");
        p.className = "bt-festive-particle";
        const color = preset.particleColors[i % preset.particleColors.length];
        const left = ((i * 37) % 97) + 1.5;
        const isForeground = i % 4 === 0;
        const dur = isMiniPreview
          ? 5.5 + (i % 4)
          : isForeground
          ? 8.5 + (i % 5)
          : 12 + (i % 7);
        const delay = -((i * 1.45) % dur);
        const drift = ((i % 2 === 0 ? 1 : -1) * (14 + (i % 24))) + "px";
        const op = (isForeground ? 0.55 + (i % 3) * 0.1 : 0.25 + (i % 4) * 0.08).toFixed(2);

        if (preset.particleType === "snow") {
          if (i % 3 === 0) {
            const size = isForeground ? 14 : 10;
            p.innerHTML = SVG_SNOWFLAKE;
            p.style.cssText = `position:absolute;top:-8%;left:${left}%;font-size:${size}px;color:${color};--bt-drift:${drift};--bt-op:${op};opacity:0;filter:drop-shadow(0 0 6px rgba(255,255,255,0.4));animation:btFestiveFall ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
          } else {
            const dotSize = isForeground ? 5 : 3;
            p.style.cssText = `position:absolute;top:-8%;left:${left}%;width:${dotSize}px;height:${dotSize}px;border-radius:50%;background:${color};box-shadow:0 0 ${dotSize * 2}px ${color};filter:blur(${isForeground ? "0px" : "0.6px"});--bt-drift:${drift};--bt-op:${op};opacity:0;animation:btFestiveFall ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
          }
        } else if (preset.particleType === "starburst") {
          const size = i % 2 === 0 ? 11 : 7;
          p.innerHTML = i % 2 === 0 ? SVG_STARBURST : SVG_SPARK;
          p.style.cssText = `position:absolute;top:-8%;left:${left}%;font-size:${size}px;color:${color};--bt-drift:${drift};--bt-op:${op};opacity:0;filter:drop-shadow(0 0 6px ${color});animation:btFestiveFall ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
        } else {
          const orb = isForeground ? 8 : 5;
          p.style.cssText = `position:absolute;top:-8%;left:${left}%;width:${orb}px;height:${orb}px;border-radius:50%;background:${color};box-shadow:0 0 ${orb * 2}px ${color};filter:blur(${isForeground ? "0.4px" : "1px"});--bt-drift:${drift};--bt-op:${op};opacity:0;animation:btFestiveFall ${dur}s linear ${delay}s infinite;will-change:transform,opacity;`;
        }
        layer.appendChild(p);
      }
    }

    // Minimalist Luxury Vector Decorations (micro fairy wire & corner line-art)
    if (cfg.showDecorations !== false) {
      if (preset.topGarland) {
        const garland = document.createElement("div");
        garland.innerHTML = buildChristmasFairyGarland(isMiniPreview ? 10 : 20);
        layer.appendChild(garland);
      }

      if (preset.cornerLeftHtml) {
        const leftCorner = document.createElement("div");
        leftCorner.id = isMiniPreview ? "" : "bt-festive-corner-left";
        leftCorner.className = "bt-festive-corner";
        leftCorner.style.cssText = isMiniPreview
          ? "position:absolute;bottom:6px;left:8px;opacity:0.9;transform:scale(0.66);transform-origin:bottom left;"
          : "position:fixed;bottom:14px;left:16px;opacity:0.88;pointer-events:none;animation:btFestiveFloatSlow 5s ease-in-out infinite;";
        leftCorner.innerHTML = preset.cornerLeftHtml;
        layer.appendChild(leftCorner);
      }

      if (preset.cornerRightHtml) {
        const rightCorner = document.createElement("div");
        rightCorner.id = isMiniPreview ? "" : "bt-festive-corner-right";
        rightCorner.className = "bt-festive-corner";
        rightCorner.style.cssText = isMiniPreview
          ? "position:absolute;bottom:6px;right:8px;opacity:0.9;transform:scale(0.66);transform-origin:bottom right;"
          : "position:fixed;bottom:14px;right:16px;opacity:0.88;pointer-events:none;animation:btFestiveFloatSlow 5.4s ease-in-out infinite 0.8s;";
        rightCorner.innerHTML = preset.cornerRightHtml;
        layer.appendChild(rightCorner);
      }
    }

    targetContainer.appendChild(layer);

    // Subtle luxury typographic announcement override on homepage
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
