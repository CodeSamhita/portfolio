import { motion, useReducedMotion } from 'motion/react';
import { groupName } from '../lib/site.js';

// Sections rise into place the first time they scroll into view.
export function Reveal({ children }) {
  const reduce = useReducedMotion();
  if (reduce) return children;
  return (
    <motion.div initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>
      {children}
    </motion.div>
  );
}

// A slowly drifting ribbon of tools and skills. Pauses on hover/touch; static and swipeable with reduced motion.
export function Ribbon({ tools = [], skills = [] }) {
  const techGroups = skills.filter((g) => !/speak|work/i.test(groupName(g.title)));
  const words = techGroups.flatMap((g) => g.items).filter((w, i, a) => a.indexOf(w) === i);
  const items = [
    ...tools.map((t) => ({ key: 't' + t.name, label: t.name, logo: t.logo })),
    ...words.map((w) => ({ key: 's' + w, label: w })),
  ];
  if (!items.length) return null;
  const row = (dup) => items.map((it) => (
    <li key={it.key + dup} aria-hidden={dup || undefined}
      className="glass-soft flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[15px] font-medium text-ink-2">
      {it.logo && <img src={it.logo} alt="" width="20" height="20" loading="lazy" className="size-5" />}
      {it.label}
    </li>
  ));
  return (
    <section aria-label="Tools and skills I use" className="relative -mx-[clamp(18px,4.5vw,56px)] mt-[clamp(40px,6vw,72px)] overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] motion-reduce:overflow-x-auto">
      <ul className="m-0 flex w-max list-none gap-3 p-0 px-3 animate-marquee hover:[animation-play-state:paused] active:[animation-play-state:paused] motion-reduce:animate-none">
        {row('')}{row('b')}
      </ul>
    </section>
  );
}
