export default async function handler(req, res) {
  const txt = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin/",
    "Disallow: /checkout/",
    "Disallow: /api/",
    "",
    "Sitemap: https://www.bigtoyautocare.in/sitemap.xml",
  ].join("\n");

  if (typeof res.setHeader === "function") {
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
  }
  res.status(200).send ? res.status(200).send(txt) : res.status(200).json({ txt });
}
