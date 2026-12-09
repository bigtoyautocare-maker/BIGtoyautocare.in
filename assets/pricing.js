(() => {
  if (typeof window === "undefined") {
    return;
  }

  const CATALOG = {
    "lavender-200": {
      id: "lavender-200",
      name: "BIGtoy Autocare Lavender Fragrance Car & Bike Shampoo 200ml",
      mrp: 149,
      price: 139,
    },
    "blue-200": {
      id: "blue-200",
      name: "BIGtoy Autocare Blue Foam Car & Bike Shampoo 200ml",
      mrp: 199,
      price: 169,
    },
    "pink-200": {
      id: "pink-200",
      name: "BIGtoy Autocare Pink Foam Car & Bike Shampoo 200ml",
      mrp: 199,
      price: 169,
    },
    "washer-200": {
      id: "washer-200",
      name: "BIGtoy Autocare Windshield Washer Fluid Concentrate Liquid Vehicle Glass Cleaner",
      mrp: 199,
      price: 149,
    },
  };

  function calcDiscountPercent(mrp, price) {
    const m = Number(mrp);
    const p = Number(price);
    if (!Number.isFinite(m) || !Number.isFinite(p) || m <= 0 || p >= m) {
      return 0;
    }
    return Math.round(((m - p) / m) * 100);
  }

  function findEntry(idOrName) {
    if (!idOrName) return null;
    if (CATALOG[idOrName]) return CATALOG[idOrName];
    const lower = String(idOrName).toLowerCase();
    return Object.values(CATALOG).find((item) => item.name.toLowerCase() === lower) || null;
  }

  function getProductPricing(idOrName) {
    const base = findEntry(idOrName);
    if (!base) {
      return { price: 0, mrp: 0, discount: 0 };
    }

    let price = base.price;
    let mrp = base.mrp;

    if (typeof localStorage !== "undefined") {
      try {
        const stored = JSON.parse(localStorage.getItem("bigtoy_price_" + base.id) || "{}");
        if (stored.price && Number(stored.price) > 0) {
          price = Number(stored.price);
        }
        if (stored.mrp && Number(stored.mrp) > 0) {
          mrp = Number(stored.mrp);
        }
      } catch (e) {}
    }

    return {
      id: base.id,
      price,
      mrp,
      discount: calcDiscountPercent(mrp, price),
    };
  }

  function renderPriceSlot(el) {
    const id = el.dataset.priceId;
    const { price, mrp, discount } = getProductPricing(id);
    if (!price) return;

    const isCompact = el.dataset.priceCompact === "true";
    const mrpClass = isCompact
      ? "font-body text-[10px] sm:text-body-sm text-dark-outline line-through"
      : "font-body text-[11px] sm:text-body-sm text-dark-outline line-through";
    const priceClass = isCompact
      ? "font-headline text-[12px] sm:text-title-md text-pure-white"
      : "font-headline text-[13px] sm:text-title-md text-pure-white";
    const badgeClass =
      "px-1.5 py-0.5 rounded bg-racing-red text-pure-white font-label text-[9px] sm:text-[10px] leading-none tracking-wide whitespace-nowrap";

    let html = "";
    if (mrp > price) {
      html += `<span class="${mrpClass}">₹${mrp}</span>`;
    }
    html += `<span class="${priceClass}">₹${price}</span>`;
    if (discount > 0) {
      html += `<span class="${badgeClass}">${discount}% OFF</span>`;
    }

    el.innerHTML = html;
  }

  function hydratePriceSlots() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-price-id]").forEach(renderPriceSlot);
  }

  window.BIGtoyPricing = {
    CATALOG,
    calcDiscountPercent,
    getProductPricing,
    hydratePriceSlots,
  };
})();
