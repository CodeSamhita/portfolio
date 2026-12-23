import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { use3DLevel } from '../three/use3D.js';

const BackgroundField = lazy(() => import('../three/BackgroundField.jsx'));
import { Home, Images, LayoutGrid, MessageCircle, User } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import NeuralNet from './NeuralNet.jsx';
import { useExtras } from '../lib/network.js';
import { RESUME_URL } from '../lib/site.js';
import { btn } from './ui.jsx';

const TOP_LINKS = [
  { id: 'work', label: 'Projects' },
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Journey' },
  { id: 'moments', label: 'Moments' },
  { id: 'contact', label: 'Contact' },
];

export function TopBar({ active, onConnect }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  return (
    <header className="glass fixed inset-x-2.5 top-2.5 z-40 mx-auto flex min-h-[56px] max-w-[1180px] items-center justify-between gap-3 overflow-hidden rounded-[20px] py-1.5 pl-2 pr-1.5 md:inset-x-3.5 md:top-3.5 md:min-h-16 md:rounded-[22px] md:pl-3 md:pr-2.5">
      <a href="#home" className="flex min-w-0 items-center gap-2.5 no-underline md:gap-3" aria-label="Aditya Sharma, back to top">
        <span className="grid size-[38px] shrink-0 place-items-center rounded-xl bg-[linear-gradient(140deg,var(--color-iris),#8a7dff_60%,var(--color-lagoon))] font-display text-sm font-semibold text-white md:size-[42px] md:rounded-[14px]">AS</span>
        <span className="truncate font-display text-[13.5px] font-medium md:text-[15px]">Aditya Sharma</span>
      </a>

      <nav aria-label="Sections" className="hidden gap-0.5 md:flex">
        {TOP_LINKS.map((l) => (
          <a key={l.id} href={`#${l.id}`} aria-current={active === l.id ? 'true' : undefined}
            className="relative rounded-xl px-2.5 py-2 font-medium text-ink-2 no-underline transition-colors hover:text-ink lg:px-3.5">
            {active === l.id && (
              <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-xl bg-iris/12" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <span className={active === l.id ? 'text-iris' : ''}>{l.label}</span>
          </a>
        ))}
      </nav>

      <div className="flex shrink-0 gap-2">
        <span className="hidden lg:block"><a href={RESUME_URL} className={btn('ghost', 'sm')}>Resume</a></span>
        <button type="button" onClick={onConnect} className={btn('primary', 'sm', 'max-md:min-h-10 max-md:px-3.5 max-md:text-sm')}>Let's talk</button>
      </div>

      <motion.span aria-hidden="true" style={{ scaleX: progress }}
        className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[linear-gradient(90deg,var(--color-iris),var(--color-lagoon))]" />
    </header>
  );
}

const TABS = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'work', label: 'Projects', Icon: LayoutGrid },
  null, // centre: Talk
  { id: 'about', label: 'About', Icon: User },
  { id: 'moments', label: 'Moments', Icon: Images },
];

// Thumb-reachable bar for phones; the raised centre button opens the contact sheet.
export function TabBar({ active, onConnect }) {
  const tabActive = active === 'journey' ? 'about' : active === 'contact' ? null : active;
  const ref = useRef(null);
  useEffect(() => {
    // keep the last section reachable above the bar
    document.documentElement.style.setProperty('--tabbar-space', '104px');
  }, []);
  return (
    <nav ref={ref} aria-label="Sections"
      className="glass fixed inset-x-2.5 bottom-[calc(10px+env(safe-area-inset-bottom))] z-45 grid grid-cols-5 items-end rounded-3xl px-1 pb-1.5 pt-1.5 md:hidden">
      {TABS.map((t, i) =>
        t ? (
          <a key={t.id} href={`#${t.id}`} aria-current={tabActive === t.id ? 'true' : undefined}
            className={`relative flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-2xl py-1 text-[11px] leading-tight font-semibold no-underline transition-colors ${tabActive === t.id ? 'text-iris' : 'text-ink-3'}`}>
            {tabActive === t.id && (
              <motion.span layoutId="tab-pill" className="absolute inset-0 -z-10 rounded-2xl bg-iris/10" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
            )}
            <t.Icon size={22} strokeWidth={1.9} />
            <span>{t.label}</span>
          </a>
        ) : (
          <button key={i} type="button" onClick={onConnect} aria-label="Contact Aditya"
            className="relative -mt-5 flex size-[60px] flex-col items-center justify-center gap-0.5 justify-self-center rounded-[22px] bg-[linear-gradient(140deg,var(--color-iris),#7e6bff_60%,var(--color-lagoon))] text-xs font-semibold text-white shadow-[0_14px_28px_-10px_rgba(91,76,255,.8)] transition active:scale-95">
            <MessageCircle size={24} strokeWidth={2} />
            <span>Talk</span>
          </button>
        ),
      )}
    </nav>
  );
}

function CssBlobs() {
  return (
    <>
      <span className="absolute -left-[12vmax] -top-[10vmax] size-[46vmax] animate-drift-1 rounded-full bg-[#b8b0ff] opacity-70 blur-[70px]" />
      <span className="absolute -right-[14vmax] top-[18vh] size-[40vmax] animate-drift-2 rounded-full bg-[#9fe7dc] opacity-70 blur-[70px]" />
      <span className="absolute -bottom-[16vmax] left-[22vw] size-[34vmax] animate-drift-3 rounded-full bg-peach opacity-55 blur-[70px]" />
      <span className="absolute -top-[8vmax] right-[18vw] size-[26vmax] animate-drift-2 rounded-full bg-sky opacity-55 blur-[70px] [animation-direction:alternate-reverse]" />
    </>
  );
}

// PC: a live 3D colour field. Phones / reduced motion / no WebGL: the CSS blobs.
export function Background() {
  const level = use3DLevel();
  const use3D = useExtras() && level === 'full';
  const [live, setLive] = useState(false);
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[radial-gradient(120%_80%_at_10%_0%,#f7f9ff_0%,var(--color-mist)_55%,#e6edfb_100%)]">
      {/* the CSS colours stay until the 3D ones are really on screen, then the two cross-fade */}
      <div className={`absolute inset-0 transition-opacity duration-[1500ms] ${live && use3D ? 'opacity-0' : ''}`}><CssBlobs /></div>
      {use3D && (
        <div className={`absolute inset-0 transition-opacity duration-[1500ms] ${live ? '' : 'opacity-0'}`}>
          <Suspense fallback={null}><BackgroundField onFrame={() => setLive(true)} /></Suspense>
        </div>
      )}
      <NeuralNet />
    </div>
  );
}
