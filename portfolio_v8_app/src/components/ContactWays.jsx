import { Copy, FileText, Mail, Phone } from 'lucide-react';
import { GitHubIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './BrandIcons.jsx';
import { EMAIL, PHONE, PHONE_LABEL, RESUME_URL, mailLink, waLink } from '../lib/site.js';
import { copyText, useToast } from './ui.jsx';

const row =
  'group flex w-full items-center gap-3.5 rounded-[18px] border border-white/85 bg-white/65 px-3.5 py-3 text-left no-underline transition duration-200 ease-fluid hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_14px_30px_-18px_rgba(36,44,110,.45)]';
const tile =
  'flex flex-col items-center justify-center gap-2 rounded-[18px] border border-white/85 bg-white/65 px-2 py-3.5 text-center no-underline transition duration-200 ease-fluid hover:-translate-y-0.5 hover:bg-white';
const icon = 'grid shrink-0 place-items-center text-white';
const big = `${icon} size-[46px] rounded-[14px]`;
const small = `${icon} size-10 rounded-xl`;

// Every way to reach Aditya, biggest/most direct first.
export default function ContactWays({ contact = {}, compact = false }) {
  const toast = useToast();
  const hello = "Hi Aditya, I came across your portfolio and wanted to get in touch.";

  const onCopy = async (e) => {
    e.preventDefault();
    toast((await copyText(EMAIL)) ? 'Email address copied' : `Couldn't copy — it's ${EMAIL}`);
  };

  return (
    <div className="grid grid-cols-1 gap-2.5">
      <a className={row} href={waLink(hello)} target="_blank" rel="noopener">
        <span className={`${big} bg-wa`}><WhatsAppIcon /></span>
        <span className="min-w-0"><b className="block">Chat on WhatsApp</b><small className="block text-sm text-ink-3">Fastest way to reach me</small></span>
      </a>

      <div className="flex gap-2.5">
        <a className={`${row} min-w-0 flex-1`} href={mailLink('Hello from your portfolio', hello)}>
          <span className={`${big} bg-iris`}><Mail size={22} /></span>
          <span className="min-w-0 flex-1"><b className="block">Send an email</b><small className="block truncate text-sm text-ink-3">{EMAIL}</small></span>
        </a>
        <button type="button" onClick={onCopy} aria-label="Copy email address"
          className="grid w-[54px] shrink-0 place-items-center rounded-[18px] border border-white/85 bg-white/65 text-ink-2 transition hover:bg-white hover:text-iris">
          <Copy size={20} />
        </button>
      </div>

      {!compact && !contact.hidePhone && (
        <a className={row} href={`tel:${PHONE}`}>
          <span className={`${big} bg-[#ff7a59]`}><Phone size={21} /></span>
          <span><b className="block">Call me</b><small className="block text-sm text-ink-3">{PHONE_LABEL}</small></span>
        </a>
      )}

      <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
        <a className={tile} href={contact.linkedinUrl} target="_blank" rel="noopener">
          <span className={`${small} bg-[#0a66c2]`}><LinkedInIcon size={19} /></span>
          <b className="max-w-full truncate text-[13.5px] sm:text-[15px]">LinkedIn</b>
        </a>
        <a className={tile} href={contact.githubUrl} target="_blank" rel="noopener">
          <span className={`${small} bg-[#1f2430]`}><GitHubIcon size={20} /></span>
          <b className="max-w-full truncate text-[13.5px] sm:text-[15px]">GitHub</b>
        </a>
        {contact.instagramUrl && <a className={tile} href={contact.instagramUrl} target="_blank" rel="noopener">
          <span className={`${small} bg-[linear-gradient(135deg,#f9a03f,#e1306c_55%,#8a3ab9)]`}><InstagramIcon size={19} /></span>
          <b className="max-w-full truncate text-[13.5px] sm:text-[15px]">Instagram</b>
        </a>}
      </div>

      <a className={row} href={RESUME_URL}>
        <span className={`${big} bg-lagoon`}><FileText size={21} /></span>
        <span><b className="block">View my resume</b><small className="block text-sm text-ink-3">Education, experience and skills on one page</small></span>
      </a>
    </div>
  );
}
