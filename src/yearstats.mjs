// Full-year stats per customer, loaded once from a CSV export of the Metabase question
// "Wrapped 2026 · yearly stats per member (EXPORT)" (https://mindvalley.metabaseapp.com/question/38811).
// Accepts Metabase's download headers ("User ID", "Distinct values of Event Date", ...) or snake_case.
// Keyed by the same id the email link carries. Missing file or missing person: the story falls back to CRM numbers.
import { readFileSync, existsSync } from 'node:fs';
import { pickArchetype } from './wrapped.mjs';

function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0]);
}

const num = (v) => (v === '' || v == null ? null : Number(v));

export function loadYearStats(path = process.env.YEAR_STATS_CSV) {
  const map = new Map();
  if (!path || !existsSync(path)) return map;
  const [head, ...rows] = parseCSV(readFileSync(path, 'utf8'));
  const alias = { 'user id': 'user_id', 'distinct values of event date': 'active_days', 'med → count': 'meditations_completed',
    'meditations completed': 'meditations_completed', 'lessons completed': 'lessons_completed', 'quests completed': 'quests_completed' };
  const ix = {};
  head.forEach((h, i) => { const k = h.trim().toLowerCase(); ix[alias[k] || k.replace(/\s+/g, '_')] = ix[alias[k] || k.replace(/\s+/g, '_')] ?? i; });
  // Metabase labels both quest columns "Quest → Count of rows matching condition": the first is lessons, the second quests.
  const dup = head.map((h, i) => [h.trim().toLowerCase(), i]).filter(([h]) => h.startsWith('quest →')).map(([, i]) => i);
  if (dup.length === 2) { ix.lessons_completed = dup[0]; ix.quests_completed = dup[1]; }
  for (const r of rows) {
    const id = r[ix.user_id];
    if (!id) continue;
    map.set(String(id), {
      activeDays: num(r[ix.active_days]),
      longestStreak: num(r[ix.longest_streak]),
      meditationsCompleted: num(r[ix.meditations_completed]),
      lessonsCompleted: num(r[ix.lessons_completed]),
      questsCompleted: num(r[ix.quests_completed]),
      topTeacher: r[ix.top_teacher] || null,
      topQuests: (r[ix.top_quests] || '').split(' | ').filter(Boolean),
    });
  }
  return map;
}

// Per-member breakdowns (Metabase 38812 lessons per quest, 38813 meditations per teacher), merged into the stats map.
// Columns: user_id, <name>, <count>. Metabase headers vary, so we read by position.
// The warehouse sometimes uses short author names; map them to the names our photos and copy use.
const NAME_ALIAS = { vishen: 'Vishen Lakhiani' };
const canon = (n) => NAME_ALIAS[String(n).trim().toLowerCase()] || String(n).trim();
function loadPairs(path) {
  const out = new Map();
  if (!path || !existsSync(path)) return out;
  const [, ...rows] = parseCSV(readFileSync(path, 'utf8'));
  for (const r of rows) {
    const [id, rawName, n] = r; const name = rawName && canon(rawName);
    if (!id || !name) continue;
    if (!out.has(id)) out.set(id, []);
    out.get(id).push([name, Number(n) || 0]);
  }
  return out;
}

const monthIdx = (v) => { const m = /^(\d{4})-(\d{2})/.exec(String(v)) || /(\w+) (\d{4})/.exec(String(v)); if (!m) return null;
  if (/^\d+$/.test(m[2]) && m[1].length === 4) return Number(m[2]) - 1;
  const names = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']; const i = names.indexOf(String(m[1]).slice(0, 3).toLowerCase()); return i < 0 ? null : i; };

export function loadWarehouse({ stats = process.env.YEAR_STATS_CSV, quests = process.env.QUESTS_CSV, teachers = process.env.TEACHERS_CSV,
  monthsH1 = process.env.MONTHS_H1_CSV, monthsH2 = process.env.MONTHS_H2_CSV, milestones = process.env.MILESTONES_CSV, names = process.env.NAMES_CSV } = {}) {
  const map = loadYearStats(stats);
  // First names (user_id, first_name) so the story can open with their name. Only for members already in the stats.
  if (names && existsSync(names)) { const [, ...rows] = parseCSV(readFileSync(names, 'utf8'));
    for (const [id, first] of rows) { const v = map.get(id); const n = String(first || '').trim(); if (v && n && n.length <= 30) v.firstName = n.charAt(0).toUpperCase() + n.slice(1); } }
  // Month by month (Metabase 38814 + 38815): user_id, month, days
  for (const path of [monthsH1, monthsH2]) {
    if (!path || !existsSync(path)) continue;
    const [, ...rows] = parseCSV(readFileSync(path, 'utf8'));
    for (const [id, month, d] of rows) {
      const i = monthIdx(month); if (!id || i == null) continue;
      const v = map.get(id) || {}; v.months = v.months || Array(12).fill(0); v.months[i] = Number(d) || 0; map.set(id, v);
    }
  }
  // When each quest started and finished (Metabase 38816): user_id, quest, event, month, n
  if (milestones && existsSync(milestones)) {
    const [, ...rows] = parseCSV(readFileSync(milestones, 'utf8'));
    for (const [id, quest, ev, month] of rows) {
      const i = monthIdx(month); if (!id || !quest || i == null) continue;
      const v = map.get(id) || {}; v.questTimeline = v.questTimeline || {}; const t = v.questTimeline[quest] || (v.questTimeline[quest] = {});
      if (/page_completed/.test(ev)) t.start = t.start == null ? i : Math.min(t.start, i);
      if (/quest_completed/.test(ev)) t.finish = t.finish == null ? i : Math.min(t.finish, i);
      map.set(id, v);
    }
  }
  for (const [id, list] of loadPairs(quests)) {
    const s = map.get(id) || {};
    const sorted = list.sort((a, b) => b[1] - a[1]);
    map.set(id, { ...s, topQuests: sorted.slice(0, 3).map(([q]) => q), questsTouched: sorted.length, allQuests: sorted.map(([q]) => q),
      questLessons: Object.fromEntries(sorted.map(([q, n]) => [q, n])) });
  }
  // Top teacher, and where each member ranks among that teacher's listeners ("top 3% of Emily Fletcher's listeners").
  const byTeacher = new Map();
  const pairs = loadPairs(teachers);
  for (const [, list] of pairs) for (const [t, n] of list) { if (!byTeacher.has(t)) byTeacher.set(t, []); byTeacher.get(t).push(n); }
  for (const arr of byTeacher.values()) arr.sort((a, b) => a - b);
  for (const [id, list] of pairs) {
    const s = map.get(id) || {};
    const [t, n] = list.sort((a, b) => b[1] - a[1])[0] || [];
    const arr = t ? byTeacher.get(t) : null;
    map.set(id, { ...s, topTeacher: t || null, topTeacherCount: n ?? null, teacherTopPct: arr && arr.length >= 200 ? topPct(arr, n) : null });
  }
  // Community totals: the "you are part of something" numbers. Aggregates only, nobody identifiable.
  const teacherListeners = Object.fromEntries([...byTeacher].map(([t, arr]) => [t, arr.length]));
  const archetypes = {};
  let meditations = 0;
  for (const v of map.values()) {
    meditations += v.meditationsCompleted || 0;
    if (v.topQuests?.length) { const k = pickArchetype({ pathways: [], quests: v.topQuests, started: [] }).key; archetypes[k] = (archetypes[k] || 0) + 1; }
  }
  // How many members worked on each outcome (memory, AI, public speaking...), as a share of all members.
  let skillShare = {};
  try {
    const outcomes = JSON.parse(readFileSync(new URL('../outcomes.json', import.meta.url), 'utf8'));
    const norm = (t) => String(t).toLowerCase().replace(/[^a-z0-9]/g, '');
    const counts = {};
    for (const v of map.values()) { const seen = new Set(); for (const q of v.allQuests || []) { const o = outcomes[norm(q)]; if (o && !seen.has(o.skill)) { seen.add(o.skill); counts[o.skill] = (counts[o.skill] || 0) + 1; } } }
    if (map.size >= 200) skillShare = Object.fromEntries(Object.entries(counts).map(([k, n]) => [k, Math.max(1, Math.round((n / map.size) * 100))]));
  } catch { /* no outcomes file: no rarity lines */ }
  const community = { members: map.size, meditations, teacherListeners, archetypes, skillShare };
  for (const v of map.values()) v.community = community;
  // Consistency rank among everyone in the export ("more consistent than 92% of members").
  const days = [...map.values()].map((v) => v.activeDays).filter((d) => d != null).sort((a, b) => a - b);
  if (days.length >= 200) for (const v of map.values()) if (v.activeDays != null) v.daysTopPct = topPct(days, v.activeDays);
  return map;
}

// Share of people at or above this value, as a whole percent, never below 1. Sorted ascending input.
function topPct(sorted, value) {
  let lo = 0, hi = sorted.length; // first index with sorted[i] >= value
  while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < value) lo = m + 1; else hi = m; }
  return Math.max(1, Math.ceil(((sorted.length - lo) / sorted.length) * 100));
}
export { topPct };
