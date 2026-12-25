import fs from "node:fs/promises";
import { constants as fsConstants } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KV_KEY = "bigtoy_offer_slider_v2";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.resolve(__dirname, "..", "data", "offer-slider.json");

function getKvCreds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "";
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
  return url && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

async function kvGet() {
  const kv = getKvCreds();
  if (!kv) return null;
  try {
    const r = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
      headers: { Authorization: `Bearer ${kv.token}` },
    });
    if (!r.ok) return null;
    const data = await r.json();
    if (!data || !data.result) return null;
    return typeof data.result === "string" ? JSON.parse(data.result) : data.result;
  } catch {
    return null;
  }
}

async function kvSet(cfg) {
  const kv = getKvCreds();
  if (!kv) return false;
  try {
    const r = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(cfg)),
    });
    return r.ok;
  } catch {
    return false;
  }
}

async function isFileWritable() {
  try {
    await fs.access(DATA_FILE, fsConstants.W_OK);
    return true;
  } catch {
    return false;
  }
}

async function readLocalConfig() {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function sanitizeConfigPayload(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const slides = Array.isArray(src.slides)
    ? src.slides.slice(0, 40).map((s, i) => ({
        id: String(s?.id || `slide-${i + 1}`),
        active: s?.active !== false,
        mode: s?.mode === "full-image" || s?.mode === "split-bleed" ? s.mode : "offer-card",
        image: String(s?.image || "/uploads/17-7655e7.png"),
        imgFit: s?.imgFit === "contain" || s?.imgFit === "cover" ? s.imgFit : s?.mode === "offer-card" ? "contain" : "cover",
        imgPosX: Math.min(100, Math.max(0, Math.round(Number(s?.imgPosX ?? 50) || 0))),
        imgPosY: Math.min(100, Math.max(0, Math.round(Number(s?.imgPosY ?? 50) || 0))),
        imgZoom: Math.min(250, Math.max(100, Math.round(Number(s?.imgZoom ?? 100) || 100))),
        link: String(s?.link || "/shop-all/ShopAllProducts.html"),
        badge: String(s?.badge || ""),
        title: String(s?.title || ""),
        priceText: String(s?.priceText || ""),
        subtitle: String(s?.subtitle || ""),
        themeBg: String(s?.themeBg || "linear-gradient(135deg, #251145 0%, #151226 56%, #0a0b12 100%)"),
      }))
    : [];

  return {
    schemaVersion: 2,
    updatedAt: Number(src.updatedAt) || Date.now(),
    enabled: src.enabled !== false,
    autoplay: src.autoplay !== false,
    slideSpeedMs: Math.min(30000, Math.max(1000, Number(src.slideSpeedMs) || 4000)),
    pauseOnHover: src.pauseOnHover !== false,
    sectionTitle: String(src.sectionTitle || ""),
    enabledModes: {
      "offer-card": src.enabledModes?.["offer-card"] !== false,
      "full-image": src.enabledModes?.["full-image"] !== false,
      "split-bleed": src.enabledModes?.["split-bleed"] !== false,
    },
    slides,
  };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  if (req.method === "GET") {
    const kvCfg = await kvGet();
    if (kvCfg) {
      res.status(200).json({ ok: true, persistent: true, config: kvCfg });
      return;
    }
    const fileCfg = await readLocalConfig();
    const writable = await isFileWritable();
    res.status(200).json({ ok: true, persistent: writable, config: fileCfg });
    return;
  }

  if (req.method === "POST") {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        res.status(400).json({ ok: false, error: "Invalid JSON payload" });
        return;
      }
    }

    const clean = sanitizeConfigPayload({ ...body, updatedAt: Date.now() });

    const kvOk = await kvSet(clean);
    if (kvOk) {
      res.status(200).json({ ok: true, persistent: true, config: clean });
      return;
    }

    try {
      await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(clean, null, 2), "utf8");
      res.status(200).json({ ok: true, persistent: true, config: clean });
      return;
    } catch {
      // On read-only serverless deployments without KV, client still persists via browser localStorage
      res.status(200).json({ ok: true, persistent: false, config: clean });
      return;
    }
  }

  res.status(405).json({ ok: false, error: "Method not allowed" });
}
