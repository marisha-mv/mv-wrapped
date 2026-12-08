// Mindvalley Wrapped: a thin layer over Vishen's CRM.
// Email link -> /w?u=<braze external_id>&s=<hmac> -> verify -> read the CRM -> render the story.
// No database, no dependencies. Run: node src/server.mjs

import http from 'node:http';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { buildWrapped } from './wrapped.mjs';
import { getCustomer, crmConfigured } from './crm.mjs';
import { SAMPLES, SAMPLE_STATS } from './samples.mjs';
// Production: each member's yearly record lives in the Kessel Postgres database (loaded by scripts/build-members.mjs).
let pool = null;
if (process.env.DATABASE_URL) { const { default: pg } = await import('pg'); pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 }); }
let communityCache = null;
async function dbStats(id, prefix) {
  if (!pool) return null;
  if (!communityCache) { const c = await pool.query('SELECT data FROM wrapped_members WHERE id = $1', ['__community__']); communityCache = c.rows[0]?.data || {}; }
  const r = await pool.query('SELECT data FROM wrapped_members WHERE id = ANY($1) LIMIT 1', [[String(id), `${prefix}${id}`]]);
  return r.rows[0] ? { ...r.rows[0].data, community: communityCache } : null;
}
import { loadWarehouse } from './yearstats.mjs';

const PORT = Number(process.env.PORT || 8080);
const SECRET = process.env.WRAPPED_LINK_SECRET || '';
const YEAR = Number(process.env.WRAPPED_YEAR || 2026);
const LINKS_OPEN_UNTIL = Date.parse(process.env.LINKS_OPEN_UNTIL || '2027-01-31T23:59:59Z');
const FRIEND_URL = process.env.FRIEND_URL || 'https://www.mindvalley.com/wrapped';
// The link inside every share: lands friends on mindvalley.com (where the site pixels build the Q5 retargeting audience)
// and tags the visit so Wrapped traffic is countable in analytics.
const SHARE_URL = `${FRIEND_URL}?utm_source=wrapped&utm_medium=social_share&utm_campaign=${process.env.SHARE_CAMPAIGN || 'wrapped-2026'}`;
// Team QA: a few people's real stats, base64 JSON { "auth0|123": { firstName, activeDays, months, ... } } in an env var (never in the repo).
const QA_STATS = (() => { try { return JSON.parse(Buffer.from(process.env.QA_STATS_B64 || '', 'base64').toString('utf8') || '{}'); } catch { return {}; } })();
const YEAR_STATS = loadWarehouse(); // full-year numbers, top quests and teacher from the warehouse exports, keyed by Auth0 id
// Official images: { "superbrain": "https://...jpg", "jim kwik": "https://...jpg" } keyed by title, slug or teacher name.
// Filled from Program Intel's catalog. Anything missing gets a designed cover in the page.
const norm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const COVERS = (() => {
  const path = process.env.COVERS_JSON || new URL('../covers.json', import.meta.url).pathname;
  try { return Object.fromEntries(Object.entries(JSON.parse(readFileSync(path, 'utf8'))).map(([k, v]) => [norm(k), v])); } catch { return {}; }
})();
const AREAS = (() => { try { return JSON.parse(readFileSync(new URL('../areas.json', import.meta.url), 'utf8')); } catch { return null; } })();
const OUTCOMES = (() => { try { return JSON.parse(readFileSync(new URL('../outcomes.json', import.meta.url), 'utf8')); } catch { return null; } })();
function withCovers(w) {
  const wanted = new Set();
  for (const s of w.slides || []) [s.portrait, s.cover, ...(s.tiles || []), ...(s.stack || [])].filter(Boolean).forEach((t) => wanted.add(norm(t)));
  return { ...w, covers: Object.fromEntries([...wanted].filter((k) => COVERS[k]).map((k) => [k, COVERS[k]])) };
} // full-year numbers from the warehouse export, keyed by the link id
const TEMPLATE = readFileSync(new URL('../public/story.html', import.meta.url), 'utf8');
const QUIZ = readFileSync(new URL('../public/quiz.html', import.meta.url), 'utf8');
const COMMON = readFileSync(new URL('../public/common.js', import.meta.url), 'utf8');

// Braze signs the link with its hmac_sha256 Liquid filter. Accept hex or base64/base64url output.
export function validSignature(u, s, secret = SECRET) {
  if (!secret || !u || !s) return false;
  const mac = createHmac('sha256', secret).update(String(u)).digest();
  for (const enc of [mac.toString('hex'), mac.toString('base64'), mac.toString('base64url')]) {
    const a = Buffer.from(enc), b = Buffer.from(String(s));
    if (a.length === b.length && timingSafeEqual(a, b)) return true;
  }
  return false;
}

function page(res, status, data) {
  const json = JSON.stringify({ ...data, friendUrl: FRIEND_URL, shareUrl: SHARE_URL }).replace(/</g, '\\u003c');
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex',
  });
  res.end(TEMPLATE.replace('/*__WRAPPED__*/null', json));
}

const message = (res, status, title, body, refresh, extra = {}) => page(res, status, { ok: false, title, body, refresh, ...extra });

// Customers without a real year to celebrate: no Wrapped, a kind nudge instead.
function waiting(res, w, extra) {
  const name = w.firstName ? `${w.firstName}, your` : 'Your';
  return message(res, 200, `${name} Wrapped is waiting`, `There isn't enough practice on your account yet to tell your ${YEAR} story. Start today in the Mindvalley app. Your ${YEAR + 1} Wrapped starts now.`, null, { cta: { label: 'Open the Mindvalley app', href: '/app' }, ...extra });
}

async function handleWrapped(res, url) {
  const u = url.searchParams.get('u'), s = url.searchParams.get('s');
  if (Date.now() > LINKS_OPEN_UNTIL) return message(res, 410, 'Wrapped has closed for this year', 'See you next December.');
  if (!validSignature(u, s)) return message(res, 403, 'This link does not work', 'Open the link from your Mindvalley email again. Links only open your own Wrapped.');
  const prefix = process.env.CRM_ID_PREFIX ?? 'auth0|';
  try {
    const qa = QA_STATS[String(u)] || QA_STATS[`${prefix}${u}`] || null; // team QA before the full data load
    const stats = (await dbStats(u, prefix)) || YEAR_STATS.get(String(u)) || YEAR_STATS.get(`${prefix}${u}`) || qa; // warehouse ids are auth0|<id>
    // The CRM adds first name, library and pathways when a key is set. Without it, the warehouse alone tells the story.
    let ctx = null;
    if (crmConfigured()) {
      const r = await getCustomer(u);
      if (r.busy && !stats) return message(res, 202, 'Making your Wrapped…', 'Lots of people are opening theirs right now. This page will refresh by itself.', 20);
      ctx = r.ctx || null;
    }
    if (!ctx && stats?.firstName) ctx = { found: true, firstName: stats.firstName };
    const w = buildWrapped(ctx, { year: YEAR, stats, areas: AREAS, outcomes: OUTCOMES });
    return w.ok ? page(res, 200, withCovers(w)) : waiting(res, w);
  } catch (e) {
    console.error('wrapped_error', e.message); // never log the id
    return message(res, 502, 'Something went wrong on our side', 'Please try your link again in a few minutes.', 60);
  }
}

// Before launch, the demo and the friend quiz are only reachable with the preview key (?k=...), remembered in a cookie.
// Unset PREVIEW_KEY at launch so the quiz is open to everyone. Member links (/w) are always protected by their signature.
const PREVIEW_KEY = process.env.PREVIEW_KEY || '';
function previewOk(req, url, res) {
  if (!PREVIEW_KEY) return true;
  const cookie = /(?:^|;\s*)wr_preview=([^;]+)/.exec(req.headers.cookie || '')?.[1];
  const k = url.searchParams.get('k');
  if (k && k === PREVIEW_KEY) { res.setHeader('Set-Cookie', `wr_preview=${PREVIEW_KEY}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`); return true; }
  return cookie === PREVIEW_KEY;
}

export const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if ((url.pathname === '/demo' || url.pathname === '/') && !previewOk(req, url, res)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('This preview needs its private link.');
  }
  // Sends phones to the right store (the app opens instead if it's installed and the store link is a universal link).
  if (url.pathname === '/app') { const ua = req.headers['user-agent'] || ''; const to = /android/i.test(ua) ? 'https://play.google.com/store/apps/details?id=com.mindvalley.mva' : /iphone|ipad|ipod/i.test(ua) ? 'https://apps.apple.com/app/id1108786610' : 'https://www.mindvalley.com/'; res.writeHead(302, { Location: to }); return res.end(); }
  if (url.pathname === '/healthz') { res.writeHead(200); return res.end('ok'); }
  if (url.pathname === '/w') return handleWrapped(res, url);
  if (url.pathname === '/demo') {
    const key = url.searchParams.get('as') || 'priya';
    const w = buildWrapped(SAMPLES[key] || SAMPLES.priya, { year: YEAR, areas: AREAS, outcomes: OUTCOMES, stats: url.searchParams.has('ninety') ? null : SAMPLE_STATS[key] || null });
    const demo = { demo: true, demoKeys: Object.keys(SAMPLES) };
    return w.ok ? page(res, 200, { ...withCovers(w), ...demo }) : waiting(res, w, demo);
  }
  if (url.pathname === '/static/common.js') { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'public, max-age=300' }); return res.end(COMMON); }
  // The friend quiz: where every shared card lands (embedded on mindvalley.com/wrapped so the site's pixels see the visit).
  if (url.pathname === '/' || url.pathname === '/quiz') {
    const cfg = JSON.stringify({ year: YEAR, friendUrl: FRIEND_URL, shareUrl: SHARE_URL }).replace(/</g, '\\u003c');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
    return res.end(QUIZ.replace(/\/\*__QUIZ__\*\/\{[^\n]*?\};/, `/*__QUIZ__*/${cfg};`));
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found');
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, () => console.log(`wrapped on :${PORT} (crm ${crmConfigured() ? 'connected' : 'off, warehouse only'}; warehouse data for ${YEAR_STATS.size} members)`));
}
