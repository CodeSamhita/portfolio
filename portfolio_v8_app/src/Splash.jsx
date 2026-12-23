import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Mail, Share2 } from 'lucide-react';
import { Background } from './components/Navigation.jsx';
import { GitHubIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './components/BrandIcons.jsx';
import { ToastProvider, btn, copyText, useToast } from './components/ui.jsx';
import { networkSpeed } from './lib/network.js';
import { usePortfolioData } from './lib/usePortfolioData.js';
import { EMAIL, PORTFOLIO_URL, PROFILE_IMG, RESUME_URL, V8_BASE, waLink } from './lib/site.js';

const X_URL = 'https://x.com/Aditya85946983';

const XIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58l11.09 14.47Z" />
  </svg>
);

const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

// Fetch only what the portfolio needs to show its text and portrait. Photos and 3D load later, over there.
// Resolves when those are cached, or after 7 s once we know the portfolio is reachable: its page already
// contains the headline and portrait, so it is better to open it than to keep someone waiting here.
async function preload({ onProgress, onRetry, alive }) {
  let html;
  while (html === undefined && alive()) {
    try {
      const res = await fetch(PORTFOLIO_URL, { signal: AbortSignal.timeout?.(12000) });
      if (!res.ok) throw new Error(String(res.status));
      html = await res.text();
    } catch { onRetry(); await pause(2500); }
  }
  if (!alive()) return;
  const assets = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map((m) => V8_BASE + m[1]);
  const urls = [...new Set([...assets, PROFILE_IMG])];
  let done = 1;
  const total = urls.length + 1;
  onProgress(done / total);
  const files = urls.map((u) => fetch(u).then((r) => r.blob()).catch(() => null).finally(() => onProgress(++done / total)));
  await Promise.race([Promise.all(files), pause(7000)]);
}

// The built page already contains this card (see vite.config.js); don't animate it in a second time.
const alreadyPainted = performance.getEntriesByName('first-contentful-paint').length > 0;

function Landing() {
  const data = usePortfolioData();
  const toast = useToast();
  const reduce = useReducedMotion();
  const [real, setReal] = useState(0); // share of files that have arrived
  const [shown, setShown] = useState(0); // what the bar displays
  const [weak, setWeak] = useState(false);
  const [ready, setReady] = useState(false);
  // visitor picked something here (or opened with ?stay), so don't whisk them away
  const [stay, setStay] = useState(() => new URLSearchParams(location.search).has('stay'));

  useEffect(() => {
    let alive = true;
    const t0 = performance.now();
    preload({ alive: () => alive, onProgress: (p) => { if (alive) { setWeak(false); setReal(p); } }, onRetry: () => { if (alive) setWeak(true); } })
      .then(() => pause(Math.max(0, 1500 - (performance.now() - t0)))) // long enough to see who this is
      .then(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, []);

  // Glide towards the real progress, and keep creeping a little between files. Never reaches 100 while waiting.
  useEffect(() => {
    if (ready) { setShown(1); return undefined; }
    const id = setInterval(() => setShown((s) => {
      const goal = Math.min(0.96, real + 0.18);
      return s + Math.max(0, goal - s) * (s < real ? 0.12 : 0.015);
    }), 100);
    return () => clearInterval(id);
  }, [real, ready]);

  // replace(): the Back button then leaves the site instead of bouncing through this page again
  useEffect(() => {
    if (!ready || stay) return undefined;
    networkSpeed(); // remembers the measured speed for the portfolio page
    const t = setTimeout(() => window.location.replace(PORTFOLIO_URL), 500);
    return () => clearTimeout(t);
  }, [ready, stay]);
  useEffect(() => {
    const back = (e) => { if (e.persisted) setStay(true); };
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const c = data.contact || {};
  const links = [
    { label: 'WhatsApp', href: c.whatsappUrl || waLink("Hi Aditya, I found your portfolio and wanted to say hello."), icon: WhatsAppIcon, tint: 'bg-[#1FAA59]' },
    { label: 'LinkedIn', href: c.linkedinUrl, icon: LinkedInIcon, tint: 'bg-[#0A66C2]' },
    { label: 'GitHub', href: c.githubUrl, icon: GitHubIcon, tint: 'bg-ink' },
    { label: 'Instagram', href: c.instagramUrl, icon: InstagramIcon, tint: 'bg-[linear-gradient(45deg,#f9a03f,#e1306c,#833ab4)]' },
    { label: 'X', href: c.xUrl || X_URL, icon: XIcon, tint: 'bg-black' },
    { label: 'Email', href: `mailto:${EMAIL}`, icon: (p) => <Mail {...p} />, tint: 'bg-iris' },
  ].filter((l) => l.href);

  const share = async () => {
    setStay(true);
    const url = location.href.split('#')[0];
    if (navigator.share) {
      try { await navigator.share({ title: 'Aditya Sharma, portfolio', url }); } catch { /* cancelled */ }
    } else {
      toast((await copyText(url)) ? 'Link copied' : 'Copy failed, please copy the address bar');
    }
  };

  const pct = Math.round(shown * 100);
  const status = weak ? 'Weak connection, still trying…' : ready ? 'Opening the portfolio…' : 'Getting the portfolio ready…';
  return (
    <>
      <Background />
      <main className="grid min-h-svh place-items-center px-4 py-10">
        <motion.div
          initial={reduce || alreadyPainted ? false : { opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
          className="glass-strong w-full max-w-[460px] rounded-panel px-[clamp(20px,5vw,40px)] pb-7 pt-9 text-center"
        >
          <div className="mx-auto size-[132px] animate-morph overflow-hidden border-[5px] border-white/80 shadow-[0_30px_60px_-26px_rgba(68,54,230,.55)] [border-radius:58%_42%_46%_54%/50%_56%_44%_50%]">
            <img src={PROFILE_IMG} alt="Aditya Sharma" width="132" height="132" className="size-full object-cover object-[50%_18%]" />
          </div>
          <h1 className="mt-5 text-[clamp(30px,7vw,40px)] leading-none">Aditya Sharma</h1>
          <p className="mx-auto mt-3 max-w-[34ch] text-ink-2">I build robots, smart devices and the software that runs them. M.Tech in Data Science, Bengaluru.</p>

          <h2 className="mt-7 font-sans text-[15px] font-semibold tracking-normal text-ink-3">Say hello in one tap</h2>
          <ul className="m-0 mt-3 flex list-none flex-wrap justify-center gap-2 p-0 sm:gap-2.5">
            {links.map(({ label, href, icon: Icon, tint }) => (
              <li key={label}>
                <a href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener" aria-label={label} title={label}
                  onClick={() => setStay(true)}
                  className={`grid size-[42px] place-items-center rounded-2xl sm:size-12 text-white shadow-[0_10px_22px_-12px_rgba(21,32,63,.6)] transition-transform duration-200 hover:-translate-y-1 active:scale-95 ${tint}`}>
                  <Icon size={22} />
                </a>
              </li>
            ))}
          </ul>

          {ready && stay ? (
            <p className="mt-8 min-h-[34px] text-[15px] font-semibold text-lagoon-deep" role="status">The portfolio is ready. Open it whenever you like.</p>
          ) : (
            <div className="mt-8 min-h-[34px]">
              <div className="flex items-center justify-between text-sm text-ink-3">
                <span role="status">{status}</span>
                <span className="font-semibold tabular-nums text-ink-2">{pct}%</span>
              </div>
              <div className="load-track mt-2" role="progressbar" aria-label="Loading portfolio" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <div className="load-fill light-wave" style={{ width: `${pct}%` }} />
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-2.5">
            <a href={PORTFOLIO_URL} className={btn('primary', 'lg', 'w-full')}>Open my portfolio</a>
            <div className="flex gap-2.5">
              <a href={RESUME_URL} onClick={() => setStay(true)} className={btn('glass', 'md', 'flex-1')}>View resume</a>
              <button type="button" onClick={share} className={btn('glass', 'md', 'flex-1')}><Share2 size={18} />Share</button>
            </div>
          </div>
        </motion.div>
        <p className="mt-6 text-sm text-ink-3">© 2026 Aditya Sharma, Bengaluru</p>
      </main>
    </>
  );
}

export default function Splash() {
  return <ToastProvider><Landing /></ToastProvider>;
}
