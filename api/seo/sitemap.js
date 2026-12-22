const BASE_URL = "https://www.bigtoyautocare.in";

const STATIC_URLS = [
  "/",
  "/shop-all/ShopAllProducts.html",
  "/product-detail/ProductDetail.html",
  "/product-detail-blue/BlueFoamShampooDetail.html",
  "/product-detail-pink/PinkFoamShampooDetail.html",
  "/product-detail-washer/WindshieldWasherDetail.html",
  "/about-us.html",
  "/contact-us.html",
  "/faqs.html",
  "/shipping-policy.html",
  "/return-refund-policy.html",
  "/privacy-policy.html",
  "/terms-conditions.html",
  "/blog.html",
];

export default async function handler(req, res) {
  const today = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${STATIC_URLS.map(
  (u) => `  <url>
    <loc>${BASE_URL}${u}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u === "/" ? "daily" : "weekly"}</changefreq>
    <priority>${u === "/" ? "1.0" : u.includes("product-detail") ? "0.9" : "0.7"}</priority>
  </url>`
).join("\n")}
</urlset>`;

  if (typeof res.setHeader === "function") {
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
  }
  res.status(200).send ? res.status(200).send(xml) : res.status(200).json({ xml });
}
