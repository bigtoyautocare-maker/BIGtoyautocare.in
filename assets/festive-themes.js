(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const THEME_STORAGE_KEY = "bigtoy_festive_theme";

  const THEME_PRESETS = {
    christmas: {
      id: "christmas",
      name: "Christmas Snow & Gifts",
      badge: "Merry Christmas",
      defaultGreeting: "🎄 Merry Christmas from BIGtoy Autocare • Holiday Snow & Gift Edition",
      particles: ["❄", "❅", "❆", "•"],
      particleColors: ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#F8FAFC"],
      cornerLeftHtml: `
        <div style="display:flex;align-items:flex-end;gap:6px;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">
          <span style="font-size:44px;line-height:1;">🎄</span>
          <span style="font-size:24px;line-height:1;animation:btFestiveBob 3.2s ease-in-out infinite;">🎁</span>
        </div>`,
      cornerRightHtml: `
        <div style="display:flex;align-items:flex-end;gap:6px;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">
          <span style="font-size:22px;line-height:1;animation:btFestiveBob 2.8s ease-in-out infinite 0.4s;">🎁</span>
          <span style="font-size:32px;line-height:1;">🎅</span>
        </div>`,
      floatingIcons: ["🎁", "🎄", "⭐", "🔔"],
      accentGlow: "rgba(225, 6, 0, 0.25)",
      topGarland: true,
    },
    newyear: {
      id: "newyear",
      name: "New Year Sparkle & Gold",
      badge: "Happy New Year",
      defaultGreeting: "✨ Happy New Year from BIGtoy Autocare • Shine All Year Long",
      particles: ["✨", "✦", "•", "★"],
      particleColors: ["#FACC15", "#FEF08A", "#FFFFFF", "#F59E0B"],
      cornerLeftHtml: `<div style="font-size:38px;line-height:1;filter:drop-shadow(0 6px 14px rgba(0,0,0,0.6));">🎆</div>`,
      cornerRightHtml: `<div style="font-size:34px;line-height:1;animation:btFestiveBob 3s ease-in-out infinite;">🥂</div>`,
      floatingIcons: ["✨", "🎆", "🎉", "⭐"],
      accentGlow: "rgba(250, 204, 21, 0.2)",
      topGarland: false,
    },
    diwali: {
      id: "diwali",
      name: "Diwali Lights & Diyas",
      badge: "Happy Diwali",
      defaultGreeting: "🪔 Happy Diwali from BIGtoy Autocare • Festive Shine & Celebration",
      particles: ["✨", "•", "✦", "🔸"],
      particleColors: ["#FBBF24", "#F59E0B", "#FB923C", "#FEF08A"],
      cornerLeftHtml: `<div style="font-size:36px;line-height:1;animation:btFestiveBob 3.1s ease-in-out infinite;">🪔</div>`,
      cornerRightHtml: `<div style="font-size:36px;line-height:1;animation:btFestiveBob 3.1s ease-in-out infinite 0.5s;">🪔</div>`,
      floatingIcons: ["🪔", "✨", "🎆", "🌟"],
      accentGlow: "rgba(245, 158, 11, 0.25)",
      topGarland: false,
    },
    holi: {
      id: "holi",
      name: "Holi Color Foam Splash",
      badge: "Happy Holi",
      defaultGreeting: "🎨 Happy Holi from BIGtoy Autocare • Celebrate with Pink & Blue Snow Foam!",
      particles: ["•", "✦", "❋", "●"],
      particleColors: ["#EC4899", "#3B82F6", "#FACC15", "#A855F7", "#22C55E"],
      cornerLeftHtml: `<div style="font-size:34px;line-height:1;">🎨</div>`,
      cornerRightHtml: `<div style="font-size:32px;line-height:1;animation:btFestiveBob 3s ease-in-out infinite;">💦</div>`,
      floatingIcons: ["🎨", "✨", "💜", "💙"],
      accentGlow: "rgba(236, 72, 153, 0.22)",
      topGarland: false,
    },
    republic: {
      id: "republic",
      name: "India Tricolor Pride",
      badge: "Made in India",
      defaultGreeting: "🇮🇳 Proudly Formulated in India • BIGtoy Autocare",
      particles: ["•", "✦", "★"],
      particleColors: ["#FF9933", "#FFFFFF", "#138808"],
      cornerLeftHtml: `<div style="font-size:32px;line-height:1;">🇮🇳</div>`,
      cornerRightHtml: `<div style="font-size:28px;line-height:1;">✨</div>`,
      floatingIcons: ["🇮🇳", "✨"],
      accentGlow: "rgba(255, 153, 51, 0.18)",
      topGarland: false,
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
        10% { opacity: var(--bt-op, 0.85); }
        90% { opacity: var(--bt-op, 0.85); }
        100% { transform: translate3d(var(--bt-drift, 24px), 108vh, 0) rotate(360deg); opacity: 0; }
      }
      @keyframes btFestiveBob {
        0%, 100% { transform: translate3d(0, 0, 0) rotate(-2deg); }
        50% { transform: translate3d(0, -6px, 0) rotate(2deg); }
      }
      @keyframes btFestiveTwinkle {
        0%, 100% { opacity: 0.7; transform: scale(0.95); }
        50% { opacity: 1; transform: scale(1.08); }
      }
      @media (prefers-reduced-motion: reduce) {
        .bt-festive-particle, .bt-festive-floater { animation: none !important; }
      }
      @media (max-width: 639px) {
        #bt-festive-corner-left, #bt-festive-corner-right { transform: scale(0.76); transform-origin: bottom; }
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
    const counts = { subtle: 14, medium: 26, festive: 42 };
    const particleCount = isMiniPreview ? 14 : (counts[cfg.intensity] || 26);

    const layer = document.createElement("div");
    layer.id = isMiniPreview ? "bt-festive-preview-layer" : "bigtoy-festive-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = isMiniPreview
      ? "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;"
      : "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:38;";

    // Falling Snow / Festive Particles
    if (cfg.showParticles !== false) {
      for (let i = 0; i < particleCount; i++) {
        const p = document.createElement("span");
        p.className = "bt-festive-particle";
        const char = preset.particles[i % preset.particles.length];
        const color = preset.particleColors[i % preset.particleColors.length];
        const left = ((i * 37) % 98) + 1;
        const size = char === "•" ? 8 + (i % 7) : 11 + (i % 12);
        const dur = isMiniPreview ? 4.5 + (i % 4) : 7 + (i % 7);
        const delay = -((i * 1.3) % dur);
        const drift = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 26))) + "px";
        const op = (0.45 + ((i % 5) * 0.11)).toFixed(2);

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
          text-shadow:0 0 8px ${preset.accentGlow};
          animation:btFestiveFall ${dur}s linear ${delay}s infinite;
          will-change:transform,opacity;
        `;
        layer.appendChild(p);
      }
    }

    // Decorations: Christmas Tree, Small Gifts & Corner Vibe
    if (cfg.showDecorations !== false) {
      if (preset.topGarland) {
        const topBar = document.createElement("div");
        topBar.style.cssText =
          "position:absolute;top:0;left:0;right:0;height:28px;display:flex;justify-content:space-around;align-items:center;opacity:0.85;font-size:14px;";
        const strand = isMiniPreview ? 8 : 16;
        for (let k = 0; k < strand; k++) {
          const dot = document.createElement("span");
          dot.textContent = k % 3 === 0 ? "🎄" : k % 3 === 1 ? "🎁" : "✨";
          dot.style.cssText = `animation:btFestiveTwinkle ${1.8 + (k % 3) * 0.5}s ease-in-out ${k * 0.2}s infinite;`;
          topBar.appendChild(dot);
        }
        layer.appendChild(topBar);
      }

      // Floating scattered small gifts / icons along left/right margins (never over center text!)
      const spots = [
        { top: "24%", left: "14px" },
        { top: "48%", right: "16px" },
        { top: "70%", left: "18px" },
        { top: "34%", right: "22px" },
      ];
      spots.forEach((pos, idx) => {
        const floater = document.createElement("span");
        floater.className = "bt-festive-floater";
        floater.textContent = preset.floatingIcons[idx % preset.floatingIcons.length];
        floater.style.cssText = `
          position:absolute;
          ${pos.top ? "top:" + pos.top + ";" : ""}
          ${pos.left ? "left:" + pos.left + ";" : ""}
          ${pos.right ? "right:" + pos.right + ";" : ""}
          font-size:${isMiniPreview ? 16 : 22}px;
          opacity:0.78;
          filter:drop-shadow(0 4px 10px rgba(0,0,0,0.65));
          animation:btFestiveBob ${3 + idx * 0.4}s ease-in-out ${idx * 0.3}s infinite;
        `;
        layer.appendChild(floater);
      });

      // Corner Anchor Decorations (Bottom Left Tree+Gift, Bottom Right Santa/Gift)
      const leftCorner = document.createElement("div");
      leftCorner.id = isMiniPreview ? "" : "bt-festive-corner-left";
      leftCorner.style.cssText = isMiniPreview
        ? "position:absolute;bottom:8px;left:10px;opacity:0.95;transform:scale(0.8);transform-origin:bottom left;"
        : "position:fixed;bottom:14px;left:14px;opacity:0.92;pointer-events:none;";
      leftCorner.innerHTML = preset.cornerLeftHtml;
      layer.appendChild(leftCorner);

      const rightCorner = document.createElement("div");
      rightCorner.id = isMiniPreview ? "" : "bt-festive-corner-right";
      rightCorner.style.cssText = isMiniPreview
        ? "position:absolute;bottom:8px;right:10px;opacity:0.95;transform:scale(0.8);transform-origin:bottom right;"
        : "position:fixed;bottom:14px;right:14px;opacity:0.92;pointer-events:none;";
      rightCorner.innerHTML = preset.cornerRightHtml;
      layer.appendChild(rightCorner);
    }

    targetContainer.appendChild(layer);

    // Optional Festive Greeting Badge / Strip
    if (!isMiniPreview && cfg.showGreeting !== false) {
      const greeting = cfg.greetingText && cfg.greetingText.trim()
        ? cfg.greetingText.trim()
        : preset.defaultGreeting;
      const annEl = document.querySelector(".top-announcement p");
      if (annEl) {
        if (!annEl.dataset.originalText) annEl.dataset.originalText = annEl.textContent;
        annEl.textContent = greeting;
      } else {
        const badge = document.createElement("div");
        badge.id = "bigtoy-festive-greeting";
        badge.style.cssText =
          "position:fixed;bottom:16px;left:50%;transform:translateX(-50%);z-index:39;pointer-events:none;padding:6px 14px;border-radius:999px;background:rgba(15,15,20,0.88);border:1px solid rgba(225,6,0,0.55);color:#fff;font-size:11px;font-weight:600;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis;box-shadow:0 8px 24px rgba(0,0,0,0.45);";
        badge.textContent = greeting;
        document.body.appendChild(badge);
      }
    }
  }

  function applyFestiveTheme() {
    clearThemeLayer();
    // Restore original announcement text if theme turned off
    const annEl = document.querySelector(".top-announcement p");
    const cfg = getThemeConfig();
    if (!cfg.enabled && annEl && annEl.dataset.originalText) {
      annEl.textContent = annEl.dataset.originalText;
    }

    // Do not render page-wide overlay on /admin/ control panel itself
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
