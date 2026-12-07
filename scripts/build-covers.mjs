// Builds covers.json (title / slug / teacher name -> public image URL) from scripts/intel-covers.data.txt.
// Run: node scripts/build-covers.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const B = 'https://storage.googleapis.com/mindvalley-program-images/';
const out = {};
const ext = (f) => (/\.(jpe?g|png|webp)$/i.test(f) ? f : `${f}.webp`);
for (const line of readFileSync(new URL('./intel-covers.data.txt', import.meta.url), 'utf8').split('\n')) {
  const [kind, ...rest] = line.split(' '); const body = rest.join(' ');
  if (kind === 'P') { const [title, slug, ts] = body.split('|'); const url = `${B}programs/${slug}/cover-${ts}.webp`; out[title] = url; out[slug.split('/').pop()] = out[slug.split('/').pop()] || url; }
  if (kind === 'X') { const [title, path] = body.split('|'); out[title] = B + path; }
  if (kind === 'T') { const [name, file] = body.split('|'); out[name] = `${B}authors/${ext(file)}`; out[name.replace(/^Dr\.\s+/, '')] = out[name]; }
}
// Common short names the CRM and app use for the same programs.
const alias = { 'The 6 Phase': 'The 6 Phase Meditation', 'Silva Ultramind': 'The Silva Ultramind System', 'WildFit': 'Wildfit', 'Vishen': 'Vishen Lakhiani', 'The Code of the Extraordinary Mind': 'Be Extraordinary' };
for (const [a, b] of Object.entries(alias)) if (out[b]) out[a] = out[b];
writeFileSync(new URL('../covers.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, 'keys');
