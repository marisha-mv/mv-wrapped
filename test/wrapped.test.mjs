import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { buildWrapped } from '../src/wrapped.mjs';
import { SAMPLES, SAMPLE_STATS } from '../src/samples.mjs';
import { validSignature } from '../src/server.mjs';

test('active member gets a full story built only from CRM fields', () => {
  const w = buildWrapped(SAMPLES.priya);
  assert.equal(w.ok, true);
  assert.equal(w.firstName, 'Priya');
  assert.equal(w.archetype.name, 'The Mind Architect'); // her quests are Superbrain, Be Extraordinary, 3 Most Important Questions
  assert.equal(buildWrapped(SAMPLES.marco).archetype.name, 'The Vital One');
  assert.ok(w.slides.length >= 14);
  assert.ok(w.slides.some((s) => s.big === '212'));
  assert.doesNotMatch(JSON.stringify(w), /mental age/i);
  assert.equal(w.teacher, 'Vishen Lakhiani');
});

test('brules only appear when the data proves them', () => {
  const w = buildWrapped(SAMPLES.priya);
  assert.ok(w.brules.length > 0 && w.brules.length <= 3);
  const marco = buildWrapped(SAMPLES.marco);
  assert.equal(marco.brules.some((b) => /sit still/.test(b.belief)), false); // 31 meditations < 50
});

test('no money, email or ids ever reach the page', () => {
  const json = JSON.stringify(buildWrapped(SAMPLES.priya));
  assert.doesNotMatch(json, /\$|@|auth0|price|cents|refund/i);
});

test('people without a real year get no Wrapped', () => {
  assert.equal(buildWrapped(SAMPLES.newbie).ok, false);
  assert.equal(buildWrapped({ found: false }).ok, false);
  assert.equal(buildWrapped({ found: true, firstName: 'A', usage: null }).ok, false);
});

test('the laws board shows all 10, lights only proven ones, and the rest become the 2027 loop', () => {
  const w = buildWrapped(SAMPLES.priya, { stats: SAMPLE_STATS.priya });
  const board = w.slides.find((s) => s.board).board;
  assert.equal(board.length, 10);
  assert.equal(board.filter((l) => l.lived).length, w.lawsLived);
  assert.ok(board.filter((l) => l.lived).every((l) => l.proof));
  assert.equal(w.slides.some((s) => s.cta), false); // nothing in the story sells
});

test('yearly numbers come from the warehouse when present, CRM 90-day otherwise', () => {
  const y = buildWrapped(SAMPLES.priya, { stats: SAMPLE_STATS.priya });
  assert.ok(y.slides.some((s) => s.k === 'Days you showed up in 2026' && s.count === 187));
  const n = buildWrapped(SAMPLES.priya);
  assert.ok(n.slides.some((s) => s.k === 'Days you practised, last 90' && s.count === 61));
});

test('brules are personal: different people get different ones', () => {
  const get = (k) => buildWrapped(SAMPLES[k], { stats: SAMPLE_STATS[k] }).brules.map((b) => b.belief);
  assert.ok(get('aisha').includes("I'm not a tech person"));
  assert.ok(get('marco').includes("I'll never beat my cravings") || get('marco').includes("I'm too old to get fit"));
  assert.notDeepEqual(get('priya'), get('aisha'));
});

test('links only open with a valid signature', () => {
  const sec = 'test-secret';
  const hex = createHmac('sha256', sec).update('12345').digest('hex');
  const b64 = createHmac('sha256', sec).update('12345').digest('base64');
  assert.equal(validSignature('12345', hex, sec), true);
  assert.equal(validSignature('12345', b64, sec), true);
  assert.equal(validSignature('12346', hex, sec), false);
  assert.equal(validSignature('12345', 'nope', sec), false);
  assert.equal(validSignature('12345', hex, ''), false);
});

test('warehouse-only: a full story with no CRM record at all', () => {
  const stats = { activeDays: 140, meditationsCompleted: 88, lessonsCompleted: 52, questsCompleted: 1, topTeacher: 'Emily Fletcher',
    topQuests: ['AI First Founder', 'Superbrain', 'Lifebook Online'], questsTouched: 4, allQuests: ['AI First Founder', 'Superbrain', 'Lifebook Online', 'The M Word'] };
  const w = buildWrapped(null, { stats });
  assert.equal(w.ok, true);
  assert.equal(w.firstName, null);
  assert.ok(w.slides[0].big.startsWith('2026 tried'));
  assert.ok(w.brules.some((b) => b.belief === "I'm not a tech person"));
  assert.ok(w.slides.find((s) => s.board).board.find((l) => l.n === 8).lived); // Lifebook among their quests
  assert.equal(buildWrapped(null, { stats: { activeDays: 2 } }).ok, false);
});

test('laws are spread out: a moderate member does not get 10/10', () => {
  const a = buildWrapped(SAMPLES.aisha, { stats: SAMPLE_STATS.aisha });
  const m = buildWrapped(SAMPLES.marco, { stats: SAMPLE_STATS.marco });
  assert.ok(a.lawsLived < 10, `aisha ${a.lawsLived}`);
  assert.ok(m.lawsLived <= 6, `marco ${m.lawsLived}`);
});

test('rank stats only show when they flatter, and proofs use real lesson counts', () => {
  const p = buildWrapped(SAMPLES.priya, { stats: SAMPLE_STATS.priya });
  assert.ok(p.slides.some((s) => /More consistent than 94%/.test(s.sub || '')));
  assert.ok(p.slides.some((s) => s.badge === "Top 4% of Vishen's listeners"));
  assert.ok(p.brules.some((b) => /^41 lessons of Superbrain$/.test(b.proof)));
  const m = buildWrapped(SAMPLES.marco, { stats: SAMPLE_STATS.marco });
  assert.equal(m.slides.some((s) => /More consistent/.test(s.sub || '')), false); // top 31% is not shown
});

test('journey: months, milestones and an honest comeback', () => {
  const p = buildWrapped(SAMPLES.priya, { stats: SAMPLE_STATS.priya });
  const j = p.slides.find((s) => s.journey).journey;
  assert.equal(j.months.length, 12);
  assert.ok(j.milestones.length >= 2 && j.milestones.length <= 4);
  assert.ok(j.milestones.some((m) => m.kind === 'back' && /Back after a quiet July/.test(m.text))); // label sits on the comeback month
  assert.ok(p.slides.some((s) => /July.*got busy.*didn't give up/.test(s.big || '')));
  const m = buildWrapped(SAMPLES.marco, { stats: SAMPLE_STATS.marco });
  assert.equal(m.slides.some((s) => /came back/.test(s.big || '')), false); // no dip, no fake comeback
});

test('2026 word comes from the rarest law they lived', () => {
  const p = buildWrapped(SAMPLES.priya, { stats: SAMPLE_STATS.priya });
  assert.equal(p.motto, 'Unf*ckwithable');
  assert.equal(p.slides.some((s) => s.word), false); // 2027 word parked
});

test('outcome language: a stranger understands what they worked on', async () => {
  const fs = await import('node:fs');
  const outcomes = JSON.parse(fs.readFileSync(new URL('../outcomes.json', import.meta.url), 'utf8'));
  const p = buildWrapped(SAMPLES.priya, { stats: SAMPLE_STATS.priya, outcomes });
  const j = p.slides.find((s) => s.journey).journey;
  assert.ok(j.milestones.some((m) => /memory/.test(m.text)));
  assert.equal(j.milestones.some((m) => /started Superbrain/.test(m.text)), false);
  assert.ok(p.slides.some((s) => s.k === 'Your rarest move' && /6%/.test(s.big)));
  assert.deepEqual(p.share.skills, ['memory', 'mindset', 'purpose']);
  const a = buildWrapped(SAMPLES.aisha, { stats: SAMPLE_STATS.aisha, outcomes });
  assert.ok(a.brules.some((b) => /build a business with AI/.test(b.proof)));
});

test('free users get their own story: curiosity, not quests, and never a fake law count', async () => {
  const fs = await import('node:fs');
  const outcomes = JSON.parse(fs.readFileSync(new URL('../outcomes.json', import.meta.url), 'utf8'));
  const l = buildWrapped(SAMPLES.lena, { stats: SAMPLE_STATS.lena, outcomes });
  assert.ok(l.ok && l.free);
  const text = JSON.stringify(l.slides);
  assert.ok(/got curious about/.test(text));
  assert.equal(/lessons|quests finished|\$|price|offer/i.test(text), false);
  assert.ok(l.lawsLived >= 3 && l.lawsLived <= 7, `free laws ${l.lawsLived}`);
  const j = buildWrapped(SAMPLES.jo, { stats: SAMPLE_STATS.jo, outcomes });
  assert.ok(j.ok && j.share.lived === null && j.share.badge); // too few laws: no X/10 on the card, a showed-up badge instead
  assert.equal(j.slides.some((s) => s.board), false);
  const none = buildWrapped({ found: true, firstName: 'X' }, { stats: { free: true, masterclasses: [{ program: 'Superbrain' }] } });
  assert.equal(none.ok, false);
});
