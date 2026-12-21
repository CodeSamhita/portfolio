import { Suspense, lazy } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { use3DLevel } from '../three/use3D.js';
import { PROFILE_IMG } from '../lib/site.js';
import { btn } from '../components/ui.jsx';

const HeroObject = lazy(() => import('../three/HeroObject.jsx'));

// The one orchestrated entrance on the page: copy rises in sequence, portrait blooms.
export default function Hero({ onConnect, profile = {} }) {
  const reduce = useReducedMotion();
  const level = use3DLevel();
  const rise = (i) => ({
    initial: reduce ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay: 0.08 * i, ease: [0.2, 0.8, 0.2, 1] },
  });

  return (
    <section id="home" className="grid items-center gap-7 pt-[100px] md:min-h-[min(100svh,920px)] md:grid-cols-[minmax(0,1.25fr)_minmax(0,.9fr)] md:gap-[clamp(32px,5vw,72px)] md:pt-[calc(64px+clamp(40px,7vw,90px))]">
      <div>
        <motion.p {...rise(0)} className="mb-4 flex items-center gap-2 text-lg font-semibold text-iris">
          <span aria-hidden="true" className="inline-block origin-[70%_70%] motion-safe:animate-[wave_2.4s_ease-in-out_1.2s_2]">👋</span> Hi, I'm Aditya
        </motion.p>
        <motion.h1 {...rise(1)} className="max-w-[15ch] text-[clamp(31px,5.2vw,70px)] leading-[1.04] tracking-[-0.035em]">
          {profile.headline || 'I build robots, smart devices and the software that runs them.'}
        </motion.h1>
        <motion.p {...rise(2)} className="mt-5 max-w-[46ch] text-[clamp(17px,.5vw+15px,20px)] text-ink-2">
          {profile.intro}
        </motion.p>
        <motion.div {...rise(3)} className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={onConnect} className={btn('primary', 'lg', 'flex-[1_1_180px] md:flex-none')}>Say hello</button>
          <a href="#work" className={btn('glass', 'lg', 'flex-[1_1_180px] md:flex-none')}>See my projects</a>
        </motion.div>
        <motion.ul {...rise(4)} aria-label="Quick facts" className="mt-8 flex list-none flex-wrap gap-2.5 p-0">
          {[
            { Icon: GraduationCap, text: 'M.Tech, Data Science' },
            { Icon: MapPin, text: 'Bengaluru, India' },
            { Icon: Sparkles, text: 'Open to opportunities' },
          ].map(({ Icon, text }) => (
            <li key={text} className="glass-soft flex items-center gap-2 rounded-full px-3.5 py-2 text-[15px] text-ink-2">
              <Icon size={17} className="text-iris" aria-hidden="true" />{text}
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
          <img src={PROFILE_IMG} alt="Portrait of Aditya Sharma" width="480" height="480" className="size-full object-cover object-[50%_18%]" />
        </div>
        {level !== 'off' && (
          <div className="absolute -right-[22%] -top-[20%] z-10 size-[64%] md:-right-[14%] md:-top-[16%] md:size-[58%]" title={level === 'full' ? 'Drag to spin' : undefined}>
            <Suspense fallback={null}><HeroObject lite={level === 'lite'} /></Suspense>
          </div>
        )}
        <div className="glass absolute -right-[18%] bottom-[4%] flex max-w-[95%] items-center gap-2.5 rounded-[18px] px-4 py-3 text-sm md:-left-[6%] md:right-auto md:bottom-[8%] md:text-[15px]">
          <span aria-hidden="true" className="size-2.5 shrink-0 animate-ping-soft rounded-full bg-lagoon" />
          <span>Building in <strong>Bengaluru</strong></span>
        </div>
      </motion.div>
    </section>
  );
}
