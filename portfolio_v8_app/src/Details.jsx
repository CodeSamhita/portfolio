import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { ChevronDown, ChevronUp, Download, Plus, Save, Trash2 } from 'lucide-react';
import { Background } from './components/Navigation.jsx';
import { ToastProvider, btn, useToast } from './components/ui.jsx';
import bundled from '../../portfolio_v7_1/data/portfolio.json';

// "Your details" editor. Runs only with `npm run dev`: Save writes portfolio_v7_1/data/portfolio.json
// (the file the portfolio, resume and landing page all read). Fields it doesn't show are kept as they are.

const CATS = ['Robotics', 'IoT', 'AI', 'Automation', 'Security'];
const SECTIONS = [
  ['about', 'About you'], ['contact', 'Contact links'], ['education', 'Education'], ['experience', 'Experience'],
  ['stats', 'Numbers'], ['projects', 'Projects'], ['recognition', 'Awards & certificates'],
];

const wrap = (list = []) => list.map((value) => ({ value }));
const unwrap = (list = []) => list.map((x) => x.value.trim()).filter(Boolean);
const split = (s = '') => s.split(',').map((x) => x.trim()).filter(Boolean);

function toForm(d) {
  return {
    profile: { ...d.profile, about: (d.profile?.about || []).join('\n\n') },
    roles: (d.roles || []).join(', '),
    contact: { ...d.contact },
    education: d.education || [],
    experience: d.experience || [],
    stats: d.stats || [],
    projects: (d.projects || []).map((p) => ({ ...p, tech: (p.tech || []).join(', ') })),
    highlights: wrap(d.highlights),
    certs: wrap(d.certs),
  };
}

function fromForm(f, original) {
  return {
    ...original,
    profile: { ...original.profile, ...f.profile, about: f.profile.about.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean) },
    roles: split(f.roles),
    contact: { ...original.contact, ...f.contact },
    education: f.education,
    experience: f.experience,
    stats: f.stats,
    projects: f.projects.map((p) => ({ ...p, tech: split(p.tech) })),
    highlights: unwrap(f.highlights),
    certs: unwrap(f.certs),
  };
}

const input = 'w-full rounded-ctl border-[1.5px] border-ink/12 bg-white/90 px-3.5 py-2.5 text-[15.5px] text-ink outline-none transition focus:border-iris focus:shadow-[0_0_0_4px_rgba(91,76,255,.15)] aria-[invalid=true]:border-[#d6455d]';

function Field({ label, hint, error, children, wide }) {
  return (
    <label className={`flex flex-col gap-1.5 text-[14.5px] font-semibold ${wide ? 'sm:col-span-2' : ''}`}>
      {label}
      {children}
      {hint && <span className="text-[13px] font-normal text-ink-3">{hint}</span>}
      {error && <span className="text-[13px] text-[#b3263e]">{error}</span>}
    </label>
  );
}

function Panel({ id, title, children, note }) {
  return (
    <section id={id} className="glass scroll-mt-24 rounded-panel p-[clamp(18px,3vw,32px)]">
      <h2 className="text-[clamp(20px,2vw,26px)]">{title}</h2>
      {note && <p className="mt-1.5 text-[15px] text-ink-2">{note}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

// A list of cards (education, experience…) with add / remove / reorder.
function ListEditor({ control, register, name, blank, addLabel, render, title }) {
  const { fields, append, remove, move } = useFieldArray({ control, name });
  return (
    <div className="flex flex-col gap-3">
      {fields.map((f, i) => (
        <div key={f.id} className="rounded-[20px] border border-white/90 bg-white/55 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <b className="truncate text-[15px]">{title(i)}</b>
            <div className="flex shrink-0 gap-1">
              <button type="button" onClick={() => i > 0 && move(i, i - 1)} disabled={i === 0} aria-label="Move up" className="grid size-9 place-items-center rounded-full hover:bg-white disabled:opacity-30"><ChevronUp size={18} /></button>
              <button type="button" onClick={() => i < fields.length - 1 && move(i, i + 1)} disabled={i === fields.length - 1} aria-label="Move down" className="grid size-9 place-items-center rounded-full hover:bg-white disabled:opacity-30"><ChevronDown size={18} /></button>
              <button type="button" onClick={() => remove(i)} aria-label="Remove" className="grid size-9 place-items-center rounded-full text-[#b3263e] hover:bg-white"><Trash2 size={17} /></button>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">{render(i, register)}</div>
        </div>
      ))}
      <button type="button" onClick={() => append(blank)} className={btn('glass', 'sm', 'self-start')}><Plus size={18} />{addLabel}</button>
    </div>
  );
}

function Editor() {
  const toast = useToast();
  const [original, setOriginal] = useState(bundled);
  const [saving, setSaving] = useState(false);
  const { register, control, handleSubmit, reset, watch, formState: { errors, isDirty } } = useForm({ defaultValues: toForm(bundled) });

  // Load the newest copy of the file from disk (the bundled one can be stale).
  useEffect(() => {
    fetch('/portfolio_v7_1/data/portfolio.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => { setOriginal(d); reset(toForm(d)); }).catch(() => {});
  }, [reset]);

  useEffect(() => {
    const warn = (e) => { if (isDirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const save = handleSubmit(async (f) => {
    const next = fromForm(f, original);
    setSaving(true);
    try {
      const r = await fetch('/__save-details', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
      if (!r.ok) throw new Error(await r.text());
      setOriginal(next); reset(toForm(next));
      toast('Saved. The portfolio, resume and landing page now use these details');
    } catch (e) {
      toast('Could not save here. Use "Download file" and send it to me instead');
    } finally { setSaving(false); }
  }, () => toast('A few fields need fixing. They are marked in red'));

  const download = handleSubmit((f) => {
    const blob = new Blob([JSON.stringify(fromForm(f, original), null, 2) + '\n'], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'portfolio.json' });
    a.click(); URL.revokeObjectURL(a.href);
  });

  const req = { required: 'This one is needed' };
  const err = (path) => path.split('.').reduce((o, k) => o?.[k], errors)?.message;

  return (
    <form onSubmit={save} noValidate className="mx-auto grid w-[min(1120px,100%-2*clamp(16px,4vw,40px))] gap-6 pb-28 pt-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="glass rounded-panel p-5">
          <h1 className="text-[26px] leading-tight">Your details</h1>
          <p className="mt-2 text-[14.5px] text-ink-2">Change anything, then press Save. Every page of the site reads from this.</p>
          <nav aria-label="Form sections" className="mt-4 hidden flex-col gap-0.5 lg:flex">
            {SECTIONS.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-xl px-3 py-2 text-[15px] text-ink-2 hover:bg-white/70 hover:text-ink">{label}</a>)}
          </nav>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-5">
        <Panel id="about" title="About you" note="What visitors read first on the portfolio and landing page.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Headline" wide error={err('profile.headline')}><input className={input} {...register('profile.headline', req)} aria-invalid={!!err('profile.headline')} /></Field>
            <Field label="Short intro under the headline" wide><textarea rows={3} className={input} {...register('profile.intro')} /></Field>
            <Field label="About me" hint="Leave an empty line between paragraphs." wide><textarea rows={7} className={input} {...register('profile.about')} /></Field>
            <Field label="Favourite line (quote)" wide><input className={input} {...register('profile.quote')} /></Field>
            <Field label="Typing roles on the old v7.1 page" hint="Separate with commas." wide><input className={input} {...register('roles')} /></Field>
          </div>
        </Panel>

        <Panel id="contact" title="Contact links" note="Paste the full address, starting with https://">
          <div className="grid gap-4 sm:grid-cols-2">
            {[['linkedinUrl', 'LinkedIn'], ['githubUrl', 'GitHub'], ['instagramUrl', 'Instagram'], ['xUrl', 'X (Twitter)'], ['whatsappUrl', 'WhatsApp link', true]].map(([k, label, wide]) => (
              <Field key={k} label={label} wide={wide} error={err(`contact.${k}`)}>
                <input type="url" className={input} aria-invalid={!!err(`contact.${k}`)}
                  {...register(`contact.${k}`, { pattern: { value: /^https:\/\/\S+$/, message: 'Should start with https://' } })} />
              </Field>
            ))}
          </div>
        </Panel>

        <Panel id="education" title="Education" note={'For your M.Tech, put the years in "Years", for example 2026 — 2028.'}>
          <ListEditor control={control} register={register} name="education" addLabel="Add education" blank={{ title: '', place: '', span: '' }}
            title={(i) => watch(`education.${i}.title`) || 'New entry'}
            render={(i) => (<>
              <Field label="Degree / course" wide><input className={input} {...register(`education.${i}.title`, req)} /></Field>
              <Field label="Place and details" hint="College, city, grade…" wide><input className={input} {...register(`education.${i}.place`)} /></Field>
              <Field label="Years"><input className={input} placeholder="2026 — 2028" {...register(`education.${i}.span`)} /></Field>
            </>)} />
        </Panel>

        <Panel id="experience" title="Experience">
          <ListEditor control={control} register={register} name="experience" addLabel="Add experience" blank={{ role: '', org: '', period: '', point: '' }}
            title={(i) => watch(`experience.${i}.role`) || 'New role'}
            render={(i) => (<>
              <Field label="Role"><input className={input} {...register(`experience.${i}.role`, req)} /></Field>
              <Field label="Organisation"><input className={input} {...register(`experience.${i}.org`)} /></Field>
              <Field label="When"><input className={input} placeholder="Jul 2024 — Present" {...register(`experience.${i}.period`)} /></Field>
              <Field label="What you did" wide><textarea rows={3} className={input} {...register(`experience.${i}.point`)} /></Field>
            </>)} />
        </Panel>

        <Panel id="stats" title="Numbers" note="The four figures in the About section.">
          <ListEditor control={control} register={register} name="stats" addLabel="Add a number" blank={{ num: '', label: '' }}
            title={(i) => `${watch(`stats.${i}.num`) || ''} ${watch(`stats.${i}.label`) || ''}`.trim() || 'New number'}
            render={(i) => (<>
              <Field label="Number"><input className={input} placeholder="25+" {...register(`stats.${i}.num`)} /></Field>
              <Field label="Label"><input className={input} placeholder="Projects" {...register(`stats.${i}.label`)} /></Field>
            </>)} />
        </Panel>

        <Panel id="projects" title="Projects" note="Photos stay as they are; to add photos, put them in the project's folder and tell me.">
          <ListEditor control={control} register={register} name="projects" addLabel="Add project"
            blank={{ title: '', cat: 'Robotics', date: '', desc: '', highlight: '', tech: '', images: [] }}
            title={(i) => watch(`projects.${i}.title`) || 'New project'}
            render={(i) => (<>
              <Field label="Name" wide><input className={input} {...register(`projects.${i}.title`, req)} /></Field>
              <Field label="Category"><select className={input} {...register(`projects.${i}.cat`)}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></Field>
              <Field label="Month"><input type="month" className={input} {...register(`projects.${i}.date`)} /></Field>
              <Field label="Description" wide><textarea rows={3} className={input} {...register(`projects.${i}.desc`)} /></Field>
              <Field label="Best thing about it" wide><input className={input} {...register(`projects.${i}.highlight`)} /></Field>
              <Field label="Tools used" hint="Separate with commas." wide><input className={input} {...register(`projects.${i}.tech`)} /></Field>
            </>)} />
        </Panel>

        <Panel id="recognition" title="Awards & certificates">
          <h3 className="mb-3 text-lg font-medium">Awards and recognition</h3>
          <ListEditor control={control} register={register} name="highlights" addLabel="Add award" blank={{ value: '' }}
            title={(i) => `Award ${i + 1}`} render={(i) => <Field label="Text" wide><input className={input} {...register(`highlights.${i}.value`)} /></Field>} />
          <h3 className="mb-3 mt-7 text-lg font-medium">Certificates (resume list)</h3>
          <ListEditor control={control} register={register} name="certs" addLabel="Add certificate" blank={{ value: '' }}
            title={(i) => `Certificate ${i + 1}`} render={(i) => <Field label="Name, issuer and year" wide><input className={input} {...register(`certs.${i}.value`)} /></Field>} />
        </Panel>
      </div>

      <div className="glass-strong fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-[640px] items-center justify-between gap-3 rounded-[22px] p-2.5 pl-5">
        <span className="text-[14.5px] text-ink-2" aria-live="polite">{isDirty ? 'You have unsaved changes' : 'All saved'}</span>
        <div className="flex gap-2">
          <button type="button" onClick={download} className={btn('glass', 'sm')}><Download size={18} />Download file</button>
          <button type="submit" disabled={saving} className={btn('primary', 'sm')}><Save size={18} />{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </form>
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
