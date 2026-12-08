// Made-up customers shaped exactly like the CRM's customer-context answer, for /demo and tests only.
export const SAMPLES = {
  priya: {
    found: true, synthetic: true, firstName: 'Priya',
    membership: { kind: 'annual', active: true, since: '2025-03-14', until: '2027-03-14', willRenew: true },
    programs: [{ slug: 'superbrain' }, { slug: 'be-extraordinary' }, { slug: 'unlimited-abundance' }, { slug: 'the-6-phase' }, { slug: 'exponential-entrepreneur' }],
    pathways: [{ name: 'Extraordinary Mind' }],
    purchases: [
      { product: 'Mindvalley Membership', kind: 'new', at: '2025-03-14', refunded: false },
      { product: 'Exponential Entrepreneur', kind: 'new', at: '2026-02-02', refunded: false },
      { product: 'Unlimited Abundance', kind: 'new', at: '2026-06-20', refunded: false },
      { product: 'Mindvalley Membership', kind: 'renewal', at: '2026-03-14', refunded: false },
    ],
    profile: { ageBracket: '35-44' },
    usage: {
      lastActiveOn: '2026-12-05', activeDays90d: 61, meditationPlays: 248, meditationCompletions: 212,
      topMeditationTeachers: [{ id: 't1', name: 'Vishen Lakhiani' }], topQuests: [{ id: 'q1', name: 'Superbrain' }, { id: 'q2', name: 'Be Extraordinary' }, { id: 'q3', name: 'The 3 Most Important Questions' }],
      topQuestTeachers: [{ id: 't2', name: 'Jim Kwik' }], currentQuest: { id: 'q2', name: 'Be Extraordinary', lessonsDone: 14 }, computedAt: '2026-12-06',
    },
  },
  marco: {
    found: true, synthetic: true, firstName: 'Marco',
    membership: { kind: 'annual', active: true, since: '2025-08-01' },
    programs: [{ slug: 'wildfit' }, { slug: 'ageless-body' }],
    pathways: [{ name: 'Ageless Body' }],
    purchases: [{ product: 'WildFit', kind: 'new', at: '2026-04-10', refunded: false }],
    profile: { ageBracket: '45-54' },
    usage: { activeDays90d: 22, meditationPlays: 40, meditationCompletions: 31, topMeditationTeachers: [], topQuests: [{ name: 'Wildfit' }, { name: '10X Fitness' }], topQuestTeachers: [{ name: 'Eric Edmeades' }], currentQuest: { name: 'Wildfit', lessonsDone: 9 } },
  },
  aisha: {
    found: true, synthetic: true, firstName: 'Aisha',
    membership: { kind: 'annual', active: true, since: '2024-05-02' },
    programs: [{ slug: 'ai-first-founder' }, { slug: 'ultramind' }, { slug: 'speak' }, { slug: 'lifebook-online' }],
    pathways: [{ name: 'Exponential Entrepreneur' }, { name: 'Authority' }],
    purchases: [{ product: 'AI First Founder', kind: 'new', at: '2026-03-01' }, { product: 'Speak and Inspire', kind: 'new', at: '2026-08-15' }],
    profile: { ageBracket: '45-54' },
    usage: { activeDays90d: 34, meditationPlays: 70, meditationCompletions: 58,
      topMeditationTeachers: [{ name: 'Emily Fletcher' }], topQuests: [{ name: 'AI First Founder' }, { name: 'Speak and Inspire' }, { name: 'The Silva Ultramind System' }],
      topQuestTeachers: [], currentQuest: { name: 'AI First Founder', lessonsDone: 22 } },
  },
  lena: { found: true, synthetic: true, firstName: 'Lena' }, // free user: masterclasses, a summit, free meditations
  jo: { found: true, synthetic: true, firstName: 'Jo' },     // free user, lighter year
  newbie: {
    found: true, synthetic: true, firstName: 'Sam', programs: [{ slug: 'silva-ultramind' }], pathways: [], purchases: [{ product: 'Silva Ultramind', kind: 'new', at: '2026-11-28' }],
    usage: { activeDays90d: 1, meditationCompletions: 0, topQuests: [] },
  },
};

// Full-year warehouse stats for the same made-up people (shape of sql/year_stats_2026.sql).
export const SAMPLE_STATS = {
  priya: { months: [6, 12, 21, 24, 18, 15, 3, 2, 14, 24, 26, 22], questTimeline: { Superbrain: { start: 0, finish: 4 }, 'Be Extraordinary': { start: 4, finish: 10 }, 'The 3 Most Important Questions': { start: 8 } }, daysTopPct: 6, teacherTopPct: 4, questLessons: { Superbrain: 41, 'Be Extraordinary': 33, 'The 3 Most Important Questions': 22 }, activeDays: 187, longestStreak: 41, meditationsCompleted: 212, lessonsCompleted: 96, questsCompleted: 2, topTeacher: 'Vishen Lakhiani', topQuests: ['Superbrain', 'Be Extraordinary', 'The 3 Most Important Questions'] },
  marco: { months: [0, 0, 2, 9, 11, 8, 6, 4, 9, 10, 9, 6], questTimeline: { Wildfit: { start: 3, finish: 8 }, '10X Fitness': { start: 9 } }, daysTopPct: 31, teacherTopPct: 22, questLessons: { Wildfit: 31, '10X Fitness': 7 }, activeDays: 74, longestStreak: 12, meditationsCompleted: 31, lessonsCompleted: 38, questsCompleted: 1, topTeacher: 'Eric Edmeades', topQuests: ['Wildfit', '10X Fitness'] },
  aisha: { months: [9, 11, 14, 10, 12, 16, 13, 4, 3, 13, 15, 11], questTimeline: { 'AI First Founder': { start: 2, finish: 6 }, 'Speak and Inspire': { start: 7 }, 'The Silva Ultramind System': { start: 0 } }, daysTopPct: 14, teacherTopPct: 9, questLessons: { 'AI First Founder': 30, 'Speak and Inspire': 18, 'The Silva Ultramind System': 16 }, activeDays: 131, longestStreak: 23, meditationsCompleted: 58, lessonsCompleted: 64, questsCompleted: 1, topTeacher: 'Emily Fletcher', topQuests: ['AI First Founder', 'Speak and Inspire', 'The Silva Ultramind System'] },
  lena: { free: true, freeMeditations: 14, months: [0, 2, 3, 0, 1, 2, 0, 0, 4, 3, 1, 2],
    masterclasses: [{ program: 'Superbrain', teacher: 'Jim Kwik', month: 1 }, { program: 'The Silva Ultramind System', teacher: 'Vishen Lakhiani', month: 2 },
      { program: 'Lifebook Online', teacher: 'Jon Butcher', month: 5 }, { program: 'AI First Founder', teacher: 'Vishen Lakhiani', month: 9 }],
    summits: [{ name: 'AI Summit 2026', days: 3, month: 8 }] },
  jo: { free: true, freeMeditations: 3, masterclasses: [{ program: 'Wildfit', teacher: 'Eric Edmeades', month: 3 }, { program: 'Superbrain', teacher: 'Jim Kwik', month: 10 }] },
};

// Made-up community totals for /demo (the real ones are counted from the warehouse exports at start-up).
export const SAMPLE_COMMUNITY = { members: 132500, meditations: 2140000,
  teacherListeners: { 'Vishen Lakhiani': 48213, 'Emily Fletcher': 21460, 'Eric Edmeades': 9310 },
  archetypes: { mind: 31240, builder: 26810, mystic: 24390, body: 19870, connection: 16020, authority: 14170 },
  skillShare: { memory: 6, mindset: 14, purpose: 9, eating: 7, strength: 5, AI: 3, 'public speaking': 4, intuition: 5 } };
for (const k of Object.keys(SAMPLE_STATS)) SAMPLE_STATS[k].community = SAMPLE_COMMUNITY;
