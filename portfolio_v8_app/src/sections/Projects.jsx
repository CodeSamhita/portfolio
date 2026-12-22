import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bot, Images } from 'lucide-react';
import { SectionHead } from '../components/ui.jsx';
import { useTilt } from '../components/Tilt.jsx';
import { asset, categoryName, monthLabel } from '../lib/site.js';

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
  images: (p.images?.length ? p.images : p.image ? [p.image] : []).map(asset),
  start,
});

export default function Projects({ projects, onOpen }) {
  const [filter, setFilter] = useState('All');

  const sorted = useMemo(() => [...projects].sort((a, b) => (b.date || '').localeCompare(a.date || '')), [projects]);
  const cats = useMemo(() => {
    const counts = {};
    projects.forEach((p) => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    return [['All', projects.length], ...Object.entries(counts).sort((a, b) => b[1] - a[1])];
  }, [projects]);
  const shown = filter === 'All' ? sorted : sorted.filter((p) => p.cat === filter);

  return (
    <section id="work" className="pt-[clamp(56px,8vw,110px)]">
      <SectionHead title="Things I've built">
        Robots, smart home gadgets and AI experiments. Tap any project to see the photos and how it works.
      </SectionHead>

      <div role="group" aria-label="Filter projects" className="no-scrollbar -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap">
        {cats.map(([c, n]) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}
            className={`min-h-[42px] shrink-0 rounded-full border px-4 text-[15px] font-medium transition-colors ${filter === c ? 'border-ink bg-ink text-white' : 'border-white/85 bg-white/55 text-ink-2 hover:bg-white/90 hover:text-ink'}`}>
            {c === 'All' ? 'All projects' : categoryName(c)}<span className="ml-1.5 text-[13px] opacity-60">{n}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p, i) => (
            <ProjectCard key={p.title} p={p} featured={filter === 'All' && i === 0} onOpen={onOpen} />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function ProjectCard({ p, featured, onOpen }) {
  const tilt = useTilt(7);
  const imgs = (p.images?.length ? p.images : p.image ? [p.image] : []).map(asset);
  return (
    <motion.button
      layout
      ref={tilt.ref}
      type="button"
      onClick={() => onOpen(projectItem(p))}
      {...tilt.handlers}
      style={tilt.style}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
      className={`glass group relative flex flex-col rounded-card p-2.5 text-left transition-shadow hover:shadow-[0_34px_70px_-28px_rgba(36,44,110,.55)] ${featured ? 'md:col-span-2' : ''}`}
    >
      <tilt.Glare />
      <div className={`relative overflow-hidden rounded-img bg-[linear-gradient(135deg,#dfe6ff,#d5f4ef)] ${featured ? 'aspect-[16/10] md:aspect-[16/8]' : 'aspect-[16/10]'}`}>
        {imgs[0] ? (
          <img src={imgs[0]} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 ease-fluid group-hover:scale-[1.04]" />
        ) : (
          <span className="absolute inset-0 grid place-items-center text-iris"><Bot size={56} strokeWidth={1.4} aria-hidden="true" /></span>
        )}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/85 px-3 py-1 text-[13px] font-semibold backdrop-blur-md">{categoryName(p.cat)}</span>
        {imgs.length > 1 && (
          <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 rounded-full bg-ink/55 px-2.5 py-1 text-[13px] font-semibold text-white backdrop-blur-sm">
            <Images size={15} aria-hidden="true" />{imgs.length} photos
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-2.5 pb-2.5 pt-4">
        <h3 className="text-[19px] font-medium">{p.title}</h3>
        <p className="text-[15.5px] text-ink-2">{p.desc}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-sm text-ink-3">
          <span>{monthLabel(p.date)}</span>
          <span className="font-semibold text-iris">See details</span>
        </div>
      </div>
    </motion.button>
  );
}
