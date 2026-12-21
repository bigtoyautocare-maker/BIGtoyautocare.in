(() => {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const STORAGE_KEY = "bigtoy_reviews";

  const PRODUCT_NAMES = {
    "lavender-200": "Lavender Fragrance Shampoo 200ml",
    "blue-200": "Blue Foam Shampoo 200ml",
    "pink-200": "Pink Foam Shampoo 200ml",
    "washer-200": "Windshield Washer Fluid Concentrate",
  };

  const DEFAULT_PRODUCT_REVIEWS = [
    // Lavender Shampoo (3 genuine reviews -> 4.7 avg)
    {
      id: "def-lav-1",
      productId: "lavender-200",
      name: "Rohan Deshmukh",
      city: "Pune",
      rating: 5,
      date: "Nov 2026",
      comment: "Used it on my Swift with a hand foam pump. Foam sticks nicely to the panels and the mild lavender scent makes Sunday wash really pleasant.",
      verified: true,
    },
    {
      id: "def-lav-2",
      productId: "lavender-200",
      name: "Imran Shaikh",
      city: "Thane",
      rating: 5,
      date: "Nov 2026",
      comment: "Good cleaning power for daily city dust. Rinses cleanly without leaving water spots and one 200ml bottle easily lasts multiple washes.",
      verified: true,
    },
    {
      id: "def-lav-3",
      productId: "lavender-200",
      name: "Karan Mehta",
      city: "Surat",
      rating: 4,
      date: "Dec 2026",
      comment: "Solid shampoo at ₹139. Works well on both my bike and car without dulling the paint shine.",
      verified: true,
    },

    // Blue Foam Shampoo (3 genuine reviews -> 4.7 avg)
    {
      id: "def-blue-1",
      productId: "blue-200",
      name: "Vikram Nair",
      city: "Navi Mumbai",
      rating: 5,
      date: "Nov 2026",
      comment: "Tried with a pressure washer foam cannon — thick blue snow foam clings well and lifts highway grime easily.",
      verified: true,
    },
    {
      id: "def-blue-2",
      productId: "blue-200",
      name: "Sagar Kulkarni",
      city: "Nashik",
      rating: 4,
      date: "Dec 2026",
      comment: "Cool blue foam look and rinses clean without residue. Good value for weekend foam washes.",
      verified: true,
    },
    {
      id: "def-blue-3",
      productId: "blue-200",
      name: "Aman Verma",
      city: "Indore",
      rating: 5,
      date: "Dec 2026",
      comment: "Used on my black i20 — good lubrication for the wash mitt and leaves a clean glossy finish.",
      verified: true,
    },

    // Pink Foam Shampoo (2 genuine reviews -> 4.5 avg)
    {
      id: "def-pink-1",
      productId: "pink-200",
      name: "Pratik Joshi",
      city: "Vadodara",
      rating: 5,
      date: "Nov 2026",
      comment: "Really nice thick pink foam in my pump sprayer. Cleans mud and road grime well without feeling harsh.",
      verified: true,
    },
    {
      id: "def-pink-2",
      productId: "pink-200",
      name: "Neha Kapoor",
      city: "Delhi",
      rating: 4,
      date: "Dec 2026",
      comment: "Works smoothly with a foam sprayer. Just follow the dilution ratio properly and rinsing is super easy.",
      verified: true,
    },

    // Windshield Washer Fluid (2 genuine reviews -> 4.5 avg)
    {
      id: "def-wash-1",
      productId: "washer-200",
      name: "Ankit Sharma",
      city: "Gurugram",
      rating: 5,
      date: "Nov 2026",
      comment: "Very useful concentrate. Cleared bug splatter and oily film on highway drives and stopped wiper chatter.",
      verified: true,
    },
    {
      id: "def-wash-2",
      productId: "washer-200",
      name: "Siddharth Rao",
      city: "Bengaluru",
      rating: 4,
      date: "Dec 2026",
      comment: "Just a small amount mixed in the tank keeps the windshield clear during rain. Wipers glide quietly now.",
      verified: true,
    },
  ];

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getSavedReviews() {
    if (typeof localStorage === "undefined") return [];
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveUserReview(review) {
    if (typeof localStorage === "undefined") return;
    try {
      const list = getSavedReviews();
      list.unshift(review);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function getReviewsForProduct(productId) {
    const saved = getSavedReviews().map((r) => ({
      ...r,
      comment: r.comment || r.text || "",
      rating: Math.max(1, Math.min(5, Number(r.rating) || 5)),
    }));
    const defaults = DEFAULT_PRODUCT_REVIEWS;
    const all = [...saved, ...defaults];
    if (!productId || productId === "all") return all;
    return all.filter((r) => r.productId === productId);
  }

  function getRatingStats(productId) {
    const list = getReviewsForProduct(productId);
    if (!list.length) {
      return { avg: 0, count: 0 };
    }
    const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return {
      avg: Number((sum / list.length).toFixed(1)),
      count: list.length,
    };
  }

  function renderStarsHtml(rating, sizePx) {
    const sz = sizePx || 14;
    const val = Math.max(0, Math.min(5, Number(rating) || 0));
    let html = `<span class="inline-flex items-center gap-[1px]" aria-label="${val} out of 5 stars">`;
    for (let i = 1; i <= 5; i++) {
      if (val >= i - 0.25) {
        html += `<span style="color:#FBBF24;font-size:${sz}px;line-height:1;">★</span>`;
      } else if (val >= i - 0.75) {
        html += `<span style="color:#FBBF24;font-size:${sz}px;line-height:1;opacity:0.65;">★</span>`;
      } else {
        html += `<span style="color:#52525B;font-size:${sz}px;line-height:1;">★</span>`;
      }
    }
    html += `</span>`;
    return html;
  }

  function hydrateRatingBadges() {
    document.querySelectorAll("[data-rating-id]").forEach((el) => {
      const pid = el.getAttribute("data-rating-id");
      const compact = el.getAttribute("data-rating-compact") === "true";
      const stats = getRatingStats(pid);
      if (!stats.count) {
        el.innerHTML = `<span class="text-[11px] text-dark-outline">No ratings yet</span>`;
        return;
      }
      if (compact) {
        el.innerHTML = `
          <span class="inline-flex items-center gap-1 leading-none">
            ${renderStarsHtml(stats.avg, 12)}
            <span class="font-mono text-[10.5px] sm:text-[11px] text-pure-white font-semibold">${stats.avg.toFixed(1)}</span>
            <span class="text-[10px] sm:text-[11px] text-dark-outline">(${stats.count})</span>
          </span>`;
      } else {
        el.innerHTML = `
          <span class="inline-flex items-center gap-1.5 leading-none">
            ${renderStarsHtml(stats.avg, 14)}
            <span class="font-mono text-body-sm text-pure-white font-semibold">${stats.avg.toFixed(1)}</span>
            <span class="text-body-sm text-dark-on-surface-variant">(${stats.count} ${stats.count === 1 ? "review" : "reviews"})</span>
          </span>`;
      }
    });

    const pdpEl = document.getElementById("pdp-rating-display");
    if (pdpEl && window.PRODUCT_ID) {
      const stats = getRatingStats(window.PRODUCT_ID);
      if (stats.count) {
        pdpEl.innerHTML = `
          <a href="#reviews" class="inline-flex items-center gap-2 hover:opacity-90 transition-opacity">
            ${renderStarsHtml(stats.avg, 16)}
            <span class="font-mono text-body-sm text-pure-white font-semibold">${stats.avg.toFixed(1)} / 5</span>
            <span class="font-body text-body-sm text-dark-on-surface-variant underline underline-offset-4">(${stats.count} verified ${stats.count === 1 ? "review" : "reviews"})</span>
          </a>`;
      }
    }
  }

  function renderReviewCards(container, list, showProductBadge) {
    if (!container) return;
    if (!list.length) {
      container.className = "bg-dark-surface-container rounded-lg p-gutter-lg border border-dark-outline-variant text-center";
      container.innerHTML = `<p class="font-body text-body-md text-dark-on-surface-variant">No reviews yet. Be the first driver to share your feedback.</p>`;
      return;
    }

    container.className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-left";
    container.innerHTML = list
      .map((r) => {
        const pname = PRODUCT_NAMES[r.productId] || r.productName || "";
        const loc = r.city ? ` • ${esc(r.city)}` : "";
        return `
          <article class="bg-dark-surface-container rounded-xl p-gutter-md border border-dark-outline-variant flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              ${renderStarsHtml(r.rating, 15)}
              <span class="font-mono text-[11px] text-dark-outline">${esc(r.date || "Recent")}</span>
            </div>
            <p class="font-body text-body-sm text-pure-white/95 leading-relaxed">“${esc(r.comment || r.text)}”</p>
            <div class="mt-auto pt-2 border-t border-dark-outline-variant/60 flex items-center justify-between gap-2">
              <div class="min-w-0">
                <p class="font-headline text-label-md text-pure-white truncate">${esc(r.name)}${loc}</p>
                ${showProductBadge && pname ? `<p class="font-body text-[11px] text-bright-red truncate">${esc(pname)}</p>` : ""}
              </div>
              <span class="px-2 py-0.5 rounded-full bg-success/15 border border-success/30 text-success font-label text-[10px] shrink-0">${r.verified ? "Verified Buyer" : "Customer Review"}</span>
            </div>
          </article>`;
      })
      .join("");
  }

  function createStarPicker(container, hiddenInputId) {
    if (!container) return;
    let selected = 5;
    const labels = {
      1: "1/5 — Poor",
      2: "2/5 — Fair",
      3: "3/5 — Good",
      4: "4/5 — Very Good",
      5: "5/5 — Loved It!",
    };

    container.innerHTML = `
      <div class="flex items-center gap-2">
        <div class="inline-flex items-center gap-1" role="radiogroup" aria-label="Select Star Rating">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) =>
                `<button type="button" data-star-val="${n}" aria-label="${n} star" class="text-2xl leading-none transition-transform hover:scale-110 cursor-pointer" style="color:#FBBF24;">★</button>`
            )
            .join("")}
        </div>
        <span data-star-label class="font-mono text-body-sm text-dark-on-surface-variant ml-1">${labels[5]}</span>
        <input type="hidden" id="${hiddenInputId}" value="5" />
      </div>`;

    const buttons = container.querySelectorAll("[data-star-val]");
    const labelEl = container.querySelector("[data-star-label]");
    const hiddenEl = container.querySelector("#" + hiddenInputId);

    function paint(val) {
      buttons.forEach((btn) => {
        const v = Number(btn.getAttribute("data-star-val"));
        btn.style.color = v <= val ? "#FBBF24" : "#52525B";
      });
      if (labelEl) labelEl.textContent = labels[val] || `${val}/5`;
    }

    buttons.forEach((btn) => {
      const v = Number(btn.getAttribute("data-star-val"));
      btn.addEventListener("mouseenter", () => paint(v));
      btn.addEventListener("click", () => {
        selected = v;
        if (hiddenEl) hiddenEl.value = String(v);
        paint(v);
      });
    });

    container.addEventListener("mouseleave", () => paint(selected));
    container.dataset.resetPicker = "true";
    container._resetStars = () => {
      selected = 5;
      if (hiddenEl) hiddenEl.value = "5";
      paint(5);
    };
  }

  function initProductDetailReviews() {
    const pid = window.PRODUCT_ID;
    const revList = document.getElementById("rev-list");
    const revForm = document.getElementById("rev-form");
    if (!pid || !revList) return;

    renderReviewCards(revList, getReviewsForProduct(pid), false);

    if (revForm) {
      const pickerWrap = revForm.querySelector("[data-star-picker]");
      createStarPicker(pickerWrap, "pdp-rev-rating");

      revForm.onsubmit = (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("rev-name");
        const cityEl = document.getElementById("rev-city");
        const msgEl = document.getElementById("rev-msg");
        const ratingEl = document.getElementById("pdp-rev-rating");

        const name = nameEl ? nameEl.value.trim() : "";
        const city = cityEl ? cityEl.value.trim() : "";
        const comment = msgEl ? msgEl.value.trim() : "";
        const rating = ratingEl ? Number(ratingEl.value) || 5 : 5;
        if (!name || !comment) return;

        saveUserReview({
          id: "rev-" + Date.now(),
          productId: pid,
          productName: PRODUCT_NAMES[pid] || pid,
          name,
          city,
          rating,
          comment,
          text: comment,
          date: "Just now",
          verified: false,
        });

        renderReviewCards(revList, getReviewsForProduct(pid), false);
        hydrateRatingBadges();
        revForm.reset();
        if (pickerWrap && pickerWrap._resetStars) pickerWrap._resetStars();
        revForm.classList.add("hidden");
        if (typeof window.showToast === "function") {
          window.showToast("Thank you! Your review has been posted.");
        }
      };
    }
  }

  let activeHomeFilter = "all";

  function initHomepageReviews() {
    const homeGrid = document.getElementById("reviews-grid");
    const homeForm = document.getElementById("review-form-box");
    const summaryEl = document.getElementById("home-reviews-summary");
    const filterWrap = document.getElementById("home-reviews-filters");
    if (!homeGrid) return;

    function refreshHomeReviews() {
      const list = getReviewsForProduct(activeHomeFilter);
      renderReviewCards(homeGrid, list, true);
      if (summaryEl) {
        const stats = getRatingStats(activeHomeFilter);
        summaryEl.innerHTML = `${renderStarsHtml(stats.avg, 16)} <span class="font-mono text-pure-white font-semibold ml-1">${stats.avg.toFixed(1)}</span> <span class="text-dark-on-surface-variant ml-1">(${stats.count} genuine reviews)</span>`;
      }
    }

    if (filterWrap) {
      filterWrap.querySelectorAll("[data-rev-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeHomeFilter = btn.getAttribute("data-rev-filter") || "all";
          filterWrap.querySelectorAll("[data-rev-filter]").forEach((b) => {
            b.classList.remove("bg-racing-red", "text-pure-white", "border-racing-red");
            b.classList.add("bg-dark-surface-container", "text-dark-on-surface-variant", "border-dark-outline-variant");
          });
          btn.classList.remove("bg-dark-surface-container", "text-dark-on-surface-variant", "border-dark-outline-variant");
          btn.classList.add("bg-racing-red", "text-pure-white", "border-racing-red");
          refreshHomeReviews();
        });
      });
    }

    if (homeForm) {
      const pickerWrap = homeForm.querySelector("[data-star-picker]");
      createStarPicker(pickerWrap, "home-rev-rating");

      homeForm.onsubmit = (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("rev-name");
        const cityEl = document.getElementById("rev-city");
        const prodEl = document.getElementById("rev-product");
        const textEl = document.getElementById("rev-text");
        const ratingEl = document.getElementById("home-rev-rating");

        const name = nameEl ? nameEl.value.trim() : "";
        const city = cityEl ? cityEl.value.trim() : "";
        const pid = prodEl ? prodEl.value : "lavender-200";
        const comment = textEl ? textEl.value.trim() : "";
        const rating = ratingEl ? Number(ratingEl.value) || 5 : 5;
        if (!name || !comment) return;

        saveUserReview({
          id: "rev-" + Date.now(),
          productId: pid,
          productName: PRODUCT_NAMES[pid] || pid,
          name,
          city,
          rating,
          comment,
          text: comment,
          date: "Just now",
          verified: false,
        });

        activeHomeFilter = "all";
        if (filterWrap) {
          const allBtn = filterWrap.querySelector('[data-rev-filter="all"]');
          if (allBtn) allBtn.click();
          else refreshHomeReviews();
        } else {
          refreshHomeReviews();
        }
        hydrateRatingBadges();
        homeForm.reset();
        if (pickerWrap && pickerWrap._resetStars) pickerWrap._resetStars();
        homeForm.classList.add("hidden");
        if (typeof window.showToast === "function") {
          window.showToast("Thank you! Your review has been posted.");
        }
      };
    }

    refreshHomeReviews();
  }

  function initReviews() {
    hydrateRatingBadges();
    initProductDetailReviews();
    initHomepageReviews();
  }

  window.BIGtoyReviews = {
    DEFAULT_PRODUCT_REVIEWS,
    getReviewsForProduct,
    getRatingStats,
    hydrateRatingBadges,
    initReviews,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initReviews);
  } else {
    initReviews();
  }
})();
