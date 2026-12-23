import { useEffect, useState } from 'react';

const LEVELS = ['slow', 'medium', 'fast'];

// KB/s actually achieved by this page's own files, or by the landing page if everything here came from cache.
function measuredRate() {
  const files = performance.getEntriesByType('resource').filter((r) => r.transferSize > 0);
  const kb = files.reduce((sum, r) => sum + r.transferSize, 0) / 1024;
  try {
    if (kb < 60) return Number(sessionStorage.getItem('net-rate')) || 0;
    const ms = Math.max(...files.map((r) => r.responseEnd)) - Math.min(...files.map((r) => r.startTime));
    const rate = kb / Math.max(ms / 1000, 0.001);
    sessionStorage.setItem('net-rate', rate);
    return rate;
  } catch { return 0; }
}

// How good is this visitor's connection?  'slow' | 'medium' | 'fast'
// The browser's own report (Chrome/Android) is often too hopeful, so take the worse of that and what we measure.
let rated;
export function networkSpeed() {
  if (rated) return rated;
  const c = navigator.connection;
  const said = c?.saveData ? 0 : !c?.effectiveType || c.effectiveType === '4g' ? 2 : c.effectiveType === '3g' ? 1 : 0;
  const rate = measuredRate();
  const seen = !rate || rate > 150 ? 2 : rate > 40 ? 1 : 0;
  rated = LEVELS[Math.min(said, seen)];
  return rated;
}

// Resolves once the essentials (text, styles, portrait) are in, so extras never compete with them.
// The timeout means one stuck file can't hold back everything else.
let essentials;
export function essentialsReady() {
  essentials ??= new Promise((resolve) => {
    if (document.readyState === 'complete') return resolve();
    window.addEventListener('load', resolve, { once: true });
    setTimeout(resolve, 10000);
  });
  return essentials;
}

// Turns true when it's fine to fetch heavy extras (3D, high-resolution portrait).
// Fast: straight after the essentials. Medium: a few seconds later. Slow or data saver: never.
export function useExtras() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    let timer;
    let alive = true;
    essentialsReady().then(() => {
      const speed = networkSpeed();
      if (alive && speed !== 'slow') timer = setTimeout(() => setOk(true), speed === 'fast' ? 400 : 5000);
    });
    return () => { alive = false; clearTimeout(timer); };
  }, []);
  return ok;
}
