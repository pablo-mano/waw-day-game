// Needs an empty Postgres: TEST_DATABASE_URL=postgres://… npm test. It drops and recreates the report tables there.
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';

const url = process.env.TEST_DATABASE_URL; if (!url) throw new Error('Set TEST_DATABASE_URL to an empty test database');
process.env.DATABASE_URL = url;
const { POST } = await import('../api/reports.js'), db = new pg.Client({ connectionString: url });
const bug = { kind: 'bug', message: 'The tram drives through a wall', lang: 'pl', context: { step: 'keys', x: 12.7, z: -3, graphics: 1, screen: '1920x1080', browser: 'Test', secret: 'no' } };
const send = (body, { ip = '203.0.113.1', origin = 'https://game.test', type = 'application/json' } = {}) => POST(new Request('https://game.test/api/reports', { method: 'POST', headers: { host: 'game.test', 'content-type': type, 'x-real-ip': ip, ...(origin ? { origin } : {}) }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
let mails = [], answer = () => new Response('{}'); globalThis.fetch = async (u, o) => { mails.push({ u, ...o, body: JSON.parse(o.body) }); return answer(); }; // no real emails from the tests
const rows = async t => (await db.query(`SELECT * FROM ${t}`)).rows;

before(async () => { await db.connect(); await db.query('DROP TABLE IF EXISTS reports, report_limits'); });
beforeEach(async () => { mails = []; answer = () => new Response('{}'); Object.assign(process.env, { RESEND_API_KEY: 'test-key', REPORT_EMAIL_TO: 'owner@example.com', RESEND_EMAIL_DOMAIN: 'example.com', VERCEL_ENV: 'production' }); await db.query('DO $$ BEGIN IF to_regclass(\'reports\') IS NOT NULL THEN TRUNCATE reports, report_limits; END IF; END $$'); });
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
