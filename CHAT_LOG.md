# Chat log

> Standing instruction: this file records the chat in case the conversation is lost. Record every user
> message word for word, and a summary of each reply (what was found, made, decided, links and file paths).
> Append under a dated heading (YYYY-MM-DD) before ending every turn.

## 2026-12-21

**User:** see the files and fix the bugs in the portfolio front end.

**Reply (summary):** Found the live front end is root `index.html` (splash) → `portfolio_v7_1/Aditya Sharma - Portfolio.dc.html`.
Ran it locally (python http.server, port 8123) and checked it in the browser.

Fixed in `index.html`:
- Profile photo pointed at `../assets/profile.jpg` (outside the site) → `portfolio_v7_1/assets/profile.jpg`.
- `viewport width=1024` broke phones → `width=device-width, initial-scale=1`.
- Card top was cut off on short screens → `align-items: safe center`.
- Mouse tilt never showed (CSS float animation overrides inline transform) → pause animation while tilting.
- Particle link opacity went negative on big screens; particles linked to themselves → normalised to the threshold.
- Mouse position reset on every element crossing → only when leaving the window.
- Share fallback now uses the Clipboard API and reports failure.

Fixed in `portfolio_v7_1/Aditya Sharma - Portfolio.dc.html`:
- Floating header was drawn over the lightbox and skill card → moved overlays out of `<main>`.
- Portrait tilt overridden by "floaty" animation → paused during tilt, restored on leave.
- Certificate hover preview code existed but was never wired → added `setupCertHover()`.
- Nav highlight disappeared while in "Moments" → Work stays active there.
- Contact form always said "service unavailable" → now opens a pre-filled email.
- Image discovery: no duplicate GET after a 404, skips camera/timestamp-named folders, no rescans (~136 → 30 requests).
- Typed role text now reads roles from data at tick time.

Open: LinkedIn URL differs between splash and portfolio data (needs the owner's confirmation).
Added `NOTES.md`, `CHAT_LOG.md`, `.claude/launch.json`. Nothing committed.
