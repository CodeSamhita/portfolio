import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Images, RotateCcw } from 'lucide-react';
import { SectionHead } from '../components/ui.jsx';
import { asset } from '../lib/site.js';

// Bento mosaic, balanced so every row is full: 2 cols (phone) = 10 cells, 3 cols = 9, 4 cols = 12.
const span = ['col-span-2 row-span-2', '', '', 'lg:col-span-2', 'lg:col-span-2', 'col-span-2 md:col-span-1 lg:col-span-2'];

export default function Moments({ gallery, onOpen }) {
  return (
    <section id="moments" className="pt-[clamp(56px,8vw,110px)]">
      <SectionHead title="Moments along the way">Expos, research visits and build nights. Tap a card to flip it over and read the story.</SectionHead>
      <div className="grid auto-rows-[150px] grid-cols-2 gap-2.5 sm:auto-rows-[170px] md:grid-cols-3 md:gap-3.5 lg:auto-rows-[clamp(150px,16vw,210px)] lg:grid-cols-4">
        {gallery.map((g, i) => <FlipCard key={g.title} g={g} delay={i * 700} className={span[i % span.length]} onOpen={onOpen} />)}
      </div>
    </section>
  );
}

function FlipCard({ g, delay, className, onOpen }) {
  const [flipped, setFlipped] = useState(false);
  const [shot, setShot] = useState(0);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef(null);
  const reduce = useReducedMotion();
  const imgs = (g.images || []).map(asset);

  // Live slideshow on the front: each card cycles its photos on its own beat while on screen.
  useEffect(() => {
    if (!box.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (reduce || flipped || hover || !seen || imgs.length < 2) return;
    let id;
    const start = setTimeout(() => {
      setShot((s) => (s + 1) % imgs.length);
      id = setInterval(() => { if (!document.hidden) setShot((s) => (s + 1) % imgs.length); }, 4200);
    }, 2600 + delay);
    return () => { clearTimeout(start); clearInterval(id); };
  }, [reduce, flipped, hover, seen, imgs.length, delay]);
  const count = `${imgs.length} ${imgs.length === 1 ? 'photo' : 'photos'}`;
  const face = 'absolute inset-0 overflow-hidden rounded-card [backface-visibility:hidden] [-webkit-backface-visibility:hidden]';

  return (
    <div ref={box} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} className={`[perspective:1200px] ${className}`}>
      <div className="relative size-full transition-transform duration-700 ease-fluid [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}>
        {/* front */}
        <button type="button" onClick={() => setFlipped(true)} aria-hidden={flipped} tabIndex={flipped ? -1 : 0}
          aria-label={`${g.title}, ${count}. Flip to read more`}
          className={`${face} group cursor-pointer bg-[#dfe6ff] p-0 text-left shadow-[0_18px_50px_-22px_rgba(36,44,110,.35)]`}>
          {imgs.map((src, k) => (Math.abs(k - shot) <= 1 || k === 0) && (
            <img key={src} src={src} alt="" loading="lazy"
              className={`absolute inset-0 size-full object-cover transition-[opacity,transform] duration-[1200ms] ease-fluid group-hover:scale-105 ${k === shot ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'}`} />
          ))}
          {imgs.length > 1 && (
            <span aria-hidden="true" className="absolute right-2.5 top-2.5 flex gap-1">
              {imgs.map((_, k) => <span key={k} className={`h-1.5 rounded-full bg-white shadow transition-all duration-500 ${k === shot ? 'w-4 opacity-100' : 'w-1.5 opacity-60'}`} />)}
            </span>
          )}
          <span className="glass-soft absolute inset-x-1.5 bottom-1.5 block rounded-[14px] px-2.5 py-2 sm:inset-x-2.5 sm:bottom-2.5 sm:px-3.5 sm:py-2.5">
            <b className="block text-[14px] leading-tight sm:text-[15px]">{g.title}</b>
            <span className="hidden text-[13px] text-ink-3 sm:block">{count}</span>
          </span>
        </button>
        {/* back */}
        <div aria-hidden={!flipped}
          className={`${face} glass-strong flex flex-col gap-2 p-3.5 [transform:rotateY(180deg)] sm:p-5`}>
          <b className="font-display text-[15px] font-medium leading-tight sm:text-[17px]">{g.title}</b>
          <p className="line-clamp-4 text-[13.5px] text-ink-2 sm:text-[15px]">{g.note}</p>
          <div className="mt-auto flex flex-wrap gap-2">
            <button type="button" tabIndex={flipped ? 0 : -1} onClick={() => onOpen({ kind: 'moment', title: g.title, desc: g.note, meta: count, images: imgs })}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-iris px-3.5 text-sm font-semibold text-white hover:bg-iris-deep">
              <Images size={16} aria-hidden="true" />See {count}
            </button>
            <button type="button" tabIndex={flipped ? 0 : -1} onClick={() => setFlipped(false)} aria-label="Flip back"
              className="grid size-10 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink-2 hover:text-ink">
              <RotateCcw size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
