import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

// ---------- buttons ----------
const BTN_BASE =
  'inline-flex items-center justify-center gap-2.5 whitespace-nowrap font-semibold no-underline rounded-ctl border transition duration-200 ease-fluid active:scale-[.97] disabled:opacity-60';
const BTN_SIZE = {
  sm: 'min-h-[42px] px-4 py-2 text-[15px]',
  md: 'min-h-12 px-5 py-3 text-base',
  lg: 'min-h-14 px-7 py-3.5 text-[17px] rounded-[18px]',
};
const BTN_TONE = {
  primary: 'bg-iris text-white border-transparent shadow-[0_12px_26px_-12px_rgba(91,76,255,.75)] hover:bg-iris-deep hover:-translate-y-0.5',
  glass: 'glass-soft text-ink hover:bg-white hover:-translate-y-0.5',
  ghost: 'bg-transparent text-ink border-ink/15 hover:border-iris hover:text-iris',
  whatsapp: 'bg-wa text-white border-transparent shadow-[0_12px_26px_-12px_rgba(31,170,89,.7)] hover:bg-[#178f4a] hover:-translate-y-0.5',
};
export const btn = (tone = 'primary', size = 'md', extra = '') => `${BTN_BASE} ${BTN_SIZE[size]} ${BTN_TONE[tone]} ${extra}`;

export function SectionHead({ title, children }) {
  return (
    <div className="mb-6 max-w-[640px] md:mb-9">
      <h2 className="text-[clamp(28px,3.4vw,44px)]">{title}</h2>
      {children && <p className="mt-3 text-ink-2">{children}</p>}
    </div>
  );
}

// ---------- toast ----------
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null);
  const timer = useRef();
  const show = useCallback((text) => {
    setMsg({ text, id: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2400);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(100px+env(safe-area-inset-bottom))] z-[90] flex justify-center md:bottom-7">
        <AnimatePresence>
          {msg && (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.22 }}
              className="rounded-[14px] bg-ink px-[18px] py-3 text-[15px] font-medium text-white shadow-[0_16px_30px_-12px_rgba(21,32,63,.6)]"
            >
              {msg.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  );
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch { return false; }
}
