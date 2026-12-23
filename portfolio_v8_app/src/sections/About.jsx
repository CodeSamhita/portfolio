import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { groupName, projectsUsing } from '../lib/site.js';
import { projectItem } from './Projects.jsx';

function Explain({ picked, data, used, onOpen }) {
  return (
    <>
      <h4 className="mb-2 text-[20px]">{picked.label}</h4>
      <p className="text-ink-2">{data.skillDefs?.[picked.label] || 'Part of my everyday toolkit across coursework, prototypes and personal builds.'}</p>
      {used.length > 0 && (
        <p className="mt-3 text-[15px] text-ink-2">
          Used in{' '}
          {used.map((p, i) => (
            <span key={p.title}>
              <button type="button" onClick={() => onOpen(projectItem(p))} className="text-left font-semibold text-iris underline underline-offset-[3px]">{p.title}</button>
              {i < used.length - 2 ? ', ' : i === used.length - 2 ? ' and ' : '.'}
            </span>
          ))}
        </p>
      )}
    </>
  );
}

const explainBox = 'rounded-[20px] bg-[linear-gradient(160deg,rgba(91,76,255,.1),rgba(31,181,165,.12))]';

export default function About({ data, onOpen }) {
  const projects = data.projects || [];
  const groups = data.skills || [];
  const [picked, setPicked] = useState(null); // { label, group }, once the visitor taps something
  // PC shows an example straight away; phones open the answer right under the tapped group.
  const example = groups.flatMap((g) => g.items.map((label) => ({ label, group: g.title }))).find((s) => projectsUsing(s.label, projects).length > 1);
  const side = picked || example;

  return (
    <section id="about" className="pt-[clamp(56px,8vw,110px)]">
      <div className="glass rounded-panel p-[clamp(22px,3.4vw,44px)]">
        <div className="grid grid-cols-1 gap-x-[clamp(28px,5vw,72px)] gap-y-7 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex max-w-[60ch] flex-col gap-4">
            <h2 className="text-[clamp(28px,3.4vw,44px)]">A little about me</h2>
            {(data.profile?.about || []).map((para) => <p key={para} className="text-ink-2">{para}</p>)}
          </div>
          {data.profile?.quote && (
            <blockquote className="m-0 self-center font-display text-[clamp(20px,2.2vw,30px)] font-medium leading-[1.25] tracking-[-0.02em] text-iris">
              “{data.profile.quote}”
            </blockquote>
          )}
        </div>
        <ul aria-label="At a glance" className="m-0 mt-8 grid list-none grid-cols-2 gap-x-6 gap-y-5 border-t border-ink/10 p-0 pt-6 md:flex md:justify-between">
          {(data.stats || []).map((s) => (
            <li key={s.label} className="flex flex-col md:flex-row md:items-baseline md:gap-2.5">
              <b className="font-display text-[clamp(24px,2.2vw,30px)] font-semibold leading-tight tracking-[-0.03em] text-ink">{s.num}</b>
              <span className="text-[15px] text-ink-2">{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="glass mt-5 grid grid-cols-1 gap-x-10 gap-y-6 rounded-panel p-[clamp(22px,3.4vw,44px)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="md:col-span-2">
          <h3 className="text-[clamp(19px,1.6vw,23px)] font-medium">What I work with</h3>
          <p className="mt-2 max-w-[62ch] text-ink-2">Tap anything for a plain-English explanation. The solid white ones were used in the projects above.</p>
        </div>

        <div className="flex flex-col gap-[18px]">
          {groups.map((g) => (
            <div key={g.title}>
              <h4 className="mb-2.5 font-sans text-[15px] font-semibold tracking-normal text-ink-3">{groupName(g.title)}</h4>
              <div className="flex flex-wrap gap-[7px]">
                {g.items.map((label) => {
                  const on = picked?.label === label;
                  const inUse = projectsUsing(label, projects).length > 0;
                  return (
                    <button key={label} type="button" aria-pressed={on} onClick={() => setPicked(on ? null : { label, group: g.title })}
                      className={`min-h-10 rounded-full border px-3.5 text-[14.5px] transition-colors ${on ? 'border-ink bg-ink font-medium text-white' : inUse ? 'border-white bg-white font-semibold text-ink hover:text-iris' : 'border-ink/12 bg-transparent font-medium text-ink-2 hover:bg-white/70'}`}>
                      {label}
                    </button>
                  );
                })}
              </div>
              <AnimatePresence initial={false}>
                {picked?.group === g.title && (
                  <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden md:hidden">
                    <div aria-live="polite" className={`${explainBox} mt-3 p-5`}><Explain picked={picked} data={data} used={projectsUsing(picked.label, projects)} onOpen={onOpen} /></div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {side && (
          <div aria-live="polite" className={`${explainBox} hidden self-start p-6 md:sticky md:top-[100px] md:block`}>
            <Explain picked={side} data={data} used={projectsUsing(side.label, projects)} onOpen={onOpen} />
          </div>
        )}
      </div>
    </section>
  );
}
