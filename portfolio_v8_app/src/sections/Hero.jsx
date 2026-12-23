import { motion, useReducedMotion } from 'motion/react';
import { GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { PROFILE_IMG, PROFILE_IMG_LARGE } from '../lib/site.js';
import { useExtras } from '../lib/network.js';
import { btn } from '../components/ui.jsx';

// The built page already contains the headline and portrait (see vite.config.js). If the visitor has
// seen those, don't fade them out and in again.
const alreadyPainted = typeof performance !== 'undefined' && performance.getEntriesByName('first-contentful-paint').length > 0;

// The one orchestrated entrance on the page: copy rises in sequence, portrait blooms.
export default function Hero({ onConnect, profile = {} }) {
  const reduce = useReducedMotion() || alreadyPainted;
  const extras = useExtras();
  const rise = (i) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: 0.08 * i, ease: [0.2, 0.8, 0.2, 1] },
  });

  return (
    <section id="home" className="grid grid-cols-1 items-center gap-6 pt-[88px] md:min-h-[min(100svh,920px)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,.9fr)] md:gap-[clamp(32px,5vw,72px)] md:pt-[calc(64px+clamp(40px,7vw,90px))]">
      <div>
        <motion.p {...rise(0)} className="mb-4 flex items-center gap-2 text-lg font-semibold text-iris">
          <span aria-hidden="true" className="inline-block origin-[70%_70%] motion-safe:animate-[wave_2.4s_ease-in-out_1.2s_2]">👋</span> Hi, I'm Aditya
        </motion.p>
        <motion.h1 {...rise(1)} className="max-w-[15ch] text-[clamp(26px,7.4vw,34px)] leading-[1.06] tracking-[-0.03em] md:text-[clamp(40px,5.2vw,70px)] md:leading-[1.04] md:tracking-[-0.035em]">
          {profile.headline || 'I build robots, smart devices and the software that runs them.'}
        </motion.h1>
        <motion.p {...rise(2)} className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-ink-2 md:mt-5 md:text-[clamp(17px,.5vw+15px,20px)] md:leading-[1.6]">
          {profile.intro}
        </motion.p>
        <motion.div {...rise(3)} className="mt-6 flex gap-2.5 md:mt-7 md:gap-3">
          <button type="button" onClick={onConnect} className={btn('primary', 'md', 'flex-1 px-3 md:flex-none md:min-h-14 md:px-7 md:text-[17px]')}>Say hello</button>
          <a href="#work" className={btn('glass', 'md', 'flex-1 px-3 md:flex-none md:min-h-14 md:px-7 md:text-[17px]')}>See my projects</a>
        </motion.div>
        <motion.ul {...rise(4)} aria-label="Quick facts" className="mt-6 flex list-none flex-wrap gap-2 p-0 md:mt-8 md:gap-2.5">
          {[
            { Icon: GraduationCap, text: profile.studyChip || 'M.Tech, Data Science' },
            { Icon: MapPin, text: profile.city || 'Bengaluru, India' },
            { Icon: Sparkles, text: profile.status || 'Open to opportunities' },
          ].filter((f) => f.text).map(({ Icon, text }) => (
            <li key={text} className="glass-soft flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] text-ink-2 md:gap-2 md:px-3.5 md:py-2 md:text-[15px]">
              <Icon size={16} className="shrink-0 text-iris" aria-hidden="true" />{text}
            </li>
          ))}
        </motion.ul>
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative -order-1 w-[min(68vw,290px)] justify-self-start md:order-none md:w-[min(100%,440px)] md:justify-self-center"
      >
        <div className="aspect-square animate-morph overflow-hidden border-[6px] border-white/75 shadow-[0_40px_80px_-30px_rgba(68,54,230,.45)] [border-radius:58%_42%_46%_54%/50%_56%_44%_50%]">
          <div className="relative size-full">
            <img src={PROFILE_IMG} alt="Portrait of Aditya Sharma" width="480" height="480" fetchPriority="high" className="size-full object-cover object-[50%_18%]" />
            {/* sharper copy laid on top once there's bandwidth to spare */}
            {extras && <img src={PROFILE_IMG_LARGE} alt="" decoding="async" className="absolute inset-0 size-full object-cover object-[50%_18%]" />}
          </div>
        </div>
        <div className="glass absolute -right-[18%] bottom-[4%] flex max-w-[95%] items-center gap-2.5 rounded-[18px] px-4 py-3 text-sm md:-left-[6%] md:right-auto md:bottom-[8%] md:text-[15px]">
          <span aria-hidden="true" className="size-2.5 shrink-0 animate-ping-soft rounded-full bg-lagoon" />
          <span>Building in <strong>Bengaluru</strong></span>
        </div>
      </motion.div>
    </section>
  );
}
