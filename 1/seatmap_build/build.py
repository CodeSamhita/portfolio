"""Builds the three seat-map pages from the original HTML files.
Usage: python3 build.py <repo_folder>
It reads the data consts out of the original pages, so if the originals get
new data, just run this again."""
import json, re, sys, os

REPO = sys.argv[1]
TPL = open(os.path.join(os.path.dirname(__file__), 'template.html'), encoding='utf-8').read()


def grab(fname, name):
    src = open(os.path.join(REPO, fname), encoding='utf-8').read()
    m = re.search(r'const %s = (.*?);[ \t]*(//[^\n]*)?\n' % name, src)
    return json.loads(m.group(1))


def page(out, title, kicker, subtitle, data, adapter):
    html = (TPL.replace('__TITLE__', title).replace('__KICKER__', kicker)
               .replace('__SUBTITLE__', subtitle)
               .replace('__DATA__', data).replace('__ADAPTER__', adapter))
    open(os.path.join(REPO, out), 'w', encoding='utf-8').write(html)
    print('wrote', out, round(len(html) / 1024), 'KB')


# Shared adapter for the two student-lookup pages (one room per student).
ROOM_ADAPTER = r"""
const ROOM_OF = (s) => s.room || 'Unassigned';
const BY_ROOM = {};
Object.keys(STUDENTS).sort().forEach(id => { (BY_ROOM[ROOM_OF(STUDENTS[id])] ||= []).push(id); });
const ROOM_KEYS = Object.keys(BY_ROOM).sort();
const NORM_ID = {}; Object.keys(STUDENTS).forEach(id => NORM_ID[id.replace(/\s+/g,'').toUpperCase()] = id);
// same program is spelled differently in the data ("B.TECH. X & Y" vs "B.Tech. - X and Y"): clean it up for the legend
const progGroup = (p) => p.replace(/^b\.?\s*tech\.?\s*-?\s*/i,'').replace(/&/g,'and').replace(/\s+/g,' ').trim()
  .toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\b(And|Of|In|Using)\b/g, (m) => m.toLowerCase())
  .replace(/\(\s+/g,'(').replace(/\s+\)/g,')');
// "Dev Ops" and "Devops" -> same group: compare letters only, keep the first spelling seen
const GROUP_NAME = {};
const progKey = (p) => { const g = progGroup(p), k = g.toLowerCase().replace(/[^a-z]/g,''); return GROUP_NAME[k] ||= g; };
const roomName = (r) => r.split(',').map(x => x.trim()).join(' + ');

const PAGE = {
  searchLabel: 'Find your seat: registration number or name',
  searchPlaceholder: 'e.g. __EXAMPLE__ or a name',
  pickers: [{ key:'room', label:'Room', options: () => ROOM_KEYS.map(r => ({v:r, label:roomName(r), count:BY_ROOM[r].length})) }],
  hallTitle: (sel) => 'Room ' + roomName(sel.room),
  stageNote: (sel) => sel.room.includes(',') ? 'Combined allocation across these rooms' : '',
  seats: (sel) => (BY_ROOM[sel.room] || []).map(id => {
    const s = STUDENTS[id];
    return { id, name: s.name, group: progKey(s.program),
             fields: [['Reg. no.', id], ['Program', s.program], ['School', s.school], ['Section', s.section]__EXTRA_FIELDS__] };
  }),
  lookup: (n, q) => {
    if(NORM_ID[n]){ const id = NORM_ID[n]; return [{ id, sel:{room:ROOM_OF(STUDENTS[id])}, exact:true }]; }
    if(q.length < 3) return [];
    return Object.keys(STUDENTS).filter(id => STUDENTS[id].name.toLowerCase().includes(q))
      .map(id => ({ id, sel:{room:ROOM_OF(STUDENTS[id])}, title: STUDENTS[id].name, sub: 'Room ' + roomName(ROOM_OF(STUDENTS[id])) + ' · ' + STUDENTS[id].section }));
  },
  privateFields: (id) => { const s = STUDENTS[id]; return [__PRIVATE__].filter(x => x[1]); }
};
"""

# ---------- 1. Student lookup ----------
st = grab('student_lookup.html', 'STUDENTS')
page('seats_student_lookup.html', 'Student Seat Map', 'Presidency University',
     'Browse every room, or search to find your own seat.',
     'const STUDENTS = ' + json.dumps(st, ensure_ascii=False, separators=(',', ':')) + ';',
     ROOM_ADAPTER.replace('__EXAMPLE__', next(iter(st)))
                 .replace('__EXTRA_FIELDS__', '')
                 .replace('__PRIVATE__', "['Email', s.email, s.email ? 'mailto:' + s.email : '']"))

# ---------- 2. SOCSE student lookup ----------
so = grab('student_lookup_socse.html', 'STUDENTS')
page('seats_student_lookup_socse.html', 'SOCSE Seat Map', 'Presidency School of CSE',
     'Browse every room, or search to find your own seat.',
     'const STUDENTS = ' + json.dumps(so, ensure_ascii=False, separators=(',', ':')) + ';',
     ROOM_ADAPTER.replace('__EXAMPLE__', next(iter(so)))
                 .replace('__EXTRA_FIELDS__', ", ['Coordinator', (s.coordinator||'').replace(/\\s+/g,' ')]")
                 .replace('__PRIVATE__', "['WhatsApp group', s.whatsapp ? 'Join group' : '', s.whatsapp], "
                                         "['Coordinator phone', s.coordinator_phone, s.coordinator_phone ? 'tel:' + s.coordinator_phone : '']"))

# ---------- 3. Lab exam schedule (date -> slot -> room) ----------
names = ['SCHOOLS', 'PROGRAMS', 'DATES', 'TIMES', 'COURSES', 'ROOMS', 'BATCHES', 'STUDENTS']
data = '\n'.join('const %s = %s;' % (n, json.dumps(grab('lab_exam_schedule.html', n), ensure_ascii=False, separators=(',', ':'))) for n in names)
data += '\nconst DUTIES = %s;' % json.dumps(grab('faculty_duty_chart.html', 'DUTIES'), ensure_ascii=False, separators=(',', ':'))
LAB_ADAPTER = r"""
// index every exam sitting:  "date|slot|room" -> [[roll, courseIdx, batchIdx], ...]
const SITTING = {}, INVIG = {};
Object.keys(STUDENTS).sort().forEach(roll => STUDENTS[roll][4].forEach(([d,t,c,r,b]) => (SITTING[d+'|'+t+'|'+r] ||= []).push([roll,c,b])));
Object.keys(DUTIES).forEach(f => DUTIES[f].forEach(([d,t,c,r]) => { const k = d+'|'+t+'|'+r; (INVIG[k] ||= new Set()).add(f); }));
const DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dlabel = (i) => { const p = DATES[i].split('-').map(Number); return DOW[new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay()] + ' ' + p[2] + ' ' + MON[p[1]-1]; };
const count = (pred) => Object.keys(SITTING).filter(pred).reduce((a,k) => a + SITTING[k].length, 0);
const NORM = {}; Object.keys(STUDENTS).forEach(r => NORM[r.replace(/\s+/g,'').toUpperCase()] = r);
const hitsFor = (roll, exact) => STUDENTS[roll][4].map(([d,t,c,r]) => ({ id:roll, exact, sel:{date:String(d), slot:String(t), room:String(r)},
  title: STUDENTS[roll][0] + ' · ' + COURSES[c][1], sub: dlabel(d) + ' · ' + TIMES[t] + ' · Room ' + ROOMS[r] }));

const PAGE = {
  searchLabel: 'Find your exam seat: roll number or name',
  searchPlaceholder: 'e.g. ' + Object.keys(STUDENTS)[0] + ' or a name',
  pickers: [
    { key:'date', label:'Date', options: () => DATES.map((x,i) => ({v:String(i), label:dlabel(i), count:count(k => k.startsWith(i+'|'))})) },
    { key:'slot', label:'Time', options: (s) => TIMES.map((x,i) => ({v:String(i), label:x, count:count(k => k.startsWith(s.date+'|'+i+'|'))})).filter(o => o.count) },
    { key:'room', label:'Room', options: (s) => ROOMS.map((x,i) => ({v:String(i), label:x, count:(SITTING[s.date+'|'+s.slot+'|'+i]||[]).length})).filter(o => o.count) }
  ],
  hallTitle: (s) => 'Room ' + (ROOMS[s.room] || '—'),
  stageNote: (s) => { const f = INVIG[s.date+'|'+s.slot+'|'+s.room]; return (f ? 'Invigilator: ' + [...f].join(', ') + ' · ' : '') + dlabel(s.date) + ', ' + TIMES[s.slot]; },
  seats: (s) => (SITTING[s.date+'|'+s.slot+'|'+s.room] || []).map(([roll,c,b]) => {
    const st = STUDENTS[roll];
    return { id:roll, name:st[0], group: BATCHES[b] + ' · ' + COURSES[c][0],
             fields: [['Roll no.', roll], ['Exam', COURSES[c][1] + ' (' + COURSES[c][0] + ')'], ['Batch', BATCHES[b]], ['Program', PROGRAMS[st[2]]], ['Semester', st[3]]] };
  }),
  lookup: (n, q) => {
    if(NORM[n]) return hitsFor(NORM[n], true);
    if(q.length < 3) return [];
    return Object.keys(STUDENTS).filter(r => STUDENTS[r][0].toLowerCase().includes(q)).flatMap(r => hitsFor(r, false));
  },
  privateFields: () => []
};
"""
page('seats_lab_exam.html', 'Lab Exam Seat Map', 'Lab End Term Examination',
     'Pick a date, time and room to see who sits where.', data, LAB_ADAPTER)
