import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import registerHandler from "../api/auth/register.js";
import loginHandler from "../api/auth/login.js";
import adminLoginHandler from "../api/admin/login.js";
import createOrderHandler from "../api/orders/create.js";
import createPaymentOrderHandler from "../api/payments/create-order.js";
import verifyPaymentHandler from "../api/payments/verify.js";
import shiprocketHandler from "../api/shipping/shiprocket.js";
import aiAssistantHandler from "../api/ai/assistant.js";
import marketingDispatchHandler from "../api/marketing/dispatch.js";
import sitemapHandler from "../api/seo/sitemap.js";
import robotsHandler from "../api/seo/robots.js";
import offerSliderHandler from "../api/offer-slider.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 5180);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
};

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function makeVercelResAdapter(res) {
  let statusCode = 200;
  const headers = {};
  return {
    setHeader(name, val) {
      headers[name] = val;
      return this;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      const body = JSON.stringify(payload);
      res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        ...headers,
      });
      res.end(body);
    },
    send(body) {
      res.writeHead(statusCode, {
        "Content-Type": headers["Content-Type"] || "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        ...headers,
      });
      res.end(body);
    },
  };
}

function resolveFilePath(urlPath) {
  if (urlPath === "/" || urlPath === "/home/BIGtoyAutocareHome.html") {
    return path.join(PROJECT_ROOT, "index.html");
  }
  if (urlPath === "/admin" || urlPath === "/admin/") {
    return path.join(PROJECT_ROOT, "admin", "index.html");
  }

  const relativePath = urlPath.replace(/^\/+/, "");
  const resolvedPath = path.resolve(PROJECT_ROOT, relativePath);
  if (!resolvedPath.startsWith(PROJECT_ROOT)) {
    return null;
  }
  return resolvedPath;
}

const server = http.createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

  if (urlPath === "/sitemap.xml" || urlPath === "/api/seo/sitemap") {
    await sitemapHandler(req, makeVercelResAdapter(res));
    return;
  }
  if (urlPath === "/robots.txt" || urlPath === "/api/seo/robots") {
    await robotsHandler(req, makeVercelResAdapter(res));
    return;
  }

  if (urlPath === "/api/offer-slider") {
    if (req.method === "POST") {
      try {
        req.body = await readJsonBody(req);
      } catch {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false, error: "Invalid JSON payload" }));
        return;
      }
    }
    await offerSliderHandler(req, makeVercelResAdapter(res));
    return;
  }

  if (
    urlPath === "/api/auth/register" ||
    urlPath === "/api/auth/login" ||
    urlPath === "/api/admin/login" ||
    urlPath === "/api/orders/create" ||
    urlPath === "/api/payments/create-order" ||
    urlPath === "/api/payments/verify" ||
    urlPath === "/api/shipping/shiprocket" ||
    urlPath === "/api/ai/assistant" ||
    urlPath === "/api/marketing/dispatch"
  ) {
    try {
      req.body = await readJsonBody(req);
    } catch {
      res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, error: "Invalid JSON payload" }));
      return;
    }
    const adaptedRes = makeVercelResAdapter(res);
    if (urlPath === "/api/auth/register") {
      await registerHandler(req, adaptedRes);
    } else if (urlPath === "/api/admin/login") {
      await adminLoginHandler(req, adaptedRes);
    } else if (urlPath === "/api/orders/create") {
      await createOrderHandler(req, adaptedRes);
    } else if (urlPath === "/api/payments/create-order") {
      await createPaymentOrderHandler(req, adaptedRes);
    } else if (urlPath === "/api/payments/verify") {
      await verifyPaymentHandler(req, adaptedRes);
    } else if (urlPath === "/api/shipping/shiprocket") {
      await shiprocketHandler(req, adaptedRes);
    } else if (urlPath === "/api/ai/assistant") {
      await aiAssistantHandler(req, adaptedRes);
    } else if (urlPath === "/api/marketing/dispatch") {
      await marketingDispatchHandler(req, adaptedRes);
    } else {
      await loginHandler(req, adaptedRes);
    }
    return;
  }

  const resolvedPath = resolveFilePath(urlPath);

  if (!resolvedPath) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.stat(resolvedPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const cacheControl =
      ext === ".jpg" || ext === ".jpeg" || ext === ".png"
        ? "public, max-age=3600"
        : "no-store, no-cache, must-revalidate";

    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": stats.size,
      "Cache-Control": cacheControl,
    });

    fs.createReadStream(resolvedPath).pipe(res);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`BIGtoy scroll showcase running at http://localhost:${PORT}/`);
});
