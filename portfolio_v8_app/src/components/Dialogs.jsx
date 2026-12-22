import { useCallback, useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import ContactWays from './ContactWays.jsx';
import { WhatsAppIcon } from './BrandIcons.jsx';
import { PROFILE_IMG, mailLink, waLink } from '../lib/site.js';
import { btn } from './ui.jsx';

const overlay = 'fixed inset-0 z-50 bg-ink/35 backdrop-blur-[6px] data-[state=open]:animate-fade';
const closeBtn =
  'absolute right-3.5 top-3.5 z-10 grid size-11 place-items-center rounded-full bg-white/90 text-ink shadow-[0_4px_14px_-6px_rgba(21,32,63,.4)] transition hover:text-iris';

// ---------- "Let's talk" sheet: bottom sheet on phones, centred card on PC ----------
export function ConnectSheet({ open, onOpenChange, contact }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlay} />
        <Dialog.Content
          className="glass-strong fixed inset-x-0 bottom-0 z-50 max-h-[92vh] overflow-y-auto rounded-t-[28px] px-[18px] pb-[calc(22px+env(safe-area-inset-bottom))] pt-3.5 text-center outline-none data-[state=open]:animate-rise
                     md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-[min(480px,calc(100%-24px))] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-[30px] md:px-[22px] md:pb-[22px] md:pt-[30px] md:data-[state=open]:animate-pop"
        >
          <span aria-hidden="true" className="mx-auto mb-3.5 block h-[5px] w-11 rounded-full bg-ink/20 md:hidden" />
          <Dialog.Close className={closeBtn} aria-label="Close"><X size={20} /></Dialog.Close>
          <img src={PROFILE_IMG} alt="" width="64" height="64" className="mx-auto mb-3 size-16 rounded-[22px] border-[3px] border-white object-cover object-[50%_18%]" />
          <Dialog.Title className="text-[22px]">Get in touch with Aditya</Dialog.Title>
          <Dialog.Description className="mt-1.5 text-[15px] text-ink-2">Choose what's easiest. Each button opens the app directly.</Dialog.Description>
          <div className="mt-[18px] text-left"><ContactWays contact={contact} /></div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

// ---------- Project / photo viewer ----------
// item: { title, meta, desc, highlight, tech[], images[], kind: 'project'|'moment'|'cert' }
export function Viewer({ item, onClose }) {
  const open = !!item;
  const [emblaRef, embla] = useEmblaCarousel({ loop: false });
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);

  const sync = useCallback(() => {
    if (!embla) return;
    setIndex(embla.selectedScrollSnap());
    setCount(embla.scrollSnapList().length);
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    sync();
    embla.on('select', sync).on('reInit', sync);
    return () => { embla.off('select', sync).off('reInit', sync); };
  }, [embla, sync]);

  useEffect(() => {
    if (embla && item) { embla.reInit(); embla.scrollTo(item.start || 0, true); }
  }, [embla, item]);

  const onKey = (e) => {
    if (!embla) return;
    if (e.key === 'ArrowRight') embla.scrollNext();
    if (e.key === 'ArrowLeft') embla.scrollPrev();
  };

  const images = item?.images || [];
  const isProject = item?.kind === 'project';
  const ask = isProject ? `Hi Aditya, I saw your "${item.title}" project on your portfolio and wanted to ask about it.` : '';

  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlay} />
        <Dialog.Content onKeyDown={onKey}
          className="glass-strong fixed inset-0 z-50 grid grid-rows-[minmax(0,46vh)_auto] overflow-y-auto outline-none data-[state=open]:animate-fade
                     md:inset-auto md:left-1/2 md:top-1/2 md:max-h-[min(88vh,720px)] md:w-[min(1000px,calc(100%-24px))] md:-translate-x-1/2 md:-translate-y-1/2 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] md:grid-rows-1 md:overflow-hidden md:rounded-[28px] md:data-[state=open]:animate-pop"
        >
          <Dialog.Close className={closeBtn} aria-label="Close"><X size={20} /></Dialog.Close>

          <div className="relative min-h-0 bg-[#0f1630]">
            <div className="h-full overflow-hidden" ref={emblaRef}>
              <div className="flex h-full">
                {images.map((src, i) => (
                  <figure key={src + i} className="m-0 grid h-full min-w-0 flex-[0_0_100%] place-items-center">
                    <img src={src} alt={`${item?.title || 'Photo'} — photo ${i + 1} of ${images.length}`} loading={i === (item?.start || 0) ? 'eager' : 'lazy'}
                      className="h-full max-h-[46vh] w-full object-contain md:max-h-[min(88vh,720px)]" />
                  </figure>
                ))}
              </div>
            </div>
            {count > 1 && (
              <>
                <button type="button" onClick={() => embla?.scrollPrev()} disabled={index === 0} aria-label="Previous photo"
                  className="absolute left-3 top-1/2 grid size-[46px] -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-lg transition disabled:opacity-0"><ChevronLeft /></button>
                <button type="button" onClick={() => embla?.scrollNext()} disabled={index === count - 1} aria-label="Next photo"
                  className="absolute right-3 top-1/2 grid size-[46px] -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-lg transition disabled:opacity-0"><ChevronRight /></button>
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
                  {images.map((_, i) => (
                    <span key={i} className={`h-[7px] rounded-full transition-all ${i === index ? 'w-5 bg-white' : 'w-[7px] bg-white/45'}`} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-col gap-3 px-[22px] pb-[calc(24px+env(safe-area-inset-bottom))] pt-6 md:overflow-y-auto md:px-[26px] md:pt-[30px]">
            {item?.meta && <p className="pr-10 text-sm font-semibold text-iris">{item.meta}</p>}
            <Dialog.Title className="pr-10 text-[clamp(22px,2.2vw,28px)]">{item?.title}</Dialog.Title>
            <Dialog.Description className={item?.desc ? 'text-ink-2' : 'sr-only'}>{item?.desc || 'Photo viewer'}</Dialog.Description>
            {item?.highlight && <p className="rounded-[14px] bg-[#ffd36e]/30 px-3.5 py-3 text-[15px]">{item.highlight}</p>}
            {item?.problem && <p className="text-[15px] text-ink-2"><b className="text-ink">The problem: </b>{item.problem}</p>}
            {item?.outcome && <p className="text-[15px] text-ink-2"><b className="text-ink">What came out of it: </b>{item.outcome}</p>}
            {item?.extra?.length > 0 && <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[15px] text-ink-2">{item.extra.map((x) => <li key={x}>{x}</li>)}</ul>}
            {(item?.links?.repo || item?.links?.demo) && (
              <p className="flex flex-wrap gap-2">
                {item.links.repo && <a href={item.links.repo} target="_blank" rel="noopener" className="rounded-full bg-ink px-3.5 py-1.5 text-sm font-semibold text-white">See the code</a>}
                {item.links.demo && <a href={item.links.demo} target="_blank" rel="noopener" className="rounded-full bg-iris/12 px-3.5 py-1.5 text-sm font-semibold text-iris-deep">Watch the demo</a>}
              </p>
            )}
            {item?.tech?.length > 0 && (
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Built with">
                {item.tech.map((t) => <li key={t} className="rounded-full bg-iris/10 px-3 py-1 text-[13.5px] font-medium text-iris-deep">{t}</li>)}
              </ul>
            )}
            {count > 1 && <p className="text-sm text-ink-3">Photo {index + 1} of {count} — swipe or use the arrows</p>}
            {isProject && (
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <a className={btn('whatsapp', 'md', 'flex-auto')} href={waLink(ask)} target="_blank" rel="noopener"><WhatsAppIcon size={20} />Ask about this project</a>
                <a className={btn('glass', 'md', 'flex-auto')} href={mailLink(`About your project: ${item.title}`, ask)}>Email me instead</a>
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
