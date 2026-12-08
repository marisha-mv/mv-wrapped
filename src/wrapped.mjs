// Turns one customer into a Wrapped story built on Vishen's 10 Laws of the Extraordinary Mind.
// Inputs: the CRM's customer-context answer (who they are, what they own, top teachers and quests) and,
// when available, full-year stats from the warehouse (days, streak, meditations, lessons: see sql/).
// Pure function. A number, brule or law only appears when the data proves it. No money, no em dashes,
// nothing that can read as an insult.

const ARCHETYPES = {
  builder:    { name: 'The Quiet Builder',  pathway: 'Exponential Entrepreneur', a1: '#FFD3A8', a2: '#B07CFF', body: ['#FFE2C2', '#B07CFF'],
                traits: ['Consistent', 'Patient', 'Unstoppable'], power: 'Turning small daily reps into big results.' },
  mind:       { name: 'The Mind Architect', pathway: 'Extraordinary Mind',       a1: '#9FE3FF', a2: '#B07CFF', body: ['#CFF1FF', '#8F7CFF'],
                traits: ['Curious', 'Strategic', 'Self-aware'], power: 'Redesigning how you think, then living in the new design.' },
  mystic:     { name: 'The Mystic',         pathway: 'Modern Mystic',            a1: '#C9A7FF', a2: '#FF9BC8', body: ['#E6D6FF', '#B07CFF'],
                traits: ['Intuitive', 'Open', 'Grounded'], power: 'Hearing what everyone else misses.' },
  connection: { name: 'The Heart Opener',   pathway: 'Art of Connection',        a1: '#FFB4D6', a2: '#FFD3A8', body: ['#FFD6E8', '#FF8FBF'],
                traits: ['Warm', 'Brave', 'Present'], power: 'Making the people around you feel seen.' },
  body:       { name: 'The Vital One',      pathway: 'Ageless Body',             a1: '#B8F2D0', a2: '#9FE3FF', body: ['#D8FBE6', '#5FD3A8'],
                traits: ['Disciplined', 'Energised', 'Strong'], power: 'Treating your body like your first home.' },
  authority:  { name: 'The Voice',          pathway: 'Authority',                a1: '#FFE58F', a2: '#FF9BC8', body: ['#FFF0B8', '#FFB45F'],
                traits: ['Bold', 'Clear', 'Magnetic'], power: 'Turning what you know into a voice people follow.' },
};

const KEYWORDS = [
  ['builder', /entrepreneur|business|wealth|money|leader|abundance|exponential|\bai\b|artificial/i],
  ['mystic', /mystic|energy|intuition|spirit|soul|heal|chakra|psychic|silva|manifest/i],
  ['connection', /connection|love|relationship|parent|sex|tantra|evolved/i],
  ['body', /ageless|body|fitness|wildfit|nutrition|longevity|yoga|sleep|biohack/i],
  ['authority', /authority|speak|author|write|influence|brand|story/i],
  ['mind', /extraordinary|mind|superbrain|brain|memory|learn|limitless|code|lifebook|focus/i],
];

// Brules tied to what someone actually studied, so two people rarely get the same three.
// Each fires only when that program is among what they did this year (current quest, top quests, a 2026 start).
const PROGRAM_BRULES = [
  [/\bai\b|artificial intelligence|chatgpt|automation|no.?code/i, "I'm not a tech person"],
  [/superbrain|memory|limitless|speed ?read/i, 'I have a terrible memory'],
  [/wildfit|nutrition|sugar|eating/i, "I'll never beat my cravings"],
  [/silva|intuition|psychic|mystic|energy|heal/i, "I'm just not intuitive"],
  [/lifebook|vision|goal/i, "I don't know what I want"],
  [/speak|authority|author|influence|brand|story/i, "I'm not a public speaker"],
  [/entrepreneur|business|leader/i, "I'm not a business person"],
  [/abundance|wealth|money|finance/i, "Money doesn't come easily to me"],
  [/love|relationship|connection|tantra|dating/i, "I'm too set in my ways to change how I love"],
  [/parent|family/i, "I'll parent the way I was parented"],
  [/ageless|fitness|body|yoga|10x|longevity/i, "I'm too old to get fit"],
  [/meditat|6 ?phase|calm|sleep|omvana/i, 'My mind is too busy to meditate'],
];

export const LAWS = [
  { n: 1,  name: 'Transcend the Culturescape',          short: 'Transcend the Culturescape',  unlock: 'The Code of the Extraordinary Mind' },
  { n: 2,  name: 'Question the Brules',                 short: 'Question the Brules',         unlock: 'The Code of the Extraordinary Mind' },
  { n: 3,  name: 'Practice Consciousness Engineering',  short: 'Consciousness Engineering',   unlock: 'The 6 Phase Meditation' },
  { n: 4,  name: 'Rewrite Your Models of Reality',      short: 'Rewrite Your Models',         unlock: 'Be Extraordinary' },
  { n: 5,  name: 'Upgrade Your Systems for Living',     short: 'Upgrade Your Systems',        unlock: 'Superbrain' },
  { n: 6,  name: 'Bend Reality',                        short: 'Bend Reality',                unlock: null },
  { n: 7,  name: 'Live in Blissipline',                 short: 'Live in Blissipline',         unlock: 'Mindvalley Meditations' },
  { n: 8,  name: 'Create a Vision for Your Future',     short: 'Create a Vision',             unlock: 'Lifebook Online' },
  { n: 9,  name: 'Be Unf*ckwithable',                   short: 'Be Unf*ckwithable',           unlock: 'Be Extraordinary' },
  { n: 10, name: 'Embrace Your Quest',                  short: 'Embrace Your Quest',          unlock: null },
];

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const AREA_INFO = { Mind: 'Mind', Entrepreneur: 'Business & Career', Soul: 'Soul & Spirit', Longevity: 'Body & Longevity', Connection: 'Love & Connection', Authority: 'Voice & Authority', Lifebook: 'Life Vision' };
// 2026: who they WERE. Coined words from the laws they lived, only the ones that land (approved 7 Dec).
export const WORDS = {
  9: ['Unf*ckwithable', 'adj.', 'So at peace with yourself that nothing outside can shake you.'],
  7: ['Blissipline', 'n.', 'Discipline that feels like joy.'],
  8: ['Visionaire', 'n.', 'Someone who sees their future first, then builds it.'],
  6: ['Realitybender', 'n.', 'Someone who makes the impossible happen on purpose.'],
  2: ['Brulebreaker', 'n.', 'Someone who stopped obeying rules they never chose.'],
  all: ['Extraordinaire', 'n.', 'Lived all ten laws in one year.'],
};
// 2027: who they're BECOMING. Tied to what they actually want: health, money, visibility, abundance, love, mind.
export const GOAL_WORDS = {
  body: ['Ageless', 'adj.', 'Getting stronger, sharper and more alive every year.'],
  builder: ['Richual', 'n.', 'The daily habits that quietly build real wealth.'],
  authority: ['Unhideable', 'adj.', 'Too visible and too valuable to ignore.'],
  mystic: ['Abundaire', 'n.', 'Someone who lives from abundance, not lack.'],
  connection: ['Heartstrong', 'adj.', 'Brave enough to love fully, and be loved back.'],
  mind: ['Visionaire', 'n.', 'Someone who sees their future first, then builds it.'],
};
export const MOTTOS = Object.fromEntries(Object.entries(WORDS).filter(([k]) => k !== 'all').map(([k, v]) => [k, v[0]]));
const WORD_ORDER = [9, 7, 8, 6, 2]; // rarest first
const LAW_RARITY = [9, 7, 8, 6, 10, 4, 2, 3, 5, 1];
// Next year's word comes from the law they haven't lived yet: personal, and pointed forward.
 // the rarest law someone lived says the most about them

// Their year as a story: start, quests begun and finished, the quiet month and the comeback, the peak.
const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const third = (t) => t.replace(/\byour\b/g, 'their').replace(/\byourself\b/g, 'themselves');
export function outcomeOf(q, outcomes) { if (!outcomes || !q) return null; return outcomes[String(q).toLowerCase().replace(/[^a-z0-9]/g, '')] || null; }

export function journey(f, year, outcomes) {
  const m = f.months; if (!m || m.filter((d) => d > 0).length < 3) return null;
  const first = m.findIndex((d) => d > 0), active = m.filter((d) => d > 0), avg = active.reduce((a, b) => a + b, 0) / active.length;
  const peak = m.indexOf(Math.max(...m));
  const ms = [];
  const at = (i, text, kind, w, prog = null) => ms.push({ m: i, month: MONTHS[i], text, kind, w, prog });
  const tl = f.questTimeline || {};
  const startsIn = (i) => Object.entries(tl).filter(([, t]) => t.start === i).map(([q]) => q);
  const s0 = startsIn(first);
  const POSS = new Set(['memory', 'intuition', 'focus', 'confidence', 'mindset', 'purpose', 'sleep', 'charisma', 'self-worth', 'self-belief', 'happiness', 'money mindset', 'gut health', 'immunity', 'presence', 'drive', 'leadership', 'personal brand', 'life vision', 'body language', 'stage presence']);
  const took = (q) => { const o = outcomeOf(q, outcomes); if (!o) return `You started ${q}`; return `You started working on ${POSS.has(o.skill) ? 'your ' : ''}${o.skill}`; };
  const finished = (q) => { const o = outcomeOf(q, outcomes); return o ? `You ${o.past}` : `You finished ${q}`; };
  at(first, s0.length ? took(s0[0]) : 'Your year of growth began', 'start', 10, s0[0]);
  for (const [q, t] of Object.entries(tl)) {
    if (s0[0] === q) continue; // one moment per quest: its start already opens the year
    if (t.finish != null) at(t.finish, finished(q), 'finish', 8, q);
    else if (t.start != null && t.start !== first) at(t.start, took(q), 'start', 4, q);
  }
  // A quiet month after a strong start, then a month back at or above average: they didn't give up.
  let dip = -1, back = -1;
  for (let i = first + 1; i < 11; i++) if (m[i] <= Math.max(1, avg * 0.35) && m.slice(first, i).some((d) => d >= avg)) { dip = i; break; }
  if (dip > 0) back = m.findIndex((d, i) => i > dip && d >= avg);
  if (dip > 0 && back > 0) at(back, `${MONTHS[dip]} got busy. You didn't give up.`, 'back', 9); else { dip = -1; back = -1; }
  const byMonth = new Map();
  for (const x of ms.sort((a, b) => b.w - a.w)) if (!byMonth.has(x.m) && byMonth.size < 4) byMonth.set(x.m, x);
  return { months: m, milestones: [...byMonth.values()].sort((a, b) => a.m - b.m), peak, dip, back };
}

export function areaShares(f, areas) {
  if (!areas) return null;
  const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
  const tot = {};
  for (const [q, n] of Object.entries(f.questLessons || {})) { const a = areas[norm(q)]; if (a) tot[a] = (tot[a] || 0) + (n || 1); }
  if (!Object.keys(tot).length) for (const q of f.quests) { const a = areas[norm(q)]; if (a) tot[a] = (tot[a] || 0) + 1; }
  const sum = Object.values(tot).reduce((a, b) => a + b, 0); if (!sum) return null;
  const list = Object.entries(tot).map(([a, n]) => ({ area: AREA_INFO[a] || a, pct: Math.round((n / sum) * 100) })).sort((a, b) => b.pct - a.pct);
  const unexplored = ['Connection', 'Longevity', 'Soul', 'Mind', 'Entrepreneur', 'Authority'].filter((a) => !tot[a]).map((a) => AREA_INFO[a]);
  return { list, unexplored };
}

const nameOf = (x) => (typeof x === 'string' ? x : x && (x.name || x.title || x.slug)) || null;
const names = (arr, n = 3) => (Array.isArray(arr) ? arr.map(nameOf).filter(Boolean).slice(0, n) : []);
const yearOf = (d) => (d ? new Date(d).getUTCFullYear() : null);
const fmt = (n) => Number(n).toLocaleString('en-US');
const plural = (n, one, many = one + 's') => `${fmt(n)} ${n === 1 ? one : many}`;

// One normalised view of the person, preferring full-year warehouse stats over the CRM's 90-day counts.
export function facts(ctx, stats, year) {
  ctx = ctx || {}; // warehouse-only mode: no CRM record, everything comes from the yearly exports
  const u = ctx.usage || {};
  const purchases = Array.isArray(ctx.purchases) ? ctx.purchases : [];
  const started = purchases.filter((p) => yearOf(p.at) === year && !p.refunded && !p.forSomeoneElse && !/renew/i.test(p.kind || '')).map((p) => p.product).filter(Boolean);
  const s = stats || {};
  return {
    first: ctx.firstName || null,
    yearly: s.activeDays != null,
    days: s.activeDays ?? u.activeDays90d ?? 0,
    streak: s.longestStreak ?? null,
    meditations: s.meditationsCompleted ?? u.meditationCompletions ?? 0,
    lessons: s.lessonsCompleted ?? null,
    questsDone: s.questsCompleted ?? 0,
    questLessons: s.questLessons || {},
    daysTopPct: s.daysTopPct ?? null,
    community: s.community || null,
    months: s.months || null,
    questTimeline: s.questTimeline || null,
    teacherTopPct: s.teacherTopPct ?? null,
    teacher: (s.topTeacher && (s.topTeacherCount == null || s.topTeacherCount >= 3) ? s.topTeacher : null) || (stats ? null : names(u.topMeditationTeachers, 1)[0] || names(u.topQuestTeachers, 1)[0]) || null, // one play is not a favourite
    topMeditations: names(u.topMeditations),
    quests: s.topQuests?.length ? s.topQuests.slice(0, 3) : names(u.topQuests),
    current: u.currentQuest?.name ? { name: u.currentQuest.name, lessons: u.currentQuest.lessonsDone || 0 } : null,
    crm: Array.isArray(ctx.programs),
    programs: Array.isArray(ctx.programs) ? ctx.programs.length : (s.questsTouched || 0),
    pathways: names(ctx.pathways, 6),
    started,
    since: yearOf(ctx.membership?.since),
    ownedText: JSON.stringify([ctx.programs, ctx.purchases, u.topQuests, s.topQuests, s.allQuests]).toLowerCase().replace(/[^a-z0-9]/g, ''),
  };
}

export function pickArchetype(f) {
  const signals = [...f.pathways, ...f.quests, ...f.started];
  const score = Object.fromEntries(KEYWORDS.map(([k]) => [k, 0]));
  signals.forEach((s, i) => {
    const weight = i < f.pathways.length ? 3 : i < f.pathways.length + f.quests.length ? 2 : 1;
    for (const [k, re] of KEYWORDS) if (re.test(s)) { score[k] += weight; break; }
  });
  const best = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
  const key = best && best[1] > 0 ? best[0] : 'mind';
  return { key, ...ARCHETYPES[key] };
}

export function brules(f, year, outcomes) {
  const out = [];
  const seen = new Set();
  const add = (belief, proof, weight) => { if (!seen.has(belief)) { seen.add(belief); out.push({ belief, proof, weight }); } };
  const evidence = [
    ...(f.current ? [{ name: f.current.name, proof: outcomeOf(f.current.name, outcomes) ? `This year you ${outcomeOf(f.current.name, outcomes).past}.` : `${f.current.lessons} lessons into ${f.current.name}`, w: 3 }] : []),
    ...f.quests.map((q, i) => ({ name: q, proof: outcomeOf(q, outcomes) ? `This year you ${outcomeOf(q, outcomes).past}.` : f.questLessons[q] ? `${f.questLessons[q]} lessons of ${q}` : q, w: 2.5 - i * 0.3 })),
    ...f.started.map((p) => ({ name: p, proof: outcomeOf(p, outcomes) ? `This year you ${outcomeOf(p, outcomes).past}.` : `You started ${p} in ${year}`, w: 2 })),
  ];
  for (const e of evidence) {
    const hit = PROGRAM_BRULES.find(([re]) => re.test(e.name));
    if (hit) add(hit[1], e.proof, e.w);
  }
  if (f.meditations >= 30) add('My mind is too busy to meditate', `${fmt(f.meditations)} meditations finished`, 1.5 + f.meditations / 400);
  if (f.days >= (f.yearly ? 100 : 30)) add("I don't have time", f.yearly ? `${f.days} days of practice in ${year}` : `${f.days} of the last 90 days`, 1.4 + f.days / 365);
  if (f.questsDone >= 1) add('I never finish anything', `${plural(f.questsDone, 'quest')} finished`, 1.6);
  else if (f.current?.lessons >= 10) add('I never finish anything', `${f.current.lessons} lessons and counting`, 1.2);
  if (f.started.length >= 2) add("I'm too old to learn new things", `${f.started.length} new programs in ${year}`, 1.1);
  if (f.pathways.length >= 2) add("That's not for me", `You explored ${f.pathways.length} pathways`, 1);
  return out.sort((a, b) => b.weight - a.weight).slice(0, 3).map(({ belief, proof }) => ({ belief, proof }));
}

export function lawsLived(f, br, year) {
  const yearsIn = f.since ? year - f.since : 0;
  const D = f.days, C = f.meditations;
  const daily = f.yearly ? { systems: 60, bliss: 180, unf: 120 } : { systems: 30, bliss: 60, unf: 45 };
  // Calibrated so an active member lands around 5 to 7 and only the most committed reach 9 or 10.
  // Re-check against the real export before launch (median should be near 6).
  const proof = {
    1: f.programs >= 2 && (f.crm ? `${plural(f.programs, 'program')} in your library` : `${plural(f.programs, 'quest')} this year`),
    2: br.length >= 2 && `${plural(br.length, 'brule')} broken`,
    3: C >= 30 && 'A daily practice for your mind',
    4: (f.lessons >= 40 && `${fmt(f.lessons)} lessons completed`) || (f.current?.lessons >= 10 && `${f.current.lessons} lessons into ${f.current.name}`),
    5: D >= daily.systems && 'Practice became a habit',
    6: (f.started.length >= 1 && `Started ${f.started[0]}`) || (f.questsDone >= 1 && 'You finished what you started'),
    7: (f.streak >= 30 && `A ${f.streak}-day streak`) || (D >= daily.bliss && 'Discipline, with joy') || (C >= 200 && 'Discipline, with joy'),
    8: f.ownedText.includes('lifebook') && 'You designed your life in Lifebook',
    9: (yearsIn >= 3 && `${yearsIn} years in. Still here.`) || (D >= daily.unf && C >= 80 && 'You kept going when stopping was easier'),
    10: (f.questsDone >= 2 && `${f.questsDone} quests finished`) || (f.programs >= 4 && !f.crm && `${f.programs} quests explored`) || (f.pathways.length >= 2 && `${f.pathways.length} pathways explored`),
  };
  return LAWS.map((l) => ({ ...l, lived: Boolean(proof[l.n]), proof: proof[l.n] || null }));
}

// A small, free first step for the next law. Practice, not product.
const NEXT_STEP = {
  1: 'Notice one rule you follow only because everyone else does. Then decide if it is yours.',
  2: 'Write down one thing you believe about yourself that you never chose. Question it once a week.',
  3: 'Give yourself five quiet minutes every morning. Nothing to fix, just you.',
  4: 'Pick one belief that holds you back and look for one piece of proof that it is wrong.',
  5: 'Choose one small habit and do it daily for 30 days. Systems beat motivation.',
  6: 'Set one goal that excites you a little too much, and take the first step this week.',
  7: 'Before bed, name three things you are grateful for. Happiness first, then the goals.',
  8: 'Write what your ideal life looks like three years from now, in the present tense.',
  9: 'Let one person\'s opinion of you matter a little less this year.',
  10: 'Ask yourself what you would do if you knew you could not fail. Then start small.',
};

// Free users: no quests, but masterclasses, summit days and free meditations. Same story arc, built on curiosity.
// stats: { free: true, masterclasses: [{ program, teacher, month }], summits: [{ name, days, month }], freeMeditations, months[12], community }
export function buildFreeWrapped(ctx, s, { year = 2026, areas = null, outcomes = null } = {}) {
  const first = ctx?.firstName || null;
  const mcs = s.masterclasses || [], sums = s.summits || [];
  const summitDays = sums.reduce((a, x) => a + (x.days || 1), 0);
  const med = s.freeMeditations || 0;
  const shows = mcs.length + summitDays + med;
  if (shows < 3 || (!mcs.length && !summitDays)) return { ok: false, reason: 'not_enough_activity', firstName: first };
  const programs = [...new Set(mcs.map((m) => m.program).filter(Boolean))];
  const skills = [...new Set(programs.map((p) => outcomeOf(p, outcomes)?.skill).filter(Boolean))];
  const tCount = {}; for (const m of mcs) if (m.teacher) tCount[m.teacher] = (tCount[m.teacher] || 0) + 1;
  const teachers = Object.entries(tCount).sort((a, b) => b[1] - a[1]).map(([t]) => t);
  const months = s.months || null, activeMonths = months ? months.filter((d) => d > 0).length : 0;
  const list = (a) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
  const POSS = /^(memory|intuition|focus|confidence|mindset|purpose|sleep|charisma|self-worth|self-belief|happiness|money mindset|gut health|presence|drive|leadership|personal brand|life vision|body language|stage presence)$/;
  const curious = (p) => { const o = outcomeOf(p, outcomes); return o ? `You got curious about ${POSS.test(o.skill) ? 'your ' : ''}${o.skill}` : `You joined the ${p} masterclass`; };

  const f = { first, pathways: [], quests: programs.slice(0, 3), started: [], questLessons: Object.fromEntries(programs.map((p) => [p, mcs.filter((m) => m.program === p).length])) };
  const br = [];
  const seenB = new Set();
  for (const p of programs) { const hit = PROGRAM_BRULES.find(([re]) => re.test(p)); const o = outcomeOf(p, outcomes);
    if (hit && !seenB.has(hit[1])) { seenB.add(hit[1]); br.push({ belief: hit[1], proof: o ? `You came to learn about ${o.skill} anyway.` : `You came to the ${p} masterclass anyway.` }); } }
  if (shows >= 10) br.unshift({ belief: "I don't have time", proof: `You showed up ${fmt(shows)} times in ${year}.` });
  const brules3 = br.slice(0, 3);

  const proof = {
    1: mcs.length >= 2 && 'You chose to learn what school never taught you',
    2: brules3.length >= 2 && `${plural(brules3.length, 'brule')} broken`,
    3: med >= 10 && 'You gave your mind quiet time',
    4: mcs.length >= 4 && `${fmt(mcs.length)} masterclasses. New ways of seeing.`,
    5: shows >= 25 && 'You made learning a habit',
    6: summitDays >= 1 && 'You showed up to a summit',
    7: med >= 30 && 'Discipline, with joy',
    8: programs.some((p) => /lifebook/i.test(p)) && 'You started designing your life',
    9: activeMonths >= 9 && shows >= 30 && 'You kept coming back, month after month',
    10: teachers.length >= 4 && `You learned from ${teachers.length} different teachers`,
  };
  const laws = LAWS.map((l) => ({ ...l, lived: Boolean(proof[l.n]), proof: proof[l.n] || null }));
  const lived = laws.filter((l) => l.lived);
  const arch = pickArchetype(f);
  const S = [];

  S.push({ ch: `Your ${year}`, big: first ? `${first}, ${year} tried to keep you _busy._` : `${year} tried to keep you _busy._`, sub: 'Work. Family. The news. A thousand notifications.', cls: 'name', stack: programs });
  S.push({ ch: `Your ${year}`, big: 'You still made time for _you._', sub: "Here's what you did with it.", cls: 'name' });

  // Month by month, when we know it: each masterclass and summit becomes a moment.
  if (months && activeMonths >= 3) {
    const ms = [];
    for (const m of mcs) if (m.month != null) ms.push({ m: m.month, month: MONTHS[m.month], text: curious(m.program), kind: 'start', prog: m.program, w: 5 });
    for (const x of sums) if (x.month != null) ms.push({ m: x.month, month: MONTHS[x.month], text: `${plural(x.days || 1, 'day')} at ${x.name}`, kind: 'finish', prog: null, w: 8 });
    const byMonth = new Map(); for (const x of ms.sort((a, b) => b.w - a.w)) if (!byMonth.has(x.m) && byMonth.size < 4) byMonth.set(x.m, x);
    const milestones = [...byMonth.values()].sort((a, b) => a.m - b.m);
    if (milestones.length >= 2) {
      S.push({ ch: 'Your year', big: `Let's go back to _${MONTHS[milestones[0].m]}._`, cls: 'name', sub: 'Your year, month by month.' });
      S.push({ ch: 'Your year', k: `Your ${year}, month by month`, journey: { months, milestones, peak: months.indexOf(Math.max(...months)), dip: -1, back: -1 } });
    }
  }

  S.push({ ch: 'Chapter 1 · Showing up', k: `Times you showed up in ${year}`, big: fmt(shows), count: shows, cls: 'huge',
    sub: [mcs.length && plural(mcs.length, 'masterclass', 'masterclasses'), summitDays && plural(summitDays, 'summit day'), med && plural(med, 'meditation')].filter(Boolean).join(' · ') + '. Nobody made you. You chose it.' });
  if (programs.length) S.push({ ch: 'Chapter 2 · Your curiosity', k: 'What you got curious about', big: skills.length ? `You got curious about ${list(skills.slice(0, 3).map((x) => `_${x}_`))}.` : `${plural(programs.length, 'masterclass', 'masterclasses')}. _Real_ curiosity.`, cls: 'name',
    tiles: programs.slice(0, 4), tileLabels: programs.slice(0, 4).map((p) => capFirst(outcomeOf(p, outcomes)?.skill || p)), sub: 'Curiosity is where every transformation starts.' });
  if (teachers[0]) S.push({ ch: 'Chapter 2 · Your curiosity', k: 'The teacher you kept coming back to', big: teachers[0], cls: 'name', portrait: teachers[0], ring: `${teachers[0].toUpperCase()} · ${year}`,
    tribe: s.community?.teacherListeners?.[teachers[0]] ? `You and ${fmt(s.community.teacherListeners[teachers[0]] - 1)} others learned with ${teachers[0].split(' ')[0]} this year.` : null,
    sub: teachers.length > 1 ? `Plus ${list(teachers.slice(1, 3))}.` : '' });
  if (summitDays) S.push({ ch: 'Chapter 2 · Your curiosity', k: 'In the room', big: plural(summitDays, 'day'), count: summitDays, suffix: summitDays === 1 ? ' day' : ' days', cls: 'huge',
    sub: `at ${list(sums.map((x) => x.name).slice(0, 2))}. Whole days you gave to your growth.` });
  const A = areaShares(f, areas);
  if (A && A.list.length && A.list[0].pct > (A.list[1]?.pct || 0)) S.push({ ch: 'Chapter 2 · Your curiosity', k: 'Where your curiosity went', big: A.list.length === 1 ? `All in on _${A.list[0].area}._` : `Mostly _${A.list[0].area}._`, cls: 'name',
    areas: A.list.slice(0, 4), sub: A.unexplored.length ? `Still unexplored: ${A.unexplored.slice(0, 2).join(' and ')}. Maybe ${year + 1} is the year.` : 'You explored every corner of Mindvalley.' });
  if (brules3.length) S.push({ ch: 'Chapter 3 · The old you', k: 'Brules you broke', big: 'Remember when you said…', cls: 'name', strike: brules3, sub: 'Rules you were handed and never chose. You proved them wrong.' });

  if (lived.length >= 3) {
    S.push({ ch: 'Chapter 4 · The 10 Laws', big: 'Vishen wrote _10 Laws_ for an _extraordinary_ mind.', sub: 'We checked your year against every one of them.', cls: 'name' });
    S.push({ ch: 'Chapter 4 · The 10 Laws', k: 'The laws you already live', board: laws.map((l) => ({ n: l.n, name: l.short, lived: l.lived, proof: l.proof })), livedCount: lived.length });
    S.push({ ch: 'Chapter 4 · The 10 Laws', k: `In ${year} you lived`, big: `${lived.length}/10`, count: lived.length, suffix: '/10', cls: 'huge frac', hold: true,
      sub: 'Most people never read the laws. You already started living them.' });
  }
  S.push({ ch: 'Chapter 5 · Who you became', tease: true, big: `Your ${year} archetype is…`, cls: 'name', sub: 'Based on everything you got curious about.' });
  const tribe = s.community?.archetypes?.[arch.key];
  S.push({ ch: 'Chapter 5 · Who you became', reveal: true, big: arch.name, cls: 'name', traits: arch.traits, power: arch.power,
    tribe: tribe ? `You're one of ${fmt(tribe)} ${arch.name.replace(/^The /, '')}s in the Mindvalley family.` : null });
  const mottoLaw = WORD_ORDER.find((n) => lived.some((l) => l.n === n)) || 2;
  const [motto, mPos, mDef] = WORDS[mottoLaw];
  S.push({ ch: 'Chapter 5 · Who you became', k: `Your ${year} word`, big: motto, cls: 'name motto', motto: true, def: [motto, mPos, mDef],
    sub: lived.some((l) => l.n === mottoLaw) ? `From the law you lived hardest: ${LAWS.find((l) => l.n === mottoLaw).name}.` : 'For everyone who stopped obeying rules they never chose.' });
  S.push({ ch: first ? `${first}'s ${year}` : `Your ${year}`, share: true, k: 'Your card is ready' });
  S.push({ ch: `See you in ${year + 1}`, big: 'Stay _extraordinary._', sub: 'With love, Mindvalley', cls: 'name', outro: true, shareAgain: true });

  return {
    ok: true, free: true, year, firstName: first, yearly: true,
    archetype: { key: arch.key, name: arch.name, a1: arch.a1, a2: arch.a2, body: arch.body, traits: arch.traits },
    props: { crown: false, flame: shows >= 12, lotus: med >= 30, spark: programs.length >= 2 },
    lawsLived: lived.length, brules: brules3, teacher: teachers[0] || null, slides: S, palette: arch.key, motto, mottoDef: mDef,
    share: { lived: lived.length >= 3 ? lived.length : null, archetype: arch.name, traits: arch.traits, brule: brules3[0]?.belief || null, motto, skills: skills.slice(0, 3),
      chipsLabel: 'THIS YEAR I GOT CURIOUS ABOUT',
      badge: lived.length >= 3 ? null : { big: fmt(shows), lines: ['times I', 'showed up for', 'my growth'] },
      status: lived.length >= 3 ? `Showed up ${fmt(shows)} times in ${year}` : null },
  };
}

export function buildWrapped(ctx, { year = 2026, stats = null, areas = null, outcomes = null } = {}) {
  if (stats?.free) return buildFreeWrapped(ctx, stats, { year, areas, outcomes });
  if (ctx && !ctx.found && !stats) return { ok: false, reason: 'not_found' };
  if (!ctx?.usage && !stats) return { ok: false, reason: 'not_enough_activity', firstName: ctx?.firstName || null };
  const f = facts(ctx, stats, year);
  if (f.days < 5 && f.meditations < 10 && !f.quests.length) return { ok: false, reason: 'not_enough_activity', firstName: f.first };

  const br = brules(f, year, outcomes);
  const laws = lawsLived(f, br, year);
  const lived = laws.filter((l) => l.lived);
  const showLaws = lived.length >= 3; // a lighter year still gets a Wrapped, just without a low score
  const arch = pickArchetype(f);
  const left = laws.filter((l) => !l.lived);
  const S = [];

  // Act 1 · Warmth
  S.push({ ch: `Your ${year}`, big: f.first ? `${f.first}, ${year} tried to keep you _busy._` : `${year} tried to keep you _busy._`, sub: 'Work. Family. The news. A thousand notifications.', cls: 'name', stack: f.quests.length ? f.quests : f.topMeditations });
  S.push({ ch: `Your ${year}`, big: 'You still made time for _you._', sub: "Here's what you did with it.", cls: 'name' });

  // Act 1b · The journey, January to December
  const J = journey(f, year, outcomes);
  if (J) {
    S.push({ ch: 'Your year', big: `Let's go back to _${MONTHS[J.milestones[0].m]}._`, cls: 'name', sub: 'Your year, month by month.' });
    S.push({ ch: 'Your year', k: `Your ${year}, month by month`, journey: J });
    if (J.back > 0) S.push({ ch: 'Your year', big: `_${MONTHS[J.dip]}_ got busy. You didn't give up on _yourself._`, cls: 'name',
      sub: `No matter how full life got, you never stopped putting your growth first. By ${MONTHS[J.back]}, you were back.` });
  }

  // Their rarest move: the outcome the fewest members worked on.
  const share = f.community?.skillShare || {};
  const rare = f.quests.map((q) => ({ q, o: outcomeOf(q, outcomes) })).filter((x) => x.o && share[x.o.skill] != null && share[x.o.skill] <= 25)
    .sort((a, b) => share[a.o.skill] - share[b.o.skill])[0];
  if (rare) S.push({ ch: 'Your year', k: 'Your rarest move', big: `Only _${share[rare.o.skill]}%_ of Mindvalley members`, cls: 'name', cover: rare.q,
    sub: `${capFirst(third(rare.o.past))} this year. You did.` });

  // Act 2 · Proof that builds
  if (f.days && f.yearly && f.days >= 20) {
    // A guessing game before the reveal. Most people guess low, which makes the real number feel like a win.
    const lo = Math.max(5, Math.round(f.days * 0.55)), hi = Math.min(365, Math.round(f.days * 1.4));
    const opts = [lo, f.days, hi].filter((v, i, a) => a.indexOf(v) === i);
    const order = (f.days % 3 === 0) ? [1, 0, 2] : (f.days % 3 === 1) ? [0, 2, 1] : [2, 1, 0];
    S.push({ ch: 'Chapter 1 · Showing up', k: 'Quick question', guess: { options: order.map((i) => opts[i]).filter((v) => v != null), answer: f.days },
      big: `How many days do you think you showed up in ${year}?`, cls: 'name' });
  }
  if (f.days) S.push({ ch: 'Chapter 1 · Showing up', afterGuess: f.yearly && f.days >= 20, k: f.yearly ? `Days you showed up in ${year}` : 'Days you practised, last 90', big: fmt(f.days), count: f.days, cls: 'huge',
    sub: f.daysTopPct && f.daysTopPct <= 25 ? `More consistent than ${100 - f.daysTopPct}% of Mindvalley members.` : f.streak >= 7 ? `Longest streak: ${f.streak} days in a row.` : 'Every one a choice you made for yourself.',
    badge: f.daysTopPct && f.daysTopPct <= 25 && f.streak >= 7 ? `Longest streak: ${f.streak} days` : null });
  if (f.meditations >= 10 && !f.community?.meditations) S.push({ ch: 'Chapter 1 · Showing up', k: 'Meditations you finished', big: fmt(f.meditations), count: f.meditations, cls: 'huge',
    sub: 'Finished, not just started. Minutes where the world had to wait.' });
  if (f.community?.meditations && f.meditations >= 10) S.push({ ch: 'Chapter 1 · Showing up', k: `Together, Mindvalley members finished`, big: fmt(f.community.meditations), count: f.community.meditations, cls: 'huge frac', together: true,
    sub: `meditations in ${year}. ${fmt(f.meditations)} of them were yours. Finished, not just started.` });
  if (f.teacher) S.push({ ch: 'Chapter 2 · Your guides', k: 'The voice in your ear this year', big: f.teacher, cls: 'name',
    badge: f.teacherTopPct && f.teacherTopPct <= 20 ? `Top ${f.teacherTopPct}% of ${f.teacher.split(' ')[0]}'s listeners` : null,
    ring: f.teacherTopPct && f.teacherTopPct <= 20 ? `TOP ${f.teacherTopPct}% OF ${f.teacher.toUpperCase()}'S LISTENERS` : `${f.teacher.toUpperCase()} · ${year}`,
    tribe: f.community?.teacherListeners?.[f.teacher] ? `You and ${fmt(f.community.teacherListeners[f.teacher] - 1)} others learned with ${f.teacher.split(' ')[0]} this year.` : null,
    portrait: f.teacher, tiles: f.topMeditations, sub: f.topMeditations.length ? 'Your most played:' : '' });
  const skills = [...new Set(f.quests.map((q) => outcomeOf(q, outcomes)?.skill).filter(Boolean))];
  const list = (a) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
  if (f.quests.length) S.push({ ch: 'Chapter 2 · Your guides', k: 'What you worked on', big: skills.length ? `You worked on ${list(skills.slice(0, 3).map((x) => `_${x}_`))}.` : `${f.quests.length} quests. _Real_ change.`, cls: 'name',
    tiles: f.quests, tileLabels: f.quests.map((q) => capFirst(outcomeOf(q, outcomes)?.skill || q)), done: true, sub: f.lessons ? `${fmt(f.lessons)} lessons this year.` : '' });
  const A = areaShares(f, areas);
  if (A && A.list.length) S.push({ ch: 'Chapter 2 · Your guides', k: 'Where your curiosity went', big: A.list.length === 1 ? `All in on _${A.list[0].area}._` : `Mostly _${A.list[0].area}._`, cls: 'name',
    areas: A.list.slice(0, 4), sub: A.unexplored.length ? `Still unexplored: ${A.unexplored.slice(0, 2).join(' and ')}. Maybe ${year + 1} is the year.` : 'You explored every corner of Mindvalley.' });
  if (br.length) S.push({ ch: 'Chapter 3 · The old you', k: 'Brules you broke', big: 'Remember when you said…', cls: 'name', strike: br,
    sub: 'Rules you were handed and never chose. You proved them wrong.' });

  // Act 3 · The reveal
  if (showLaws) {
  S.push({ ch: 'Chapter 4 · The 10 Laws', big: 'Vishen wrote _10 Laws_ for an _extraordinary_ mind.', sub: 'We checked your year against every one of them.', cls: 'name' });
  S.push({ ch: 'Chapter 4 · The 10 Laws', k: 'The laws you lived by', board: laws.map((l) => ({ n: l.n, name: l.short, lived: l.lived, proof: l.proof })), livedCount: lived.length });
  S.push({ ch: 'Chapter 4 · The 10 Laws', k: `In ${year} you lived`, big: `${lived.length}/10`, count: lived.length, suffix: '/10', cls: 'huge frac', hold: true,
    sub: lived.length === 10 ? 'Most people never read the laws. You lived every single one.' : lived.length >= 6 ? 'Most people never read the laws. You lived most of them.' : 'Most people never read the laws. You put them into practice.' });
  }
  const learned = f.quests.length || f.started.length || f.pathways.length;
  S.push({ ch: 'Chapter 5 · Who you became', tease: true, big: `Your ${year} archetype is…`, cls: 'name', sub: learned ? 'Based on everything you chose to learn.' : 'Based on how you showed up this year.' });
  const tribe = f.community?.archetypes?.[arch.key];
  S.push({ ch: 'Chapter 5 · Who you became', reveal: true, big: arch.name, cls: 'name', traits: arch.traits, power: arch.power,
    tribe: tribe ? `You're one of ${fmt(tribe)} ${arch.name.replace(/^The /, '')}s in the Mindvalley family.` : null });

  const mottoLaw = lived.length === 10 ? 'all' : WORD_ORDER.find((n) => lived.some((l) => l.n === n)) || 2;
  const [motto, mPos, mDef] = WORDS[mottoLaw];
  S.push({ ch: 'Chapter 5 · Who you became', k: `Your ${year} word`, big: motto, cls: 'name motto', motto: true,
    def: [motto, mPos, mDef], sub: mottoLaw === 'all' ? 'You lived every one of the 10 Laws this year.' : lived.some((l) => l.n === mottoLaw) ? `From the law you lived hardest: ${LAWS.find((l) => l.n === mottoLaw).name}.` : 'For everyone who stopped obeying rules they never chose.' });

  // Act 4 · The share moment
  S.push({ ch: f.first ? `${f.first}'s ${year}` : `Your ${year}`, share: true, k: 'Your card is ready' });

  // Act 5 · No 2027 word for now (parked 7 Dec). The story ends on who they became, then the outro.
  S.push({ ch: `See you in ${year + 1}`, big: 'Stay _extraordinary._', sub: 'With love, Mindvalley', cls: 'name', outro: true, shareAgain: true });

  return {
    ok: true, year, firstName: f.first, yearly: f.yearly,
    archetype: { key: arch.key, name: arch.name, a1: arch.a1, a2: arch.a2, body: arch.body, traits: arch.traits },
    props: { crown: f.programs >= 3, flame: (f.streak || 0) >= 14 || f.days >= (f.yearly ? 120 : 30), lotus: f.meditations >= 50, spark: f.started.length >= 2 },
    lawsLived: lived.length, brules: br, teacher: f.teacher, slides: S, palette: arch.key,
    motto, mottoDef: mDef,
    share: { lived: showLaws ? lived.length : null, badge: showLaws ? null : { big: fmt(f.days), lines: ['days I', 'showed up for', 'my growth'] }, archetype: arch.name, traits: arch.traits, brule: br[0]?.belief || null, motto, skills: skills.slice(0, 3),
      status: f.teacherTopPct && f.teacherTopPct <= 20 ? `Top ${f.teacherTopPct}% of ${f.teacher}'s listeners` : f.daysTopPct && f.daysTopPct <= 25 ? `More consistent than ${100 - f.daysTopPct}% of members` : null },
  };
}
