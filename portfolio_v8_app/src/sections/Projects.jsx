import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bot, Images } from 'lucide-react';
import Pic from '../components/Pic.jsx';
import { WhatsAppIcon } from '../components/BrandIcons.jsx';
import { SectionHead, btn } from '../components/ui.jsx';
import { asset, categoryName, monthLabel, waLink } from '../lib/site.js';

const photos = (p) => (p.images?.length ? p.images : p.image ? [p.image] : []).map(asset);

export const projectItem = (p, start = 0) => ({
  kind: 'project',
  title: p.title,
  meta: [categoryName(p.cat), monthLabel(p.date)].filter(Boolean).join(', '),
  desc: p.desc,
  highlight: p.highlight,
  tech: p.tech,
  links: p.links,
  problem: p.problem,
  outcome: p.outcome,
  extra: p.extra,
  status: p.status,
  images: photos(p),
  start,
});

// One panel: a big display on top, every build as a tile below it. Projects ticked "featured" in the details editor
// come first with larger tiles; tapping any tile puts that build on the display.
export default function Projects({ projects, onOpen }) {
  const ticked = projects.filter((p) => p.featured);
  const featured = ticked.length ? ticked : projects.slice(0, 4);
  const rest = projects.filter((p) => !featured.includes(p)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const [picked, setPicked] = useState(null);
  const panel = useRef(null);
  const reduce = useReducedMotion();
  const p = projects.find((x) => x.title === picked) || featured[0];
  if (!p) return null;

  const choose = (b) => {
    setPicked(b.title);
    // lower tiles: bring the display back into view so the change is seen
    if (panel.current.getBoundingClientRect().top < 0) panel.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  const tile = (b, big) => <Tile key={b.title} b={b} big={big} on={b === p} onPick={() => choose(b)} />;

  return (
    <section id="work" className="pt-[clamp(56px,8vw,110px)]">
      <SectionHead title="Things I've built">
        Most of my builds do the same three things: notice something, work it out, then act on it. Pick one to see it.
      </SectionHead>

      <div ref={panel} className="glass scroll-mt-[92px] rounded-panel p-[clamp(12px,2vw,26px)]">
        <Stage p={p} reduce={reduce} onOpen={onOpen} />
        <div role="group" aria-label="Choose a build" className="mt-6 flex flex-col gap-2.5 md:mt-[clamp(16px,2vw,26px)] md:gap-3">
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-3">{featured.map((b) => tile(b, true))}</div>
          {rest.length > 0 && <div className="grid grid-cols-2 gap-2.5 md:flex md:flex-wrap md:gap-3">{rest.map((b) => tile(b, false))}</div>}
        </div>
      </div>
    </section>
  );
}

function Tile({ b, big, on, onPick }) {
  const src = photos(b)[0];
  return (
    <button type="button" aria-pressed={on} onClick={onPick}
      className={`group flex min-w-0 rounded-[18px] p-1.5 text-left transition duration-200 md:rounded-[20px] md:p-2 ${big ? 'flex-col' : 'items-center gap-2 md:flex-[1_1_22%] md:gap-3'} ${on
        ? 'bg-iris text-white shadow-[0_18px_34px_-14px_rgba(91,76,255,.75)]'
        : 'bg-white text-ink shadow-[0_14px_30px_-16px_rgba(36,44,110,.5)] hover:text-iris hover:shadow-[0_18px_34px_-14px_rgba(36,44,110,.6)]'}`}>
      <span className={`relative block shrink-0 overflow-hidden rounded-[13px] bg-[#dfe6ff] ${big ? 'aspect-[16/9] w-full' : 'size-10 md:size-[58px]'}`}>
        {src ? <Pic src={src} imgClass={big ? 'object-[50%_4%]' : ''} /> : <span className="grid size-full place-items-center text-iris"><Bot size={26} aria-hidden="true" /></span>}
      </span>
      <span className={`block min-w-0 hyphens-auto break-words font-semibold leading-tight ${big ? 'px-1 pb-1 pt-2 text-[14.5px] md:px-1.5 md:pb-1.5 md:pt-2.5 md:text-[16px]' : 'text-[13px] md:pr-2 md:text-[15px]'}`}>{b.title.split(' — ').at(big ? -1 : 0)}</span>
    </button>
  );
}

function Stage({ p, reduce, onOpen }) {
  const imgs = photos(p);
  const fade = reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.35 } };

  return (
    <div className="grid grid-cols-1 gap-x-[clamp(24px,3.4vw,48px)] gap-y-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
      <button type="button" onClick={() => imgs.length && onOpen(projectItem(p))} aria-label={`See the photos of ${p.title}`}
        className="group relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#dfe6ff] p-0 md:aspect-[3/2]">
        <AnimatePresence initial={false}>
          <motion.span key={p.title} {...fade} className="absolute inset-0 block">
            {imgs[0]
              ? <Pic src={imgs[0]} imgClass="object-[50%_4%] group-hover:scale-[1.02]" />
              : <span className="grid size-full place-items-center text-iris"><Bot size={72} strokeWidth={1.2} aria-hidden="true" /></span>}
          </motion.span>
        </AnimatePresence>
        {imgs.length > 1 && (
          <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-ink/65 px-3 py-1.5 text-[13.5px] font-semibold text-white">
            <Images size={15} aria-hidden="true" />{imgs.length} photos
          </span>
        )}
      </button>

      <div className="px-1.5 md:px-0 md:pr-3" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={p.title} {...fade} transition={{ duration: 0.2 }}>
            <h3 className="text-[clamp(24px,2.4vw,32px)]">{p.title}</h3>
            <p className="mt-1.5 text-[15px] text-ink-3">{[categoryName(p.cat), monthLabel(p.date)].filter(Boolean).join(', ')}</p>
            <p className="mt-3 max-w-[52ch] text-ink-2">{p.desc}</p>
            <Signal p={p} />
            {p.highlight && <p className="mt-4 max-w-[52ch] text-[15px] font-semibold text-ink">{p.highlight}</p>}
            {p.tech?.length > 0 && <p className="mt-3 max-w-[52ch] text-[15px] text-ink-2">Built with {p.tech.join(', ')}.</p>}
            <div className="mt-5 flex flex-wrap gap-2.5">
              {imgs.length > 0 && <button type="button" onClick={() => onOpen(projectItem(p))} className={btn('primary', 'md')}>See how it's built</button>}
              <a href={waLink(`Hi Aditya, I'd like to know more about your ${p.title}.`)} target="_blank" rel="noopener" className={btn('glass', 'md')}>
                <WhatsAppIcon size={19} />Ask about it
              </a>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// What this build does with the world, as a signal travelling through three nodes.
function Signal({ p }) {
  const steps = [['Notices', p.senses], ['Works out', p.thinks], ['Acts', p.acts]].filter(([, v]) => v);
  if (steps.length < 2) return null;
  return (
    <ol className="signal relative m-0 mt-6 flex list-none flex-col gap-5 p-0 pl-9">
      {steps.map(([k, v], i) => (
        <li key={k} className="relative">
          <span aria-hidden="true" style={{ animationDelay: `${i * 1.1}s` }} className="signal-node absolute -left-9 top-[5px] size-[18px] rounded-full border-[4px] border-iris bg-white" />
          <span className="block text-sm font-semibold text-iris">{k}</span>
          <span className="block text-[17px] font-medium leading-snug text-ink">{v}</span>
        </li>
      ))}
    </ol>
  );
}
