import { useState } from 'react';
import { ArrowLeft, Download, Mail, MapPin, Phone } from 'lucide-react';
import { GitHubIcon } from './components/BrandIcons.jsx';
import { Background } from './components/Navigation.jsx';
import { ConnectSheet } from './components/Dialogs.jsx';
import { ToastProvider, btn } from './components/ui.jsx';
import { usePortfolioData } from './lib/usePortfolioData.js';
import { EMAIL, PHONE, PHONE_LABEL, PORTFOLIO_URL, PROFILE_IMG, groupName } from './lib/site.js';

// Resume-only wording; everything else comes from portfolio.json so it stays in step with the site.
const OBJECTIVE =
  'Computer Science engineer, now pursuing an M.Tech in Data Science, who builds complete systems end to end: embedded firmware, full-stack web and applied robotics. Comfortable taking an idea from a breadboard and a blank repository to a working, dependable product. Keen to join a team where hardware, software and data meet, and to keep learning by building.';
const PUBLICATION =
  '"Design and Implementation of AI-Powered Autonomous Security Robotic Dog with Integrated Face Recognition", presented at NQComp-2026 (IEEE Computer Society), Manipal Institute of Technology, Bengaluru (MAHE), 5–6 March 2026. Co-authored.';
const SELECTED = ['Autonomous RoboDog', 'Smart Switch — LEO', 'Smart Tank Monitor — AquaNode', 'Interactive Humanoid', 'AI-Driven Smart Traffic Management'];

const panel = 'glass rounded-panel p-[clamp(20px,3vw,36px)] print:rounded-none print:border-0 print:bg-transparent print:p-0 print:shadow-none print:backdrop-blur-none';
const h2 = 'mb-4 text-[clamp(19px,1.6vw,23px)] font-medium';

export default function Resume() {
  const data = usePortfolioData();
  const [talk, setTalk] = useState(false);
  const projects = SELECTED.map((t) => (data.projects || []).find((p) => p.title === t)).filter(Boolean);
  const github = data.contact?.githubUrl || 'https://github.com/CodeSamhita';

  return (
    <ToastProvider>
      <div className="print:hidden"><Background /></div>

      <div className="mx-auto w-[min(1000px,100%-2*clamp(16px,4vw,40px))] pb-20 pt-5 print:w-full print:p-0">
        <nav aria-label="Resume actions" className="glass sticky top-3 z-40 mb-6 flex flex-wrap items-center justify-between gap-2 rounded-[22px] p-2 print:hidden">
          <a href={PORTFOLIO_URL} className={btn('ghost', 'sm')}><ArrowLeft size={18} />Back to portfolio</a>
          <div className="flex gap-2">
            <button type="button" onClick={() => window.print()} className={btn('glass', 'sm')}><Download size={18} />Save as PDF</button>
            <button type="button" onClick={() => setTalk(true)} className={btn('primary', 'sm')}>Let's talk</button>
          </div>
        </nav>

        <header className={`${panel} flex flex-wrap items-center gap-[clamp(16px,3vw,32px)]`}>
          <img src={PROFILE_IMG} alt="" width="112" height="112" className="size-[clamp(84px,12vw,112px)] rounded-[28px] border-4 border-white/80 object-cover object-[50%_18%] shadow-[0_18px_40px_-20px_rgba(68,54,230,.5)] print:hidden" />
          <div className="min-w-[240px] flex-1">
            <h1 className="text-[clamp(32px,5vw,52px)] leading-none">Aditya Sharma</h1>
            <p className="mt-2 text-[clamp(16px,1.6vw,19px)] font-semibold text-iris">Robotics, IoT &amp; full-stack developer · M.Tech Data Science</p>
            <ul className="m-0 mt-3 flex list-none flex-wrap gap-x-5 gap-y-1.5 p-0 text-[15px] text-ink-2">
              <li className="flex items-center gap-1.5"><MapPin size={16} aria-hidden="true" />Bengaluru, India</li>
              <li><a href={`mailto:${EMAIL}`} className="flex items-center gap-1.5 text-ink-2"><Mail size={16} aria-hidden="true" />{EMAIL}</a></li>
              <li><a href={`tel:${PHONE}`} className="flex items-center gap-1.5 text-ink-2"><Phone size={16} aria-hidden="true" />{PHONE_LABEL}</a></li>
              <li><a href={github} className="flex items-center gap-1.5 text-ink-2"><GitHubIcon size={16} />{github.replace(/^https?:\/\//, '')}</a></li>
            </ul>
          </div>
        </header>

        <p className={`${panel} mt-4 text-[clamp(15.5px,1.3vw,17px)] text-ink-2 print:mt-5`}>{OBJECTIVE}</p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] print:mt-6 print:grid-cols-[1.55fr_1fr] print:gap-8">
          <div className="flex flex-col gap-4 print:gap-6">
            <section className={panel}>
              <h2 className={h2}>Experience</h2>
              <ol className="m-0 flex list-none flex-col gap-5 p-0">
                {(data.experience || []).filter((x) => x.resume !== false).map((x) => (
                  <li key={x.role + x.period} className="relative border-l-2 border-iris/30 pl-4 print:break-inside-avoid">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="text-[17px] font-medium">{x.role}</h3>
                      <span className="text-sm font-semibold text-iris">{x.period}</span>
                    </div>
                    <p className="text-[15px] text-ink-3">{x.org}</p>
                    {x.point && <p className="mt-1.5 text-[15px] text-ink-2">{x.point}</p>}
                    {x.details?.length > 0 && <ul className="m-0 mt-1 list-disc pl-5 text-[14.5px] text-ink-2">{x.details.map((d) => <li key={d}>{d}</li>)}</ul>}
                  </li>
                ))}
              </ol>
            </section>

            <section className={panel}>
              <h2 className={h2}>Selected projects</h2>
              <div className="flex flex-col gap-3">
                {projects.map((p) => (
                  <article key={p.title} className="rounded-[18px] border border-white/85 bg-white/60 p-4 print:break-inside-avoid print:border-ink/15 print:bg-transparent">
                    <h3 className="text-base font-medium">{p.title}</h3>
                    <p className="mt-1.5 text-[15px] text-ink-2">{p.desc}</p>
                    {p.tech?.length > 0 && (
                      <ul className="m-0 mt-2.5 flex list-none flex-wrap gap-1.5 p-0">
                        {p.tech.map((t) => <li key={t} className="rounded-full bg-iris/10 px-2.5 py-0.5 text-[13px] font-semibold text-iris-deep">{t}</li>)}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section className={panel}>
              <h2 className={h2}>Publication</h2>
              <p className="rounded-[16px] bg-iris/8 px-4 py-3 text-[15px] text-ink-2">{PUBLICATION}</p>
            </section>
          </div>

          <div className="flex flex-col gap-4 print:gap-6">
            <section className={panel}>
              <h2 className={h2}>Education</h2>
              <ol className="m-0 flex list-none flex-col gap-4 p-0">
                {(data.education || []).filter((e) => e.resume !== false).map((e) => (
                  <li key={e.title} className="print:break-inside-avoid">
                    <p className="text-sm font-semibold text-lagoon-deep">{e.span}</p>
                    <h3 className="mt-0.5 text-[15.5px] font-medium">{e.title}</h3>
                    <p className="text-[14.5px] text-ink-3">{e.place}</p>
                    {e.details?.length > 0 && <ul className="m-0 mt-1 list-disc pl-5 text-[14px] text-ink-2">{e.details.map((d) => <li key={d}>{d}</li>)}</ul>}
                  </li>
                ))}
              </ol>
            </section>

            <section className={panel}>
              <h2 className={h2}>Skills</h2>
              <div className="flex flex-col gap-3.5">
                {(data.skills || []).map((g) => (
                  <div key={g.title}>
                    <h3 className="mb-1.5 font-sans text-sm font-semibold tracking-normal text-ink-3">{groupName(g.title)}</h3>
                    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                      {g.items.map((s) => <li key={s} className="rounded-full border border-white/85 bg-white/60 px-2.5 py-0.5 text-[13.5px] text-ink-2 print:border-ink/15">{s}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className={panel}>
              <h2 className={h2}>Awards &amp; recognition</h2>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {(data.highlights || []).map((h) => (
                  <li key={h} className="flex gap-2.5 text-[14.5px] text-ink-2">
                    <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-peach" />{h}
                  </li>
                ))}
              </ul>
            </section>

            <section className={panel}>
              <h2 className={h2}>Certifications</h2>
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {(data.certs || []).map((c) => (
                  <li key={c} className="flex gap-2.5 text-[14.5px] text-ink-2">
                    <span aria-hidden="true" className="mt-1.5 size-2 shrink-0 rounded-full bg-lagoon" />{c}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <ConnectSheet open={talk} onOpenChange={setTalk} contact={data.contact} />
    </ToastProvider>
  );
}
