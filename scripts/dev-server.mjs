import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
};

function resolveFilePath(urlPath) {
  if (urlPath === "/" || urlPath === "/home/BIGtoyAutocareHome.html") {
    return path.join(PROJECT_ROOT, "index.html");
  }

  const relativePath = urlPath.replace(/^\/+/, "");
  const resolvedPath = path.resolve(PROJECT_ROOT, relativePath);
  if (!resolvedPath.startsWith(PROJECT_ROOT)) {
    return null;
  }
  return resolvedPath;
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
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
        : "no-cache";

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
