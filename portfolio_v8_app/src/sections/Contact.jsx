import { useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import ContactWays from '../components/ContactWays.jsx';
import { WhatsAppIcon } from '../components/BrandIcons.jsx';
import { btn, useToast } from '../components/ui.jsx';
import { mailLink, waLink } from '../lib/site.js';

const REASONS = [
  { value: 'a job or internship', label: 'Job or internship' },
  { value: 'working together on a project', label: 'Working together' },
  { value: 'just saying hi', label: 'Just saying hi' },
];

const input =
  'rounded-ctl border-[1.5px] border-ink/12 bg-white/90 px-4 py-3 text-base font-normal text-ink outline-none transition focus:border-iris focus:shadow-[0_0_0_4px_rgba(91,76,255,.15)] aria-[invalid=true]:border-[#d6455d]';

export default function Contact({ contact }) {
  const toast = useToast();
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});

  const send = (via) => {
    const f = new FormData(formRef.current);
    const name = String(f.get('name') || '').trim();
    const message = String(f.get('message') || '').trim();
    const reason = String(f.get('reason') || REASONS[0].value);
    const next = { name: !name, message: !message };
    setErrors(next);
    if (next.name || next.message) {
      formRef.current.querySelector(next.name ? '[name=name]' : '[name=message]')?.focus();
      return;
    }
    const text = `Hi Aditya, I'm ${name}. I'm reaching out about ${reason}.\n\n${message}`;
    if (via === 'whatsapp') window.open(waLink(text), '_blank', 'noopener');
    else window.location.href = mailLink(`Portfolio: ${reason} — ${name}`, text);
    toast(via === 'whatsapp' ? 'Opening WhatsApp with your message' : 'Opening your email app with your message');
  };

  return (
    <section id="contact" className="pt-[clamp(56px,8vw,110px)]">
      <div className="glass grid grid-cols-1 gap-[clamp(24px,4vw,56px)] rounded-panel p-[clamp(18px,3.4vw,44px)] md:grid-cols-2">
        <div>
          <h2 className="text-[clamp(28px,3.4vw,44px)]">Let's talk</h2>
          <p className="mb-6 mt-3 max-w-[46ch] text-ink-2">Hiring, building something, or just curious about a project? Pick whatever's easiest for you. I usually reply within a day.</p>
          <ContactWays contact={contact} />
        </div>

        <form ref={formRef} noValidate onSubmit={(e) => { e.preventDefault(); send(e.nativeEvent.submitter?.value || 'whatsapp'); }}
          className="flex flex-col gap-4 self-start rounded-3xl border border-white/85 bg-white/60 p-[clamp(18px,2.4vw,28px)]">
          <h3 className="text-[clamp(19px,1.6vw,23px)] font-medium">Or leave a message</h3>

          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
            Your name
            <input name="name" autoComplete="name" placeholder="e.g. Priya" className={input}
              aria-invalid={errors.name || undefined} aria-describedby={errors.name ? 'err-name' : undefined}
              onInput={() => errors.name && setErrors((e) => ({ ...e, name: false }))} />
            {errors.name && <span id="err-name" className="text-sm font-semibold text-[#b3263e]">Add your name so I know who's writing.</span>}
          </label>

          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 p-0 text-[15px] font-semibold">What's it about?</legend>
            <div className="flex flex-wrap gap-2">
              {REASONS.map((r, i) => (
                <label key={r.value} className="cursor-pointer">
                  <input type="radio" name="reason" value={r.value} defaultChecked={i === 0} className="peer sr-only" />
                  <span className="inline-flex min-h-10 items-center rounded-full border-[1.5px] border-ink/12 bg-white/85 px-3.5 text-[15px] transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-iris">
                    {r.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
            Message
            <textarea name="message" rows="4" placeholder="A line or two is perfect." className={`${input} resize-y`}
              aria-invalid={errors.message || undefined} aria-describedby={errors.message ? 'err-msg' : undefined}
              onInput={() => errors.message && setErrors((e) => ({ ...e, message: false }))} />
            {errors.message && <span id="err-msg" className="text-sm font-semibold text-[#b3263e]">Write a short message, even one line is fine.</span>}
          </label>

          <div className="flex flex-wrap gap-2.5">
            <button type="submit" value="whatsapp" className={btn('whatsapp', 'md', 'flex-[1_1_200px]')}><WhatsAppIcon size={20} />Send on WhatsApp</button>
            <button type="submit" value="email" className={btn('glass', 'md', 'flex-[1_1_200px]')}><Mail size={20} />Send by email</button>
          </div>
          <p className="text-[13.5px] text-ink-3">Your message opens in WhatsApp or your email app, ready to send. Nothing is stored on this site.</p>
        </form>
      </div>
    </section>
  );
}
