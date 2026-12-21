(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const THEME_STORAGE_KEY = "bigtoy_festive_theme";

  // Crisp full-color scalable SVG illustrations (consistent across Windows/Android/iOS)
  const SVG_TREE_AND_GIFTS = `
    <svg viewBox="0 0 120 115" width="112" height="106" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Tree Trunk -->
      <rect x="40" y="90" width="12" height="16" rx="2" fill="#78350F"/>
      <!-- Lush Pine Layers -->
      <polygon points="46,14 23,44 69,44" fill="#15803D" stroke="#22C55E" stroke-width="1.2"/>
      <polygon points="46,32 17,67 75,67" fill="#166534" stroke="#22C55E" stroke-width="1.2"/>
      <polygon points="46,52 10,92 82,92" fill="#14532D" stroke="#22C55E" stroke-width="1.2"/>
      <!-- Gold Star -->
      <polygon points="46,4 49,11 56,11 50,15 52,22 46,18 40,22 42,15 36,11 43,11" fill="#FACC15" stroke="#FEF08A" stroke-width="0.8"/>
      <!-- Ornaments -->
      <circle cx="38" cy="36" r="3.2" fill="#EF4444"/><circle cx="53" cy="39" r="3" fill="#FACC15"/>
      <circle cx="31" cy="59" r="3.5" fill="#FACC15"/><circle cx="48" cy="56" r="3.5" fill="#EF4444"/><circle cx="60" cy="61" r="3" fill="#38BDF8"/>
      <circle cx="24" cy="81" r="3.8" fill="#EF4444"/><circle cx="44" cy="78" r="3.5" fill="#FEF08A"/><circle cx="63" cy="83" r="3.8" fill="#EF4444"/>
      <!-- Gift Box 1 (Red & Gold) -->
      <g transform="translate(68,72)">
        <rect x="2" y="8" width="32" height="26" rx="3" fill="#DC2626" stroke="#FCA5A5" stroke-width="1"/>
        <rect x="0" y="4" width="36" height="7" rx="2" fill="#EF4444"/>
        <rect x="15" y="4" width="6" height="30" fill="#FACC15"/>
        <rect x="2" y="18" width="32" height="5" fill="#FACC15"/>
        <path d="M18 4C13 -1 7 1 9 4.5C11 6 16 5 18 4ZM18 4C23 -1 29 1 27 4.5C25 6 20 5 18 4Z" fill="#FACC15"/>
      </g>
      <!-- Gift Box 2 (Small Green & Red) -->
      <g transform="translate(6,82)">
        <rect x="1" y="5" width="22" height="19" rx="2.5" fill="#16A34A" stroke="#86EFAC" stroke-width="1"/>
        <rect x="0" y="2" width="24" height="5" rx="1.5" fill="#22C55E"/>
        <rect x="10" y="2" width="4" height="22" fill="#EF4444"/>
      </g>
    </svg>`;

  const SVG_SANTA_AND_GIFTS = `
    <svg viewBox="0 0 116 112" width="108" height="104" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- Small Gift Bag Beside Santa -->
      <g transform="translate(6,74)">
        <rect x="2" y="7" width="26" height="23" rx="3" fill="#2563EB" stroke="#93C5FD" stroke-width="1"/>
        <rect x="0" y="3" width="30" height="6" rx="2" fill="#3B82F6"/>
        <rect x="12" y="3" width="5" height="27" fill="#FACC15"/>
        <rect x="2" y="16" width="26" height="4" fill="#FACC15"/>
      </g>
      <!-- Santa Claus -->
      <g transform="translate(36,12)">
        <!-- Red Coat Body -->
        <path d="M18 48C10 52 6 66 8 88H62C64 66 60 52 52 48H18Z" fill="#DC2626"/>
        <!-- White Fur Trim & Belt -->
        <rect x="8" y="84" width="54" height="8" rx="4" fill="#F8FAFC"/>
        <rect x="10" y="68" width="50" height="7" fill="#111827"/>
        <rect x="30" y="66.5" width="10" height="10" rx="2" stroke="#FACC15" stroke-width="2.2" fill="none"/>
        <!-- Head & Face -->
        <circle cx="35" cy="34" r="14" fill="#FDBA74"/>
        <!-- Beard & Mustache -->
        <path d="M19 36C19 52 26 60 35 60C44 60 51 52 51 36C46 39 40 38 35 38C30 38 24 39 19 36Z" fill="#FFFFFF"/>
        <!-- Eyes & Rosy Nose -->
        <circle cx="30" cy="31" r="1.8" fill="#111827"/><circle cx="40" cy="31" r="1.8" fill="#111827"/>
        <circle cx="35" cy="35" r="2.8" fill="#EF4444"/>
        <!-- Santa Hat -->
        <path d="M20 26C21 10 34 2 48 6C54 8 58 14 58 20L49 21C47 16 42 15 35 16L20 26Z" fill="#DC2626"/>
        <rect x="18" y="22" width="34" height="7" rx="3.5" fill="#FFFFFF"/>
        <circle cx="59" cy="21" r="4.5" fill="#FFFFFF"/>
        <!-- Waving Hand -->
        <path d="M55 52C64 46 70 39 67 33C65 29 59 31 58 37" stroke="#DC2626" stroke-width="7" stroke-linecap="round"/>
        <circle cx="67" cy="32" r="4.5" fill="#FFFFFF"/>
      </g>
    </svg>`;

  const SVG_GIFT_SMALL = `
    <svg viewBox="0 0 36 36" width="26" height="26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="12" width="28" height="20" rx="3" fill="#DC2626" stroke="#FCA5A5" stroke-width="1"/>
      <rect x="2" y="8" width="32" height="6" rx="2" fill="#EF4444"/>
      <rect x="15.5" y="8" width="5" height="24" fill="#FACC15"/>
      <rect x="4" y="19" width="28" height="4.5" fill="#FACC15"/>
      <path d="M18 8C13 3 8 5 10 8ZM18 8C23 3 28 5 26 8Z" stroke="#FACC15" stroke-width="2"/>
    </svg>`;

  const SVG_BELL_SMALL = `
    <svg viewBox="0 0 36 36" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 5C12.5 5 9 9.5 9 16V23L6 27H30L27 23V16C27 9.5 23.5 5 18 5Z" fill="#FACC15" stroke="#FEF08A" stroke-width="1.2"/>
      <circle cx="18" cy="29.5" r="2.5" fill="#CA8A04"/>
      <path d="M12 7L18 11L24 7" stroke="#DC2626" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;

  const THEME_PRESETS = {
    christmas: {
      id: "christmas",
      name: "Christmas Snow, Santa & Gifts",
      badge: "Merry Christmas",
      description: "Falling snow, decorated Christmas tree, waving Santa Claus, gift boxes & holiday garland.",
      defaultGreeting: "🎄 Merry Christmas from BIGtoy Autocare • Snow, Santa & Gift Specials!",
      particles: ["❄", "❅", "❆", "•"],
      particleColors: ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#F8FAFC"],
      cornerLeftHtml: SVG_TREE_AND_GIFTS,
      cornerRightHtml: SVG_SANTA_AND_GIFTS,
      floatingNodes: [SVG_GIFT_SMALL, SVG_BELL_SMALL, SVG_GIFT_SMALL, SVG_BELL_SMALL],
      cardIconHtml: `<div style="display:flex;align-items:center;gap:2px;transform:scale(0.45);transform-origin:center;">${SVG_TREE_AND_GIFTS}${SVG_SANTA_AND_GIFTS}</div>`,
      topGarland: true,
      topGlow: "linear-gradient(180deg, rgba(225,6,0,0.14) 0%, rgba(22,163,74,0.06) 80px, transparent 170px)",
    },
    newyear: {
      id: "newyear",
      name: "New Year Gold & Sparkle",
      badge: "Happy New Year",
      description: "Golden starlight burst, celebration fireworks & champagne sparkle across your store.",
      defaultGreeting: "✨ Happy New Year from BIGtoy Autocare • Shine All Year Long",
      particles: ["✨", "✦", "★", "•"],
      particleColors: ["#FACC15", "#FEF08A", "#FFFFFF", "#F59E0B"],
      cornerLeftHtml: `<div style="font-size:48px;line-height:1;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">🎆</div>`,
      cornerRightHtml: `<div style="font-size:46px;line-height:1;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">🥂</div>`,
      floatingNodes: [`<span style="font-size:22px;">✨</span>`, `<span style="font-size:22px;">🎉</span>`, `<span style="font-size:22px;">⭐</span>`, `<span style="font-size:22px;">🎆</span>`],
      cardIconHtml: `<span style="font-size:26px;">🎆🥂</span>`,
      topGarland: false,
      topGlow: "linear-gradient(180deg, rgba(250,204,21,0.14) 0%, transparent 160px)",
    },
    diwali: {
      id: "diwali",
      name: "Diwali Lights & Diyas",
      badge: "Happy Diwali",
      description: "Warm golden sparks, festive diyas & glowing celebration trim.",
      defaultGreeting: "🪔 Happy Diwali from BIGtoy Autocare • Festival of Lights",
      particles: ["✨", "•", "✦", "🔸"],
      particleColors: ["#FBBF24", "#F59E0B", "#FB923C", "#FEF08A"],
      cornerLeftHtml: `<div style="font-size:46px;line-height:1;filter:drop-shadow(0 8px 18px rgba(245,158,11,0.45));">🪔</div>`,
      cornerRightHtml: `<div style="font-size:46px;line-height:1;filter:drop-shadow(0 8px 18px rgba(245,158,11,0.45));">🪔</div>`,
      floatingNodes: [`<span style="font-size:22px;">🪔</span>`, `<span style="font-size:22px;">✨</span>`, `<span style="font-size:22px;">🎆</span>`, `<span style="font-size:22px;">🌟</span>`],
      cardIconHtml: `<span style="font-size:26px;">🪔✨</span>`,
      topGarland: false,
      topGlow: "linear-gradient(180deg, rgba(245,158,11,0.15) 0%, transparent 160px)",
    },
    holi: {
      id: "holi",
      name: "Holi Color Foam Splash",
      badge: "Happy Holi",
      description: "Festive Pink, Blue & Gold color confetti inspired by BIGtoy Pink & Blue Snow Foam.",
      defaultGreeting: "🎨 Happy Holi from BIGtoy Autocare • Pink & Blue Snow Foam Celebration!",
      particles: ["•", "✦", "●", "★"],
      particleColors: ["#EC4899", "#3B82F6", "#FACC15", "#A855F7", "#22C55E"],
      cornerLeftHtml: `<div style="font-size:44px;line-height:1;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">🎨</div>`,
      cornerRightHtml: `<div style="font-size:44px;line-height:1;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">💦</div>`,
      floatingNodes: [`<span style="font-size:22px;">🎨</span>`, `<span style="font-size:22px;">💜</span>`, `<span style="font-size:22px;">💙</span>`, `<span style="font-size:22px;">✨</span>`],
      cardIconHtml: `<span style="font-size:26px;">🎨💦</span>`,
      topGarland: false,
      topGlow: "linear-gradient(180deg, rgba(236,72,153,0.12) 0%, rgba(59,130,246,0.06) 80px, transparent 160px)",
    },
    republic: {
      id: "republic",
      name: "India Tricolor Pride",
      badge: "Made in India",
      description: "Tricolor celebration motes & Indian pride corner emblems.",
      defaultGreeting: "🇮🇳 Proudly Formulated in India • BIGtoy Autocare",
      particles: ["•", "✦", "★"],
      particleColors: ["#FF9933", "#FFFFFF", "#138808"],
      cornerLeftHtml: `<div style="font-size:44px;line-height:1;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">🇮🇳</div>`,
      cornerRightHtml: `<div style="font-size:40px;line-height:1;filter:drop-shadow(0 8px 18px rgba(0,0,0,0.65));">✨</div>`,
      floatingNodes: [`<span style="font-size:20px;">🇮🇳</span>`, `<span style="font-size:20px;">✨</span>`],
      cardIconHtml: `<span style="font-size:26px;">🇮🇳✨</span>`,
      topGarland: false,
      topGlow: "linear-gradient(90deg, rgba(255,153,51,0.5) 0%, rgba(255,255,255,0.5) 50%, rgba(19,136,8,0.5) 100%)",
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
        10% { opacity: var(--bt-op, 0.88); }
        90% { opacity: var(--bt-op, 0.88); }
        100% { transform: translate3d(var(--bt-drift, 26px), 108vh, 0) rotate(360deg); opacity: 0; }
      }
      @keyframes btFestiveBob {
        0%, 100% { transform: translate3d(0, 0, 0) rotate(-3deg); }
        50% { transform: translate3d(0, -7px, 0) rotate(3deg); }
      }
      @keyframes btFestiveTwinkle {
        0%, 100% { opacity: 0.6; transform: scale(0.9); }
        50% { opacity: 1; transform: scale(1.15); }
      }
      @media (prefers-reduced-motion: reduce) {
        .bt-festive-particle, .bt-festive-floater { animation: none !important; }
      }
      @media (max-width: 639px) {
        #bt-festive-corner-left, #bt-festive-corner-right {
          transform: scale(0.68);
          transform-origin: bottom;
        }
        .bt-festive-floater {
          transform: scale(0.8);
          opacity: 0.72 !important;
        }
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

  function renderThemeInto(targetContainer, cfgOverride, isMiniPreview) {
    const cfg = cfgOverride || getThemeConfig();
    if (!cfg || !cfg.enabled || !THEME_PRESETS[cfg.preset]) {
      return;
    }

    ensureStyles();
    const preset = THEME_PRESETS[cfg.preset];
    const counts = { subtle: 18, medium: 30, festive: 46 };
    const particleCount = isMiniPreview ? 18 : (counts[cfg.intensity] || 30);

    const layer = document.createElement("div");
    layer.id = isMiniPreview ? "bt-festive-preview-layer" : "bigtoy-festive-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = isMiniPreview
      ? "position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:20;"
      : "position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:38;";

    if (preset.topGlow) {
      const aura = document.createElement("div");
      aura.style.cssText = preset.topHairline
        ? `position:absolute;top:0;left:0;right:0;height:3px;background:${preset.topGlow};`
        : `position:absolute;top:0;left:0;right:0;height:160px;background:${preset.topGlow};`;
      layer.appendChild(aura);
    }

    // Falling Snow / Sparkles
    if (cfg.showParticles !== false) {
      for (let i = 0; i < particleCount; i++) {
        const p = document.createElement("span");
        p.className = "bt-festive-particle";
        const char = preset.particles[i % preset.particles.length];
        const color = preset.particleColors[i % preset.particleColors.length];
        const left = ((i * 37) % 97) + 1.5;
        const size = char === "•" ? 7 + (i % 6) : 12 + (i % 12);
        const dur = isMiniPreview ? 5 + (i % 4) : 7.5 + (i % 6);
        const delay = -((i * 1.25) % dur);
        const drift = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 26))) + "px";
        const op = (0.55 + (i % 4) * 0.1).toFixed(2);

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
          text-shadow:0 0 8px rgba(255,255,255,0.45);
          animation:btFestiveFall ${dur}s linear ${delay}s infinite;
          will-change:transform,opacity;
        `;
        layer.appendChild(p);
      }
    }

    // Rich Decorations: Garland, Floating Gifts/Bells, Christmas Tree & Santa Claus
    if (cfg.showDecorations !== false) {
      if (preset.topGarland) {
        const topLights = document.createElement("div");
        topLights.style.cssText =
          "position:absolute;top:0;left:0;right:0;height:26px;display:flex;justify-content:space-around;align-items:center;pointer-events:none;";
        const bulbColors = ["#EF4444", "#FACC15", "#22C55E", "#FFFFFF"];
        const count = isMiniPreview ? 10 : 18;
        for (let k = 0; k < count; k++) {
          const item = document.createElement("span");
          const c = bulbColors[k % bulbColors.length];
          item.style.cssText = `width:7px;height:7px;border-radius:50%;background:${c};box-shadow:0 0 10px 2px ${c};animation:btFestiveTwinkle ${1.8 + (k % 3) * 0.4}s ease-in-out ${k * 0.18}s infinite;`;
          topLights.appendChild(item);
        }
        layer.appendChild(topLights);
      }

      // Floating Gifts & Bells along margins
      const spots = [
        { top: "24%", left: "14px" },
        { top: "48%", right: "14px" },
        { top: "68%", left: "18px" },
        { top: "30%", right: "18px" },
      ];
      spots.forEach((pos, idx) => {
        const floater = document.createElement("div");
        floater.className = "bt-festive-floater";
        floater.innerHTML = preset.floatingNodes[idx % preset.floatingNodes.length];
        floater.style.cssText = `
          position:absolute;
          ${pos.top ? "top:" + pos.top + ";" : ""}
          ${pos.left ? "left:" + pos.left + ";" : ""}
          ${pos.right ? "right:" + pos.right + ";" : ""}
          opacity:0.9;
          filter:drop-shadow(0 6px 14px rgba(0,0,0,0.65));
          animation:btFestiveBob ${3 + idx * 0.4}s ease-in-out ${idx * 0.25}s infinite;
        `;
        layer.appendChild(floater);
      });

      // Bottom-Left: Christmas Tree & Gifts | Bottom-Right: Santa Claus & Gift Box
      const leftCorner = document.createElement("div");
      leftCorner.id = isMiniPreview ? "" : "bt-festive-corner-left";
      leftCorner.style.cssText = isMiniPreview
        ? "position:absolute;bottom:4px;left:8px;transform:scale(0.68);transform-origin:bottom left;"
        : "position:fixed;bottom:10px;left:12px;pointer-events:none;filter:drop-shadow(0 10px 22px rgba(0,0,0,0.75));";
      leftCorner.innerHTML = preset.cornerLeftHtml;
      layer.appendChild(leftCorner);

      const rightCorner = document.createElement("div");
      rightCorner.id = isMiniPreview ? "" : "bt-festive-corner-right";
      rightCorner.style.cssText = isMiniPreview
        ? "position:absolute;bottom:4px;right:8px;transform:scale(0.68);transform-origin:bottom right;"
        : "position:fixed;bottom:10px;right:12px;pointer-events:none;filter:drop-shadow(0 10px 22px rgba(0,0,0,0.75));";
      rightCorner.innerHTML = preset.cornerRightHtml;
      layer.appendChild(rightCorner);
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
