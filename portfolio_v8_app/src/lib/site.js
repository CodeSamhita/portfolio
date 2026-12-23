// Shared, single source of truth: the v7.1 data file and its photos.
// Edit portfolio_v7_1/data/portfolio.json and both versions update — no rebuild needed.
// Pages inside portfolio_v8/ use the defaults; the landing page (served from the repo root)
// sets window.__SHARED_BASE__ / __V8_BASE__ before the bundle loads.
const g = typeof window !== 'undefined' ? window : {};
export const SHARED_BASE = g.__SHARED_BASE__ || '../portfolio_v7_1/';
export const V8_BASE = g.__V8_BASE__ || './';
export const DATA_URL = SHARED_BASE + 'data/portfolio.json';
export const PORTFOLIO_URL = V8_BASE + 'index.html';
export const RESUME_URL = V8_BASE + 'resume.html';
// Light copies of the portrait (the original profile.jpg is 17 MB, never load it here).
export const PROFILE_IMG = SHARED_BASE + 'assets/profile-480.webp';
export const PROFILE_IMG_LARGE = SHARED_BASE + 'assets/profile-960.webp';

// Defaults; portfolio.json → contact.email / contact.phone / contact.whatsappNumber override them (see applyContact).
export let EMAIL = 'adisharma102000@gmail.com';
export let PHONE = '+916363350665';
export let PHONE_LABEL = '+91 63633 50665';
export let WA_NUMBER = '916363350665';
// Where "Send here" posts a message (e.g. a Formspree form link). Empty = that option shows as unavailable.
export let MESSAGE_ENDPOINT = '';

// Called with the data file's contact block before rendering, so every page uses the saved details.
export function applyContact(c = {}) {
  if (c.email) EMAIL = c.email;
  if (c.phone) { PHONE_LABEL = c.phone; PHONE = '+' + c.phone.replace(/\D/g, ''); }
  const wa = (c.whatsappNumber || '').replace(/\D/g, '') || PHONE.replace(/\D/g, '');
  if (wa) WA_NUMBER = wa;
  MESSAGE_ENDPOINT = c.messageEndpoint || '';
}

export const asset = (p) => (!p ? '' : /^(https?:|data:)/.test(p) ? p : encodeURI(SHARED_BASE + p));

export const waLink = (text) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
export const mailLink = (subject, body = '') =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body ? '&body=' + encodeURIComponent(body) : ''}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthLabel = (ym) => {
  if (!ym) return '';
  const [y, m] = ym.split('-');
  const mo = MONTHS[parseInt(m, 10) - 1];
  return mo ? `${mo} ${y}` : y;
};

// Friendlier names for the skill groups in the data file.
export const GROUP_NAMES = {
  'PROGRAMMING LANGUAGES': 'Languages I code in',
  'WEB & FRAMEWORKS': 'Websites & apps',
  'EMBEDDED & IoT': 'Electronics & smart devices',
  'AI · ML · VISION': 'AI & computer vision',
  METHODOLOGIES: 'How I work',
  'SPOKEN LANGUAGES': 'Languages I speak',
};
export const groupName = (t) => GROUP_NAMES[t] || t.charAt(0) + t.slice(1).toLowerCase();

export const CATEGORY_NAMES = {
  Robotics: 'Robots',
  IoT: 'Smart devices',
  AI: 'AI',
  Automation: 'Automation',
  Security: 'Security',
};
export const categoryName = (c) => CATEGORY_NAMES[c] || c;

// Which projects mention a skill (loose match on the tech list).
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ALIAS = { 'react.js': 'react', 'whisper ai': 'whisper', 'esp32 (c3/s3)': 'esp32', 'rest apis': 'rest', 'html/css': 'html' };
export function projectsUsing(skill, projects) {
  const base = ALIAS[skill.toLowerCase()] || norm(skill);
  if (!base || base.length < 2) return [];
  return projects.filter((p) => (p.tech || []).some((t) => {
    const n = norm(t);
    return n && (n === base || (base.length > 2 && (n.includes(base) || base.includes(n))));
  }));
}
