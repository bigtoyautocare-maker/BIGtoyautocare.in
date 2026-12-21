(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const THEME_STORAGE_KEY = "bigtoy_festive_theme";

  const THEME_PRESETS = {
    christmas: {
      id: "christmas",
      name: "Christmas Winter Wonderland",
      badge: "Merry Christmas",
      description:
        "Full-bleed starry midnight winter scenery with glowing Christmas trees, Santa sleigh across the moon, snowman, red & gold gifts, frosted glass sections & snowfall.",
      defaultGreeting: "🎄 MERRY CHRISTMAS FROM BIGtoy AUTOCARE  •  WINTER WONDERLAND EDITION",
      bgImage: "/uploads/themes/christmas-bg.jpg",
      mobileBgImage: "/uploads/themes/christmas-mobile-bg.jpg",
      bgFallback: "linear-gradient(180deg, #060d20 0%, #0b1633 60%, #101f44 100%)",
      glassSurface: "rgba(9, 16, 36, 0.56)",
      glassCard: "rgba(12, 21, 46, 0.72)",
      mobileGlassSurface: "rgba(9, 16, 36, 0.26)",
      mobileGlassCard: "rgba(12, 21, 46, 0.54)",
      glassBorder: "rgba(255, 255, 255, 0.16)",
      hoverBorder: "rgba(252, 211, 77, 0.65)",
      hoverGlow: "0 14px 36px -8px rgba(225, 6, 0, 0.28), 0 0 22px rgba(252, 211, 77, 0.15)",
      accentTint: "rgba(252, 211, 77, 0.15)",
      particles: ["❄", "❅", "❆", "•"],
      particleColors: ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#F8FAFC"],
    },
    newyear: {
      id: "newyear",
      name: "Midnight Gold Fireworks",
      badge: "Happy New Year",
      description:
        "Scenic obsidian night sky with champagne-gold fireworks, warm mist horizon, frosted glass cards & golden starlight drift.",
      defaultGreeting: "✨ HAPPY NEW YEAR FROM BIGtoy AUTOCARE  •  GOLD STUDIO EDITION",
      bgImage: "/uploads/themes/newyear-bg.jpg",
      mobileBgImage: "/uploads/themes/newyear-mobile-bg.jpg",
      bgFallback: "linear-gradient(180deg, #060812 0%, #111524 65%, #1c1912 100%)",
      glassSurface: "rgba(10, 12, 22, 0.58)",
      glassCard: "rgba(16, 18, 30, 0.74)",
      mobileGlassSurface: "rgba(10, 12, 22, 0.28)",
      mobileGlassCard: "rgba(16, 18, 30, 0.56)",
      glassBorder: "rgba(250, 204, 21, 0.20)",
      hoverBorder: "rgba(250, 204, 21, 0.68)",
      hoverGlow: "0 14px 36px -8px rgba(212, 175, 55, 0.28)",
      accentTint: "rgba(250, 204, 21, 0.14)",
      particles: ["✨", "✦", "★", "•"],
      particleColors: ["#FDE68A", "#FACC15", "#FFFFFF", "#F59E0B"],
    },
    diwali: {
      id: "diwali",
      name: "Diwali Royal Diyas & Lanterns",
      badge: "Happy Diwali",
      description:
        "Scenic royal indigo night backdrop with glowing brass diyas, warm golden lanterns, frosted cards & amber sparks.",
      defaultGreeting: "🪔 HAPPY DIWALI FROM BIGtoy AUTOCARE  •  FESTIVAL OF LIGHTS",
      bgImage: "/uploads/themes/diwali-bg.jpg",
      mobileBgImage: "/uploads/themes/diwali-mobile-bg.jpg",
      bgFallback: "linear-gradient(180deg, #080710 0%, #151026 65%, #24160e 100%)",
      glassSurface: "rgba(13, 11, 24, 0.58)",
      glassCard: "rgba(20, 16, 34, 0.74)",
      mobileGlassSurface: "rgba(13, 11, 24, 0.28)",
      mobileGlassCard: "rgba(20, 16, 34, 0.56)",
      glassBorder: "rgba(245, 158, 11, 0.22)",
      hoverBorder: "rgba(251, 191, 36, 0.7)",
      hoverGlow: "0 14px 36px -8px rgba(245, 158, 11, 0.28)",
      accentTint: "rgba(245, 158, 11, 0.15)",
      particles: ["✨", "•", "✦", "🔸"],
      particleColors: ["#FBBF24", "#F59E0B", "#FB923C", "#FEF08A"],
    },
    holi: {
      id: "holi",
      name: "Holi Color Foam Studio",
      badge: "Happy Holi",
      description:
        "Vibrant Pink, Blue & Gold ambient gradient backdrop inspired by BIGtoy Snow Foam with frosted cards & color mist.",
      defaultGreeting: "🎨 HAPPY HOLI FROM BIGtoy AUTOCARE  •  PINK & BLUE SNOW FOAM STUDIO",
      bgImage: "",
      bgFallback:
        "radial-gradient(circle at 15% 25%, rgba(236,72,153,0.28), transparent 45%), radial-gradient(circle at 85% 30%, rgba(59,130,246,0.28), transparent 45%), radial-gradient(circle at 50% 85%, rgba(168,85,247,0.24), transparent 50%), linear-gradient(180deg, #090612 0%, #0d0a1c 100%)",
      glassSurface: "rgba(13, 10, 24, 0.55)",
      glassCard: "rgba(18, 15, 32, 0.74)",
      glassBorder: "rgba(236, 72, 153, 0.24)",
      hoverBorder: "rgba(59, 130, 246, 0.65)",
      hoverGlow: "0 14px 34px -8px rgba(236, 72, 153, 0.25), 0 0 24px rgba(59, 130, 246, 0.2)",
      accentTint: "rgba(236, 72, 153, 0.16)",
      particles: ["•", "✦", "●"],
      particleColors: ["#EC4899", "#3B82F6", "#FACC15", "#A855F7", "#22C55E"],
    },
    republic: {
      id: "republic",
      name: "India Tricolor Heritage",
      badge: "Made in India",
      description:
        "Saffron, White & Emerald atmospheric studio lighting backdrop with frosted surfaces & silver motes.",
      defaultGreeting: "🇮🇳 PROUDLY FORMULATED IN INDIA  •  BIGtoy AUTOCARE",
      bgImage: "",
      bgFallback:
        "radial-gradient(circle at 18% 20%, rgba(255,153,51,0.20), transparent 45%), radial-gradient(circle at 82% 80%, rgba(19,136,8,0.22), transparent 48%), linear-gradient(180deg, #070a12 0%, #0c111d 100%)",
      glassSurface: "rgba(10, 14, 24, 0.58)",
      glassCard: "rgba(15, 20, 34, 0.74)",
      glassBorder: "rgba(255, 255, 255, 0.18)",
      hoverBorder: "rgba(255, 153, 51, 0.65)",
      hoverGlow: "0 14px 34px -8px rgba(255, 153, 51, 0.22)",
      accentTint: "rgba(255, 153, 51, 0.14)",
      particles: ["•", "✦", "★"],
      particleColors: ["#FF9933", "#FFFFFF", "#138808"],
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
      @keyframes btScenicSnowFall {
        0% { transform: translate3d(0, -10vh, 0) rotate(0deg); opacity: 0; }
        10% { opacity: var(--bt-op, 0.78); }
        90% { opacity: var(--bt-op, 0.78); }
        100% { transform: translate3d(var(--bt-drift, 28px), 108vh, 0) rotate(360deg); opacity: 0; }
      }
      @media (prefers-reduced-motion: reduce) {
        .bt-festive-particle { animation: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function clearThemeLayer() {
    ["bigtoy-festive-bg", "bigtoy-festive-layer", "bt-festive-brand-vars", "bigtoy-festive-greeting"].forEach(
      (id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      }
    );
  }

  function getBackdropCss(preset, dimOpacity, preferMobile) {
    const dim = dimOpacity != null ? dimOpacity : 0.36;
    const imgUrl = preferMobile && preset.mobileBgImage ? preset.mobileBgImage : preset.bgImage;
    if (imgUrl) {
      return `linear-gradient(180deg, rgba(5,9,20,${dim}) 0%, rgba(5,9,20,${(dim * 0.68).toFixed(2)}) 50%, rgba(5,9,20,${(dim + 0.12).toFixed(2)}) 100%), url('${imgUrl}')`;
    }
    return preset.bgFallback;
  }

  function injectScenicFrostedCSS(preset, showBackdrop) {
    let varsEl = document.getElementById("bt-festive-brand-vars");
    if (!varsEl) {
      varsEl = document.createElement("style");
      varsEl.id = "bt-festive-brand-vars";
      document.head.appendChild(varsEl);
    }

    const desktopBg = getBackdropCss(preset, 0.42, false);
    const mobileBg = getBackdropCss(preset, 0.30, true);
    const mobSurface = preset.mobileGlassSurface || "rgba(10, 14, 28, 0.32)";
    const mobCard = preset.mobileGlassCard || "rgba(14, 20, 38, 0.58)";

    varsEl.textContent = showBackdrop
      ? `
      html, body, .bg-dark-surface, .min-h-screen {
        background-color: transparent !important;
      }
      body > div, body > header, body > main, body > footer, body > section:not(#hero) {
        position: relative;
        z-index: 2;
      }
      #hero {
        position: relative;
        z-index: 3;
      }
      #bigtoy-festive-bg {
        position: fixed;
        inset: 0;
        top: 0;
        left: 0;
        width: 100%;
        height: 100vh;
        height: 100lvh;
        min-height: 100vh;
        z-index: 0;
        pointer-events: none;
        background-color: #060c1d;
        background-image: ${desktopBg};
        background-size: cover;
        background-position: center bottom;
        background-repeat: no-repeat;
        transform: translate3d(0, 0, 0);
        -webkit-transform: translate3d(0, 0, 0);
      }
      .bg-dark-surface-container-low,
      .bg-dark-surface-container-lowest,
      footer#footer {
        background-color: ${preset.glassSurface} !important;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border-color: ${preset.glassBorder} !important;
      }
      section:not(#hero) h1,
      section:not(#hero) h2,
      section:not(#hero) h3 {
        text-shadow: 0 2px 12px rgba(5, 9, 20, 0.72);
      }
      .bg-dark-surface-container,
      .showcase-card,
      header.sticky {
        background-color: ${preset.glassCard} !important;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border-color: ${preset.glassBorder} !important;
      }
      .showcase-card:hover,
      .tilt-card:hover {
        border-color: ${preset.hoverBorder} !important;
        box-shadow: ${preset.hoverGlow} !important;
      }
      .top-announcement {
        background: rgba(6, 12, 28, 0.78) !important;
        border-bottom: 1px solid ${preset.glassBorder} !important;
      }
      .top-nav {
        background: rgba(8, 15, 34, 0.62) !important;
        border-color: ${preset.glassBorder} !important;
      }
      @media (max-width: 767px) {
        #bigtoy-festive-bg {
          background-image: ${mobileBg} !important;
          background-position: center center !important;
          background-size: cover !important;
        }
        .bg-dark-surface-container-low,
        .bg-dark-surface-container-lowest,
        footer#footer {
          background-color: ${mobSurface} !important;
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
        }
        .bg-dark-surface-container,
        .showcase-card {
          background-color: ${mobCard} !important;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
      }
    `
      : `
      .showcase-card:hover, .tilt-card:hover {
        border-color: ${preset.hoverBorder} !important;
        box-shadow: ${preset.hoverGlow} !important;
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
    const showBackdrop = cfg.showDecorations !== false;

    if (!isMiniPreview) {
      injectScenicFrostedCSS(preset, showBackdrop);

      // Fixed Scenic Wallpaper Backdrop behind frosted sections
      if (showBackdrop) {
        const bgEl = document.createElement("div");
        bgEl.id = "bigtoy-festive-bg";
        bgEl.setAttribute("aria-hidden", "true");
        document.body.insertBefore(bgEl, document.body.firstChild);
      }
    } else if (showBackdrop) {
      targetContainer.style.backgroundImage = getBackdropCss(preset, 0.25);
      targetContainer.style.backgroundSize = "cover";
      targetContainer.style.backgroundPosition = "center bottom";
    }

    // Falling Snow / Sparkle Particles Layer
    const counts = { subtle: 18, medium: 30, festive: 48 };
    const particleCount = isMiniPreview ? 18 : (counts[cfg.intensity] || 30);

    const layer = document.createElement("div");
    layer.id = isMiniPreview ? "bt-festive-preview-layer" : "bigtoy-festive-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = isMiniPreview
      ? "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;"
      : "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:38;";

    if (cfg.showParticles !== false) {
      for (let i = 0; i < particleCount; i++) {
        const p = document.createElement("span");
        p.className = "bt-festive-particle";
        const char = preset.particles[i % preset.particles.length];
        const color = preset.particleColors[i % preset.particleColors.length];
        const left = ((i * 37) % 97) + 1.5;
        const size = char === "•" ? 6 + (i % 6) : 11 + (i % 11);
        const dur = isMiniPreview ? 5.5 + (i % 4) : 8 + (i % 7);
        const delay = -((i * 1.35) % dur);
        const drift = ((i % 2 === 0 ? 1 : -1) * (14 + (i % 24))) + "px";
        const op = (0.45 + (i % 4) * 0.12).toFixed(2);

        p.textContent = char;
        p.style.cssText = `
          position:absolute;
          top:-8%;
          left:${left}%;
          font-size:${size}px;
          color:${color};
          --bt-drift:${drift};
          --bt-op:${op};
          user-select:none;
          text-shadow:0 0 8px rgba(255,255,255,0.4);
          animation:btScenicSnowFall ${dur}s linear ${delay}s infinite;
          will-change:transform,opacity;
        `;
        layer.appendChild(p);
      }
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
    getBackdropCss,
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
