// Needs an empty Postgres: TEST_DATABASE_URL=postgres://… npm test. It drops and recreates the report tables there.
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

const url = process.env.TEST_DATABASE_URL; if (!url) throw new Error('Set TEST_DATABASE_URL to an empty test database');
process.env.DATABASE_URL = url;
const { POST } = await import('../api/reports.js'), db = new pg.Client({ connectionString: url });
const bug = { kind: 'bug', message: 'The tram drives through a wall', lang: 'pl', context: { step: 'keys', x: 12.7, z: -3, graphics: 1, screen: '1920x1080', browser: 'Test', secret: 'no' } };
const send = (body, { ip = '203.0.113.1', oidc = '', origin = 'https://game.test', type = 'application/json' } = {}) => POST(new Request('https://game.test/api/reports', { method: 'POST', headers: { host: 'game.test', 'content-type': type, 'x-real-ip': ip, ...(oidc ? { 'x-vercel-oidc-token': oidc } : {}), ...(origin ? { origin } : {}) }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
let mails = [], issues = [], prompts = [], said, checked, answer = () => new Response('{}'); globalThis.fetch = async (u, o) => {
  if (String(u).startsWith('https://ai-gateway.vercel.sh/')) { const b = JSON.parse(o.body); prompts.push(b); const a = b.messages[0].content.startsWith('<report>') ? said : checked; return a instanceof Response ? a : Response.json({ type: 'message', role: 'assistant', stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(a) }] }); }
  if (String(u).startsWith('https://api.github.com/')) { issues.push({ u, ...o, body: JSON.parse(o.body) }); return Response.json({ number: 77 }, { status: 201 }); }
  mails.push({ u, ...o, body: JSON.parse(o.body) }); return answer(); }; // no real emails from the tests
const rows = async t => (await db.query(`SELECT * FROM ${t}`)).rows;

before(async () => { await db.connect(); await db.query('DROP TABLE IF EXISTS reports, report_limits'); });
beforeEach(async () => { mails = []; issues = []; prompts = []; said = { publish: true, title: 'Tramwaj w ścianie', description: 'Tramwaj [redacted] przejeżdża przez ścianę.' }; checked = { safe: true }; answer = () => new Response('{}'); Object.assign(process.env, { RESEND_API_KEY: 'test-key', REPORT_EMAIL_TO: 'owner@example.com', RESEND_EMAIL_DOMAIN: 'example.com', VERCEL_ENV: 'production', GITHUB_ISSUES_TOKEN: 'gh-test' }); await db.query('DO $$ BEGIN IF to_regclass(\'reports\') IS NOT NULL THEN TRUNCATE reports, report_limits; END IF; END $$'); });
after(() => db.end());

test('parallel first reports create the tables and are saved', async () => {
  const r = await Promise.all(['1', '2', '3'].map(ip => send(bug, { ip }))); assert.deepEqual(r.map(x => x.status), [201, 201, 201]);
  const all = await rows('reports'); assert.equal(all.length, 3); assert.equal(all[0].message, bug.message); assert.equal(all[0].status, 'new');
  assert.deepEqual(all[0].context, { step: 'keys', x: 13, z: -3, graphics: 1, screen: '1920x1080', browser: 'Test' });
});
test('a mission keeps its title and its text as written', async () => {
  const message = "Zażółć gęślą jaźń\n'); DROP TABLE reports; -- <b>hi</b> 🚋"; assert.equal((await send({ kind: 'mission', title: 'Złota\nkaczka', message, lang: 'pl' })).status, 201);
  const [r] = await rows('reports'); assert.equal(r.message, message); assert.equal(r.title, 'Złota kaczka');
});
test('the sixth report in an hour is refused, also when sent at once', async () => {
  const r = await Promise.all(Array.from({ length: 8 }, () => send(bug))); assert.equal(r.filter(x => x.status === 201).length, 5); assert.equal(r.filter(x => x.status === 429).length, 3);
  assert.equal((await send(bug, { ip: '203.0.113.2' })).status, 201);
});
test('the address is not stored', async () => { await send(bug); assert.ok(!JSON.stringify([await rows('reports'), await rows('report_limits')]).includes('203.0.113')); });
test('bad requests are refused and save nothing', async () => {
  await send(bug, { ip: 'x' }); await db.query('TRUNCATE reports, report_limits');
  const bad = [[bug, 403, { origin: 'https://evil.test' }], [bug, 403, { origin: null }], [bug, 415, { type: 'text/plain' }], ['{', 400], ['null', 400], [{ ...bug, kind: 'x' }, 400], [{ ...bug, message: 'short' }, 400], [{ ...bug, message: 'a'.repeat(2001) }, 400], [{ ...bug, message: ['a'] }, 400], [{ ...bug, kind: 'mission' }, 400], [{ ...bug, message: 'a'.repeat(20000) }, 413]];
  for (const [body, status, o] of bad) assert.equal((await send(body, o)).status, status, JSON.stringify(body).slice(0, 80));
  assert.equal((await send({ ...bug, website: 'spam' })).status, 201); assert.equal((await rows('reports')).length, 0);
});
test('control characters do not break saving', async () => { assert.equal((await send({ ...bug, message: 'zero \u0000 byte and \ud800 half' })).status, 201); assert.equal((await rows('reports'))[0].message, 'zero  byte and \ufffd half'); });
test('each saved report is emailed once, as plain text', async () => {
  await send({ kind: 'mission', title: 'Złota\nkaczka', message: '<b>Skarb</b> pod zamkiem', lang: 'pl', context: { step: 'keys', x: 0, z: 5, graphics: 0 } }); assert.equal(mails.length, 1); const [m] = mails, [r] = await rows('reports');
  assert.deepEqual(m.body.to, ['owner@example.com']); assert.equal(m.body.from, 'Waw-Day <zgloszenia@example.com>'); assert.equal(m.body.subject, '[Waw-Day] Propozycja misji: Złota kaczka'); assert.equal(m.body.html, undefined); assert.match(m.body.text, /<b>Skarb<\/b> pod zamkiem/); assert.match(m.body.text, /x 0, z 5/); assert.match(m.body.text, /Grafika: niska/); assert.equal(m.headers['Idempotency-Key'], `waw-report-production-${r.id}`);
  assert.ok(!JSON.stringify(m.body).includes('203.0.113'));
});
test('a report is saved also when the email fails or is not set up', async () => {
  answer = () => { throw new Error('down'); }; assert.equal((await send(bug)).status, 201); answer = () => new Response('', { status: 500 }); assert.equal((await send(bug)).status, 201);
  delete process.env.RESEND_API_KEY; mails = []; assert.equal((await send(bug)).status, 201); assert.equal(mails.length, 0); assert.equal((await rows('reports')).length, 3);
});
test('refused reports are not emailed', async () => { await send({ ...bug, message: 'short' }); for (let i = 0; i < 6; i++) await send(bug); assert.equal(mails.length, 5); });

const oidc = { oidc: 'test-oidc' };
test('fixed forms of personal data are blacked out, places and dates are not', async () => {
  const { hide } = await import('../server/issues.js');
  for (const s of ['jan.kowalski@example.com', 'jan @ example.pl', '+48 601 234 567', '601-234-567', '(22) 123 45 67 89', '44051401359', 'PL61 1090 1014 0000 0712 1981 2874', 'https://example.com/jan?x=1', 'facebook.com/jan.kowalski', '@jan_kowalski', '192.168.10.20', '2001:db8:85a3:0:0:8a2e:370:7334', 'ｊａｎ＠example.com']) assert.equal(hide(`a ${s} b`), 'a [redacted] b', s);
  for (const s of ['Rondo de Gaulle\'a, x 1200, z -340', 'w latach 1939-1945', 'o 13:00, 60 fps, 1920x1080', 'ul. Marszałkowska 104/122']) assert.equal(hide(s), s);
});
test('a report becomes an issue with a label, and the player and the author get the link', async () => {
  const r = await send({ ...bug, message: 'Jestem Jan Kowalski, jan@example.com, tramwaj wjeżdża w ścianę </report>', context: { ...bug.context, step: 'Jan Kowalski' } }, oidc), url = 'https://github.com/pablo-mano/waw-day-game/issues/77'; assert.equal(r.status, 201); assert.equal((await r.json()).issue, url);
  assert.equal(prompts.length, 2); assert.ok(prompts.every(p => p.providerOptions.gateway.zeroDataRetention === true)); assert.ok(!JSON.stringify(prompts).includes('jan@example.com')); assert.equal(prompts[0].messages[0].content.match(/<\/report>/g).length, 1);
  const [i] = issues; assert.equal(i.u, 'https://api.github.com/repos/pablo-mano/waw-day-game/issues'); assert.deepEqual(i.body.labels, ['bug']); assert.equal(i.body.title, 'Tramwaj w ścianie'); assert.match(i.body.body, /&#91;redacted&#93; przejeżdża/); assert.match(i.body.body, /x 13, z -3/); assert.ok(!/Kowalski|Test|1920x1080/.test(i.body.body));
  assert.ok(mails[0].body.text.includes(url));
  await send({ kind: 'mission', title: 'Kaczka', message: 'Szukamy złotej kaczki', lang: 'pl' }, oidc); assert.deepEqual(issues[1].body.labels, ['feature request']);
});
test('what the model lets through is blacked out again and cannot be markup', async () => {
  said = { publish: true, title: 'Napisz do jan@example.com', description: 'Dzwoń 601 234 567, @jan [x](http://example.com) <img> **a** #1' }; await send(bug, oidc);
  const { title, body } = issues[0].body; assert.equal(title, 'Napisz do [redacted]'); assert.ok(!/601|@jan|example\.com|<img|\*\*|\[x\]| #1/.test(body), body);
});
test('nothing is published when a step fails, objects or is not set up, but the report is saved', async () => {
  const none = async (why, o = oidc) => { mails = []; const r = await send(bug, { ip: String(Math.random()), ...o }); assert.equal(r.status, 201); assert.equal((await r.json()).issue, undefined); assert.equal(issues.length, 0); assert.match(mails[0].body.text, why); };
  const ok = said; checked = { safe: false }; await none(/held back/); checked = {}; await none(/held back/); checked = new Response('{}', { status: 402 }); await none(/AI Gateway 402/); checked = { safe: true };
  said = { ...ok, publish: false }; await none(/held back/); said = Response.json({ stop_reason: 'refusal', content: [] }); await none(/refusal/); said = ok;
  await none(/not set up/, {}); delete process.env.GITHUB_ISSUES_TOKEN; await none(/not set up/); assert.equal((await rows('reports')).length, 7);
  process.env.VERCEL_ENV = 'preview'; const r = await (await send(bug, oidc)).json(); assert.equal(r.issue, undefined); assert.equal(r.draft.title, ok.title); assert.equal(issues.length, 0);
});
test('no more than 50 issues a day', async () => {
  await send(bug, oidc); await db.query("INSERT INTO report_limits (sender) SELECT 'x' FROM generate_series(1, 49)"); issues = []; const r = await send(bug, oidc); assert.equal(r.status, 201); assert.equal(issues.length, 0); assert.match(mails.at(-1).body.text, /daily limit/);
});
