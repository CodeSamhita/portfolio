import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { essentialsReady } from '../lib/network.js';

// A barely-there neural network behind the page: nodes drift at different depths, edges form and dissolve as
// they pass each other, and small pulses of light run along the edges. Change `strength` to make it bolder.
export default function NeuralNet({ strength = 0.28 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;
    const css = getComputedStyle(document.documentElement);
    const iris = css.getPropertyValue('--color-iris').trim() || '#5b4cff';
    const lagoon = css.getPropertyValue('--color-lagoon').trim() || '#1fb5a5';
    let w = 0; let h = 0; let reach = 0; let nodes = []; let pulses = [];
    let raf = 0; let last = 0; let alive = true;

    const resize = () => {
      const nw = canvas.clientWidth; const nh = canvas.clientHeight;
      // phones change height whenever the address bar slides; keep the same network then
      const fresh = nw !== w || !nodes.length;
      w = nw; h = nh;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!fresh) return;
      reach = w < 768 ? 135 : 190;
      const count = Math.max(22, Math.min(74, Math.round((w * h) / (w < 768 ? 11500 : 19000))));
      pulses = [];
      nodes = Array.from({ length: count }, () => {
        const z = 0.35 + Math.random() * 0.65; // depth: far nodes are smaller, fainter, slower
        const a = Math.random() * Math.PI * 2;
        return { x: Math.random() * w, y: Math.random() * h, z, vx: Math.cos(a) * 9 * z, vy: Math.sin(a) * 9 * z, glow: 0 };
      });
    };

    const draw = (dt) => {
      ctx.clearRect(0, 0, w, h);
      const pad = 40;
      const span = h + pad * 2;
      for (const n of nodes) {
        n.x += n.vx * dt; n.y += n.vy * dt;
        if (n.x < -pad) n.x = w + pad; else if (n.x > w + pad) n.x = -pad;
        if (n.y < -pad) n.y = h + pad; else if (n.y > h + pad) n.y = -pad;
        n.glow = Math.max(0, n.glow - dt * 1.4);
        // nearer nodes slide further while scrolling, which gives the flat page some depth
        const shifted = n.y + pad - window.scrollY * 0.09 * n.z;
        n.py = (((shifted % span) + span) % span) - pad;
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = iris;
      const edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i]; const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.py - b.py);
          if (d > reach) continue;
          ctx.globalAlpha = (1 - d / reach) * ((a.z + b.z) / 2);
          ctx.beginPath(); ctx.moveTo(a.x, a.py); ctx.lineTo(b.x, b.py); ctx.stroke();
          if (d > reach * 0.3) edges.push([a, b]);
        }
      }
      if (dt && edges.length && pulses.length < (w < 768 ? 4 : 9) && Math.random() < dt * 2.2) {
        const [a, b] = edges[Math.floor(Math.random() * edges.length)];
        pulses.push(Math.random() < 0.5 ? { a, b, t: 0 } : { a: b, b: a, t: 0 });
      }
      ctx.fillStyle = lagoon;
      pulses = pulses.filter((p) => {
        p.t += dt / 1.5;
        if (p.t >= 1) { p.b.glow = 1; return false; }
        if (Math.hypot(p.a.x - p.b.x, p.a.py - p.b.py) > reach * 1.1) return false;
        ctx.globalAlpha = Math.sin(p.t * Math.PI);
        ctx.beginPath();
        ctx.arc(p.a.x + (p.b.x - p.a.x) * p.t, p.a.py + (p.b.py - p.a.py) * p.t, 3, 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
      for (const n of nodes) {
        ctx.fillStyle = n.glow > 0.05 ? lagoon : iris;
        ctx.globalAlpha = Math.min(1, n.z + n.glow * 0.4);
        ctx.beginPath(); ctx.arc(n.x, n.py, 1.2 + n.z * 1.8 + n.glow * 2.5, 0, Math.PI * 2); ctx.fill();
      }
    };

    const gap = window.matchMedia('(max-width: 767px)').matches ? 1000 / 24 : 1000 / 30;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < gap - 2) return;
      draw(Math.min((now - last) / 1000, 0.1));
      last = now;
    };
    const onResize = () => { resize(); draw(0); };
    essentialsReady().then(() => {
      if (!alive) return;
      onResize();
      canvas.style.opacity = strength;
      window.addEventListener('resize', onResize);
      if (!reduce) raf = requestAnimationFrame(loop); // the browser pauses this in hidden tabs
    });
    return () => { alive = false; cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); };
  }, [reduce, strength]);

  return <canvas ref={ref} className="absolute inset-0 size-full opacity-0 transition-opacity duration-[2000ms]" />;
}
