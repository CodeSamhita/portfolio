import { useEffect, useState } from 'react';
import bundled from '../../../portfolio_v7_1/data/portfolio.json';
import { DATA_URL, applyContact } from './site.js';

applyContact(bundled.contact);

// Render immediately from the copy bundled at build time, then swap in the live
// portfolio.json so edits to that file show up without rebuilding the site.
export function usePortfolioData() {
  const [data, setData] = useState(bundled);
  useEffect(() => {
    let alive = true;
    fetch(DATA_URL, { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => { if (alive && json && typeof json === 'object') { applyContact(json.contact); setData(json); } })
      .catch(() => {});
    return () => { alive = false; };
  }, []);
  return data;
}

// Highlight whichever section is currently in view.
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const onScroll = () => {
      const line = Math.max(140, window.innerHeight * 0.35);
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - line <= 0) current = id;
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActive(atBottom ? ids[ids.length - 1] : current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [ids.join()]);
  return active;
}
