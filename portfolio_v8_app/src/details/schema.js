// Every section of the details manager and every field it offers.
// Field types: text, textarea, choice (tap buttons, `other` adds a free box), select, year, monthYear (a pair
// `${name}Month`/`${name}Year`), month (YYYY-MM), toggle, url, email, tel, tags (list of words), images (read-only).
// All fields are optional unless `required`. Every record can also hold the visitor's own extra fields (`custom`).

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const visible = { name: 'visible', type: 'toggle', label: 'Show this on the portfolio', group: 'Where it shows' };
const onResume = { name: 'onResume', type: 'toggle', label: 'Show this on the resume', group: 'Where it shows' };

export const SINGLES = {
  about: {
    title: 'About you',
    intro: 'The headline, introduction and story visitors read first.',
    fields: [
      { name: 'headline', type: 'text', label: 'In one sentence, what do you build or do?', help: 'The big headline on the portfolio and landing page.', group: 'Headline' },
      { name: 'intro', type: 'textarea', label: 'Introduce yourself in two or three lines', help: "What you're studying, what you enjoy, what you're looking for.", group: 'Headline' },
      { name: 'about', type: 'textarea', rows: 8, label: 'Your story for the About section', help: 'Leave an empty line between paragraphs.', group: 'Story' },
      { name: 'quote', type: 'text', label: 'A line or motto that sums up how you work', help: 'Leave empty to hide the quote.', group: 'Story' },
      { name: 'city', type: 'text', label: 'Which city do you live in?', group: 'Where you are' },
      { name: 'state', type: 'text', label: 'Which state?', group: 'Where you are' },
      { name: 'country', type: 'text', label: 'Which country?', group: 'Where you are' },
      { name: 'openTo', type: 'multi', label: 'What are you open to right now?', options: ['Full-time jobs', 'Internships', 'Freelance work', 'Project collaborations', 'Research work', 'Mentoring'], help: 'Tick all that apply. None ticked shows "Not looking right now".', group: 'Availability' },
      { name: 'roles', type: 'tags', label: 'Titles that describe you', help: 'Typed one after another on the old v7.1 page. e.g. A Robotics Developer.', group: 'Availability' },
    ],
  },
  contact: {
    title: 'Contact details',
    intro: 'How visitors reach you. Older versions used different numbers and links; pick the right ones.',
    fields: [
      { name: 'email', type: 'email', label: 'Which email should people write to?', group: 'Email and phone' },
      { name: 'phone', type: 'choice', other: '+91 …', options: ['+91 63633 50665', '+91 82174 50041'], label: 'Which phone number should visitors call?', group: 'Email and phone' },
      { name: 'hidePhone', type: 'toggle', label: 'Hide the phone number (WhatsApp and email only)', group: 'Email and phone' },
      { name: 'whatsappNumber', type: 'tel', label: 'WhatsApp number, only if different from the phone number', group: 'Email and phone' },
      { name: 'linkedinUrl', type: 'choice', other: 'https://www.linkedin.com/in/…', options: ['https://www.linkedin.com/in/aditya-sharma-8679802b3', 'https://www.linkedin.com/in/aditya-sharma-profile'], label: 'Which LinkedIn profile is yours today?', group: 'Profiles' },
      { name: 'githubUrl', type: 'url', label: 'GitHub profile link', group: 'Profiles' },
      { name: 'instagramUrl', type: 'choice', other: 'https://www.instagram.com/…', options: ['https://www.instagram.com/adityasharma.ds/', 'https://www.instagram.com/visionary_adi', 'https://www.instagram.com/sanatan.simha', ''], optionLabels: { '': "Don't show Instagram" }, label: 'Which Instagram account should be linked?', group: 'Profiles' },
      { name: 'xUrl', type: 'url', label: 'X (Twitter) link', help: 'Leave empty to hide.', group: 'Profiles' },
      { name: 'messageEndpoint', type: 'url', label: 'Form service link for "Send here" messages', help: 'Optional. Make a free form at formspree.io and paste its link (https://formspree.io/f/…). Until then, "Send here" shows as unavailable.', group: 'Messages' },
    ],
  },
};

const LEVELS = ['Class 10', 'Class 12 / PUC', 'Diploma', 'B.Tech', 'B.E.', 'B.Sc', 'BCA', 'M.Tech', 'M.E.', 'M.Sc', 'MCA', 'MBA', 'PhD', 'Certificate course'];

export const COLLECTIONS = {
  education: {
    title: 'Education', single: 'qualification',
    intro: 'Every school, diploma and degree. Fill in as much or as little as you like.',
    summary: (r) => ({
      title: [r.level, r.field].filter(Boolean).join(' in ') || 'New qualification',
      sub: [r.institute, r.city].filter(Boolean).join(', '),
      chips: [r.status === 'studying' ? 'Studying now' : r.status === 'paused' ? 'Paused' : r.endYear && `Finished ${r.endYear}`, r.resultClass, r.cgpa && `CGPA ${r.cgpa}`, r.percent && `${r.percent}%`],
    }),
    fields: [
      { name: 'level', type: 'choice', options: LEVELS, other: 'e.g. Post-graduate diploma', label: 'Which qualification is this?', group: 'The qualification', required: true },
      { name: 'degreeName', type: 'text', label: 'Full name as printed on the certificate', help: 'e.g. Bachelor of Technology', group: 'The qualification' },
      { name: 'field', type: 'text', label: 'Branch or main subject', help: 'e.g. Computer Science & Engineering, Data Science', group: 'The qualification' },
      { name: 'specialization', type: 'text', label: 'Specialisation or elective track', help: 'e.g. Artificial Intelligence', group: 'The qualification' },
      { name: 'minor', type: 'text', label: 'Minor or second subject', group: 'The qualification' },
      { name: 'institute', type: 'text', label: 'College or school name', group: 'Where' },
      { name: 'university', type: 'text', label: 'University or board that awards it, if different', help: 'e.g. VTU, CBSE, Karnataka DTE', group: 'Where' },
      { name: 'city', type: 'text', label: 'City', group: 'Where' },
      { name: 'state', type: 'text', label: 'State', group: 'Where' },
      { name: 'country', type: 'text', label: 'Country', group: 'Where' },
      { name: 'mode', type: 'choice', options: ['Full-time', 'Part-time', 'Distance', 'Online'], label: 'How are you studying?', group: 'Where' },
      { name: 'status', type: 'choice', options: ['studying', 'completed', 'paused'], optionLabels: { studying: 'Studying now', completed: 'Completed', paused: 'Paused / discontinued' }, label: 'Status', group: 'Dates' },
      { name: 'start', type: 'monthYear', label: 'When did you start?', group: 'Dates' },
      { name: 'end', type: 'monthYear', label: 'When did you finish, or when do you expect to?', group: 'Dates' },
      { name: 'lateral', type: 'toggle', label: 'Joined through lateral entry (straight into 2nd year)', group: 'Dates' },
      { name: 'awardedOn', type: 'text', label: 'Date the degree was awarded', help: 'As on the certificate, e.g. 28 Nov 2026', group: 'Dates' },
      { name: 'resultClass', type: 'choice', options: ['Distinction', 'First Class with Distinction', 'First Class', 'Second Class', 'Pass Class'], other: 'e.g. Outstanding', label: 'Class or division', group: 'Results' },
      { name: 'cgpa', type: 'text', label: 'CGPA', help: 'e.g. 7.70', group: 'Results' },
      { name: 'cgpaScale', type: 'choice', options: ['10', '4', '5'], label: 'CGPA out of', group: 'Results' },
      { name: 'percent', type: 'text', label: 'Percentage', help: 'e.g. 68', group: 'Results' },
      { name: 'grade', type: 'text', label: 'Grade', help: 'e.g. A+, O', group: 'Results' },
      { name: 'scoreShown', type: 'choice', options: ['cgpa', 'percent', 'grade', 'none'], optionLabels: { cgpa: 'CGPA', percent: 'Percentage', grade: 'Grade', none: 'No score' }, label: 'Which score should the site show?', group: 'Results' },
      { name: 'rank', type: 'text', label: 'Rank or honours', help: 'e.g. University rank 5, Gold medal', group: 'Results' },
      { name: 'thesis', type: 'text', label: 'Final project or thesis title', group: 'What you did' },
      { name: 'guide', type: 'text', label: 'Guide or supervisor', group: 'What you did' },
      { name: 'coursework', type: 'tags', label: 'Key subjects', help: 'Press Enter after each one.', group: 'What you did' },
      { name: 'activities', type: 'textarea', label: 'Clubs, roles and activities', group: 'What you did' },
      { name: 'achievements', type: 'textarea', label: 'Achievements during this course', group: 'What you did' },
      { name: 'showDetails', type: 'toggle', label: 'Show specialisation, project and subjects on the site', group: 'Where it shows' },
      visible, onResume,
    ],
    blank: { level: 'B.Tech', status: 'completed', cgpaScale: '10', scoreShown: 'cgpa', mode: 'Full-time', visible: true, onResume: true, showDetails: true },
  },
  experience: {
    title: 'Experience', single: 'experience',
    intro: 'Jobs, internships, clubs, trainings and big academic projects.',
    summary: (r) => ({ title: r.role || 'New experience', sub: r.org, chips: [r.type, [r.startMonth, r.startYear].filter(Boolean).join(' '), r.current ? 'Still here' : [r.endMonth, r.endYear].filter(Boolean).join(' ')] }),
    fields: [
      { name: 'type', type: 'choice', options: ['Job', 'Internship', 'Club / volunteer', 'Training', 'Academic project', 'Freelance', 'Research'], label: 'What kind of experience?', group: 'The role' },
      { name: 'role', type: 'text', label: 'Role or title', required: true, group: 'The role' },
      { name: 'org', type: 'text', label: 'Organisation', help: 'You can include the city, e.g. KnowX Innovations, Bengaluru', group: 'The role' },
      { name: 'team', type: 'text', label: 'Team or department', group: 'The role' },
      { name: 'city', type: 'text', label: 'City, if not in the organisation name', group: 'The role' },
      { name: 'workMode', type: 'choice', options: ['On-site', 'Remote', 'Hybrid'], label: 'Where did you work?', group: 'The role' },
      { name: 'start', type: 'monthYear', label: 'When did you start?', group: 'Dates' },
      { name: 'current', type: 'toggle', label: "I'm still doing this", group: 'Dates' },
      { name: 'end', type: 'monthYear', label: 'When did it end?', help: 'Leave empty for a one-off or single month.', group: 'Dates', hideIf: (r) => r.current },
      { name: 'summary', type: 'textarea', label: 'What did you do, and what came out of it?', help: 'Shown on the site and resume.', group: 'What you did' },
      { name: 'points', type: 'textarea', label: 'More detail, one point per line', group: 'What you did' },
      { name: 'skills', type: 'tags', label: 'Skills and tools used', group: 'What you did' },
      { name: 'link', type: 'url', label: 'Link (certificate, company page, project)', group: 'What you did' },
      visible, onResume,
    ],
    blank: { type: 'Internship', visible: true, onResume: true },
  },
  projects: {
    title: 'Projects', single: 'project',
    intro: 'Photos stay attached. To add photos, put them in the project folder and tell me.',
    summary: (r) => ({ title: r.title || 'New project', sub: r.desc, chips: [r.cat, r.date, r.status, r.images?.length ? `${r.images.length} photos` : 'No photos'] }),
    fields: [
      { name: 'title', type: 'text', label: 'Project name', required: true, group: 'Basics' },
      { name: 'cat', type: 'choice', options: ['Robotics', 'IoT', 'AI', 'Automation', 'Security', 'Web'], optionLabels: { IoT: 'IoT / smart devices' }, other: 'e.g. Data Science', label: 'Which group does it belong to?', group: 'Basics' },
      { name: 'date', type: 'month', label: 'Month you built or finished it', group: 'Basics' },
      { name: 'status', type: 'choice', options: ['Completed', 'In progress', 'Prototype', 'Paused'], label: 'Status', group: 'Basics' },
      { name: 'featured', type: 'toggle', label: 'Feature this at the top of the projects section', group: 'Basics' },
      { name: 'senses', type: 'text', label: 'What does it notice?', help: 'e.g. A face, through its camera. Shown as a signal path on featured builds.', group: 'How it works' },
      { name: 'thinks', type: 'text', label: 'What does it work out?', help: 'e.g. Whether it knows that person', group: 'How it works' },
      { name: 'acts', type: 'text', label: 'What does it do about it?', help: 'e.g. Follows them on four legs', group: 'How it works' },
      { name: 'desc', type: 'textarea', label: 'What does it do? (plain words)', group: 'Story' },
      { name: 'highlight', type: 'text', label: 'Most impressive thing about it', group: 'Story' },
      { name: 'problem', type: 'textarea', label: 'What problem does it solve?', group: 'Story' },
      { name: 'outcome', type: 'textarea', label: 'Results or what you learned', group: 'Story' },
      { name: 'tech', type: 'tags', label: 'Tools, boards and languages', group: 'Details' },
      { name: 'myRole', type: 'text', label: 'Your part in it', group: 'Details' },
      { name: 'team', type: 'text', label: 'Team size', help: 'e.g. Solo, 4', group: 'Details' },
      { name: 'repo', type: 'url', label: 'Code link', group: 'Links' },
      { name: 'demo', type: 'url', label: 'Video or live demo link', group: 'Links' },
      { name: 'images', type: 'images', label: 'Photos', group: 'Photos' },
      visible,
    ],
    blank: { cat: 'Robotics', status: 'Completed', tech: [], images: [], visible: true },
  },
  awards: {
    title: 'Awards', single: 'award',
    intro: 'Prizes, selections, papers and anything you were recognised for.',
    summary: (r) => ({ title: r.title || 'New award', sub: [r.organiser, r.note].filter(Boolean).join(' — '), chips: [r.result, r.level, [r.month, r.year].filter(Boolean).join(' ')] }),
    fields: [
      { name: 'title', type: 'text', label: 'Award or event name', required: true, group: 'Award' },
      { name: 'result', type: 'choice', options: ['Winner', '1st Prize', '2nd Prize', '3rd Prize', 'Finalist', 'Selected / Top list', 'Award', 'Participation'], other: 'e.g. Special mention', label: 'What did you achieve?', group: 'Award' },
      { name: 'organiser', type: 'text', label: 'Given by / held at', group: 'Award' },
      { name: 'level', type: 'choice', options: ['College', 'State', 'National', 'International'], label: 'Level', group: 'Award' },
      { name: '', type: 'monthYear', label: 'When?', group: 'Award' },
      { name: 'note', type: 'text', label: 'Anything to add', help: 'e.g. for the WALL-E project, Top 25 of 450', group: 'Award' },
      { name: 'link', type: 'url', label: 'Link (certificate, news, paper)', group: 'Award' },
      visible,
    ],
    blank: { visible: true },
  },
  certificates: {
    title: 'Certificates (resume list)', single: 'certificate',
    intro: 'Courses, workshops and trainings listed on the resume.',
    summary: (r) => ({ title: r.name || 'New certificate', sub: r.issuer, chips: [r.kind, [r.month, r.year].filter(Boolean).join(' ')] }),
    fields: [
      { name: 'name', type: 'text', label: 'Certificate or course name', required: true, group: 'Certificate' },
      { name: 'issuer', type: 'text', label: 'Issued by', group: 'Certificate' },
      { name: '', type: 'monthYear', label: 'When?', group: 'Certificate' },
      { name: 'kind', type: 'choice', options: ['Online course', 'Workshop', 'Training', 'Participation', 'Exam / competition'], label: 'Kind', group: 'Certificate' },
      { name: 'hours', type: 'text', label: 'Length', help: 'e.g. 17 hours, 3 days', group: 'Certificate' },
      { name: 'credentialUrl', type: 'url', label: 'Verification link', group: 'Certificate' },
      { ...visible, label: 'Show this on the resume' },
    ],
    blank: { kind: 'Online course', visible: true },
  },
  certPhotos: {
    title: 'Certificate photos', single: 'certificate photo',
    intro: 'The certificate cards in the 3D carousel. The image file stays the same.',
    summary: (r) => ({ title: r.name || 'New card', sub: r.issuer, chips: [r.image?.split('/').pop()] }),
    fields: [
      { name: 'name', type: 'text', label: 'Title on the card', required: true, group: 'Card' },
      { name: 'issuer', type: 'text', label: 'Second line (issuer and date)', group: 'Card' },
      { name: 'image', type: 'text', label: 'Image file', help: 'Path inside portfolio_v7_1, e.g. assets/certs/aws.png', group: 'Card' },
      visible,
    ],
    blank: { visible: true },
  },
  moments: {
    title: 'Moments', single: 'moment',
    intro: 'Photo albums on the portfolio. Titles and stories can be edited here.',
    summary: (r) => ({ title: r.title || 'New moment', sub: r.note, chips: [`${r.images?.length || 0} photos`] }),
    fields: [
      { name: 'title', type: 'text', label: 'Album title', required: true, group: 'Album' },
      { name: 'note', type: 'textarea', label: 'The story behind it', group: 'Album' },
      { name: 'images', type: 'images', label: 'Photos', group: 'Album' },
      visible,
    ],
    blank: { images: [], visible: true },
  },
  skills: {
    title: 'Skill groups', single: 'skill group',
    intro: 'Each group appears on the portfolio and resume.',
    summary: (r) => ({ title: r.title || 'New group', sub: (r.items || []).join(', '), chips: [`${(r.items || []).length} skills`] }),
    fields: [
      { name: 'title', type: 'text', label: 'Group name', help: 'e.g. PROGRAMMING LANGUAGES', required: true, group: 'Group' },
      { name: 'items', type: 'tags', label: 'Skills in this group', group: 'Group' },
      visible,
    ],
    blank: { items: [], visible: true },
  },
  skillDefs: {
    title: 'Skill explanations', single: 'explanation',
    intro: 'What visitors read when they tap a skill. Write in plain words.',
    summary: (r) => ({ title: r.skill || 'New explanation', sub: r.text, chips: [] }),
    fields: [
      { name: 'skill', type: 'text', label: 'Skill (exactly as in a skill group)', required: true, group: 'Explanation' },
      { name: 'text', type: 'textarea', label: 'Plain-English explanation', group: 'Explanation' },
    ],
    blank: {},
  },
  tools: {
    title: 'Tools ribbon', single: 'tool',
    intro: 'Logos in the moving ribbon under the hero.',
    summary: (r) => ({ title: r.name || 'New tool', sub: r.logo, chips: [] }),
    fields: [
      { name: 'name', type: 'text', label: 'Tool name', required: true, group: 'Tool' },
      { name: 'logo', type: 'url', label: 'Logo image link', group: 'Tool' },
      visible,
    ],
    blank: { visible: true },
  },
  stats: {
    title: 'Numbers', single: 'number',
    intro: 'Short figures in the About section, e.g. 25+ Projects.',
    summary: (r) => ({ title: [r.num, r.label].filter(Boolean).join(' ') || 'New number', sub: '', chips: [] }),
    fields: [
      { name: 'num', type: 'text', label: 'The number', help: 'e.g. 25+', required: true, group: 'Number' },
      { name: 'label', type: 'text', label: 'What it counts', group: 'Number' },
      visible,
    ],
    blank: { visible: true },
  },
};

export const NAV = [
  ['about', 'About you'], ['contact', 'Contact'], ['education', 'Education'], ['experience', 'Experience'],
  ['projects', 'Projects'], ['awards', 'Awards'], ['certificates', 'Certificates'], ['certPhotos', 'Certificate photos'],
  ['moments', 'Moments'], ['skills', 'Skills'], ['skillDefs', 'Skill explanations'], ['tools', 'Tools ribbon'], ['stats', 'Numbers'],
];

// Items found in the v6 portfolio that the current site doesn't have.
export const FROM_V6 = {
  awards: [
    { title: 'Best Innovator Award', organiser: 'MakerSpace, Presidency University', year: '2025', result: 'Award', note: 'for leadership and robotics innovation' },
    { title: "NCC 'A' Certificate", organiser: '51 Assam Air (T) Sqn NCC, Ministry of Defence', year: '2013' },
    { title: 'Certificate of Merit', organiser: 'National Schools Computer Science Competition (NSCSC)', month: 'Jan', year: '2014', result: 'Award', level: 'National' },
    { title: 'TekBiz@SJP 2K22', organiser: 'state-level college fest', month: 'Jul', year: '2022', result: 'Award', level: 'State', note: 'prizes in Coding and Photo Editing' },
  ],
  certificates: [
    { name: 'Data Exploration and Visualization', issuer: 'Sri Ramakrishna Engineering College', month: 'Jun', year: '2021', kind: 'Online course' },
    { name: 'Python & Application Development', issuer: 'RedTron', month: 'Jan', year: '2020', kind: 'Training' },
    { name: 'EnVision 2025 Energy Festival', issuer: 'IITM Research Park', month: 'Feb', year: '2025', kind: 'Participation' },
    { name: 'Python In-Plant Training', issuer: 'KnowX Innovations', month: 'May', year: '2022', kind: 'Training' },
  ],
  education: [
    { level: 'Class 10', degreeName: 'Matriculation', institute: 'Air Force School', startYear: '2014', endYear: '2015', status: 'completed', cgpa: '5.6', cgpaScale: '10', scoreShown: 'cgpa' },
  ],
  projects: [
    { title: 'Interactive Portfolio Website', cat: 'Web', date: '2024-06', status: 'Completed', desc: 'A modern, responsive portfolio website with a clean, interactive interface.' },
    { title: 'Lab Management System with AI Chatbot', cat: 'Web', status: 'Completed', desc: 'A lab management web app with an AI chatbot to help students and staff.' },
  ],
};
