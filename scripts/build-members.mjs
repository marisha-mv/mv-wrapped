// Turns the six Metabase exports into one compact record per member, as SQL chunks for the Kessel database.
// Input: data/stats.csv, data/quests.csv, data/teachers.csv, data/months-h1.csv, data/months-h2.csv, data/milestones.csv, data/names.csv (optional)
// Output: data/sql/000-schema.sql, data/sql/members-NNN.sql (~4 MB each), data/summary.json (for QA)
// Member data never goes in git: data/ is ignored.
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { loadWarehouse } from '../src/yearstats.mjs';

const d = (f) => new URL(`../data/${f}`, import.meta.url).pathname;
const map = loadWarehouse({ stats: d('stats.csv'), quests: d('quests.csv'), teachers: d('teachers.csv'),
  monthsH1: existsSync(d('months.csv')) ? d('months.csv') : d('months-h1.csv'), monthsH2: d('months-h2.csv'), milestones: d('milestones.csv'), names: d('names.csv') });
mkdirSync(d('sql'), { recursive: true });

const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
writeFileSync(d('sql/000-schema.sql'), `CREATE TABLE IF NOT EXISTS wrapped_members (id text PRIMARY KEY, data jsonb NOT NULL);\n`);

let community = null, chunk = [], n = 0, file = 1, eligible = 0;
const flush = () => { if (!chunk.length) return;
  writeFileSync(d(`sql/members-${String(file++).padStart(3, '0')}.sql`),
    `INSERT INTO wrapped_members (id, data) VALUES\n${chunk.join(',\n')}\nON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data;\n`);
  chunk = []; };
for (const [id, v] of map) {
  if (!community && v.community) community = v.community;
  if (v.activeDays == null || v.activeDays < 5) continue; // only members with a real year
  const { community: _c, allQuests, ...rest } = v;
  chunk.push(`(${q(id)}, ${q(JSON.stringify({ ...rest, allQuests: (allQuests || []).slice(0, 12) }))}::jsonb)`);
  eligible++; n++;
  if (chunk.length >= 5000) flush();
}
flush();
writeFileSync(d(`sql/members-${String(file++).padStart(3, '0')}.sql`),
  `INSERT INTO wrapped_members (id, data) VALUES (${q('__community__')}, ${q(JSON.stringify(community || {}))}::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data;\n`);
writeFileSync(d('summary.json'), JSON.stringify({ members_in_exports: map.size, eligible, sql_files: file - 1 }, null, 1));
console.log({ members_in_exports: map.size, eligible, sql_files: file - 1 });
