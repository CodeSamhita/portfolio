import { useEffect, useState } from 'react';

const mq = (q) => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(q) : null);

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

// What level of 3D this device should get:
//  'off'  — reduced motion requested, or no WebGL  → static CSS fallbacks only
//  'lite' — phones / touch                        → hero object only, low resolution, no drag
//  'full' — pointer devices                       → hero object + 3D background + drag to spin
export function use3DLevel() {
  const compute = () => {
    if (mq('(prefers-reduced-motion: reduce)')?.matches || !hasWebGL()) return 'off';
    const touchy = mq('(hover: none)')?.matches || mq('(max-width: 767px)')?.matches;
    return touchy ? 'lite' : 'full';
  };
  const [level, setLevel] = useState(() => (typeof window === 'undefined' ? 'off' : compute()));
  useEffect(() => {
    const qs = ['(prefers-reduced-motion: reduce)', '(hover: none)', '(max-width: 767px)'].map(mq).filter(Boolean);
    const on = () => setLevel(compute());
    qs.forEach((q) => q.addEventListener('change', on));
    return () => qs.forEach((q) => q.removeEventListener('change', on));
  }, []);
  return level;
}

// Pause a canvas while it is scrolled out of view (saves battery).
export function useInView(ref, margin = '120px') {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}
