// Reads one customer from Vishen's CRM through its existing app door: POST /public/customer-context
// (nexus-crm docs/reference/connectors.md, "The customer context"). Read-only. Never sends or stores emails.
// The CRM allows 30 calls a minute for this scope, so calls go through a paced queue and answers are cached.

const API = process.env.MINDVALLEY_CRM_API_URL; // e.g. https://crm.mindvalley.com/api/v1
const KEY = process.env.MINDVALLEY_CRM_KEY;
const ID_FIELD = process.env.CRM_ID_FIELD || 'auth0UserId'; // auth0UserId | tieUserId
const ID_PREFIX = process.env.CRM_ID_PREFIX ?? 'auth0|';
const PER_MINUTE = Number(process.env.CRM_CALLS_PER_MINUTE || 28); // stay under the CRM's 30
const TTL_MS = 1000 * 60 * 60 * 24 * 7;

export const crmConfigured = () => Boolean(API && KEY);

const cache = new Map(); // id -> { at, ctx }
const inflight = new Map();
let stamps = [];

function slotFree() {
  const now = Date.now();
  stamps = stamps.filter((t) => now - t < 60_000);
  return stamps.length < PER_MINUTE;
}

export function cached(id) {
  const hit = cache.get(id);
  return hit && Date.now() - hit.at < TTL_MS ? hit.ctx : null;
}

// Returns { ctx } or { busy:true } when this minute's allowance is used up (the page then retries itself).
export async function getCustomer(id) {
  const hit = cached(id);
  if (hit) return { ctx: hit };
  if (inflight.has(id)) return { ctx: await inflight.get(id) };
  if (!slotFree()) return { busy: true };
  stamps.push(Date.now());
  const p = (async () => {
    const res = await fetch(`${API.replace(/\/$/, '')}/public/customer-context`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ [ID_FIELD]: `${ID_PREFIX}${id}` }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.status === 429) { const e = new Error('rate_limited'); e.busy = true; throw e; }
    if (!res.ok) throw new Error(`crm_${res.status}`);
    const body = await res.json();
    const ctx = body?.data ?? body;
    cache.set(id, { at: Date.now(), ctx });
    return ctx;
  })();
  inflight.set(id, p);
  try { return { ctx: await p }; }
  catch (e) { if (e.busy) return { busy: true }; throw e; }
  finally { inflight.delete(id); }
}
