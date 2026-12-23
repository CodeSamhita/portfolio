import { useEffect, useRef, useState } from 'react';
import { essentialsReady, networkSpeed } from '../lib/network.js';

// How far ahead of the screen photos start downloading.
const AHEAD = { fast: '900px', medium: '350px', slow: '60px' };

// A photo that waits its turn: shimmer → download when nearly on screen → soft fade in.
// Fills its parent, which must be `relative` with a fixed shape. A photo that fails is retried twice.
export default function Pic({ src, className = '', imgClass = '' }) {
  const box = useRef(null);
  const [near, setNear] = useState(false);
  const [state, setState] = useState('waiting'); // waiting | loaded | failed
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let io;
    let alive = true;
    essentialsReady().then(() => {
      if (!alive || !box.current) return;
      if (!('IntersectionObserver' in window)) { setNear(true); return; }
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: AHEAD[networkSpeed()] });
      io.observe(box.current);
    });
    return () => { alive = false; io?.disconnect(); };
  }, []);

  useEffect(() => {
    if (state !== 'failed' || tries >= 2) return undefined;
    const t = setTimeout(() => { setTries((n) => n + 1); setState('waiting'); }, 3000 * (tries + 1));
    return () => clearTimeout(t);
  }, [state, tries]);

  return (
    <span ref={box} aria-hidden="true" className={`absolute inset-0 block overflow-hidden ${state === 'waiting' ? 'light-wave' : ''} ${className}`}>
      {near && state !== 'failed' && (
        <img key={tries} src={src} alt="" decoding="async" onLoad={() => setState('loaded')} onError={() => setState('failed')}
          className={`absolute inset-0 size-full object-cover transition-[opacity,scale] duration-700 ease-fluid ${state === 'loaded' ? 'opacity-100' : 'opacity-0'} ${imgClass}`} />
      )}
    </span>
  );
}
