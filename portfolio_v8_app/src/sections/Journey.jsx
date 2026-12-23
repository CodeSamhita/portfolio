import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Pic from '../components/Pic.jsx';
import { SectionHead } from '../components/ui.jsx';
import { asset } from '../lib/site.js';

export default function Journey({ data, onOpen }) {
  // Timeline: a real sequence, newest first — education (incl. current M.Tech) and work merged.
  const items = [
    ...(data.education || []).map((e) => ({ kind: 'edu', when: e.span, title: e.title, where: e.place, more: e.details })),
    ...(data.experience || []).map((x) => ({ kind: 'work', when: x.period, title: x.role, where: x.org, what: x.point, more: x.details, link: x.link })),
  ].sort((a, b) => sortKey(b.when) - sortKey(a.when));

  const certs = data.certImages || [];
  const certItems = certs.map((c) => ({ kind: 'cert', title: c.name, desc: c.issuer, meta: 'Certificate', images: certs.map((x) => asset(x.image)) }));

  const reduce = useReducedMotion();
  const [railRef, rail] = useEmblaCarousel(
    { align: 'center', loop: true, skipSnaps: true },
    reduce ? [] : [Autoplay({ delay: 3200, stopOnInteraction: false, stopOnMouseEnter: true, stopOnFocusIn: true })],
  );
  const [edges, setEdges] = useState({ prev: false, next: true });
  const sync = useCallback(() => rail && setEdges({ prev: rail.canScrollPrev(), next: rail.canScrollNext() }), [rail]);

  // 3D coverflow: each card turns and sinks back the further it is from the centre.
  const coverflow = useCallback(() => {
    if (!rail || reduce) return;
    const view = rail.rootNode().getBoundingClientRect();
    const mid = view.left + view.width / 2;
    rail.slideNodes().forEach((node) => {
      const r = node.getBoundingClientRect();
      const d = Math.max(-1.6, Math.min(1.6, (r.left + r.width / 2 - mid) / r.width)); // slides from centre
      // style the card inside: Embla moves the slide itself (with transforms) to make the loop seamless
      const card = node.firstElementChild;
      card.style.transform = `perspective(1100px) rotateY(${-d * 28}deg) translateZ(${-Math.abs(d) * 110}px) scale(${1 - Math.abs(d) * 0.04})`;
      card.style.opacity = String(1 - Math.min(Math.abs(d), 1.5) * 0.28);
      node.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
    });
  }, [rail, reduce]);

  useEffect(() => {
    if (!rail) return;
    const all = () => { sync(); coverflow(); };
    all();
    rail.on('select', all).on('reInit', all).on('scroll', all).on('resize', all);
    return () => { rail.off('select', all).off('reInit', all).off('scroll', all).off('resize', all); };
  }, [rail, sync, coverflow]);

  return (
    <section id="journey" className="pt-[clamp(56px,8vw,110px)]">
      <SectionHead title="My journey so far">Where I've studied, worked and been recognised.</SectionHead>

      <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <ol aria-label="Education and experience" className="glass m-0 flex list-none flex-col rounded-panel p-[clamp(22px,3.4vw,44px)]">
          {items.map((it, i) => (
            <li key={it.title + it.when} className="relative pb-7 pl-8 last:pb-0">
              {i < items.length - 1 && <span aria-hidden="true" className="absolute bottom-[-6px] left-1.5 top-3 w-0.5 bg-[linear-gradient(var(--color-iris),rgba(91,76,255,.15))]" />}
              <span aria-hidden="true" className={`absolute left-0 top-1 size-3.5 rounded-full border-[3px] bg-white ${it.kind === 'edu' ? 'border-lagoon' : 'border-iris'}`} />
              <p className={`text-sm font-semibold ${it.kind === 'edu' ? 'text-lagoon-deep' : 'text-iris'}`}>
                {it.when}{it.kind === 'edu' ? ', studies' : ', work'}
              </p>
              <h3 className="mt-1 text-lg font-medium">{it.title}</h3>
              <p className="mt-0.5 text-[15px] text-ink-2">{it.where}</p>
              {it.what && <p className="mt-2 text-[15px] text-ink-2">{it.what}</p>}
              {it.more?.length > 0 && (
                <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
                  {it.more.map((m) => <li key={m} className="flex gap-2 text-[14.5px] text-ink-2"><span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-ink/30" />{m}</li>)}
                </ul>
              )}
              {it.link && <a href={it.link} target="_blank" rel="noopener" className="mt-2 inline-block text-[14.5px] font-semibold text-iris">See more</a>}
            </li>
          ))}
        </ol>

        <div className="glass rounded-panel p-[clamp(22px,3.4vw,44px)]">
          <h3 className="mb-4 text-[clamp(19px,1.6vw,23px)] font-medium">Recognition</h3>
          <ul className="m-0 flex list-none flex-col gap-4 p-0">
            {(data.highlights || []).map((h) => {
              const [what, ...rest] = h.split(' — ');
              const more = rest.join(' — ');
              return (
                <li key={h} className="text-[15px] leading-normal text-ink-2">
                  <b className="block font-semibold text-ink">{what}</b>
                  {more && more[0].toUpperCase() + more.slice(1)}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mb-4 mt-9 flex items-center justify-between gap-4">
        <h3 className="text-[clamp(19px,1.6vw,23px)] font-medium">Certificates</h3>
        <div className="flex gap-2">
          <button type="button" onClick={() => rail?.scrollPrev()} disabled={!edges.prev} aria-label="Scroll certificates left"
            className="glass grid size-11 place-items-center rounded-full transition hover:text-iris disabled:opacity-40"><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => rail?.scrollNext()} disabled={!edges.next} aria-label="Scroll certificates right"
            className="glass grid size-11 place-items-center rounded-full transition hover:text-iris disabled:opacity-40"><ChevronRight size={20} /></button>
        </div>
      </div>
      <div className="-mx-[clamp(18px,4.5vw,56px)] overflow-hidden py-6" ref={railRef}>
        <div className="-ml-4 flex touch-pan-y [transform-style:preserve-3d]">
          {certs.map((c, i) => (
            <div key={c.name} className="min-w-0 flex-[0_0_74%] pl-4 sm:flex-[0_0_336px]">
              <button type="button"
                onClick={() => (rail && rail.selectedScrollSnap() !== i ? rail.scrollTo(i) : onOpen({ ...certItems[i], start: i }))}
                aria-label={`${c.name}, ${c.issuer}. Open certificate`}
                className="glass block w-full cursor-pointer rounded-card p-2 text-left will-change-transform">
                <div className="relative aspect-[1.42] overflow-hidden rounded-img bg-[#e6ecff]">
                  <Pic src={asset(c.image)} imgClass="object-top" />
                </div>
                <p className="px-2 pb-1 pt-3 text-[15px] font-semibold leading-snug">{c.name}</p>
                <span className="block px-2 pb-1.5 text-sm text-ink-3">{c.issuer}</span>
              </button>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-1 text-center text-sm text-ink-3">Swipe or use the arrows, it keeps going round. Tap the middle certificate to open it.</p>
    </section>
  );
}

// "Jul 2024 — Present" / "2023 — 2026" / "Ongoing" → sortable number (end date wins).
function sortKey(span = '') {
  if (/present|ongoing|current/i.test(span)) return 999999;
  const years = span.match(/\d{4}/g);
  return years ? parseInt(years[years.length - 1], 10) * 100 + (years.length === 1 ? 50 : 0) : 0;
}
