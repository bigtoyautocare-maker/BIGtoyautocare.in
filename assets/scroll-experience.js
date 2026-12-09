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

  const ctx = canvas.getContext("2d", { alpha: false });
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
  const storyCards = Array.from(document.querySelectorAll(".story-card"));
  const progressLinks = Array.from(document.querySelectorAll("[data-progress]"));
  const sectionLinks = Array.from(document.querySelectorAll("a[href^='#'][data-section]"));
  const navItems = Array.from(document.querySelectorAll(".nav-item"));
  const trackedSections = Array.from(document.querySelectorAll("[data-nav-group]"));

  const frames = new Array(TOTAL_FRAMES);
  let loadedCount = 0;
  let targetFrame = 0;
  let currentFrame = 0;
  let lastDrawnIndex = -1;
  let autoScrollActive = false;
  let lastTimestamp = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastDrawnIndex = -1;
    drawFrame(Math.round(currentFrame));
  }

  function drawFrame(index) {
    const clampedIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, index));
    const img = frames[clampedIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      return;
    }

    const viewW = window.innerWidth;
    const viewH = window.innerHeight;

    ctx.fillStyle = "#050507";
    ctx.fillRect(0, 0, viewW, viewH);

    // Maintain 16:9 studio framing while keeping bottle fully visible on narrow screens
    const imgAspect = img.naturalWidth / img.naturalHeight;
    const viewAspect = viewW / viewH;

    let drawW;
    let drawH;
    if (viewAspect > imgAspect) {
      // Wide viewport: fit height or slight cover so bottle never crops vertically
      drawH = viewH;
      drawW = drawH * imgAspect;
    } else {
      // Narrower viewport: ensure bottle stays large & crisp without cutting cap/base
      drawW = Math.max(viewW, viewH * imgAspect * 0.78);
      drawH = drawW / imgAspect;
    }

    const offsetX = (viewW - drawW) * 0.5;
    const offsetY = (viewH - drawH) * 0.5;
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    lastDrawnIndex = clampedIndex;
  }

  function getScrollProgress() {
    const rect = scrollTrack.getBoundingClientRect();
    const scrollableDistance = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    const scrolled = Math.min(scrollableDistance, Math.max(0, -rect.top));
    return scrolled / scrollableDistance;
  }

  function scrollToProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    const scrollableDistance = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
    const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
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
    for (const card of storyCards) {
      const start = parseFloat(card.dataset.start || "0");
      const end = parseFloat(card.dataset.end || "1");
      const fadeSpan = 0.045;

      let opacity = 0;
      if (progress >= start && progress <= end) {
        const fadeIn = Math.min(1, (progress - start) / fadeSpan);
        const fadeOut = end > 1 ? 1 : Math.min(1, (end - progress) / fadeSpan);
        opacity = Math.max(0, Math.min(fadeIn, fadeOut));
      }

      card.style.opacity = opacity.toFixed(3);
      card.classList.toggle("is-visible", opacity > 0.15);
    }

    if (hudScrubberFill) {
      hudScrubberFill.style.width = `${(progress * 100).toFixed(2)}%`;
    }
    if (hudChapter) {
      hudChapter.textContent = getChapterLabel(progress);
    }
  }

  function renderLoop(timestamp) {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    if (autoScrollActive) {
      const scrollableDistance = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
      const currentProgress = getScrollProgress();
      const nextProgress = currentProgress + dt * 0.085;

      if (nextProgress >= 1) {
        window.scrollTo(0, trackTop + scrollableDistance);
        setAutoScroll(false);
      } else {
        window.scrollTo(0, trackTop + nextProgress * scrollableDistance);
      }
    }

    const progress = getScrollProgress();
    targetFrame = progress * (TOTAL_FRAMES - 1);

    // Smooth inertia interpolation for silky scrubbing
    currentFrame += (targetFrame - currentFrame) * 0.18;
    if (Math.abs(targetFrame - currentFrame) < 0.02) {
      currentFrame = targetFrame;
    }

    const frameIdx = Math.round(currentFrame);
    if (frameIdx !== lastDrawnIndex) {
      drawFrame(frameIdx);
    }

    if (hudFrame) {
      hudFrame.textContent = `FRAME ${String(frameIdx + 1).padStart(3, "0")} / ${TOTAL_FRAMES}`;
    }
    updateOverlays(progress);

    if (topNav) {
      topNav.classList.toggle("is-scrolled", window.scrollY > 40);
    }

    updateActiveNav();

    window.requestAnimationFrame(renderLoop);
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
      if (preloader) preloader.classList.add("is-hidden");
      drawFrame(0);
    };

    for (let i = 1; i <= TOTAL_FRAMES; i++) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = FRAME_PATH(i);

      img.onload = img.onerror = () => {
        loadedCount += 1;
        const pct = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        if (preloaderBar) preloaderBar.style.width = `${pct}%`;
        if (preloaderPercent) preloaderPercent.textContent = `${pct}%`;

        if (i === 1) {
          drawFrame(0);
        }
        if (loadedCount >= TOTAL_FRAMES) {
          setTimeout(finishPreloader, 180);
        }
      };

      frames[i - 1] = img;
    }

    // Fallback safety in case a browser throttles image decoding
    setTimeout(finishPreloader, 5000);
  }

  // Event bindings
  window.addEventListener("resize", resizeCanvas);

  // Stop auto-scroll if user takes manual wheel/touch control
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

  function updateActiveNav() {
    if (!trackedSections.length) return;
    const probeY = 140;
    let activeGroup = "bottle";

    for (const sec of trackedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= probeY && rect.bottom > probeY) {
        activeGroup = sec.dataset.navGroup || activeGroup;
        break;
      }
    }

    document.querySelectorAll("[data-nav-target]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.navTarget === activeGroup);
    });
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
      const navHeight = topChrome ? topChrome.offsetHeight : (topNav ? topNav.offsetHeight : 96);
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
      const scrollableDistance = Math.max(1, scrollTrack.offsetHeight - window.innerHeight);
      const trackTop = scrollTrack.getBoundingClientRect().top + window.scrollY;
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

  resizeCanvas();
  preloadFrames();
  window.requestAnimationFrame(renderLoop);
})();
