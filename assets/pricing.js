(() => {
  if (typeof window === "undefined") {
    return;
  }

  const BASE_CATALOG = {
    "lavender-200": {
      id: "lavender-200",
      name: "BIGtoy Autocare Lavender Fragrance Car & Bike Shampoo 200ml",
      cat: "shampoo",
      shortDesc: "Lavender Fragrance • pH Neutral • 200ml Net",
      img: "/uploads/17-7655e7.png",
      videoUrl: "",
      link: "/product-detail/ProductDetail.html",
      mrp: 149,
      price: 139,
      stock: "In Stock",
      stockQty: 25,
    },
    "blue-200": {
      id: "blue-200",
      name: "BIGtoy Autocare Blue Foam Car & Bike Shampoo 200ml",
      cat: "shampoo",
      shortDesc: "Rich Blue Foam • pH Balanced • 200ml Net",
      img: "/uploads/6-26fe2a.png",
      videoUrl: "",
      link: "/product-detail-blue/BlueFoamShampooDetail.html",
      mrp: 199,
      price: 169,
      stock: "In Stock",
      stockQty: 22,
    },
    "pink-200": {
      id: "pink-200",
      name: "BIGtoy Autocare Pink Foam Car & Bike Shampoo 200ml",
      cat: "shampoo",
      shortDesc: "Rich Pink Foam • pH Balanced • 200ml Net",
      img: "/uploads/1-b969c1.png",
      videoUrl: "",
      link: "/product-detail-pink/PinkFoamShampooDetail.html",
      mrp: 199,
      price: 169,
      stock: "In Stock",
      stockQty: 18,
    },
    "washer-200": {
      id: "washer-200",
      name: "BIGtoy Autocare Windshield Washer Fluid Concentrate Liquid Vehicle Glass Cleaner",
      cat: "glass",
      shortDesc: "Streak-Free Concentrate • 200ml Net",
      img: "/uploads/15-418345.png",
      videoUrl: "",
      link: "/product-detail-washer/WindshieldWasherDetail.html",
      mrp: 199,
      price: 149,
      stock: "In Stock",
      stockQty: 30,
    },
  };

  function getCustomProducts() {
    if (typeof localStorage === "undefined") return [];
    try {
      const list = JSON.parse(localStorage.getItem("bigtoy_custom_products") || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function getDeletedIds() {
    if (typeof localStorage === "undefined") return [];
    try {
      const list = JSON.parse(localStorage.getItem("bigtoy_deleted_products") || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function getCatalogMap() {
    const merged = { ...BASE_CATALOG };
    for (const cp of getCustomProducts()) {
      if (cp && cp.id) merged[cp.id] = cp;
    }
    for (const delId of getDeletedIds()) {
      delete merged[delId];
    }
    return merged;
  }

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
    const map = getCatalogMap();
    if (map[idOrName]) return map[idOrName];
    const lower = String(idOrName).toLowerCase();
    return Object.values(map).find((item) => item.name.toLowerCase() === lower) || null;
  }

  function getProductPricing(idOrName) {
    const base = findEntry(idOrName);
    if (!base) {
      return {
        id: "",
        price: 0,
        mrp: 0,
        discount: 0,
        stock: "In Stock",
        stockQty: 0,
        title: "",
        shortDesc: "",
        img: "",
        videoUrl: "",
        cat: "shampoo",
        link: "/shop-all/ShopAllProducts.html",
      };
    }

    let price = Number(base.price) || 0;
    let mrp = Number(base.mrp) || 0;
    let stock = base.stock || "In Stock";
    let stockQty = typeof base.stockQty === "number" ? base.stockQty : 20;
    let title = base.name;
    let shortDesc = base.shortDesc || "";
    let img = base.img || "";
    let videoUrl = base.videoUrl || "";
    let cat = base.cat || "shampoo";

    if (typeof localStorage !== "undefined") {
      try {
        const stored = JSON.parse(localStorage.getItem("bigtoy_price_" + base.id) || "{}");
        if (stored.price && Number(stored.price) > 0) price = Number(stored.price);
        if (stored.mrp && Number(stored.mrp) > 0) mrp = Number(stored.mrp);
        if (stored.stock) stock = String(stored.stock);
        if (typeof stored.stockQty === "number") stockQty = stored.stockQty;
        if (stored.title) title = String(stored.title);
        if (stored.shortDesc) shortDesc = String(stored.shortDesc);
        if (stored.img) img = String(stored.img);
        if (stored.videoUrl !== undefined) videoUrl = String(stored.videoUrl);
        if (stored.cat) cat = String(stored.cat);
      } catch (e) {}
    }

    if (stockQty <= 0 && stock === "In Stock") {
      stock = "Out of Stock";
    }

    return {
      id: base.id,
      price,
      mrp,
      discount: calcDiscountPercent(mrp, price),
      stock,
      stockQty,
      title,
      shortDesc,
      img,
      videoUrl,
      cat,
      link: base.link || "/shop-all/ShopAllProducts.html",
      isCustom: Boolean(base.isCustom),
    };
  }

  function getAllProducts() {
    return Object.keys(getCatalogMap()).map((id) => getProductPricing(id));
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

  function hydrateCatalogOverrides() {
    if (typeof document === "undefined") return;
    document.querySelectorAll("[data-price-id]").forEach(renderPriceSlot);

    document.querySelectorAll("[data-stock-id]").forEach((el) => {
      const { stock } = getProductPricing(el.dataset.stockId);
      el.textContent = stock;
      if (stock === "Out of Stock") {
        el.classList.remove("text-bright-red");
        el.classList.add("text-dark-outline");
      } else {
        el.classList.remove("text-dark-outline");
        el.classList.add("text-bright-red");
      }
    });

    document.querySelectorAll("[data-title-id]").forEach((el) => {
      const { title } = getProductPricing(el.dataset.titleId);
      if (title) el.textContent = title;
    });

    document.querySelectorAll("[data-desc-id]").forEach((el) => {
      const { shortDesc } = getProductPricing(el.dataset.descId);
      if (shortDesc) el.textContent = shortDesc;
    });

    document.querySelectorAll("[data-img-id]").forEach((el) => {
      const { img } = getProductPricing(el.dataset.imgId);
      if (img && el.tagName === "IMG") el.src = img;
    });
  }

  window.BIGtoyPricing = {
    CATALOG: BASE_CATALOG,
    getCatalogMap,
    getAllProducts,
    calcDiscountPercent,
    getProductPricing,
    hydratePriceSlots: hydrateCatalogOverrides,
    hydrateCatalogOverrides,
  };
})();
