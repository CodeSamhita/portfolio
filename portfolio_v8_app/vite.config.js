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

export default defineConfig({
  // relative paths so the built site works from any GitHub Pages sub-folder
  base: './',
  plugins: [react(), tailwindcss(), shareV71, saveDetails, landingToRoot],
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
