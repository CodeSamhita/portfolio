# Portfolio v8 — source

Built with **Vite + React 19**, styled with **Tailwind CSS v4**, animated with **Motion**,
accessible dialogs from **Radix UI**, swipeable galleries from **Embla Carousel**,
icons from **Lucide**, fonts self-hosted via **Fontsource** (Unbounded + Instrument Sans).

The built site goes to `../portfolio_v8/` (plain HTML/CSS/JS) and is what GitHub Pages serves.

## Content
Text, projects, photos lists and contacts come from `../portfolio_v7_1/data/portfolio.json`
(shared with v7.1). The page fetches it live, so **editing that file needs no rebuild**.
Photos are read from `../portfolio_v7_1/assets/`.

## Commands (needs Node.js)
```
npm install        # once, downloads the libraries
npm run dev        # live preview at http://localhost:5173
npm run build      # writes the final site to ../portfolio_v8/
```
Commit `portfolio_v8/` after building; `node_modules/` stays out of git.

## Layout
- `src/App.jsx` — page assembly, which dialog is open
- `src/sections/` — Hero, Projects, About (skills explainer), Journey (timeline + certificates), Moments, Contact
- `src/components/` — Navigation (PC top bar, phone tab bar, background), Dialogs (Talk sheet, photo/project viewer), ContactWays, ui helpers
- `src/lib/` — paths/links/labels (`site.js`), data + active-section hooks
- `src/index.css` — Tailwind theme tokens (colours, fonts, radii, animations) and the `glass` utilities
