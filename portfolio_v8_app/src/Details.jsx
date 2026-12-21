import { useEffect, useMemo, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Download, Plus, Save, Trash2 } from 'lucide-react';
import { Background } from './components/Navigation.jsx';
import { ToastProvider, btn, useToast } from './components/ui.jsx';
import bundled from '../../portfolio_v7_1/data/portfolio.json';

/* "Your details" — a guided questionnaire. Runs only with `npm run dev`.
   Answers are kept in portfolio.json → `answers` (so the form re-opens exactly as you left it) and turned into
   the fields the portfolio, resume and landing page read (profile, contact, education, experience, …). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CATS = [['Robotics', 'Robots'], ['IoT', 'Smart devices'], ['AI', 'AI'], ['Automation', 'Automation'], ['Security', 'Security'], ['Web', 'Websites & apps']];
const LEVELS = ['M.Tech', 'B.Tech', 'Diploma', 'Class 12 (PUC)', 'Class 10', 'Other'];
const CLASSES = ['', 'First Class with Distinction', 'First Class', 'Second Class', 'Pass Class'];
const EXP_TYPES = ['Job', 'Internship', 'Club / volunteer', 'Training', 'Academic project', 'Freelance'];
const AWARD_RESULTS = ['', 'Winner', '1st Prize', '2nd Prize', '3rd Prize', 'Finalist', 'Top 25 / shortlisted', 'Award', 'Participation'];
const CERT_KINDS = ['Online course', 'Workshop', 'Training', 'Participation', 'Exam / competition'];
const OPEN_TO = [['jobs', 'Full-time jobs'], ['internships', 'Internships'], ['freelance', 'Freelance work'], ['collab', 'Project collaborations'], ['research', 'Research work']];

// Values that differ between your older portfolio versions — offered as one-tap choices.
const PHONES = ['+91 63633 50665', '+91 82174 50041'];
const LINKEDINS = ['https://www.linkedin.com/in/aditya-sharma-8679802b3', 'https://www.linkedin.com/in/aditya-sharma-profile'];
const INSTAGRAMS = ['https://www.instagram.com/adityasharma.ds/', 'https://www.instagram.com/visionary_adi', 'https://www.instagram.com/sanatan.simha'];

// Items your v6 portfolio had that the current site doesn't.
const FROM_V6 = {
  awards: [
    { title: 'Best Innovator Award', organiser: 'MakerSpace, Presidency University', month: '', year: '2025', result: 'Award', note: 'for leadership and robotics innovation' },
    { title: "NCC 'A' Certificate", organiser: '51 Assam Air (T) Sqn NCC, Ministry of Defence', month: '', year: '2013', result: '', note: '' },
    { title: 'Certificate of Merit', organiser: 'National Schools Computer Science Competition (NSCSC)', month: 'Jan', year: '2014', result: 'Award', note: '' },
    { title: 'TekBiz@SJP 2K22', organiser: 'state-level college fest', month: 'Jul', year: '2022', result: 'Award', note: 'prizes in Coding and Photo Editing' },
  ],
  certificates: [
    { name: 'Data Exploration and Visualization', issuer: 'Sri Ramakrishna Engineering College', month: 'Jun', year: '2021', kind: 'Online course', onResume: true },
    { name: 'Python & Application Development', issuer: 'RedTron', month: 'Jan', year: '2020', kind: 'Training', onResume: true },
    { name: 'EnVision 2025 Energy Festival', issuer: 'IITM Research Park', month: 'Feb', year: '2025', kind: 'Participation', onResume: true },
    { name: 'Python In-Plant Training', issuer: 'KnowX Innovations', month: 'May', year: '2022', kind: 'Training', onResume: true },
  ],
  skills: ['PHP', 'SQL', 'MySQL', 'Power BI', 'Tinkercad'],
};

/* ---------------- data ⇄ answers ---------------- */

const years = (s = '') => s.match(/(19|20)\d{2}/g) || [];
const monthOf = (s = '') => MONTHS.find((m) => new RegExp(`\\b${m}`, 'i').test(s)) || '';
const pick = (val, options) => (options.includes(val) ? val : val ? 'other' : options[0]);

function seed(d) {
  const c = d.contact || {};
  const edu = (d.education || []).map((e) => {
    const [lvl, field = ''] = e.title.split(/ in (.+)/);
    const parts = (e.place || '').split(' · ');
    const [institute, ...cityBits] = (parts[0] || '').split(', ');
    const y = years(e.span);
    const current = /ongoing|present|pursuing/i.test(e.span + e.place);
    return {
      level: LEVELS.includes(lvl) ? lvl : 'Other', levelOther: LEVELS.includes(lvl) ? '' : lvl, field,
      institute, city: cityBits.join(', '), startYear: y[0] || '', endYear: current ? (y[1] || '') : (y[1] || y[0] || ''),
      status: current ? 'studying' : 'completed', lateral: parts.some((p) => /lateral/i.test(p)),
      resultClass: CLASSES.find((k) => k && parts.includes(k)) || '',
      resultType: parts.some((p) => /CGPA/.test(p)) ? 'cgpa' : parts.some((p) => /%/.test(p)) ? 'percent' : 'none',
      result: (parts.find((p) => /CGPA|%/.test(p)) || '').replace(/CGPA\s*|%/g, ''),
      awardedOn: (parts.find((p) => /awarded/i.test(p)) || '').replace(/Degree awarded\s*/i, ''),
    };
  });
  const exp = (d.experience || []).map((x) => {
    const [from = '', to = ''] = (x.period || '').split(/\s+[—–-]\s+/);
    return {
      type: /intern/i.test(x.role) ? 'Internship' : /training/i.test(x.role) ? 'Training' : /project/i.test(x.role) ? 'Academic project' : /mentor|club|member/i.test(x.role + x.org) ? 'Club / volunteer' : 'Job',
      role: x.role, org: x.org, startMonth: monthOf(from), startYear: years(from)[0] || '',
      current: /present/i.test(to) ? 'true' : 'false', endMonth: monthOf(to), endYear: years(to)[0] || '', summary: x.point || '',
    };
  });
  const awards = (d.highlights || []).map((h) => {
    const [title, ...rest] = h.split(' — ');
    return { title, organiser: '', month: '', year: '', result: '', note: rest.join(' — ').replace(/\.$/, '') };
  });
  const certificates = (d.certs || []).map((s) => {
    const m = s.match(/^(.*?)(?: — (.*?))?(?: \((\d{4})\))?$/) || [];
    return { name: m[1] || s, issuer: m[2] || '', month: '', year: m[3] || '', kind: 'Online course', onResume: true };
  });
  const p = d.profile || {};
  const [city = 'Bengaluru', country = 'India'] = (p.city || 'Bengaluru, India').split(', ');
  return {
    basics: {
      headline: p.headline || '', intro: p.intro || '', about: (p.about || []).join('\n\n'), quote: p.quote || '',
      city, country, openTo: p.openTo || ['jobs', 'internships', 'collab'], showStudy: true,
    },
    contact: {
      email: c.email || 'adisharma102000@gmail.com',
      phone: pick(c.phone || PHONES[0], PHONES), phoneOther: PHONES.includes(c.phone) ? '' : c.phone || '',
      whatsappSame: c.whatsappNumber ? 'no' : 'yes', whatsappOther: c.whatsappNumber || '',
      showPhone: c.hidePhone ? 'no' : 'yes',
      linkedin: pick(c.linkedinUrl, LINKEDINS), linkedinOther: LINKEDINS.includes(c.linkedinUrl) ? '' : c.linkedinUrl || '',
      instagram: c.instagramUrl === '' ? 'none' : pick(c.instagramUrl, INSTAGRAMS), instagramOther: INSTAGRAMS.includes(c.instagramUrl) ? '' : c.instagramUrl || '',
      github: c.githubUrl || '', x: c.xUrl || '',
    },
    education: edu, experience: exp,
    projects: (d.projects || []).map((pr) => ({
      ...pr, tech: (pr.tech || []).join(', '), status: pr.status || 'Completed', myRole: pr.myRole || '', team: pr.team || '',
      repo: pr.links?.repo || '', demo: pr.links?.demo || '',
    })),
    awards, certificates,
    skills: (d.skills || []).map((g) => ({ title: g.title, items: g.items.join(', ') })),
    stats: d.stats || [],
  };
}

const when = (m, y) => [m, y].filter(Boolean).join(' ');
const split = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean);
const url = (choice, other) => (choice === 'other' ? other.trim() : choice === 'none' ? '' : choice);

function compose(a, original) {
  const studying = a.education.find((e) => e.status === 'studying');
  const levelName = (e) => (e.level === 'Other' ? e.levelOther : e.level);
  const education = [...a.education]
    .sort((x, y) => (y.status === 'studying') - (x.status === 'studying') || (+y.endYear || 0) - (+x.endYear || 0))
    .map((e) => {
      const grade = e.resultType === 'cgpa' && e.result ? `CGPA ${e.result}` : e.resultType === 'percent' && e.result ? `${e.result}%` : '';
      const place = [
        [e.institute, e.city].filter(Boolean).join(', '),
        e.lateral && 'Lateral entry', e.resultClass, grade,
        e.status === 'studying' ? 'Currently pursuing' : e.awardedOn && `Degree awarded ${e.awardedOn}`,
      ].filter(Boolean).join(' · ');
      const span = e.status === 'studying'
        ? (e.startYear ? `${e.startYear} — ${e.endYear ? `${e.endYear} (expected)` : 'Present'}` : 'Ongoing')
        : [e.startYear, e.endYear].filter(Boolean).join(' — ');
      return { title: e.field ? `${levelName(e)} in ${e.field}` : levelName(e), place, span };
    });
  const phone = a.contact.phone === 'other' ? a.contact.phoneOther.trim() : a.contact.phone;
  const waDigits = (a.contact.whatsappSame === 'yes' ? phone : a.contact.whatsappOther).replace(/\D/g, '');
  const openLabels = OPEN_TO.filter(([k]) => a.basics.openTo.includes(k)).map(([, l]) => l.toLowerCase());
  return {
    ...original,
    answers: a,
    profile: {
      ...original.profile,
      headline: a.basics.headline.trim(), intro: a.basics.intro.trim(), quote: a.basics.quote.trim(),
      about: a.basics.about.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
      city: [a.basics.city, a.basics.country].filter(Boolean).join(', '),
      openTo: a.basics.openTo,
      status: openLabels.length ? 'Open to opportunities' : 'Not looking right now',
      studyChip: studying ? [levelName(studying), studying.field].filter(Boolean).join(', ') : '',
    },
    contact: {
      ...original.contact,
      email: a.contact.email.trim(), phone, hidePhone: a.contact.showPhone === 'no',
      whatsappNumber: a.contact.whatsappSame === 'yes' ? '' : a.contact.whatsappOther.trim(),
      whatsappUrl: `https://wa.me/${waDigits}?text=${encodeURIComponent("Hello Aditya, I'm reaching out from your portfolio.")}`,
      linkedinUrl: url(a.contact.linkedin, a.contact.linkedinOther),
      instagramUrl: url(a.contact.instagram, a.contact.instagramOther),
      githubUrl: a.contact.github.trim(), xUrl: a.contact.x.trim(),
    },
    education,
    experience: a.experience.map((x) => ({
      role: x.role, org: x.org,
      period: String(x.current) === 'true' ? `${when(x.startMonth, x.startYear)} — Present`
        : [when(x.startMonth, x.startYear), when(x.endMonth, x.endYear)].filter(Boolean).filter((v, i, arr) => arr.indexOf(v) === i).join(' — '),
      point: x.summary.trim(),
    })),
    projects: a.projects.map(({ tech, repo, demo, ...pr }) => ({
      ...pr, tech: split(tech), links: repo || demo ? { repo: repo.trim(), demo: demo.trim() } : undefined,
    })),
    highlights: a.awards.filter((w) => w.title.trim()).map((w) => {
      const detail = [w.result && w.result !== 'Award' && w.result, w.organiser, w.note].filter(Boolean).join(', ');
      const date = when(w.month, w.year);
      const text = `${w.title}${detail ? ` — ${detail}` : ''}`;
      return `${text}${date && !text.includes(w.year) ? ` (${date})` : ''}.`.replace(/\.\.$/, '.');
    }),
    certs: a.certificates.filter((c) => c.onResume && c.name.trim()).map((c) => `${c.name}${c.issuer ? ` — ${c.issuer}` : ''}${c.year ? ` (${c.year})` : ''}`),
    skills: a.skills.filter((g) => g.title.trim()).map((g) => ({ title: g.title.trim(), items: split(g.items) })),
    stats: a.stats,
  };
}

/* ---------------- UI pieces ---------------- */

const input = 'w-full rounded-ctl border-[1.5px] border-ink/12 bg-white/90 px-3.5 py-2.5 text-[15.5px] font-normal text-ink outline-none transition focus:border-iris focus:shadow-[0_0_0_4px_rgba(91,76,255,.15)] aria-[invalid=true]:border-[#d6455d]';

function Q({ q, help, error, children, wide = true }) {
  return (
    <div className={`flex flex-col gap-2 ${wide ? 'sm:col-span-2' : ''}`}>
      <p className="text-[15.5px] font-semibold text-ink">{q}</p>
      {help && <p className="-mt-1 text-[13.5px] text-ink-3">{help}</p>}
      {children}
      {error && <p className="text-[13.5px] font-semibold text-[#b3263e]">{error}</p>}
    </div>
  );
}

// Big tap-friendly single choice, with an optional "Something else" box.
function Choice({ register, name, options, otherName, otherPlaceholder, control }) {
  const value = useWatch({ control, name });
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {options.map(([v, label]) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" value={v} {...register(name)} className="peer sr-only" />
            <span className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-[1.5px] border-ink/12 bg-white/85 px-4 text-[15px] transition peer-checked:border-iris peer-checked:bg-iris peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-iris">
              {label}
            </span>
          </label>
        ))}
      </div>
      {otherName && value === 'other' && <input className={input} placeholder={otherPlaceholder} {...register(otherName)} autoFocus />}
    </div>
  );
}

function MonthYear({ register, base, label }) {
  // base "experience.0.start" → startMonth/startYear; base "awards.0." → month/year
  const m = base.endsWith('.') ? `${base}month` : `${base}Month`;
  const y = base.endsWith('.') ? `${base}year` : `${base}Year`;
  return (
    <div className="flex gap-2" role="group" aria-label={label}>
      <select className={`${input} w-[45%]`} aria-label={`${label} month`} {...register(m)}>
        <option value="">Month (optional)</option>
        {MONTHS.map((m) => <option key={m}>{m}</option>)}
      </select>
      <input className={input} inputMode="numeric" placeholder="Year, e.g. 2024" aria-label={`${label} year`} maxLength={4} {...register(y)} />
    </div>
  );
}

function Step({ title, intro, children }) {
  return (
    <section className="glass rounded-panel p-[clamp(18px,3vw,34px)]">
      <h2 className="text-[clamp(22px,2.2vw,28px)]">{title}</h2>
      {intro && <p className="mt-2 max-w-[62ch] text-[15.5px] text-ink-2">{intro}</p>}
      <div className="mt-6 grid gap-6 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Cards({ fa, blank, addLabel, label, children }) {
  const { fields, append, remove, move } = fa;
  const [open, setOpen] = useState(() => (fields.length ? null : 0));
  return (
    <div className="flex flex-col gap-3 sm:col-span-2">
      {fields.map((f, i) => (
        <div key={f.id} className="rounded-[20px] border border-white/90 bg-white/60">
          <div className="flex items-center gap-2 p-2 pl-4">
            <button type="button" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}
              className="min-w-0 flex-1 truncate py-2 text-left text-[15.5px] font-semibold">
              {label(i) || 'New entry, tap to fill in'}
            </button>
            <button type="button" onClick={() => { move(i, i - 1); setOpen(i - 1); }} disabled={i === 0} aria-label="Move up" className="grid size-9 place-items-center rounded-full hover:bg-white disabled:opacity-30"><ChevronUp size={18} /></button>
            <button type="button" onClick={() => { move(i, i + 1); setOpen(i + 1); }} disabled={i === fields.length - 1} aria-label="Move down" className="grid size-9 place-items-center rounded-full hover:bg-white disabled:opacity-30"><ChevronDown size={18} /></button>
            <button type="button" onClick={() => { if (confirm('Remove this entry?')) remove(i); }} aria-label="Remove" className="grid size-9 place-items-center rounded-full text-[#b3263e] hover:bg-white"><Trash2 size={17} /></button>
          </div>
          {open === i && <div className="grid gap-5 border-t border-ink/8 p-4 sm:grid-cols-2">{children(i)}</div>}
        </div>
      ))}
      <button type="button" onClick={() => { append(blank); setOpen(fields.length); }} className={btn('glass', 'sm', 'self-start')}><Plus size={18} />{addLabel}</button>
    </div>
  );
}

/* ---------------- the questionnaire ---------------- */

function Editor() {
  const toast = useToast();
  const [original, setOriginal] = useState(bundled);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const form = useForm({ defaultValues: bundled.answers || seed(bundled) });
  const { register, control, handleSubmit, reset, watch, setValue, getValues, formState: { isDirty, errors } } = form;
  const r = register;

  useEffect(() => {
    fetch('/portfolio_v7_1/data/portfolio.json', { cache: 'no-cache' }).then((x) => x.json())
      .then((d) => { setOriginal(d); reset(d.answers || seed(d)); }).catch(() => {});
  }, [reset]);
  useEffect(() => {
    const warn = (e) => { if (isDirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  // one field-array handle per list, shared by its step and the "From older versions" step
  const fa = {
    education: useFieldArray({ control, name: 'education' }),
    experience: useFieldArray({ control, name: 'experience' }),
    projects: useFieldArray({ control, name: 'projects' }),
    awards: useFieldArray({ control, name: 'awards' }),
    certificates: useFieldArray({ control, name: 'certificates' }),
    skills: useFieldArray({ control, name: 'skills' }),
    stats: useFieldArray({ control, name: 'stats' }),
  };
  const awardsArr = fa.awards;
  const certsArr = fa.certificates;
  const a = watch();

  const save = handleSubmit(async (values) => {
    const next = compose(values, original);
    setSaving(true);
    try {
      const res = await fetch('/__save-details', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
      if (!res.ok) throw new Error(await res.text());
      setOriginal(next); reset(values);
      toast('Saved. Every page now shows these details');
    } catch { toast('Could not save here. Press "Download file" and send it to me'); }
    finally { setSaving(false); }
  }, () => toast('Some answers need a fix. They are marked in red'));

  const download = () => {
    const blob = new Blob([JSON.stringify(compose(getValues(), original), null, 2) + '\n'], { type: 'application/json' });
    const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'portfolio.json' });
    link.click(); URL.revokeObjectURL(link.href);
  };

  const httpsRule = { validate: (v) => !v || /^https:\/\/\S+$/.test(v.trim()) || 'Paste the full link, starting with https://' };
  const yearRule = { validate: (v) => !v || /^(19|20)\d{2}$/.test(v) || 'Use a 4-digit year, like 2024' };
  const err = (path) => path.split('.').reduce((o, k) => o?.[k], errors)?.message;

  const has = (list, key, val) => (a[list] || []).some((x) => x[key] === val);
  const skillsHave = (s) => (a.skills || []).some((g) => split(g.items).includes(s));

  const STEPS = [
    ['About you', () => (
      <Step title="About you" intro="This is what visitors read first, on the landing page and at the top of the portfolio.">
        <Q q="In one sentence, what do you build or do?" help="Shown as the big headline. Example: I build robots, smart devices and the software that runs them." error={err('basics.headline')}>
          <input className={input} {...r('basics.headline', { required: 'Please write a headline' })} aria-invalid={!!err('basics.headline')} />
        </Q>
        <Q q="Introduce yourself in two or three lines." help="What you're studying now, what you enjoy, and what you're looking for.">
          <textarea rows={3} className={input} {...r('basics.intro')} />
        </Q>
        <Q q="Which city do you live in?" wide={false}><input className={input} {...r('basics.city')} /></Q>
        <Q q="Which country?" wide={false}><input className={input} {...r('basics.country')} /></Q>
        <Q q="What are you open to right now?" help="Tick everything that applies. Leave all unticked if you're not looking.">
          <div className="flex flex-wrap gap-2">
            {OPEN_TO.map(([k, l]) => (
              <label key={k} className="cursor-pointer">
                <input type="checkbox" value={k} {...r('basics.openTo')} className="peer sr-only" />
                <span className="inline-flex min-h-11 items-center gap-2 rounded-2xl border-[1.5px] border-ink/12 bg-white/85 px-4 text-[15px] transition peer-checked:border-lagoon peer-checked:bg-lagoon peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-iris">
                  {l}
                </span>
              </label>
            ))}
          </div>
        </Q>
        <Q q="Tell your story for the About section." help="Write a few short paragraphs. Leave an empty line between paragraphs.">
          <textarea rows={7} className={input} {...r('basics.about')} />
        </Q>
        <Q q="Is there a line or motto that sums up how you work?" help="Shown as a quote. Leave empty to hide it."><input className={input} {...r('basics.quote')} /></Q>
      </Step>
    )],
    ['Contact', () => (
      <Step title="How people reach you" intro="Your older portfolio versions used different numbers and links. Pick the ones that are correct today.">
        <Q q="Which email address should people write to?" error={err('contact.email')}>
          <input type="email" className={input} {...r('contact.email', { required: 'An email is needed', pattern: { value: /^\S+@\S+\.\S+$/, message: 'That email looks incomplete' } })} aria-invalid={!!err('contact.email')} />
        </Q>
        <Q q="Which phone number should visitors call?">
          <Choice control={control} register={r} name="contact.phone" options={[...PHONES.map((p) => [p, p]), ['other', 'A different number']]} otherName="contact.phoneOther" otherPlaceholder="+91 …" />
        </Q>
        <Q q="Should your phone number be shown on the site?">
          <Choice control={control} register={r} name="contact.showPhone" options={[['yes', 'Yes, show a Call button'], ['no', 'No, WhatsApp and email only']]} />
        </Q>
        <Q q="Is WhatsApp on that same number?">
          <Choice control={control} register={r} name="contact.whatsappSame" options={[['yes', 'Yes, same number'], ['no', 'No, a different number']]} />
          {a.contact?.whatsappSame === 'no' && <input className={input} placeholder="WhatsApp number, e.g. +91 …" {...r('contact.whatsappOther')} />}
        </Q>
        <Q q="Which LinkedIn profile is yours today?" help="Open each one in a new tab to check if you're unsure.">
          <Choice control={control} register={r} name="contact.linkedin" options={[...LINKEDINS.map((l) => [l, l.replace('https://www.linkedin.com', '')]), ['other', 'A different link']]} otherName="contact.linkedinOther" otherPlaceholder="https://www.linkedin.com/in/…" />
        </Q>
        <Q q="Which Instagram account should be linked?">
          <Choice control={control} register={r} name="contact.instagram" options={[...INSTAGRAMS.map((l) => [l, '@' + l.split('/').filter(Boolean).pop()]), ['other', 'A different account'], ['none', "Don't show Instagram"]]} otherName="contact.instagramOther" otherPlaceholder="https://www.instagram.com/…" />
        </Q>
        <Q q="What's your GitHub profile link?" wide={false} error={err('contact.github')}><input className={input} {...r('contact.github', httpsRule)} /></Q>
        <Q q="What's your X (Twitter) link?" help="Leave empty to hide it." wide={false} error={err('contact.x')}><input className={input} {...r('contact.x', httpsRule)} /></Q>
      </Step>
    )],
    ['Education', () => (
      <Step title="Your education" intro="Start with what you're studying now. Tap an entry to open it.">
        <Cards fa={fa.education} addLabel="Add a qualification"
          blank={{ level: 'B.Tech', levelOther: '', field: '', institute: '', city: '', startYear: '', endYear: '', status: 'completed', lateral: false, resultType: 'cgpa', result: '', resultClass: '', awardedOn: '' }}
          label={(i) => { const e = a.education?.[i]; return e && [e.level === 'Other' ? e.levelOther : e.level, e.field].filter(Boolean).join(' in '); }}>
          {(i) => {
            const e = a.education?.[i] || {};
            return (<>
              <Q q="Which qualification is this?">
                <Choice control={control} register={r} name={`education.${i}.level`} options={LEVELS.map((l) => [l, l])} otherName={null} />
                {e.level === 'Other' && <input className={input} placeholder="e.g. PhD, MBA, Certificate course" {...r(`education.${i}.levelOther`)} />}
              </Q>
              <Q q="What subject or branch?" help="e.g. Data Science, Computer Science & Engineering"><input className={input} {...r(`education.${i}.field`)} /></Q>
              <Q q="Name of the college or school" wide={false}><input className={input} {...r(`education.${i}.institute`)} /></Q>
              <Q q="Which city is it in?" wide={false}><input className={input} {...r(`education.${i}.city`)} /></Q>
              <Q q="Are you still studying this, or have you finished?">
                <Choice control={control} register={r} name={`education.${i}.status`} options={[['studying', 'Still studying'], ['completed', 'Finished']]} />
              </Q>
              <Q q="Which year did you start?" wide={false} error={err(`education.${i}.startYear`)}>
                <input className={input} inputMode="numeric" maxLength={4} placeholder="e.g. 2026" {...r(`education.${i}.startYear`, yearRule)} />
              </Q>
              <Q q={e.status === 'studying' ? 'Which year do you expect to finish?' : 'Which year did you finish?'} wide={false} error={err(`education.${i}.endYear`)}>
                <input className={input} inputMode="numeric" maxLength={4} placeholder="e.g. 2028" {...r(`education.${i}.endYear`, yearRule)} />
              </Q>
              <Q q="Did you join through lateral entry (straight into 2nd year)?">
                <label className="flex items-center gap-2.5 text-[15px]"><input type="checkbox" className="size-5 accent-[var(--color-iris)]" {...r(`education.${i}.lateral`)} />Yes, lateral entry</label>
              </Q>
              {e.status === 'completed' && (<>
                <Q q="Which class or division did you get?" help="As printed on your marks card or degree certificate.">
                  <Choice control={control} register={r} name={`education.${i}.resultClass`} options={CLASSES.map((k) => [k, k || 'Not mentioned'])} />
                </Q>
                <Q q="How is your final score shown?">
                  <Choice control={control} register={r} name={`education.${i}.resultType`} options={[['cgpa', 'CGPA'], ['percent', 'Percentage'], ['none', "Don't show a score"]]} />
                  {e.resultType !== 'none' && (
                    <input className={input} inputMode="decimal" placeholder={e.resultType === 'cgpa' ? 'e.g. 7.70' : 'e.g. 68'} {...r(`education.${i}.result`)} />
                  )}
                </Q>
                <Q q="When was the degree awarded? (optional)" help="The date on your degree certificate, e.g. 28 Nov 2026."><input className={input} {...r(`education.${i}.awardedOn`)} /></Q>
              </>)}
            </>);
          }}
        </Cards>
      </Step>
    )],
    ['Experience', () => (
      <Step title="Your experience" intro="Jobs, internships, clubs, trainings and big academic projects all count.">
        <Cards fa={fa.experience} addLabel="Add experience"
          blank={{ type: 'Internship', role: '', org: '', startMonth: '', startYear: '', current: 'false', endMonth: '', endYear: '', summary: '' }}
          label={(i) => { const x = a.experience?.[i]; return x && [x.role, x.org].filter(Boolean).join(' at '); }}>
          {(i) => {
            const x = a.experience?.[i] || {};
            return (<>
              <Q q="What kind of experience is it?"><Choice control={control} register={r} name={`experience.${i}.type`} options={EXP_TYPES.map((t) => [t, t])} /></Q>
              <Q q="What was your role or title?" wide={false}><input className={input} placeholder="e.g. Machine Learning Intern" {...r(`experience.${i}.role`, { required: 'Please add a role' })} /></Q>
              <Q q="Where? (organisation and city)" wide={false}><input className={input} placeholder="e.g. KnowX Innovations, Bengaluru" {...r(`experience.${i}.org`)} /></Q>
              <Q q="When did you start?" wide={false}><MonthYear register={r} base={`experience.${i}.start`} label="Start" /></Q>
              <Q q="Are you still doing this?" wide={false}>
                <Choice control={control} register={r} name={`experience.${i}.current`} options={[['true', 'Yes, still here'], ['false', 'No, it ended']]} />
              </Q>
              {String(x.current) !== 'true' && <Q q="When did it end?" help="Leave empty if it was a single month or a one-off event." wide={false}><MonthYear register={r} base={`experience.${i}.end`} label="End" /></Q>}
              <Q q="What did you do, and what came out of it?" help="One or two sentences. Numbers help, e.g. 'mentored 50+ members'."><textarea rows={3} className={input} {...r(`experience.${i}.summary`)} /></Q>
            </>);
          }}
        </Cards>
      </Step>
    )],
    ['Projects', () => (
      <Step title="Your projects" intro="Photos stay as they are. To add photos to a project, put them in its folder and tell me.">
        <Cards fa={fa.projects} addLabel="Add a project"
          blank={{ title: '', cat: 'Robotics', date: '', status: 'Completed', desc: '', highlight: '', tech: '', myRole: '', team: '', repo: '', demo: '', images: [] }}
          label={(i) => a.projects?.[i]?.title}>
          {(i) => (<>
            <Q q="What is the project called?"><input className={input} {...r(`projects.${i}.title`, { required: 'Please name the project' })} /></Q>
            <Q q="Which group does it belong to?"><Choice control={control} register={r} name={`projects.${i}.cat`} options={CATS} /></Q>
            <Q q="Is it finished?" wide={false}><Choice control={control} register={r} name={`projects.${i}.status`} options={[['Completed', 'Finished'], ['In progress', 'Still building']]} /></Q>
            <Q q="Which month did you build or finish it?" wide={false}><input type="month" className={input} {...r(`projects.${i}.date`)} /></Q>
            <Q q="Describe it in plain words: what does it do?" help="Imagine explaining it to someone who isn't technical."><textarea rows={3} className={input} {...r(`projects.${i}.desc`)} /></Q>
            <Q q="What's the most impressive thing about it?" help="Shown highlighted. e.g. 'Works fully offline' or 'Basis of an IEEE paper'."><input className={input} {...r(`projects.${i}.highlight`)} /></Q>
            <Q q="Which tools, boards or languages did you use?" help="Separate with commas."><input className={input} {...r(`projects.${i}.tech`)} /></Q>
            <Q q="What was your part in it?" wide={false}><input className={input} placeholder="e.g. Led the build, wrote the firmware" {...r(`projects.${i}.myRole`)} /></Q>
            <Q q="How many people were in the team?" wide={false}><input className={input} inputMode="numeric" placeholder="e.g. 1 (solo) or 4" {...r(`projects.${i}.team`)} /></Q>
            <Q q="Link to the code, if it's public (optional)" wide={false} error={err(`projects.${i}.repo`)}><input className={input} placeholder="https://github.com/…" {...r(`projects.${i}.repo`, httpsRule)} /></Q>
            <Q q="Link to a video or live demo (optional)" wide={false} error={err(`projects.${i}.demo`)}><input className={input} placeholder="https://youtube.com/…" {...r(`projects.${i}.demo`, httpsRule)} /></Q>
          </>)}
        </Cards>
      </Step>
    )],
    ['Awards', () => (
      <Step title="Awards and recognition" intro="Prizes, selections, papers and anything you were recognised for.">
        <Cards fa={fa.awards} addLabel="Add an award"
          blank={{ title: '', organiser: '', month: '', year: '', result: '', note: '' }} label={(i) => a.awards?.[i]?.title}>
          {(i) => (<>
            <Q q="What is the award or event called?"><input className={input} placeholder="e.g. Best Mentor" {...r(`awards.${i}.title`)} /></Q>
            <Q q="What did you achieve?"><Choice control={control} register={r} name={`awards.${i}.result`} options={AWARD_RESULTS.map((k) => [k, k || 'Leave blank'])} /></Q>
            <Q q="Who gave it, or where was it held?" wide={false}><input className={input} placeholder="e.g. Presidency University" {...r(`awards.${i}.organiser`)} /></Q>
            <Q q="When?" wide={false}><MonthYear register={r} base={`awards.${i}.`} label="Award date" /></Q>
            <Q q="Anything to add? (optional)" help="e.g. 'for the WALL-E project, Top 25 of 450 projects'"><input className={input} {...r(`awards.${i}.note`)} /></Q>
          </>)}
        </Cards>
      </Step>
    )],
    ['Certificates', () => (
      <Step title="Certificates" intro="Courses, workshops and trainings. The ones you tick appear on your resume.">
        <Cards fa={fa.certificates} addLabel="Add a certificate"
          blank={{ name: '', issuer: '', month: '', year: '', kind: 'Online course', onResume: true }} label={(i) => a.certificates?.[i]?.name}>
          {(i) => (<>
            <Q q="What is the certificate or course called?"><input className={input} {...r(`certificates.${i}.name`)} /></Q>
            <Q q="Who issued it?" wide={false}><input className={input} placeholder="e.g. Udemy, Infosys Springboard" {...r(`certificates.${i}.issuer`)} /></Q>
            <Q q="When did you get it?" wide={false}><MonthYear register={r} base={`certificates.${i}.`} label="Certificate date" /></Q>
            <Q q="What kind is it?"><Choice control={control} register={r} name={`certificates.${i}.kind`} options={CERT_KINDS.map((k) => [k, k])} /></Q>
            <Q q="Show it on your resume?">
              <label className="flex items-center gap-2.5 text-[15px]"><input type="checkbox" className="size-5 accent-[var(--color-iris)]" {...r(`certificates.${i}.onResume`)} />Yes, list it on the resume</label>
            </Q>
          </>)}
        </Cards>
      </Step>
    )],
    ['Skills', () => (
      <Step title="Skills" intro="Each group appears on the portfolio and the resume. Separate skills with commas.">
        <Cards fa={fa.skills} addLabel="Add a skill group" blank={{ title: '', items: '' }} label={(i) => a.skills?.[i]?.title}>
          {(i) => (<>
            <Q q="What is this group called?" help="e.g. PROGRAMMING LANGUAGES, SPOKEN LANGUAGES"><input className={input} {...r(`skills.${i}.title`)} /></Q>
            <Q q="Which skills go in it?"><textarea rows={3} className={input} {...r(`skills.${i}.items`)} /></Q>
          </>)}
        </Cards>
      </Step>
    )],
    ['Numbers', () => (
      <Step title="Numbers at a glance" intro="Four short figures shown in the About section, e.g. 25+ Projects.">
        <Cards fa={fa.stats} addLabel="Add a number" blank={{ num: '', label: '' }} label={(i) => [a.stats?.[i]?.num, a.stats?.[i]?.label].filter(Boolean).join(' ')}>
          {(i) => (<>
            <Q q="The number" wide={false}><input className={input} placeholder="e.g. 25+" {...r(`stats.${i}.num`)} /></Q>
            <Q q="What it counts" wide={false}><input className={input} placeholder="e.g. Projects" {...r(`stats.${i}.label`)} /></Q>
          </>)}
        </Cards>
      </Step>
    )],
    ['From older versions', () => (
      <Step title="Found in your older portfolio (v6)" intro="These were on your v6 site but aren't on the current one. Tap Add for anything that's still true. You can edit it afterwards in its step.">
        <div className="flex flex-col gap-2.5 sm:col-span-2">
          <p className="text-[15.5px] font-semibold">Awards</p>
          {FROM_V6.awards.map((w) => {
            const added = has('awards', 'title', w.title) && (a.awards || []).some((x) => x.title === w.title && x.organiser === w.organiser);
            return <AddRow key={w.title + w.year} text={`${w.title}, ${w.organiser} (${when(w.month, w.year)})`} added={added} onAdd={() => awardsArr.append(w)} />;
          })}
          <p className="mt-4 text-[15.5px] font-semibold">Certificates</p>
          {FROM_V6.certificates.map((c) => (
            <AddRow key={c.name} text={`${c.name}, ${c.issuer} (${when(c.month, c.year)})`} added={has('certificates', 'name', c.name)} onAdd={() => certsArr.append(c)} />
          ))}
          <p className="mt-4 text-[15.5px] font-semibold">Skills</p>
          {FROM_V6.skills.map((s) => (
            <AddRow key={s} text={s} added={skillsHave(s)} onAdd={() => {
              const groups = getValues('skills');
              const idx = Math.max(0, groups.findIndex((g) => /WEB|PROGRAMMING/i.test(g.title)));
              setValue(`skills.${idx}.items`, [...split(groups[idx].items), s].join(', '), { shouldDirty: true });
            }} />
          ))}
          <p className="mt-4 text-[14.5px] text-ink-3">v6 also listed the projects "Interactive Portfolio Website" and "Lab Management System with AI Chatbot", and Class 10 at Air Force School (2014–2015). Add them in the Projects or Education step if you want them shown.</p>
        </div>
      </Step>
    )],
  ];

  const go = (n) => { setStep(Math.max(0, Math.min(STEPS.length - 1, n))); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <form onSubmit={save} noValidate className="mx-auto grid w-[min(1120px,100%-2*clamp(16px,4vw,40px))] gap-6 pb-32 pt-6 lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="glass rounded-panel p-5">
          <h1 className="text-[26px] leading-tight">Your details</h1>
          <p className="mt-2 text-[14.5px] text-ink-2">Answer step by step. Press Save at any time; your answers are kept.</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/80" aria-hidden="true">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-iris),var(--color-lagoon))] transition-[width] duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-[13.5px] text-ink-3">Step {step + 1} of {STEPS.length}</p>
          <ol className="m-0 mt-3 flex list-none gap-1 overflow-x-auto p-0 no-scrollbar lg:flex-col">
            {STEPS.map(([label], i) => (
              <li key={label} className="shrink-0">
                <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[15px] transition ${i === step ? 'bg-ink text-white' : 'text-ink-2 hover:bg-white/70'}`}>
                  <span className={`grid size-6 shrink-0 place-items-center rounded-full text-[12.5px] font-semibold ${i === step ? 'bg-white text-ink' : i < step ? 'bg-lagoon text-white' : 'bg-white/80'}`}>
                    {i < step ? <Check size={14} /> : i + 1}
                  </span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <div className="min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
            {STEPS[step][1]()}
          </motion.div>
        </AnimatePresence>
        <div className="mt-5 flex justify-between gap-3">
          <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className={btn('glass', 'md')}><ArrowLeft size={18} />Back</button>
          {step < STEPS.length - 1
            ? <button type="button" onClick={() => go(step + 1)} className={btn('primary', 'md')}>Next: {STEPS[step + 1][0]}<ArrowRight size={18} /></button>
            : <button type="submit" className={btn('primary', 'md')}><Save size={18} />Save everything</button>}
        </div>
      </div>

      <div className="glass-strong fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-[640px] items-center justify-between gap-3 rounded-[22px] p-2.5 pl-5">
        <span className="text-[14.5px] text-ink-2" aria-live="polite">{isDirty ? 'You have unsaved answers' : 'All answers saved'}</span>
        <div className="flex gap-2">
          <button type="button" onClick={download} className={btn('glass', 'sm')}><Download size={18} />Download file</button>
          <button type="submit" disabled={saving} className={btn('primary', 'sm')}><Save size={18} />{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </form>
  );
}

function AddRow({ text, added, onAdd }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/90 bg-white/60 px-4 py-2.5">
      <span className="text-[15px] text-ink-2">{text}</span>
      {added
        ? <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-lagoon-deep"><Check size={16} />Added</span>
        : <button type="button" onClick={onAdd} className={btn('glass', 'sm', 'shrink-0')}><Plus size={16} />Add</button>}
    </div>
  );
}

export default function Details() {
  return (
    <ToastProvider>
      <Background />
      <Editor />
    </ToastProvider>
  );
}
