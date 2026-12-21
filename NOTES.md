# Portfolio — project notes

## Overview
Aditya Sharma's personal portfolio, deployed on GitHub Pages (codesamhita.github.io/portfolio).
- `index.html` (root) — splash/loading page. Preloads the portfolio in a hidden iframe, then redirects.
- `portfolio_v7_1/Aditya Sharma - Portfolio.dc.html` — the live portfolio (DC template + `support.js` runtime,
  data from `portfolio_v7_1/data/portfolio.json`, falling back to the inline `<script id="portfolio-data">`).
- `portfolio_v7_1/Resume.dc.html` — resume page.
- Older versions kept in `portfolio v6/`, `portfolio_v7/`, `index-bak.html`. `1/` holds unrelated exam-lookup pages.

## How to run
Static site, no build. Serve the repo root, e.g. `python -m http.server 8123`, open http://localhost:8123/
(`.claude/launch.json` has this as the "portfolio" config). Fetching `data/portfolio.json` needs http://, not file://.

## Structure
- Portfolio logic: `class Component extends DCLogic` at the bottom of the `.dc.html` (renderVals() feeds `{{ }}` bindings).
- Images: `portfolio_v7_1/assets/` (projects/<name>/N.jpg, certs/, gallery/, profile.jpg).
- Auto image discovery probes `<folder>/<N+1>.<ext>` for project folders that use numbered files.

## Decisions
- Overlays (lightbox, skill card) sit outside `<main>`: main has `z-index:1`, which kept them under the fixed header.
- Contact form has no backend → it opens a pre-filled `mailto:` to the site owner's address.
- Image discovery only scans folders already using 1..999 numbering, HEAD only (GET retry only on 405/501), once per folder.

## Known issues / TODO
- LinkedIn URL differs: splash `index.html` uses `/in/aditya-sharma-profile`, portfolio data uses `/in/aditya-sharma-8679802b3`. Owner to confirm which is current.
- Splash uses the Tailwind Play CDN (fine for now, not meant for production).
- Each project folder still costs ~3 HEAD 404s per load for discovery (by design).

## Log
- 2026-12-21 — Front-end bug fix pass (see CHAT_LOG.md). Fixed: splash profile image path, fixed 1024px viewport,
  card cut off on short screens, tilt overridden by float animation (splash + portrait), particle line opacity,
  mouse reset on every element crossing, share copy fallback; portfolio header covering lightbox/skill card,
  cert hover preview never wired, nav highlight vanishing in Moments, fake contact form, doubled/needless image
  probes (~136 → 30 requests), typed roles ignoring inline data.
