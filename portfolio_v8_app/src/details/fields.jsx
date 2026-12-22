import { useState } from 'react';
import { Controller, useFieldArray } from 'react-hook-form';
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { MONTHS } from './schema.js';
import { when } from './model.js';
import { btn } from '../components/ui.jsx';

export const input = 'w-full rounded-ctl border-[1.5px] border-ink/12 bg-white/90 px-3.5 py-2.5 text-[15.5px] font-normal text-ink outline-none transition focus:border-iris focus:shadow-[0_0_0_4px_rgba(91,76,255,.15)] aria-[invalid=true]:border-[#d6455d]';
const chip = (on) => `inline-flex min-h-11 items-center gap-2 rounded-2xl border-[1.5px] px-4 text-[15px] transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-iris ${on ? 'border-iris bg-iris text-white' : 'border-ink/12 bg-white/85 text-ink hover:border-iris/50'}`;
export const imgSrc = (p) => (/^https?:/.test(p) ? p : `/portfolio_v7_1/${encodeURI(p)}`);

const rules = (f) => ({
  validate: (v) => {
    const empty = Array.isArray(v) ? !v.length : !String(v ?? '').trim();
    if (f.required && empty) return 'Please fill this in, or delete the entry';
    if (empty) return true;
    if (f.type === 'url' && !/^https?:\/\/\S+$/.test(String(v).trim())) return 'Paste the full link, starting with https://';
    if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(String(v).trim())) return 'This does not look like an email address';
    return true;
  },
});
const yearRule = { validate: (v) => !v || /^(19|20)\d{2}$/.test(String(v).trim()) || 'Use a 4-digit year, like 2024' };

/* One question, in any of the field types schema.js describes. */
export function Field({ f, form }) {
  const { register, control, formState: { errors } } = form;
  const monthKey = f.name ? `${f.name}Month` : 'month';
  const yearKey = f.name ? `${f.name}Year` : 'year';
  const error = (f.type === 'monthYear' ? errors[yearKey] : errors[f.name])?.message;
  const id = `f-${f.name || f.label}`.replace(/\W+/g, '-');
  const wide = ['textarea', 'choice', 'multi', 'tags', 'images', 'toggle'].includes(f.type) || f.label.length > 44;

  let control_;
  switch (f.type) {
    case 'textarea':
      control_ = <textarea id={id} rows={f.rows || 3} className={`${input} resize-y`} aria-invalid={!!error} {...register(f.name, rules(f))} />;
      break;
    case 'monthYear':
      control_ = (
        <div className="flex gap-2" role="group" aria-labelledby={`${id}-q`}>
          <select className={`${input} w-[46%]`} aria-label="Month" {...register(monthKey)}>
            <option value="">Month</option>
            {MONTHS.map((m) => <option key={m}>{m}</option>)}
          </select>
          <input className={input} inputMode="numeric" maxLength={4} placeholder="Year" aria-label="Year" aria-invalid={!!error} {...register(yearKey, yearRule)} />
        </div>
      );
      break;
    case 'month':
      control_ = <input id={id} type="month" className={input} {...register(f.name)} />;
      break;
    case 'toggle':
      control_ = <Controller control={control} name={f.name} render={({ field }) => <Toggle id={id} label={f.label} value={!!field.value} onChange={field.onChange} />} />;
      break;
    case 'choice':
      control_ = <Controller control={control} name={f.name} rules={rules(f)} render={({ field }) => <ChoiceInput f={f} value={field.value} onChange={field.onChange} />} />;
      break;
    case 'multi':
      control_ = <Controller control={control} name={f.name} render={({ field }) => <MultiInput options={f.options} value={field.value || []} onChange={field.onChange} />} />;
      break;
    case 'tags':
      control_ = <Controller control={control} name={f.name} render={({ field }) => <TagsInput value={field.value || []} onChange={field.onChange} />} />;
      break;
    case 'images':
      control_ = <Controller control={control} name={f.name} render={({ field }) => <ImagesInput value={field.value || []} onChange={field.onChange} />} />;
      break;
    default:
      control_ = <input id={id} type={f.type === 'email' ? 'email' : f.type === 'tel' ? 'tel' : 'text'} inputMode={f.type === 'url' ? 'url' : undefined}
        className={input} aria-invalid={!!error} {...register(f.name, rules(f))} />;
  }

  if (f.type === 'toggle') return <div className="sm:col-span-2">{control_}</div>;
  return (
    <div className={`flex min-w-0 flex-col gap-2 ${wide ? 'sm:col-span-2' : ''}`}>
      <label id={`${id}-q`} htmlFor={id} className="text-[15px] font-semibold text-ink">
        {f.label}{f.required && <span className="text-[#b3263e]"> *</span>}
      </label>
      {f.help && <p className="-mt-1.5 text-[13.5px] text-ink-3">{f.help}</p>}
      {control_}
      {error && <p className="text-[13.5px] font-semibold text-[#b3263e]">{error}</p>}
    </div>
  );
}

function Toggle({ id, label, value, onChange }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={value} onClick={() => onChange(!value)}
      className="flex w-full items-center gap-3 rounded-2xl border border-white/90 bg-white/60 px-4 py-3 text-left text-[15px] font-medium transition hover:bg-white">
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${value ? 'bg-iris' : 'bg-ink/20'}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${value ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      {label}
    </button>
  );
}

// Tap to pick, tap again to clear; "Something else" opens a box for your own answer.
function ChoiceInput({ f, value = '', onChange }) {
  const custom = f.other && value && !f.options.includes(value);
  const [typing, setTyping] = useState(!!custom);
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {f.options.map((o) => {
          const on = !typing && value === o;
          return (
            <button key={o || 'none'} type="button" role="radio" aria-checked={on} className={chip(on)}
              onClick={() => { setTyping(false); onChange(on && o ? '' : o); }}>
              {f.optionLabels?.[o] ?? o}
            </button>
          );
        })}
        {f.other && (
          <button type="button" role="radio" aria-checked={typing} className={chip(typing)}
            onClick={() => { setTyping(true); if (f.options.includes(value)) onChange(''); }}>Something else</button>
        )}
      </div>
      {typing && <input className={input} value={value} onChange={(e) => onChange(e.target.value)} placeholder={f.other} autoFocus aria-label="Your own answer" />}
    </div>
  );
}

function MultiInput({ options, value, onChange }) {
  const extra = value.filter((v) => !options.includes(v));
  return (
    <div className="flex flex-wrap gap-2">
      {[...options, ...extra].map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" role="checkbox" aria-checked={on} className={chip(on)}
            onClick={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}>{o}</button>
        );
      })}
    </div>
  );
}

export function TagsInput({ value, onChange }) {
  const [text, setText] = useState('');
  const add = () => {
    const parts = text.split(',').map((s) => s.trim()).filter((p) => p && !value.includes(p));
    if (parts.length) onChange([...value, ...parts]);
    setText('');
  };
  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-ctl border-[1.5px] border-ink/12 bg-white/90 p-2 focus-within:border-iris">
      {value.map((v, i) => (
        <span key={v + i} className="inline-flex items-center gap-1 rounded-full bg-iris/10 py-1 pl-3 pr-1 text-[14.5px] font-medium text-iris-deep">
          {v}
          <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((_, j) => j !== i))}
            className="grid size-6 place-items-center rounded-full hover:bg-white"><X size={14} /></button>
        </span>
      ))}
      <input value={text} onChange={(e) => setText(e.target.value)} onBlur={add}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
          if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
        }}
        placeholder={value.length ? 'Add another' : 'Type one, then press Enter'} aria-label="Add an item"
        className="min-w-[150px] flex-1 bg-transparent px-1.5 py-1 text-[15.5px] outline-none" />
    </div>
  );
}

function ImagesInput({ value, onChange }) {
  const [path, setPath] = useState('');
  const move = (i, d) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; onChange(n); };
  return (
    <div className="flex flex-col gap-3">
      {value.length ? (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-5">
          {value.map((p, i) => (
            <li key={p + i} className="overflow-hidden rounded-2xl border border-white/90 bg-white/70">
              <img src={imgSrc(p)} alt="" loading="lazy" className="aspect-square w-full object-cover" />
              <div className="flex justify-between p-1">
                <button type="button" aria-label="Move photo earlier" disabled={!i} onClick={() => move(i, -1)} className="grid size-8 place-items-center rounded-full hover:bg-white disabled:opacity-30"><ChevronLeft size={16} /></button>
                <button type="button" aria-label="Remove photo" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-8 place-items-center rounded-full text-[#b3263e] hover:bg-white"><Trash2 size={15} /></button>
                <button type="button" aria-label="Move photo later" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="grid size-8 place-items-center rounded-full hover:bg-white disabled:opacity-30"><ChevronRight size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="text-[14.5px] text-ink-3">No photos yet.</p>}
      <div className="flex gap-2">
        <input className={input} value={path} onChange={(e) => setPath(e.target.value)} placeholder="assets/projects/my-robot/1.jpg" aria-label="Photo file path" />
        <button type="button" className={btn('glass', 'sm', 'shrink-0')} onClick={() => { if (path.trim()) { onChange([...value, path.trim()]); setPath(''); } }}><Plus size={16} />Add photo</button>
      </div>
      <p className="text-[13px] text-ink-3">Copy the photo into the portfolio_v7_1/assets folder first, then type its path here.</p>
    </div>
  );
}

/* "Your own details": any label and value you like, shown under the entry on the site. */
export function CustomFields({ form }) {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'custom' });
  return (
    <div className="flex flex-col gap-2.5 sm:col-span-2">
      {fields.map((f, i) => (
        <div key={f.id} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] gap-2">
          <input className={input} placeholder="What is it? e.g. Scholarship" aria-label="Detail name" {...form.register(`custom.${i}.label`)} />
          <input className={input} placeholder="e.g. Merit scholarship, 2024" aria-label="Detail value" {...form.register(`custom.${i}.value`)} />
          <button type="button" onClick={() => remove(i)} aria-label="Remove this detail" className="grid size-12 place-items-center rounded-full text-[#b3263e] hover:bg-white"><Trash2 size={17} /></button>
        </div>
      ))}
      <button type="button" onClick={() => append({ label: '', value: '' })} className={btn('glass', 'sm', 'self-start')}><Plus size={17} />Add your own detail</button>
    </div>
  );
}

/* Read-only view of every filled-in answer of a record. */
export function formatValue(f, r) {
  if (f.type === 'monthYear') return when(r[f.name ? `${f.name}Month` : 'month'], r[f.name ? `${f.name}Year` : 'year']);
  const v = r[f.name];
  if (f.type === 'toggle') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.join(', ');
  if (f.type === 'choice') return f.optionLabels?.[v] ?? v;
  return v;
}
