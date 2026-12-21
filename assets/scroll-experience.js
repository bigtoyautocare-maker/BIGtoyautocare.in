(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const TOTAL_FRAMES = 118;
  const FRAME_PATH = (index) =>
    `./frames/ezgif-frame-${String(index).padStart(3, "0")}.jpg`;

  const canvas = document.getElementById("sequence-canvas");
  const scrollTrack = document.getElementById("scroll-track");
  if (!canvas || !scrollTrack) {
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
  if (!ctx) {
    return;
  }

  const preloader = document.getElementById("preloader");
  const preloaderBar = document.getElementById("preloader-bar");
  const preloaderPercent = document.getElementById("preloader-percent");
  const hudFrame = document.getElementById("hud-frame");
  const hudChapter = document.getElementById("hud-chapter");
  const hudScrubber = document.getElementById("hud-scrubber");
  const hudScrubberFill = document.getElementById("hud-scrubber-fill");
  const autoplayBtn = document.getElementById("autoplay-btn");
  const autoplayLabel = document.getElementById("autoplay-label");
  const topChrome = document.querySelector(".top-chrome");
  const topNav = document.querySelector(".top-nav");
  const mobileToggleBtn = document.getElementById("mobile-menu-btn");
  const mobileMenuPanel = document.getElementById("mobile-menu-panel");
  const storyCards = Array.from(document.querySelectorAll(".story-card")).map((el) => ({
    el,
    start: parseFloat(el.dataset.start || "0"),
    end: parseFloat(el.dataset.end || "1"),
    centered: el.classList.contains("story-left") || el.classList.contains("story-right"),
    lastOpacity: -1,
    lastVisible: null,
  }));
  const progressLinks = Array.from(document.querySelectorAll("[data-progress]"));
  const sectionLinks = Array.from(document.querySelectorAll("a[href^='#'][data-section]"));
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  const trackedSections = Array.from(document.querySelectorAll("[data-nav-group]"));
  const navTargets = Array.from(document.querySelectorAll("[data-nav-target]"));

  const frames = new Array(TOTAL_FRAMES);
  const bitmaps = new Array(TOTAL_FRAMES);
  let loadedCount = 0;

  // Layout cache to avoid getBoundingClientRect() / forced reflow inside rAF
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let trackTop = 0;
  let scrollableDistance = 1;
  let sectionOffsets = [];
  let cachedImgAspect = 16 / 9;
  let drawRect = { x: 0, y: 0, w: viewW, h: viewH };

  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnFloat = -1;
  let lastHudIdx = -1;
  let lastChapter = "";
  let lastScrolledFlag = null;
  let lastActiveGroup = "";
  let autoScrollActive = false;
  let lastTimestamp = 0;
  let rafId = 0;
  let isHeroNearViewport = true;

  function computeDrawRect() {
    const viewAspect = viewW / Math.max(1, viewH);
    let drawW;
    let drawH;
    if (viewAspect > cachedImgAspect) {
      drawH = viewH;
      drawW = drawH * cachedImgAspect;
    } else {
      drawW = Math.max(viewW, viewH * cachedImgAspect * 0.78);
      drawH = drawW / cachedImgAspect;
    }
    drawRect = {
      x: (viewW - drawW) * 0.5,
      y: (viewH - drawH) * 0.5,
      w: drawW,
      h: drawH,
    };
  }

  function updateLayoutCache() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    const scrollY = window.scrollY;
    const trackRect = scrollTrack.getBoundingClientRect();
    trackTop = trackRect.top + scrollY;
    scrollableDistance = Math.max(1, scrollTrack.offsetHeight - viewH);
    sectionOffsets = trackedSections.map((sec) => {
      const r = sec.getBoundingClientRect();
      return {
        top: r.top + scrollY,
        bottom: r.bottom + scrollY,
        group: sec.dataset.navGroup || "bottle",
      };
    });
    computeDrawRect();
  }

  function resizeCanvas() {
    updateLayoutCache();
    // Cap DPR at 1.5 so 1080p studio JPEGs stay razor-sharp without 4x overdraw stall
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    canvas.style.width = `${viewW}px`;
    canvas.style.height = `${viewH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    lastDrawnFloat = -1;
    drawInterpolatedFrame(currentFrame);
  }

  function getDrawable(index) {
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
    if (bitmaps[clamped]) return bitmaps[clamped];
    const img = frames[clamped];
    if (img && img.complete && img.naturalWidth > 0) return img;
    // Fallback to nearest loaded earlier frame so scrubbing never flashes black
    for (let offset = 1; offset < 12; offset++) {
      const prev = clamped - offset;
      if (prev >= 0) {
        if (bitmaps[prev]) return bitmaps[prev];
        const pImg = frames[prev];
        if (pImg && pImg.complete && pImg.naturalWidth > 0) return pImg;
      }
      const next = clamped + offset;
      if (next < TOTAL_FRAMES) {
        if (bitmaps[next]) return bitmaps[next];
        const nImg = frames[next];
        if (nImg && nImg.complete && nImg.naturalWidth > 0) return nImg;
      }
    }
    return null;
  }

  function drawInterpolatedFrame(floatIndex) {
    const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, floatIndex));
    const lowerIdx = Math.floor(clamped);
    const upperIdx = Math.min(TOTAL_FRAMES - 1, lowerIdx + 1);
    const frac = clamped - lowerIdx;

    const base = getDrawable(lowerIdx);
    if (!base) return;

    if (base.width && base.height) {
      const aspect = base.width / base.height;
      if (Math.abs(aspect - cachedImgAspect) > 0.01) {
        cachedImgAspect = aspect;
        computeDrawRect();
      }
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.drawImage(base, drawRect.x, drawRect.y, drawRect.w, drawRect.h);

    // Sub-frame cross-blend while gliding between frames eliminates stepping
    if (frac > 0.02 && frac < 0.98 && upperIdx !== lowerIdx) {
      const next = getDrawable(upperIdx);
      if (next && next !== base) {
        ctx.globalAlpha = frac;
        ctx.drawImage(next, drawRect.x, drawRect.y, drawRect.w, drawRect.h);
        ctx.globalAlpha = 1;
      }
    }

    lastDrawnFloat = clamped;
  }

  function getScrollProgress() {
    const scrolled = Math.min(scrollableDistance, Math.max(0, window.scrollY - trackTop));
    return scrolled / scrollableDistance;
  }

  function scrollToProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    window.scrollTo({
      top: trackTop + clamped * scrollableDistance,
      behavior: "smooth",
    });
  }

  function getChapterLabel(progress) {
    if (progress < 0.22) return "FRONT PROFILE";
    if (progress < 0.5) return "360° ROTATION";
    if (progress < 0.68) return "BACK LABEL & pH";
    if (progress < 0.88) return "SNOW FOAM CASCADE";
    return "SHOWROOM FINISH";
  }

  function updateOverlays(progress) {
    const fadeSpan = 0.045;
    for (const item of storyCards) {
      let opacity = 0;
      if (progress >= item.start && progress <= item.end) {
        const fadeIn = Math.min(1, (progress - item.start) / fadeSpan);
        const fadeOut = item.end > 1 ? 1 : Math.min(1, (item.end - progress) / fadeSpan);
        opacity = Math.max(0, Math.min(fadeIn, fadeOut));
      }

      const roundedOp = Math.round(opacity * 1000) / 1000;
      if (roundedOp !== item.lastOpacity) {
        item.lastOpacity = roundedOp;
        item.el.style.opacity = String(roundedOp);
        const shiftY = (1 - roundedOp) * 14;
        item.el.style.setProperty("--story-shift", `${shiftY.toFixed(1)}px`);
      }

      const visible = opacity > 0.15;
      if (visible !== item.lastVisible) {
        item.lastVisible = visible;
        item.el.classList.toggle("is-visible", visible);
      }
    }

    if (hudScrubberFill) {
      hudScrubberFill.style.width = `${(progress * 100).toFixed(2)}%`;
    }
    const chapter = getChapterLabel(progress);
    if (hudChapter && chapter !== lastChapter) {
      lastChapter = chapter;
      hudChapter.textContent = chapter;
    }
  }

  function updateActiveNav() {
    if (!sectionOffsets.length) return;
    const probeY = window.scrollY + 140;
    let activeGroup = "bottle";

    for (const sec of sectionOffsets) {
      if (sec.top <= probeY && sec.bottom > probeY) {
        activeGroup = sec.group;
        break;
      }
    }

    if (activeGroup !== lastActiveGroup) {
      lastActiveGroup = activeGroup;
      for (const el of navTargets) {
        el.classList.toggle("is-active", el.dataset.navTarget === activeGroup);
      }
    }
  }

  function renderLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;

    if (autoScrollActive) {
      const currentProgress = getScrollProgress();
      const nextProgress = currentProgress + dt * 0.085;
      if (nextProgress >= 1) {
        window.scrollTo(0, trackTop + scrollableDistance);
        setAutoScroll(false);
      } else {
        window.scrollTo(0, trackTop + nextProgress * scrollableDistance);
      }
    }

    const scrollY = window.scrollY;
    isHeroNearViewport = scrollY < trackTop + scrollableDistance + viewH * 1.2;

    const scrolledFlag = scrollY > 40;
    if (topNav && scrolledFlag !== lastScrolledFlag) {
      lastScrolledFlag = scrolledFlag;
      topNav.classList.toggle("is-scrolled", scrolledFlag);
    }

    updateActiveNav();

    if (isHeroNearViewport) {
      const progress = getScrollProgress();
      targetFrame = progress * (TOTAL_FRAMES - 1);

      // Frame-rate-independent critical exponential damping for mouse-wheel & touch glide
      const damping = 1 - Math.exp(-10.5 * dt);
      const diff = targetFrame - currentFrame;
      if (Math.abs(diff) < 0.008) {
        currentFrame = targetFrame;
      } else {
        currentFrame += diff * damping;
      }

      if (Math.abs(currentFrame - lastDrawnFloat) > 0.003) {
        drawInterpolatedFrame(currentFrame);
      }

      const frameIdx = Math.round(currentFrame);
      if (hudFrame && frameIdx !== lastHudIdx) {
        lastHudIdx = frameIdx;
        hudFrame.textContent = `FRAME ${String(frameIdx + 1).padStart(3, "0")} / ${TOTAL_FRAMES}`;
      }
      updateOverlays(progress);
    }

    rafId = window.requestAnimationFrame(renderLoop);
  }

  function setAutoScroll(enabled) {
    autoScrollActive = enabled;
    if (autoplayBtn) autoplayBtn.setAttribute("aria-pressed", String(enabled));
    if (autoplayLabel) autoplayLabel.textContent = enabled ? "Pause" : "Auto-Scroll";
  }

  function preloadFrames() {
    let dismissed = false;

    const finishPreloader = () => {
      if (dismissed) return;
      dismissed = true;
      updateLayoutCache();
      if (preloader) preloader.classList.add("is-hidden");
      drawInterpolatedFrame(currentFrame);
    };

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const idx = i - 1;
      const img = new window.Image();
      img.decoding = "async";
      img.src = FRAME_PATH(i);

      const handleReady = () => {
        loadedCount += 1;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        if (preloaderBar) preloaderBar.style.width = `${pct}%`;
        if (preloaderPercent) preloaderPercent.textContent = `${pct}%`;

        // Pre-upload decoded bitmap so canvas blits never stall on main-thread JPEG decode
        if (typeof window.createImageBitmap === "function" && img.naturalWidth > 0) {
          window
            .createImageBitmap(img)
            .then((bmp) => {
              bitmaps[idx] = bmp;
              if (idx === 0 && lastDrawnFloat < 0) {
                drawInterpolatedFrame(0);
              }
            })
            .catch(() => {});
        } else if (idx === 0) {
          drawInterpolatedFrame(0);
        }

        if (loadedCount >= TOTAL_FRAMES) {
          setTimeout(finishPreloader, 140);
        }
      };

      img.onload = handleReady;
      img.onerror = handleReady;
      frames[idx] = img;
    }

    // Fallback safety in case a slow connection takes longer
    setTimeout(finishPreloader, 4500);
  }

  // Event bindings
  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resizeCanvas, 60);
    },
    { passive: true }
  );
  window.addEventListener("load", updateLayoutCache, { passive: true });

  window.addEventListener(
    "wheel",
    () => {
      if (autoScrollActive) setAutoScroll(false);
    },
    { passive: true }
  );
  window.addEventListener(
    "touchstart",
    () => {
      if (autoScrollActive) setAutoScroll(false);
    },
    { passive: true }
  );

  if (autoplayBtn) {
    autoplayBtn.addEventListener("click", () => {
      if (getScrollProgress() >= 0.99 && !autoScrollActive) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      setAutoScroll(!autoScrollActive);
    });
  }

  function closeAllMenus() {
    navItems.forEach((item) => item.classList.remove("is-open"));
    if (mobileMenuPanel) mobileMenuPanel.classList.remove("is-open");
    if (mobileToggleBtn) mobileToggleBtn.setAttribute("aria-expanded", "false");
  }

  navItems.forEach((item) => {
    const trigger = item.querySelector(".nav-link-btn");
    if (!trigger) return;
    trigger.addEventListener("click", (e) => {
      const hasDropdown = Boolean(item.querySelector(".nav-dropdown"));
      if (!hasDropdown) return;
      if (trigger.tagName === "BUTTON") {
        e.preventDefault();
        const willOpen = !item.classList.contains("is-open");
        closeAllMenus();
        if (willOpen) item.classList.add("is-open");
      }
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".top-nav") && !e.target.closest(".mobile-menu-panel")) {
      closeAllMenus();
    }
  });

  if (mobileToggleBtn && mobileMenuPanel) {
    mobileToggleBtn.addEventListener("click", () => {
      const willOpen = !mobileMenuPanel.classList.contains("is-open");
      navItems.forEach((item) => item.classList.remove("is-open"));
      mobileMenuPanel.classList.toggle("is-open", willOpen);
      mobileToggleBtn.setAttribute("aria-expanded", String(willOpen));
    });
  }

  progressLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      setAutoScroll(false);
      closeAllMenus();
      scrollToProgress(parseFloat(link.dataset.progress || "0"));
    });
  });

  sectionLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetId = link.getAttribute("href");
      const targetEl = targetId ? document.querySelector(targetId) : null;
      if (!targetEl) return;
      e.preventDefault();
      setAutoScroll(false);
      closeAllMenus();
      const navHeight = topChrome ? topChrome.offsetHeight : topNav ? topNav.offsetHeight : 96;
      const top = targetEl.getBoundingClientRect().top + window.scrollY - navHeight + 2;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  });

  // Interactive HUD scrubber click & drag
  if (hudScrubber) {
    let scrubbing = false;
    const scrubFromClientX = (clientX) => {
      const rect = hudScrubber.getBoundingClientRect();
      const ratio = (clientX - rect.left) / Math.max(1, rect.width);
      const clamped = Math.max(0, Math.min(1, ratio));
      window.scrollTo(0, trackTop + clamped * scrollableDistance);
    };

    hudScrubber.addEventListener("pointerdown", (e) => {
      scrubbing = true;
      setAutoScroll(false);
      hudScrubber.setPointerCapture(e.pointerId);
      scrubFromClientX(e.clientX);
    });
    hudScrubber.addEventListener("pointermove", (e) => {
      if (scrubbing) scrubFromClientX(e.clientX);
    });
    hudScrubber.addEventListener("pointerup", () => {
      scrubbing = false;
    });
  }

  if (typeof ResizeObserver !== "undefined") {
    let layoutObsRaf = 0;
    const scheduleLayoutRefresh = () => {
      if (layoutObsRaf) return;
      layoutObsRaf = window.requestAnimationFrame(() => {
        layoutObsRaf = 0;
        updateLayoutCache();
      });
    };
    const ro = new ResizeObserver(scheduleLayoutRefresh);
    ro.observe(document.body);
    ro.observe(scrollTrack);
  }

  resizeCanvas();
  preloadFrames();
  rafId = window.requestAnimationFrame(renderLoop);
})();
