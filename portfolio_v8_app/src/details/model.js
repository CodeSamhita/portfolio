// The details manager keeps one "database" of records (portfolio.json → answers: { v: 2, db }) and turns it into
// the fields the portfolio, resume and landing page read. Loading older data (no answers, or the v1 questionnaire)
// converts it once; saving without changes leaves all site text exactly as it was.
import { MONTHS } from './schema.js';

export const newId = () => Math.random().toString(36).slice(2, 10);
const years = (s = '') => s.match(/(19|20)\d{2}/g) || [];
const monthOf = (s = '') => MONTHS.find((m) => new RegExp(`\\b${m}`, 'i').test(s)) || '';
const t = (v) => (typeof v === 'string' ? v.trim() : v ?? '');
export const when = (m, y) => [t(m), t(y)].filter(Boolean).join(' ');
const rec = (r) => ({ visible: true, custom: [], ...r, _id: r._id || newId() });
const customLines = (r) => (r.custom || []).filter((c) => t(c.label) || t(c.value)).map((c) => (t(c.label) ? `${t(c.label)}: ${t(c.value)}` : t(c.value)));

const OPEN_KEYS = { jobs: 'Full-time jobs', internships: 'Internships', freelance: 'Freelance work', collab: 'Project collaborations', research: 'Research work' };
const OLD_LEVELS = { 'Class 12 (PUC)': 'Class 12 / PUC' };

/* ---------------- loading ---------------- */

export function load(d) {
  if (d.answers?.v === 2) {
    const db = structuredClone(d.answers.db);
    for (const k of Object.keys(db)) if (Array.isArray(db[k])) db[k] = db[k].map(rec);
    return db;
  }
  const A = d.answers || {};
  const p = d.profile || {};
  const c = d.contact || {};
  const place = (p.city || 'Bengaluru, India').split(', ');

  const about = {
    headline: p.headline || '', intro: p.intro || '', about: (p.about || []).join('\n\n'), quote: p.quote || '',
    city: place[0] || '', state: place.length > 2 ? place.slice(1, -1).join(', ') : '', country: place.length > 1 ? place.at(-1) : '',
    openTo: (p.openTo || ['jobs', 'internships', 'collab']).map((k) => OPEN_KEYS[k] || k),
    roles: d.roles || [], custom: [],
  };
  const contact = {
    email: c.email || 'adisharma102000@gmail.com', phone: c.phone || '+91 63633 50665', hidePhone: !!c.hidePhone,
    whatsappNumber: c.whatsappNumber || '', linkedinUrl: c.linkedinUrl || '', githubUrl: c.githubUrl || '',
    instagramUrl: c.instagramUrl ?? '', xUrl: c.xUrl || '', messageEndpoint: c.messageEndpoint || '', custom: [],
  };

  const education = (A.education || d.education?.map(parseEducation) || []).map((e) => rec({
    level: e.level === 'Other' ? e.levelOther : OLD_LEVELS[e.level] || e.level,
    field: e.field || '', institute: e.institute || '', city: e.city || '',
    status: e.status || 'completed', startYear: e.startYear || '', endYear: e.endYear || '',
    lateral: !!e.lateral, resultClass: e.resultClass || '', awardedOn: e.awardedOn || '',
    cgpa: e.resultType === 'cgpa' ? e.result : '', percent: e.resultType === 'percent' ? e.result : '',
    cgpaScale: '10', scoreShown: e.resultType || 'none', coursework: [], showDetails: true, onResume: true,
  }));

  const experience = (A.experience || d.experience?.map(parseExperience) || []).map((x) => rec({
    type: x.type, role: x.role || '', org: x.org || '', startMonth: x.startMonth || '', startYear: x.startYear || '',
    current: String(x.current) === 'true', endMonth: x.endMonth || '', endYear: x.endYear || '',
    summary: x.summary || '', skills: [], onResume: true,
  }));

  const projects = (d.projects || []).map(({ links, ...pr }) => rec({
    ...pr, tech: Array.isArray(pr.tech) ? pr.tech : String(pr.tech || '').split(',').map((s) => s.trim()).filter(Boolean),
    repo: links?.repo || '', demo: links?.demo || '',
  }));

  const awards = (A.awards || (d.highlights || []).map((h) => {
    const [title, ...rest] = h.split(' — ');
    return { title, note: rest.join(' — ').replace(/\.$/, '') };
  })).map((w) => rec({ title: w.title || '', result: w.result || '', organiser: w.organiser || '', month: w.month || '', year: w.year || '', note: w.note || '' }));

  const certificates = (A.certificates || (d.certs || []).map((s) => {
    const m = s.match(/^(.*?)(?: — (.*?))?(?: \((\d{4})\))?$/) || [];
    return { name: m[1] || s, issuer: m[2] || '', year: m[3] || '', kind: 'Online course', onResume: true };
  })).map(({ onResume, ...x }) => rec({ month: '', ...x, visible: onResume !== false }));

  return {
    about, contact, education, experience, projects, awards, certificates,
    certPhotos: (d.certImages || []).map(rec),
    moments: (d.galleryRaw || []).map(rec),
    skills: (d.skills || []).map(rec),
    skillDefs: Object.entries(d.skillDefs || {}).map(([skill, text]) => rec({ skill, text })),
    tools: (d.tools || []).map(rec),
    stats: (d.stats || []).map(rec),
  };
}

function parseEducation(e) {
  const [level, field = ''] = e.title.split(/ in (.+)/);
  const parts = (e.place || '').split(' · ');
  const [institute, ...cityBits] = (parts[0] || '').split(', ');
  const y = years(e.span);
  const current = /ongoing|present|pursuing/i.test(e.span + e.place);
  const score = parts.find((x) => /CGPA|%/.test(x)) || '';
  return {
    level, field, institute, city: cityBits.join(', '), startYear: y[0] || '', endYear: current ? y[1] || '' : y[1] || y[0] || '',
    status: current ? 'studying' : 'completed', lateral: parts.some((x) => /lateral/i.test(x)),
    resultClass: parts.find((x) => /class|distinction/i.test(x)) || '',
    resultType: /CGPA/.test(score) ? 'cgpa' : /%/.test(score) ? 'percent' : 'none', result: score.replace(/CGPA\s*|%/g, ''),
    awardedOn: (parts.find((x) => /awarded/i.test(x)) || '').replace(/Degree awarded\s*/i, ''),
  };
}

function parseExperience(x) {
  const [from = '', to = ''] = (x.period || '').split(/\s+[—–-]\s+/);
  const kind = /intern/i.test(x.role) ? 'Internship' : /training/i.test(x.role) ? 'Training' : /project/i.test(x.role) ? 'Academic project'
    : /mentor|club|member/i.test(x.role + x.org) ? 'Club / volunteer' : 'Job';
  return { type: kind, role: x.role, org: x.org, startMonth: monthOf(from), startYear: years(from)[0] || '', current: /present/i.test(to),
    endMonth: monthOf(to), endYear: years(to)[0] || '', summary: x.point || '' };
}

/* ---------------- composing the site data ---------------- */

const shown = (list = []) => list.filter((r) => r.visible !== false);
const strip = ({ _id, visible, custom, onResume, ...r }) => r;
const dedupe = (arr) => arr.filter((v, i) => v && arr.indexOf(v) === i);

function educationItem(e) {
  const score = e.scoreShown === 'cgpa' && t(e.cgpa) ? `CGPA ${t(e.cgpa)}${e.cgpaScale && e.cgpaScale !== '10' ? `/${e.cgpaScale}` : ''}`
    : e.scoreShown === 'percent' && t(e.percent) ? `${t(e.percent).replace(/%$/, '')}%`
      : e.scoreShown === 'grade' && t(e.grade) ? `Grade ${t(e.grade)}` : '';
  const place = [
    [e.institute, e.city, e.state, e.country].map(t).filter(Boolean).join(', '),
    t(e.university) && t(e.university) !== t(e.institute) && t(e.university),
    e.mode && e.mode !== 'Full-time' && e.mode,
    e.lateral && 'Lateral entry', t(e.resultClass), score, t(e.rank),
    e.status === 'studying' ? 'Currently pursuing' : e.status === 'paused' ? 'Paused' : t(e.awardedOn) && `Degree awarded ${t(e.awardedOn)}`,
  ].filter(Boolean).join(' · ');
  const start = when(e.startMonth, e.startYear);
  const end = when(e.endMonth, e.endYear);
  const span = e.status === 'studying'
    ? (start ? `${start} — ${end ? `${end} (expected)` : 'Present'}` : end ? `Until ${end} (expected)` : 'Ongoing')
    : dedupe([start, end]).join(' — ');
  const details = e.showDetails === false ? customLines(e) : [
    t(e.degreeName), t(e.specialization) && `Specialisation: ${t(e.specialization)}`, t(e.minor) && `Minor: ${t(e.minor)}`,
    t(e.thesis) && `Final project: ${t(e.thesis)}${t(e.guide) ? ` (guide: ${t(e.guide)})` : ''}`,
    e.coursework?.length && `Key subjects: ${e.coursework.join(', ')}`,
    t(e.activities), t(e.achievements), ...customLines(e),
  ].filter(Boolean);
  const level = t(e.level);
  return {
    title: t(e.field) ? `${level} in ${t(e.field)}` : level, place, span,
    ...(details.length && { details }), ...(e.onResume === false && { resume: false }),
  };
}

function experienceItem(x) {
  const start = when(x.startMonth, x.startYear);
  const period = x.current ? `${start || 'Now'} — Present` : dedupe([start, when(x.endMonth, x.endYear)]).join(' — ');
  const org = [t(x.org), t(x.city) && !t(x.org).includes(t(x.city)) && t(x.city)].filter(Boolean).join(', ');
  const details = [
    t(x.team) && `Team: ${t(x.team)}`, x.workMode && x.workMode !== 'On-site' && x.workMode,
    ...t(x.points).split('\n').map((s) => s.replace(/^[-•*]\s*/, '').trim()),
    x.skills?.length && `Skills: ${x.skills.join(', ')}`, ...customLines(x),
  ].filter(Boolean);
  return {
    role: t(x.role), org, period, point: t(x.summary),
    ...(details.length && { details }), ...(t(x.link) && { link: t(x.link) }), ...(x.onResume === false && { resume: false }),
  };
}

function projectItem(r) {
  const { repo, demo, problem, outcome, ...pr } = strip(r);
  const extra = customLines(r);
  return {
    ...pr,
    ...(t(problem) && { problem: t(problem) }), ...(t(outcome) && { outcome: t(outcome) }),
    ...((t(repo) || t(demo)) && { links: { repo: t(repo), demo: t(demo) } }),
    ...(extra.length && { extra }),
  };
}

function awardText(w) {
  const detail = [w.result && w.result !== 'Award' && w.result, w.level && `${w.level} level`, t(w.organiser), t(w.note), ...customLines(w)].filter(Boolean).join(', ');
  const date = when(w.month, w.year);
  const text = `${t(w.title)}${detail ? ` — ${detail}` : ''}`;
  return `${text}${date && !text.includes(t(w.year)) ? ` (${date})` : ''}.`.replace(/\.\.$/, '.');
}

export function compose(db, original) {
  const a = db.about;
  const c = db.contact;
  const studying = shown(db.education).find((e) => e.status === 'studying');
  const wa = (t(c.whatsappNumber) || t(c.phone)).replace(/\D/g, '');
  const lines = (s) => t(s).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  return {
    ...original,
    roles: (a.roles || []).filter(Boolean),
    profile: {
      ...original.profile,
      headline: t(a.headline), intro: t(a.intro), about: lines(a.about), quote: t(a.quote),
      city: [a.city, a.state, a.country].map(t).filter(Boolean).join(', '),
      openTo: a.openTo || [],
      status: a.openTo?.length ? 'Open to opportunities' : 'Not looking right now',
      studyChip: studying ? [t(studying.level), t(studying.field)].filter(Boolean).join(', ') : '',
    },
    contact: {
      ...original.contact,
      email: t(c.email), phone: t(c.phone), hidePhone: !!c.hidePhone, whatsappNumber: t(c.whatsappNumber),
      whatsappUrl: `https://wa.me/${wa}?text=${encodeURIComponent("Hello Aditya, I'm reaching out from your portfolio.")}`,
      linkedinUrl: t(c.linkedinUrl), githubUrl: t(c.githubUrl), instagramUrl: t(c.instagramUrl), xUrl: t(c.xUrl),
      ...(t(c.messageEndpoint) && { messageEndpoint: t(c.messageEndpoint) }),
    },
    education: shown(db.education).map(educationItem),
    experience: shown(db.experience).map(experienceItem),
    projects: shown(db.projects).map(projectItem),
    highlights: shown(db.awards).filter((w) => t(w.title)).map(awardText),
    certs: shown(db.certificates).filter((x) => t(x.name)).map((x) => `${t(x.name)}${t(x.issuer) ? ` — ${t(x.issuer)}` : ''}${t(x.year) ? ` (${t(x.year)})` : ''}`),
    certImages: shown(db.certPhotos).map(strip),
    galleryRaw: shown(db.moments).map(strip),
    skills: shown(db.skills).map((g) => ({ title: t(g.title), items: (g.items || []).filter(Boolean) })),
    skillDefs: Object.fromEntries(db.skillDefs.filter((s) => t(s.skill)).map((s) => [t(s.skill), t(s.text)])),
    tools: shown(db.tools).map(strip),
    stats: shown(db.stats).map(strip),
    answers: { v: 2, db },
  };
}
