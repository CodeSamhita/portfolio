import { useEffect } from 'react';
import { useReducedMotion } from 'motion/react';

// A tiny lift of the page, 2 s after arrival and then every 5 s, hinting there is more below.
// Stops for good as soon as the visitor scrolls. Skipped with reduced motion.
export default function ScrollHint({ target, paused }) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || paused || window.scrollY > 8) return undefined;
    let timer;
    let anim;
    const hop = () => {
      if (!document.hidden) {
        anim = target.current?.animate(
          [
            { transform: 'translateY(0)', easing: 'cubic-bezier(.3,0,.3,1)' },
            { transform: 'translateY(-9px)', offset: 0.35, easing: 'cubic-bezier(.4,0,.5,1)' },
            { transform: 'translateY(0)', offset: 0.68, easing: 'cubic-bezier(.3,0,.4,1)' },
            { transform: 'translateY(-2.5px)', offset: 0.83, easing: 'cubic-bezier(.4,0,.6,1)' },
            { transform: 'translateY(0)' },
          ],
          { duration: 1100 },
        );
      }
      timer = setTimeout(hop, 5000);
    };
    const stop = () => { clearTimeout(timer); window.removeEventListener('scroll', onScroll); };
    const onScroll = () => { if (window.scrollY > 8) stop(); };
    timer = setTimeout(hop, 2000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { stop(); anim?.cancel(); };
  }, [reduce, paused, target]);
  return null;
}
