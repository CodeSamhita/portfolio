import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');

// The landing page has to live at the repo root (it's what codesamhita.github.io/portfolio/ opens).
// After building, move portfolio_v8/splash.html to ../index.html and point its asset links into portfolio_v8/.
const landingToRoot = {
  name: 'landing-to-repo-root',
  apply: 'build',
  closeBundle() {
    const out = path.join(repoRoot, 'portfolio_v8', 'splash.html');
    if (!fs.existsSync(out)) return;
    const html = fs.readFileSync(out, 'utf8').replace(/\r\n?/g, '\n').replaceAll('"./assets/', '"./portfolio_v8/assets/');
    fs.writeFileSync(path.join(repoRoot, 'index.html'), html);
    fs.unlinkSync(out);
  },
};

// Dev-only: the "Your details" form (details.html) posts here to save the shared data file.
// A dated backup of the previous file goes to portfolio_v7_1/data/backups/ first.
const saveDetails = {
  name: 'save-details',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__save-details', (req, res) => {
      if (req.method === 'GET') return res.end('ready'); // the editor checks this to know Save can work
      if (req.method !== 'POST') { res.statusCode = 405; return res.end('POST only'); }
      let body = '';
      req.on('data', (c) => { body += c; if (body.length > 5e6) req.destroy(); });
      req.on('end', () => {
        try {
          const data = JSON.parse(body);
          if (!data || !Array.isArray(data.projects) || !data.contact) throw new Error('Unexpected data shape');
          const file = path.join(repoRoot, 'portfolio_v7_1', 'data', 'portfolio.json');
          const dir = path.join(path.dirname(file), 'backups');
          fs.mkdirSync(dir, { recursive: true });
          fs.copyFileSync(file, path.join(dir, `portfolio-${new Date().toISOString().replace(/[:.]/g, '-')}.json`));
          fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
          res.end('ok');
        } catch (e) { res.statusCode = 400; res.end(String(e.message || e)); }
      });
    });
  },
};

// During `npm run dev`, serve the shared v7.1 data + photos (../portfolio_v7_1/…)
// so the preview uses exactly the same files the live site reads.
const shareV71 = {
  name: 'share-portfolio-v7_1',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = decodeURIComponent((req.url || '').split('?')[0]);
      if (!url.startsWith('/portfolio_v7_1/')) return next();
      const file = path.join(repoRoot, url);
      if (!file.startsWith(repoRoot) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
      const types = { '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.html': 'text/html', '.js': 'text/javascript' };
      res.setHeader('Content-Type', types[path.extname(file).toLowerCase()] || 'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    });
  },
};

// First paint without waiting for JavaScript: put the headline, intro and portrait straight into the HTML.
// React replaces this markup as soon as it starts. Keep the classes in step with Hero.jsx / Splash.jsx.
const esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const blob = '[border-radius:58%_42%_46%_54%/50%_56%_44%_50%]';
const button = 'inline-flex items-center justify-center font-semibold no-underline rounded-ctl border';
const heroShell = (p, c = {}) => `
<main class="mx-auto w-[min(1180px,100%-2*clamp(18px,4.5vw,56px))]">
  <section class="grid grid-cols-1 items-center gap-6 pt-[88px] md:min-h-[min(100svh,920px)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,.9fr)] md:gap-[clamp(32px,5vw,72px)] md:pt-[calc(64px+clamp(40px,7vw,90px))]">
    <div>
      <p class="mb-4 text-lg font-semibold text-iris">👋 Hi, I'm Aditya</p>
      <h1 class="max-w-[15ch] text-[clamp(26px,7.4vw,34px)] leading-[1.06] tracking-[-0.03em] md:text-[clamp(40px,5.2vw,70px)] md:leading-[1.04] md:tracking-[-0.035em]">${esc(p.headline)}</h1>
      <p class="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-ink-2 md:mt-5 md:text-[clamp(17px,.5vw+15px,20px)] md:leading-[1.6]">${esc(p.intro)}</p>
      <div class="mt-6 flex gap-2.5 md:mt-7 md:gap-3">
        <a href="${esc(c.whatsappUrl)}" class="${button} min-h-12 flex-1 border-transparent bg-iris px-3 text-white md:min-h-14 md:flex-none md:px-7">Say hello</a>
        <a href="mailto:${esc(c.email)}" class="${button} glass-soft min-h-12 flex-1 px-3 text-ink md:min-h-14 md:flex-none md:px-7">Email me</a>
      </div>
      <div class="load-track mt-8 max-w-[220px]" role="progressbar" aria-label="Loading the rest of the page"></div>
    </div>
    <div class="relative -order-1 w-[min(68vw,290px)] justify-self-start md:order-none md:w-[min(100%,440px)] md:justify-self-center">
      <div class="aspect-square overflow-hidden border-[6px] border-white/75 bg-[#dfe6ff] ${blob}">
        <img src="../portfolio_v7_1/assets/profile-480.webp" alt="Portrait of Aditya Sharma" width="480" height="480" fetchpriority="high" class="size-full object-cover object-[50%_18%]">
      </div>
    </div>
  </section>
</main>`;
const splashShell = () => `
<main class="grid min-h-svh place-items-center px-4 py-10">
  <div class="glass-strong w-full max-w-[460px] rounded-panel px-[clamp(20px,5vw,40px)] pb-7 pt-9 text-center">
    <div class="mx-auto size-[132px] overflow-hidden border-[5px] border-white/80 bg-[#dfe6ff] ${blob}">
      <img src="portfolio_v7_1/assets/profile-480.webp" alt="Aditya Sharma" width="132" height="132" fetchpriority="high" class="size-full object-cover object-[50%_18%]">
    </div>
    <h1 class="mt-5 text-[clamp(30px,7vw,40px)] leading-none">Aditya Sharma</h1>
    <p class="mx-auto mt-3 max-w-[34ch] text-ink-2">I build robots, smart devices and the software that runs them. M.Tech in Data Science, Bengaluru.</p>
    <div class="load-track mt-8" role="progressbar" aria-label="Loading"></div>
    <a href="portfolio_v8/index.html" class="${button} mt-6 min-h-14 w-full border-transparent bg-iris px-7 py-3.5 text-[17px] text-white">Open my portfolio</a>
  </div>
</main>`;
const firstPaint = {
  name: 'first-paint',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      const page = path.basename(ctx.filename);
      if (page !== 'index.html' && page !== 'splash.html') return html;
      const data = JSON.parse(fs.readFileSync(path.join(repoRoot, 'portfolio_v7_1', 'data', 'portfolio.json'), 'utf8'));
      const shell = page === 'index.html' ? heroShell(data.profile || {}, data.contact) : splashShell();
      return html.replace('<div id="root"></div>', () => `<div id="root">${shell}</div>`);
    },
  },
};

export default defineConfig({
  // relative paths so the built site works from any GitHub Pages sub-folder
  base: './',
  plugins: [react(), tailwindcss(), shareV71, saveDetails, firstPaint, landingToRoot],
  server: { fs: { allow: [repoRoot] } },
  build: {
    outDir: path.resolve(repoRoot, 'portfolio_v8'),
    emptyOutDir: true,
    assetsDir: 'assets',
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        resume: path.resolve(import.meta.dirname, 'resume.html'),
        splash: path.resolve(import.meta.dirname, 'splash.html'),
      },
    },
  },
});
