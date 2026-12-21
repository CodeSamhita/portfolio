import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { groupName, projectsUsing } from '../lib/site.js';
import { projectItem } from './Projects.jsx';

export default function About({ data, onOpen }) {
  const [picked, setPicked] = useState(null); // { label, group }
  const used = picked ? projectsUsing(picked.label, data.projects || []) : [];

  return (
    <section id="about" className="pt-[clamp(56px,8vw,110px)]">
      <div className="glass grid grid-cols-1 items-center gap-[clamp(24px,4vw,56px)] rounded-panel p-[clamp(22px,3.4vw,44px)] md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex max-w-[60ch] flex-col gap-4">
          <h2 className="text-[clamp(28px,3.4vw,44px)]">A little about me</h2>
          {(data.profile?.about || []).map((para) => <p key={para} className="text-ink-2">{para}</p>)}
          {data.profile?.quote && (
            <blockquote className="m-0 mt-1.5 rounded-[18px] bg-iris/8 px-5 py-4 font-display text-[clamp(16px,1.3vw,19px)] font-medium leading-snug text-iris-deep">
              "{data.profile.quote}"
            </blockquote>
          )}
        </div>
        <ul aria-label="At a glance" className="m-0 grid list-none grid-cols-2 gap-3 p-0">
          {(data.stats || []).map((s) => (
            <li key={s.label} className="rounded-[20px] border border-white/85 bg-white/60 px-4 py-5">
              <b className="text-gradient block font-display text-[clamp(28px,3vw,38px)] font-semibold leading-none tracking-[-0.03em]">{s.num}</b>
              <span className="mt-2 block text-[15px] text-ink-2">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="glass mt-5 grid grid-cols-1 gap-x-10 gap-y-5 rounded-panel p-[clamp(22px,3.4vw,44px)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="md:col-span-2">
          <h3 className="text-[clamp(19px,1.6vw,23px)] font-medium">What I work with</h3>
          <p className="mt-2 text-ink-2">Not sure what something means? Tap it for a plain-English explanation.</p>
        </div>

        <div className="flex flex-col gap-[18px]">
          {(data.skills || []).map((g) => (
            <div key={g.title}>
              <h4 className="mb-2.5 font-sans text-[15px] font-semibold tracking-normal text-ink-3">{groupName(g.title)}</h4>
              <div className="flex flex-wrap gap-[7px]">
                {g.items.map((label) => {
                  const on = picked?.label === label;
                  return (
                    <button key={label} type="button" aria-pressed={on}
                      onClick={() => {
                        setPicked({ label, group: g.title });
                        if (window.matchMedia('(max-width: 767px)').matches) {
                          requestAnimationFrame(() => document.getElementById('explain')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
                        }
                      }}
                      className={`min-h-[38px] rounded-full border px-3.5 text-[14.5px] font-medium transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-white/85 bg-white/55 text-ink-2 hover:bg-white/90 hover:text-ink'}`}>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div id="explain" aria-live="polite"
          className="self-start rounded-[22px] border border-white/90 bg-[linear-gradient(160deg,rgba(91,76,255,.1),rgba(31,181,165,.1))] p-6 md:sticky md:top-[100px] md:min-h-[200px]">
          <AnimatePresence mode="wait" initial={false}>
            {picked ? (
              <motion.div key={picked.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
                <p className="text-sm font-semibold text-iris">{groupName(picked.group)}</p>
                <h4 className="mb-2.5 mt-1.5 text-[22px]">{picked.label}</h4>
                <p className="text-ink-2">{data.skillDefs?.[picked.label] || 'Part of my everyday toolkit across coursework, prototypes and personal builds.'}</p>
                {used.length > 0 && (
                  <p className="mt-3.5 text-[15px] text-ink-2">
                    Used in{' '}
                    {used.map((p, i) => (
                      <span key={p.title}>
                        <button type="button" onClick={() => onOpen(projectItem(p))} className="font-semibold text-iris underline underline-offset-[3px]">{p.title}</button>
                        {i < used.length - 2 ? ', ' : i === used.length - 2 ? ' and ' : '.'}
                      </span>
                    ))}
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-ink-3">
                Pick any skill to see what it is and where I've used it.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
