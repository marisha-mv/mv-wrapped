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
      topMeditations: [{ id: '1', name: 'The 6 Phase' }, { id: '2', name: 'Morning Ritual' }, { id: '3', name: 'Deep Rest' }],
      topMeditationTeachers: [{ id: 't1', name: 'Vishen' }], topQuests: [{ id: 'q1', name: 'Superbrain' }, { id: 'q2', name: 'Be Extraordinary' }, { id: 'q3', name: 'Unlimited Abundance' }],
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
    usage: { activeDays90d: 22, meditationPlays: 40, meditationCompletions: 31, topMeditations: [{ name: 'Sleep Deeply' }], topMeditationTeachers: [], topQuests: [{ name: 'WildFit' }], topQuestTeachers: [{ name: 'Eric Edmeades' }], currentQuest: { name: 'WildFit', lessonsDone: 9 } },
  },
  aisha: {
    found: true, synthetic: true, firstName: 'Aisha',
    membership: { kind: 'annual', active: true, since: '2024-05-02' },
    programs: [{ slug: 'ai-mastery' }, { slug: 'silva-ultramind' }, { slug: 'speaking-for-leaders' }, { slug: 'lifebook-online' }],
    pathways: [{ name: 'Exponential Entrepreneur' }, { name: 'Authority' }],
    purchases: [{ product: 'AI Mastery', kind: 'new', at: '2026-03-01' }, { product: 'Speaking for Leaders', kind: 'new', at: '2026-08-15' }],
    profile: { ageBracket: '45-54' },
    usage: { activeDays90d: 34, meditationPlays: 70, meditationCompletions: 58, topMeditations: [{ name: 'Silva Centering' }, { name: 'Gratitude' }],
      topMeditationTeachers: [{ name: 'Laura Silva' }], topQuests: [{ name: 'AI Mastery' }, { name: 'Speaking for Leaders' }, { name: 'Silva Ultramind' }],
      topQuestTeachers: [], currentQuest: { name: 'AI Mastery', lessonsDone: 22 } },
  },
  newbie: {
    found: true, synthetic: true, firstName: 'Sam', programs: [{ slug: 'silva-ultramind' }], pathways: [], purchases: [{ product: 'Silva Ultramind', kind: 'new', at: '2026-11-28' }],
    usage: { activeDays90d: 1, meditationCompletions: 0, topQuests: [] },
  },
};

// Full-year warehouse stats for the same made-up people (shape of sql/year_stats_2026.sql).
export const SAMPLE_STATS = {
  priya: { daysTopPct: 6, teacherTopPct: 4, questLessons: { Superbrain: 41, 'Be Extraordinary': 33, 'Unlimited Abundance': 22 }, activeDays: 187, longestStreak: 41, meditationsCompleted: 212, lessonsCompleted: 96, questsCompleted: 2, topTeacher: 'Vishen', topQuests: ['Superbrain', 'Be Extraordinary', 'Unlimited Abundance'] },
  marco: { daysTopPct: 31, teacherTopPct: 22, questLessons: { WildFit: 38 }, activeDays: 74, longestStreak: 12, meditationsCompleted: 31, lessonsCompleted: 38, questsCompleted: 1, topTeacher: 'Eric Edmeades', topQuests: ['WildFit'] },
  aisha: { daysTopPct: 14, teacherTopPct: 9, questLessons: { 'AI Mastery': 30, 'Speaking for Leaders': 18, 'Silva Ultramind': 16 }, activeDays: 131, longestStreak: 23, meditationsCompleted: 58, lessonsCompleted: 64, questsCompleted: 1, topTeacher: 'Laura Silva', topQuests: ['AI Mastery', 'Speaking for Leaders', 'Silva Ultramind'] },
};

// Made-up community totals for /demo (the real ones are counted from the warehouse exports at start-up).
export const SAMPLE_COMMUNITY = { members: 132500, meditations: 2140000,
  teacherListeners: { Vishen: 48213, 'Vishen Lakhiani': 48213, 'Laura Silva': 12880, 'Eric Edmeades': 9310 },
  archetypes: { mind: 31240, builder: 26810, mystic: 24390, body: 19870, connection: 16020, authority: 14170 } };
for (const k of Object.keys(SAMPLE_STATS)) SAMPLE_STATS[k].community = SAMPLE_COMMUNITY;
