import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowDown, ArrowUp, Check, ChevronDown, CloudOff, Copy, Download, ExternalLink, Eye, EyeOff, FolderOpen, History, Pencil, Plus,
  RotateCcw, Save, Search, Trash2, Undo2, X,
} from 'lucide-react';
import { Background } from './components/Navigation.jsx';
import { ToastProvider, btn, useToast } from './components/ui.jsx';
import { COLLECTIONS, FROM_V6, NAV, SINGLES } from './details/schema.js';
import { compose, load, newId } from './details/model.js';
import { CustomFields, Field, formatValue, imgSrc, input } from './details/fields.jsx';
import bundled from '../../portfolio_v7_1/data/portfolio.json';

/* "Your details": a small database manager for everything on the portfolio. Runs only with `npm run dev`.
   Every section is a list of entries you can add, view, edit, duplicate, hide, reorder and delete (with undo).
   Saving writes portfolio_v7_1/data/portfolio.json (a backup of the old file is kept in data/backups). */

const CUSTOM_IN = ['education', 'experience', 'projects', 'awards', 'certificates'];
const groupsOf = (fields) => [...new Set(fields.map((f) => f.group))];
const keyOf = (r) => (r.title || r.name || r.role || `${r.level} ${r.institute}` || '').toLowerCase().trim();
const SKILLS_V6 = ['PHP', 'SQL', 'MySQL', 'Power BI', 'Tinkercad'];

/* ---------------- state with undo ---------------- */

function useDatabase() {
  const [st, setSt] = useState(() => {
    const db = load(bundled);
    return { db, past: [], ver: 0, saved: JSON.stringify(db), lastKey: null };
  });
  const change = (fn, key = null) => setSt((s) => ({
    ...s, db: fn(s.db), lastKey: key,
    past: key && key === s.lastKey ? s.past : [...s.past.slice(-59), s.db],
  }));
  const list = (k, fn) => change((db) => ({ ...db, [k]: fn(db[k]) }));
  return {
    st,
    replace: (db, { saved = false, keepHistory = true } = {}) => setSt((s) => ({
      db, ver: s.ver + 1, lastKey: null, past: keepHistory ? [...s.past.slice(-59), s.db] : [],
      saved: saved ? JSON.stringify(db) : s.saved,
    })),
    markSaved: () => setSt((s) => ({ ...s, saved: JSON.stringify(s.db) })),
    undo: () => setSt((s) => (s.past.length ? { ...s, db: s.past.at(-1), past: s.past.slice(0, -1), ver: s.ver + 1, lastKey: null } : s)),
    setSingle: (k, values) => change((db) => ({ ...db, [k]: { ...db[k], ...values } }), `single:${k}`),
    upsert: (k, r, isNew) => list(k, (l) => (isNew ? [r, ...l] : l.map((x) => (x._id === r._id ? r : x)))),
    remove: (k, id) => list(k, (l) => l.filter((x) => x._id !== id)),
    duplicate: (k, id) => list(k, (l) => l.flatMap((x) => (x._id === id
      ? [x, { ...structuredClone(x), _id: newId(), ...(x.title ? { title: `${x.title} (copy)` } : x.name ? { name: `${x.name} (copy)` } : x.role ? { role: `${x.role} (copy)` } : {}) }]
      : [x]))),
    toggle: (k, id) => list(k, (l) => l.map((x) => (x._id === id ? { ...x, visible: x.visible === false } : x))),
    move: (k, id, d) => list(k, (l) => {
      const i = l.findIndex((x) => x._id === id); const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n;
    }),
    addMany: (k, recs) => list(k, (l) => [...l, ...recs]),
    raw: change,
  };
}

/* ---------------- the editor panel ---------------- */

function EntryEditor({ edit, onSave, onDelete, onClose }) {
  const S = COLLECTIONS[edit.k];
  const form = useForm({ defaultValues: edit.record, mode: 'onTouched' });
  const values = useWatch({ control: form.control });
  const body = useRef(null);
  const fields = S.fields.filter((f) => !f.hideIf?.(values));
  const groups = groupsOf(fields);
  const close = () => { if (!form.formState.isDirty || confirm('Close without keeping the changes to this entry?')) onClose(); };
  const submit = form.handleSubmit((v) => onSave({ ...edit.record, ...v }), () => {
    body.current?.querySelector('[aria-invalid="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  return (
    <Dialog.Root open onOpenChange={(o) => !o && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-[2px]" />
        <Dialog.Content onEscapeKeyDown={(e) => { e.preventDefault(); close(); }} onPointerDownOutside={(e) => { e.preventDefault(); close(); }}
          className="glass-strong fixed inset-0 z-50 flex flex-col overflow-hidden outline-none md:inset-y-3 md:left-auto md:right-3 md:w-[min(780px,calc(100%-24px))] md:rounded-panel">
          <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
            <header className="border-b border-ink/8 px-[clamp(16px,3vw,28px)] pb-3 pt-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Dialog.Title className="text-[clamp(20px,2.4vw,26px)]">{edit.isNew ? `New ${S.single}` : `Edit ${S.single}`}</Dialog.Title>
                  <Dialog.Description className="mt-1 text-[14.5px] text-ink-2">Fill in only what you want. Empty questions are simply left out.</Dialog.Description>
                </div>
                <button type="button" onClick={close} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white"><X size={20} /></button>
              </div>
              {groups.length > 2 && (
                <nav aria-label="Jump to part" className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1">
                  {groups.map((g, i) => (
                    <button key={g} type="button" onClick={() => body.current?.querySelector(`#grp-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className="shrink-0 rounded-full border border-white/90 bg-white/70 px-3 py-1.5 text-[13.5px] font-medium text-ink-2 hover:text-iris">{g}</button>
                  ))}
                  {CUSTOM_IN.includes(edit.k) && (
                    <button type="button" onClick={() => body.current?.querySelector('#grp-own')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className="shrink-0 rounded-full border border-white/90 bg-white/70 px-3 py-1.5 text-[13.5px] font-medium text-ink-2 hover:text-iris">Your own details</button>
                  )}
                </nav>
              )}
            </header>

            <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-[clamp(16px,3vw,28px)] py-5">
              {groups.map((g, i) => (
                <fieldset key={g} id={`grp-${i}`} className="mb-7 scroll-mt-3 border-0 p-0">
                  <legend className="mb-4 text-[17px] font-bold text-ink">{g}</legend>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {fields.filter((f) => f.group === g).map((f) => <Field key={f.name || f.label} f={f} form={form} />)}
                  </div>
                </fieldset>
              ))}
              {CUSTOM_IN.includes(edit.k) && (
                <fieldset id="grp-own" className="mb-4 scroll-mt-3 border-0 p-0">
                  <legend className="mb-1 text-[17px] font-bold text-ink">Your own details</legend>
                  <p className="mb-4 text-[14px] text-ink-3">Anything the questions above don't cover. Each one shows under this entry on the site.</p>
                  <CustomFields form={form} />
                </fieldset>
              )}
            </div>

            <footer className="flex items-center gap-2 border-t border-ink/8 bg-white/50 px-[clamp(16px,3vw,28px)] py-3">
              {!edit.isNew && (
                <button type="button" onClick={onDelete} aria-label="Delete this entry" className={btn('ghost', 'sm', 'border-[#b3263e]/30 px-3 text-[#b3263e] hover:border-[#b3263e] hover:text-[#b3263e]')}><Trash2 size={17} /><span className="hidden sm:inline">Delete</span></button>
              )}
              <span className="flex-1" />
              <button type="button" onClick={close} className={btn('glass', 'sm')}>Cancel</button>
              <button type="submit" className={btn('primary', 'sm')}><Check size={18} />{edit.isNew ? `Add ${S.single}` : 'Keep changes'}</button>
            </footer>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ---------------- one entry ---------------- */

const iconBtn = 'grid size-10 place-items-center rounded-full text-ink-2 transition hover:bg-white hover:text-iris disabled:opacity-30 disabled:hover:bg-transparent';

function EntryCard({ k, r, index, total, ops, onEdit }) {
  const S = COLLECTIONS[k];
  const [open, setOpen] = useState(false);
  const { title, sub, chips } = S.summary(r);
  const hidden = r.visible === false;
  const filled = S.fields.filter((f) => f.type !== 'images' && !f.hideIf?.(r) && formatValue(f, r) && !(f.type === 'toggle' && f.name === 'visible'));
  const custom = (r.custom || []).filter((c) => c.label || c.value);
  const photos = r.images || (r.image ? [r.image] : []);

  return (
    <article className={`rounded-[22px] border bg-white/65 shadow-[0_10px_30px_-22px_rgba(21,32,63,.5)] transition ${hidden ? 'border-dashed border-ink/25 bg-white/40' : 'border-white/90'}`}>
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
        {photos[0] && <img src={imgSrc(photos[0])} alt="" loading="lazy" className="size-16 shrink-0 rounded-2xl object-cover" />}
        <div className="min-w-0 flex-1">
          <p className={`text-[17px] font-semibold leading-snug ${hidden ? 'text-ink-3' : 'text-ink'}`}>{title}</p>
          {sub && <p className="mt-0.5 line-clamp-2 text-[14.5px] text-ink-2">{sub}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {hidden && <span className="inline-flex items-center gap-1 rounded-full bg-ink/80 px-2.5 py-0.5 text-[12.5px] font-semibold text-white"><EyeOff size={13} />Hidden</span>}
            {r.onResume === false && <span className="rounded-full bg-peach/25 px-2.5 py-0.5 text-[12.5px] font-semibold text-ink">Not on resume</span>}
            {chips.filter(Boolean).map((c) => <span key={c} className="rounded-full bg-iris/8 px-2.5 py-0.5 text-[12.5px] font-medium text-iris-deep">{c}</span>)}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button type="button" onClick={onEdit} className={btn('primary', 'sm', 'mr-1 min-h-10 px-3.5')}><Pencil size={16} />Edit</button>
          <button type="button" onClick={() => ops.duplicate(k, r._id)} aria-label="Duplicate" title="Duplicate" className={iconBtn}><Copy size={17} /></button>
          <button type="button" onClick={() => ops.toggle(k, r._id)} aria-label={hidden ? 'Show on the site' : 'Hide from the site'} title={hidden ? 'Show on the site' : 'Hide from the site'} className={iconBtn}>{hidden ? <Eye size={18} /> : <EyeOff size={18} />}</button>
          <button type="button" onClick={() => ops.move(k, r._id, -1)} disabled={index === 0} aria-label="Move up" title="Move up" className={iconBtn}><ArrowUp size={18} /></button>
          <button type="button" onClick={() => ops.move(k, r._id, 1)} disabled={index === total - 1} aria-label="Move down" title="Move down" className={iconBtn}><ArrowDown size={18} /></button>
          <button type="button" onClick={() => ops.del(k, r)} aria-label="Delete" title="Delete" className={`${iconBtn} text-[#b3263e] hover:text-[#b3263e]`}><Trash2 size={17} /></button>
        </div>
      </div>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
        className="flex w-full items-center gap-1.5 border-t border-ink/6 px-4 py-2.5 text-left text-[14px] font-semibold text-ink-2 hover:text-iris">
        <ChevronDown size={17} className={`transition ${open ? 'rotate-180' : ''}`} />
        {open ? 'Hide details' : `See all ${filled.length + custom.length} details`}
      </button>
      {open && (
        <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-3 px-4 pb-4 sm:grid-cols-2">
          {filled.map((f) => (
            <div key={f.name || f.label} className={`min-w-0 ${f.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
              <dt className="text-[13px] text-ink-3">{f.label}</dt>
              <dd className="m-0 whitespace-pre-line break-words text-[15px] text-ink">{formatValue(f, r)}</dd>
            </div>
          ))}
          {custom.map((c, i) => (
            <div key={i} className="min-w-0">
              <dt className="text-[13px] text-ink-3">{c.label || 'Your detail'}</dt>
              <dd className="m-0 break-words text-[15px] text-ink">{c.value}</dd>
            </div>
          ))}
          {photos.length > 1 && (
            <div className="sm:col-span-2">
              <dt className="text-[13px] text-ink-3">Photos</dt>
              <dd className="m-0 mt-1 flex flex-wrap gap-1.5">{photos.map((p) => <img key={p} src={imgSrc(p)} alt="" loading="lazy" className="size-14 rounded-xl object-cover" />)}</dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}

/* ---------------- a list section ---------------- */

function CollectionView({ k, db, ops, onEdit }) {
  const S = COLLECTIONS[k];
  const list = db[k];
  const [q, setQ] = useState('');
  const [showOld, setShowOld] = useState(false);
  const shown = q ? list.filter((r) => JSON.stringify(r).toLowerCase().includes(q.toLowerCase())) : list;
  const have = new Set(list.map(keyOf));
  const allSkills = (db.skills || []).flatMap((g) => g.items || []);
  const old = k === 'skills' ? SKILLS_V6.filter((s) => !allSkills.includes(s)) : (FROM_V6[k] || []).filter((r) => !have.has(keyOf(r)));
  const hiddenCount = list.filter((r) => r.visible === false).length;

  return (
    <section aria-labelledby="sec-title">
      <div className="glass rounded-panel p-[clamp(18px,3vw,30px)]">
        <h2 id="sec-title" className="text-[clamp(24px,2.6vw,32px)]">{S.title}</h2>
        <p className="mt-2 max-w-[62ch] text-[15.5px] text-ink-2">{S.intro}</p>
        <p className="mt-1 text-[14px] text-ink-3">{list.length} {list.length === 1 ? 'entry' : 'entries'}{hiddenCount ? `, ${hiddenCount} hidden` : ''}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => onEdit({ k, record: { ...structuredClone(S.blank), custom: [], _id: newId() }, isNew: true })} className={btn('primary', 'sm')}>
            <Plus size={18} />Add {S.single}
          </button>
          {old.length > 0 && (
            <button type="button" onClick={() => setShowOld(!showOld)} aria-expanded={showOld} className={btn('glass', 'sm')}>
              <History size={17} />From older versions ({old.length})
            </button>
          )}
          {list.length > 3 && (
            <label className="relative ml-auto min-w-[200px] flex-1 sm:max-w-[280px]">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search ${S.title.toLowerCase()}`} aria-label={`Search ${S.title}`} className={`${input} min-h-[42px] py-2 pl-10`} />
            </label>
          )}
        </div>
        {showOld && old.length > 0 && (
          <div className="mt-4 flex flex-col gap-2 rounded-[20px] bg-white/50 p-3">
            <p className="px-1 text-[14px] text-ink-2">Your older portfolio versions had these. Add any that should be on the site now; you can edit them after.</p>
            {old.map((r) => {
              const label = typeof r === 'string' ? r : S.summary(r).title + (S.summary(r).sub ? `, ${S.summary(r).sub}` : '');
              return (
                <div key={label} className="flex items-center justify-between gap-3 rounded-2xl border border-white/90 bg-white/70 px-4 py-2">
                  <span className="min-w-0 text-[15px] text-ink-2">{label}</span>
                  <button type="button" className={btn('glass', 'sm', 'shrink-0')} onClick={() => (typeof r === 'string'
                    ? ops.raw((d) => {
                      const i = Math.max(0, d.skills.findIndex((g) => /PROGRAMMING|WEB/i.test(g.title)));
                      return { ...d, skills: d.skills.map((g, j) => (j === i ? { ...g, items: [...g.items, r] } : g)) };
                    })
                    : ops.addMany(k, [{ ...structuredClone(S.blank), ...r, custom: [], _id: newId() }]))}>
                    <Plus size={16} />Add
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        {shown.map((r) => (
          <EntryCard key={r._id} k={k} r={r} index={list.indexOf(r)} total={list.length} ops={ops}
            onEdit={() => onEdit({ k, record: structuredClone(r), isNew: false })} />
        ))}
        {!list.length && <p className="glass-soft rounded-[22px] p-6 text-center text-ink-2">Nothing here yet. Press "Add {S.single}" to create the first one.</p>}
        {list.length > 0 && !shown.length && <p className="glass-soft rounded-[22px] p-6 text-center text-ink-2">No entry matches "{q}".</p>}
      </div>
    </section>
  );
}

/* ---------------- About you / Contact: edited in place ---------------- */

function SingleView({ k, value, onChange }) {
  const S = SINGLES[k];
  const form = useForm({ defaultValues: value, mode: 'onTouched' });
  useEffect(() => {
    const sub = form.watch((v) => onChange(structuredClone(v)));
    return () => sub.unsubscribe();
  }, [form, onChange]);
  const groups = groupsOf(S.fields);
  return (
    <section className="glass rounded-panel p-[clamp(18px,3vw,30px)]" aria-labelledby="sec-title">
      <h2 id="sec-title" className="text-[clamp(24px,2.6vw,32px)]">{S.title}</h2>
      <p className="mt-2 max-w-[62ch] text-[15.5px] text-ink-2">{S.intro} Changes apply as you type; press Save to publish them.</p>
      {groups.map((g) => (
        <fieldset key={g} className="mt-7 border-0 p-0">
          <legend className="mb-4 text-[17px] font-bold">{g}</legend>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {S.fields.filter((f) => f.group === g).map((f) => <Field key={f.name} f={f} form={form} />)}
          </div>
        </fieldset>
      ))}
    </section>
  );
}

/* ---------------- the page ---------------- */

function Manager() {
  const toast = useToast();
  const ops0 = useDatabase();
  const { st } = ops0;
  const [original, setOriginal] = useState(bundled);
  const [section, setSection] = useState(() => (NAV.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'about'));
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [serverOk, setServerOk] = useState(true);
  const fileRef = useRef(null);
  const dirty = JSON.stringify(st.db) !== st.saved;

  const ops = {
    ...ops0,
    del: (k, r) => {
      ops0.remove(k, r._id);
      toast(`Deleted "${COLLECTIONS[k].summary(r).title}". Press Undo to bring it back`);
    },
  };

  useEffect(() => {
    fetch('/portfolio_v7_1/data/portfolio.json', { cache: 'no-cache' }).then((x) => x.json())
      .then((d) => { setOriginal(d); ops0.replace(load(d), { saved: true, keepHistory: false }); }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Save needs the dev server (npm run dev). Without it the button stays, faded, and Download still works.
  useEffect(() => {
    fetch('/__save-details').then((r) => setServerOk(r.ok)).catch(() => setServerOk(false));
  }, []);
  useEffect(() => { history.replaceState(null, '', `#${section}`); }, [section]);
  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (NAV.some(([k]) => k === h)) setSection(h); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  useEffect(() => {
    const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = async () => {
    const next = compose(st.db, original);
    setSaving(true);
    try {
      const res = await fetch('/__save-details', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
      if (!res.ok) throw new Error(await res.text());
      setServerOk(true); setOriginal(next); ops0.markSaved();
      toast('Saved. Every page now shows these details');
    } catch { setServerOk(false); toast("Couldn't reach the server. Press Download to keep your changes"); }
    finally { setSaving(false); }
  };
  const download = () => {
    const blob = new Blob([JSON.stringify(compose(st.db, original), null, 2) + '\n'], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'portfolio.json' });
    a.click(); URL.revokeObjectURL(a.href);
  };
  const openFile = async (file) => {
    try {
      const d = JSON.parse(await file.text());
      if (!d.profile && !d.answers) throw new Error('not a portfolio file');
      setOriginal({ ...original, ...d }); ops0.replace(load(d));
      toast(`Opened ${file.name}. Press Save to use it`);
    } catch { toast('That file is not a portfolio.json'); }
  };
  const discard = () => {
    if (confirm('Throw away every change since the last save?')) ops0.replace(load(original), { saved: true });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || edit) return;
      if (e.key === 's') { e.preventDefault(); if (serverOk) save(); else download(); }
      if (e.key === 'z' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); ops0.undo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const singleChange = useMemo(() => Object.fromEntries(Object.keys(SINGLES).map((k) => [k, (v) => ops0.setSingle(k, v)])), []); // eslint-disable-line react-hooks/exhaustive-deps
  const count = (k) => (Array.isArray(st.db[k]) ? st.db[k].length : null);

  return (
    <>
      <div className="mx-auto grid w-[min(1200px,100%-2*clamp(12px,3vw,40px))] grid-cols-1 gap-5 pb-36 pt-4 lg:grid-cols-[270px_minmax(0,1fr)] lg:pt-6">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <div className="glass rounded-panel p-4 lg:p-5">
            <h1 className="text-[24px] leading-tight lg:text-[26px]">Your details</h1>
            <p className="mt-1.5 text-[14.5px] text-ink-2">Everything on your portfolio, in one place. Add, edit, hide or delete anything, then press Save.</p>
            <nav aria-label="Sections" className="no-scrollbar -mx-1 mt-3 flex gap-1 overflow-x-auto px-1 lg:flex-col">
              {NAV.map(([k, label]) => (
                <button key={k} type="button" onClick={() => { setSection(k); window.scrollTo({ top: 0 }); }} aria-current={section === k ? 'page' : undefined}
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-[15px] transition ${section === k ? 'bg-ink text-white' : 'text-ink-2 hover:bg-white/70'}`}>
                  {label}
                  {count(k) !== null && <span className={`rounded-full px-2 text-[12.5px] font-semibold ${section === k ? 'bg-white/20' : 'bg-white/80'}`}>{count(k)}</span>}
                </button>
              ))}
            </nav>
            <a href="/index.html" target="_blank" rel="noopener" className="mt-3 hidden items-center gap-1.5 px-1 text-[14.5px] font-semibold text-iris lg:flex">
              Open the portfolio<ExternalLink size={15} />
            </a>
          </div>
        </aside>

        <main className="min-w-0">
          {SINGLES[section]
            ? <SingleView key={`${section}-${st.ver}`} k={section} value={st.db[section]} onChange={singleChange[section]} />
            : <CollectionView k={section} db={st.db} ops={ops} onEdit={setEdit} />}
        </main>
      </div>

      {edit && (
        <EntryEditor key={edit.record._id} edit={edit} onClose={() => setEdit(null)}
          onSave={(r) => { ops0.upsert(edit.k, r, edit.isNew); setEdit(null); toast(edit.isNew ? 'Added. Press Save to publish it' : 'Changes kept. Press Save to publish them'); }}
          onDelete={() => { ops.del(edit.k, edit.record); setEdit(null); }} />
      )}

      <div className="glass-strong fixed inset-x-2 bottom-2 z-40 mx-auto flex max-w-[760px] items-center gap-1.5 rounded-[22px] p-2 pl-4 sm:inset-x-3 sm:bottom-3 sm:gap-2">
        <span className="flex min-w-0 flex-1 items-center gap-2 text-[14.5px] text-ink-2" aria-live="polite">
          <span className={`size-2.5 shrink-0 rounded-full ${dirty ? 'bg-peach' : 'bg-lagoon'}`} />
          <span className="truncate">{!serverOk ? <><CloudOff size={15} className="mr-1 inline align-[-2px]" />Can't reach the server. Use Download</> : dirty ? 'Unsaved changes' : 'Everything saved'}</span>
        </span>
        <button type="button" onClick={ops0.undo} disabled={!st.past.length} title="Undo (Ctrl+Z)" className={btn('glass', 'sm', 'px-3')}><Undo2 size={18} /><span className="hidden sm:inline">Undo</span></button>
        <button type="button" onClick={discard} disabled={!dirty} title="Throw away unsaved changes" aria-label="Discard changes" className={btn('glass', 'sm', 'px-3')}><RotateCcw size={17} /></button>
        <button type="button" onClick={() => fileRef.current?.click()} title="Open a portfolio.json file" aria-label="Open a file" className={btn('glass', 'sm', 'hidden px-3 sm:inline-flex')}><FolderOpen size={18} /></button>
        <button type="button" onClick={download} title="Download portfolio.json" aria-label="Download" className={btn('glass', 'sm', 'px-3')}><Download size={18} /></button>
        <button type="button" onClick={save} disabled={saving || !dirty || !serverOk} title={serverOk ? 'Save (Ctrl+S)' : "Can't reach the server"} className={btn('primary', 'sm', `px-4 ${serverOk ? '' : 'opacity-45'}`)}><Save size={18} />{saving ? 'Saving…' : 'Save'}</button>
        <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={(e) => { if (e.target.files[0]) openFile(e.target.files[0]); e.target.value = ''; }} />
      </div>
    </>
  );
}

export default function Details() {
  return (
    <ToastProvider>
      <Background />
      <Manager />
    </ToastProvider>
  );
}
