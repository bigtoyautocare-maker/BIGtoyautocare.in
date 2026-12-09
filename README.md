# BIGtoy Autocare — 360° Scroll Showcase & Storefront

Interactive 118-frame canvas scroll animation for **BIGtoy Auto Care — Ultra Foam Wash Shampoo**, integrated with the full static multi-page storefront.

## Project Structure

- `index.html`, `styles.css`, `assets/scroll-experience.js` — Transparent glassmorphic top navigation, 118-frame scroll sequence (`frames/`), and storefront sections.
- `frames/` — 118 studio product rotation & snow-foam frames (`ezgif-frame-001.jpg` – `ezgif-frame-118.jpg`).
- `uploads/` — All local product, action, and brand PNG assets.
- `shop-all/`, `product-detail*/`, `about-contact/`, `account-tracking/`, `checkout/` — Static HTML storefront subpages.
- `vercel.json` — Static Vercel routing and long-lived asset cache headers.
- `scripts/dev-server.mjs` — Zero-dependency Node.js local development server.

## Run Locally

```bash
npm start
```

Then open [http://localhost:5180/](http://localhost:5180/). You can override the port with `PORT=3000 npm start`.

## Deploy to Vercel

This project is structured as a static site with `vercel.json` at the repository root—no build step is required:

1. Import this GitHub repository in [Vercel](https://vercel.com/new).
2. Leave **Framework Preset** as **Other** and **Build Command** empty (Output Directory `.`).
3. Click **Deploy**.
