import { useRef, useState } from 'react';
import { CloudOff, Mail, Send } from 'lucide-react';
import ContactWays from '../components/ContactWays.jsx';
import { WhatsAppIcon } from '../components/BrandIcons.jsx';
import { btn, useToast } from '../components/ui.jsx';
import { MESSAGE_ENDPOINT, mailLink, waLink } from '../lib/site.js';

const REASONS = [
  { value: 'a job opening', label: 'A job' },
  { value: 'an internship', label: 'An internship' },
  { value: 'collaborating on a project', label: 'Project collaboration' },
  { value: 'freelance work', label: 'Freelance work' },
  { value: 'mentoring or a talk', label: 'Mentoring or a talk' },
  { value: 'just saying hi', label: 'Just saying hi' },
  { value: 'other', label: 'Other' },
];

const input =
  'rounded-ctl border-[1.5px] border-ink/12 bg-white/90 px-4 py-3 text-base font-normal text-ink outline-none transition focus:border-iris focus:shadow-[0_0_0_4px_rgba(91,76,255,.15)] aria-[invalid=true]:border-[#d6455d]';

export default function Contact({ contact }) {
  const toast = useToast();
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [reason, setReason] = useState(REASONS[0].value);
  const [sending, setSending] = useState(false);
  // "Send here" needs a form service. Without one (or when it can't be reached) the option stays, faded.
  const [serverDown, setServerDown] = useState(!MESSAGE_ENDPOINT);

  const send = (via) => {
    const f = new FormData(formRef.current);
    const name = String(f.get('name') || '').trim();
    const message = String(f.get('message') || '').trim();
    const other = String(f.get('reasonOther') || '').trim();
    const about = reason === 'other' ? other : reason;
    const next = { name: !name, message: !message, reasonOther: reason === 'other' && !other };
    setErrors(next);
    if (next.name || next.reasonOther || next.message) {
      formRef.current.querySelector(next.name ? '[name=name]' : next.reasonOther ? '[name=reasonOther]' : '[name=message]')?.focus();
      return;
    }
    const text = `Hi Aditya, I'm ${name}. I'm reaching out about ${about}.\n\n${message}`;
    if (via === 'direct') return sendDirect({ name, reason: about, message, reply: String(f.get('reply') || '').trim() });
    if (via === 'whatsapp') window.open(waLink(text), '_blank', 'noopener');
    else window.location.href = mailLink(`Portfolio: ${about} — ${name}`, text);
    toast(via === 'whatsapp' ? 'Opening WhatsApp with your message' : 'Opening your email app with your message');
  };

  const sendDirect = async (msg) => {
    if (serverDown) return;
    setSending(true);
    try {
      const res = await fetch(MESSAGE_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(msg) });
      if (!res.ok) throw new Error(String(res.status));
      formRef.current.reset(); setReason(REASONS[0].value);
      toast('Message sent. I usually reply within a day');
    } catch {
      setServerDown(true);
      toast("Couldn't reach the server. Try WhatsApp or email instead");
    } finally { setSending(false); }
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
            <legend className="mb-2 p-0 text-[15px] font-semibold">What are you reaching out about?</legend>
            <div className="flex flex-wrap gap-2">
              {REASONS.map((r, i) => (
                <label key={r.value} className="cursor-pointer">
                  <input type="radio" name="reason" value={r.value} checked={reason === r.value} onChange={() => setReason(r.value)} className="peer sr-only" />
                  <span className="inline-flex min-h-10 items-center rounded-full border-[1.5px] border-ink/12 bg-white/85 px-3.5 text-[15px] transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-iris">
                    {r.label}
                  </span>
                </label>
              ))}
            </div>
            {reason === 'other' && (
              <label className="mt-3 flex flex-col gap-1.5 text-[15px] font-semibold">
                Tell me in a few words
                <input name="reasonOther" autoFocus placeholder="e.g. a workshop at our college" className={input}
                  aria-invalid={errors.reasonOther || undefined}
                  onInput={() => errors.reasonOther && setErrors((e) => ({ ...e, reasonOther: false }))} />
                {errors.reasonOther && <span className="text-sm font-semibold text-[#b3263e]">Say what it's about, or pick one of the options.</span>}
              </label>
            )}
          </fieldset>

          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
            How can I reply? <span className="-mt-1 text-[13.5px] font-normal text-ink-3">Optional: email or phone, only needed for "Send here".</span>
            <input name="reply" autoComplete="email" placeholder="you@example.com" className={input} />
          </label>

          <label className="flex flex-col gap-1.5 text-[15px] font-semibold">
            Message
            <textarea name="message" rows="4" placeholder="A line or two is perfect." className={`${input} resize-y`}
              aria-invalid={errors.message || undefined} aria-describedby={errors.message ? 'err-msg' : undefined}
              onInput={() => errors.message && setErrors((e) => ({ ...e, message: false }))} />
            {errors.message && <span id="err-msg" className="text-sm font-semibold text-[#b3263e]">Write a short message, even one line is fine.</span>}
          </label>

          <div className="flex flex-wrap gap-2.5">
            <div className={`flex-[1_1_100%] ${serverDown ? 'opacity-55' : ''}`}>
              <button type="submit" value="direct" disabled={serverDown || sending} aria-describedby={serverDown ? 'server-note' : undefined}
                className={btn('primary', 'md', 'w-full disabled:cursor-not-allowed disabled:shadow-none disabled:hover:translate-y-0 disabled:hover:bg-iris')}>
                <Send size={19} />{sending ? 'Sending…' : 'Send here'}
              </button>
              {serverDown && (
                <p id="server-note" className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-medium text-ink-2">
                  <CloudOff size={15} className="shrink-0" />Can't reach the server right now. WhatsApp and email below still work.
                </p>
              )}
            </div>
            <button type="submit" value="whatsapp" className={btn('whatsapp', 'md', 'flex-[1_1_200px]')}><WhatsAppIcon size={20} />Send on WhatsApp</button>
            <button type="submit" value="email" className={btn('glass', 'md', 'flex-[1_1_200px]')}><Mail size={20} />Send by email</button>
          </div>
          <p className="text-[13.5px] text-ink-3">WhatsApp and email open your own app with the message ready to send.</p>
        </form>
      </div>
    </section>
  );
}
