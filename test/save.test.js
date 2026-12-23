// Needs an empty Postgres: TEST_DATABASE_URL=postgres://… npm test. It drops and recreates the player tables there. Google is played by a key made here.
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { SignJWT, exportJWK, generateKeyPair } from 'jose';
import { Saves, merge, mergeChallenges } from '../public/save.js';

const url = process.env.TEST_DATABASE_URL; if (!url) throw new Error('Set TEST_DATABASE_URL to an empty test database');
Object.assign(process.env, { DATABASE_URL: url, GOOGLE_CLIENT_ID: 'game.apps.googleusercontent.com', VERCEL_ENV: 'production' });
const session = await import('../api/session.js'), saves = await import('../api/save.js'), db = new pg.Client({ connectionString: url });
const { privateKey, publicKey } = await generateKeyPair('RS256'), other = await generateKeyPair('RS256');
globalThis.fetch = async () => Response.json({ keys: [{ ...await exportJWK(publicKey), kid: 'k', alg: 'RS256', use: 'sig' }] });
const credential = (sub, { aud = process.env.GOOGLE_CLIENT_ID, iss = 'https://accounts.google.com', exp = '1h', key = privateKey } = {}) => new SignJWT({ sub, email: 'player@example.com', given_name: 'Ola', name: 'Ola Nowak' }).setProtectedHeader({ alg: 'RS256', kid: 'k' }).setAudience(aud).setIssuer(iss).setIssuedAt().setExpirationTime(exp).sign(key);
const call = async (fn, method, body, { cookie = '', origin = 'https://game.test' } = {}) => { const r = await fn(new Request('https://game.test/api', { method, headers: { host: 'game.test', cookie, 'content-type': 'application/json', ...(origin ? { origin } : {}) }, ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }) })); return { status: r.status, set: r.headers.get('set-cookie'), data: await r.json() }; };
const login = async sub => { const r = await call(session.POST, 'POST', { credential: await credential(sub) }); return { ...r, cookie: r.set?.split(';')[0] }; };
const game = (step, more = {}) => ({ v: 1, story: { step, pages: [], scoot: {}, ...more }, coffee: 0, ch: {} });
const TABLES = 'player_saves, player_sessions, players';

before(async () => { await db.connect(); await db.query(`DROP TABLE IF EXISTS ${TABLES}`); });
beforeEach(async () => { process.env.VERCEL_ENV = 'production'; await db.query(`DO $$ BEGIN IF to_regclass('players') IS NOT NULL THEN TRUNCATE ${TABLES}; END IF; END $$`); });
after(() => db.end());

test('parallel first sign-ins create the tables, and one account is one player', async () => {
  const r = await Promise.all([login('1'), login('1'), login('2')]); assert.deepEqual(r.map(x => x.status), [200, 200, 200]); assert.equal(r[0].data.player, r[1].data.player); assert.notEqual(r[0].data.player, r[2].data.player);
  assert.match(r[0].set, /^__Host-waw=.{43}; Path=\/; Max-Age=\d+; HttpOnly; Secure; SameSite=Lax$/); assert.equal(r[0].data.name, 'Ola'); assert.equal(r[0].data.rev, 0);
});
test('no name, email or session key is stored', async () => {
  const r = await login('1'), all = JSON.stringify([(await db.query('SELECT * FROM players')).rows, (await db.query('SELECT * FROM player_sessions')).rows]); for (const x of ['Ola', 'example.com', r.cookie.split('=')[1]]) assert.ok(!all.includes(x));
});
test('false confirmations are refused', async () => {
  for (const c of [await credential('1', { aud: 'someone-else' }), await credential('1', { iss: 'https://evil.test' }), await credential('1', { exp: 1 }), await credential('1', { key: other.privateKey }), 'nonsense']) assert.equal((await call(session.POST, 'POST', { credential: c })).status, 401);
  for (const b of ['{', 'null', {}, { credential: 5 }]) assert.equal((await call(session.POST, 'POST', b)).status, 400); assert.equal((await call(session.POST, 'POST', { credential: await credential('1') }, { origin: 'https://evil.test' })).status, 403);
});
test('a save comes back as it was, on another device too', async () => {
  const a = await login('1'), save = { ...game('pages', { pages: [0, 2], scoot: { 12: [1.5, -2, .3, 30.1] }, at: [10.25, -3, 31, 1.2], bowls: 3, who: 4, dials: ['zamek'] }), clocks: ['zamek', 'lew'], coffee: 1, ch: { duck: { stars: 3, done: true, rich: true }, race: { stars: 1, done: true, time: 88 } } };
  assert.equal((await call(saves.PUT, 'PUT', { player: a.data.player, rev: 0, save }, a)).data.rev, 1); const b = await login('1'); assert.equal(b.data.rev, 1); assert.deepEqual(b.data.save, save); assert.deepEqual((await call(saves.GET, 'GET', undefined, a)).data.save, save);
  assert.equal((await login('2')).data.save, null);
});
test('a device that is behind cannot overwrite a newer save', async () => {
  const a = await login('1'), b = await login('1'), player = a.data.player; await call(saves.PUT, 'PUT', { player, rev: 0, save: game('keys') }, a);
  const r = await Promise.all([a, b].map((d, i) => call(saves.PUT, 'PUT', { player, rev: 1, save: game(['bar', 'note'][i]) }, d))); assert.deepEqual(r.map(x => x.status).sort(), [200, 409]);
  const lost = r.find(x => x.status === 409); assert.equal(lost.data.rev, 2); assert.equal(lost.data.save.story.step, r[0].status === 200 ? 'bar' : 'note'); assert.equal((await call(saves.PUT, 'PUT', { player, rev: 0, save: game('keys') }, b)).status, 409);
});
test('only the signed-in player, from this site, reaches a save', async () => {
  const a = await login('1'), b = await login('2'), body = { player: a.data.player, rev: 0, save: game('keys') };
  assert.equal((await call(saves.PUT, 'PUT', body)).status, 401); assert.equal((await call(saves.PUT, 'PUT', body, b)).status, 401); assert.equal((await call(saves.GET, 'GET', undefined, { cookie: '__Host-waw=made-up' })).status, 401); assert.equal((await call(saves.PUT, 'PUT', body, { ...a, origin: 'https://evil.test' })).status, 403);
  process.env.VERCEL_ENV = 'preview'; assert.equal((await call(saves.GET, 'GET', undefined, a)).status, 401);
});
test('signing out ends that device only; an old sign-in ends by itself', async () => {
  const a = await login('1'), b = await login('1'); assert.match((await call(session.DELETE, 'DELETE', undefined, a)).set, /Max-Age=0/); assert.equal((await call(saves.GET, 'GET', undefined, a)).status, 401); assert.equal((await call(saves.GET, 'GET', undefined, b)).status, 200);
  await db.query("UPDATE player_sessions SET expires_at = now() - interval '1 minute'"); assert.equal((await call(saves.GET, 'GET', undefined, b)).status, 401);
});
test('deleting the account leaves nothing behind', async () => {
  const a = await login('1'); await call(saves.PUT, 'PUT', { player: a.data.player, rev: 0, save: game('keys') }, a); assert.equal((await call(saves.DELETE, 'DELETE', undefined, a)).status, 200);
  for (const t of TABLES.split(', ')) assert.equal((await db.query(`SELECT * FROM ${t}`)).rowCount, 0); assert.equal((await call(saves.GET, 'GET', undefined, a)).status, 401);
});
test('what is not part of a save is dropped or refused', async () => {
  const a = await login('1'), put = save => call(saves.PUT, 'PUT', { player: a.data.player, rev: 0, save }, a); for (const s of [null, {}, { v: 2 }, game('<b>'), { v: 1, story: 'x' }]) assert.equal((await put(s)).status, 400); assert.equal((await put({ ...game('keys'), junk: 'x'.repeat(70000) })).status, 413);
  await put({ ...game('keys', { pages: [1, 1, 'x', -1], scoot: { 1: [1, 2], a: [1, 2, 3, 4] }, at: [1, 2, 'x', 0], bowls: 40, junk: 1 }), junk: 1, ch: { duck: { stars: 9, note: '<b>', done: true }, 'a b': {} } }); assert.deepEqual((await call(saves.GET, 'GET', undefined, a)).data.save, { v: 1, story: { step: 'keys', pages: [1], scoot: {} }, coffee: 0, ch: { duck: { done: true } } });
});
test('ten devices stay signed in', async () => { const all = []; for (let i = 0; i < 12; i++) all.push(await login('1')); assert.equal((await db.query('SELECT * FROM player_sessions')).rowCount, 10); assert.equal((await call(saves.GET, 'GET', undefined, all[11])).status, 200); });

test('merging keeps the better result and asks only when the stories differ', () => {
  assert.deepEqual(mergeChallenges({ a: { stars: 1, time: 90, done: true }, b: { stars: 3, done: true } }, { a: { stars: 2, time: 70, done: true }, b: { stars: 3, heart: true, done: true }, c: { stars: 1 } }), { a: { stars: 2, time: 70, done: true }, b: { stars: 3, heart: true, done: true }, c: { stars: 1 } });
  const m = (a, b, playing = false) => { const r = merge(a, b, 'letter', playing); return [r.save.story?.step ?? null, !!r.ask]; }, none = { ...game(''), story: null };
  assert.deepEqual(m(game('bar'), none), ['bar', false]); assert.deepEqual(m(none, game('bar')), ['bar', false]); assert.deepEqual(m(game('letter'), game('bar')), ['bar', false]); assert.deepEqual(m(game('letter'), game('bar'), true), ['letter', true]); assert.deepEqual(m(game('bar'), game('letter')), ['bar', false]); assert.deepEqual(m(game('bar'), game('free')), ['bar', true]); assert.deepEqual(m(game('bar'), game('bar')), ['bar', false]);
});
test('a story that had ended goes on with the next chapter', () => {
  globalThis.addEventListener ??= () => { }; const kept = new Map(), store = { get: (k, d) => kept.has(k) ? JSON.parse(kept.get(k)) : d, put: (k, v) => kept.set(k, JSON.stringify(v)), drop: k => kept.delete(k), set(k, v) { this.put(k, v); } };
  const s = new Saves({ store, steps: ['letter', 'bar', 'bronka', 'roam'], changed() { }, applied() { }, playing: () => false }); s.push = () => { }; s.meet({ player: 'p', name: 'Ola', rev: 4, at: 0, save: game('free', { bowls: 1 }) }); assert.equal(store.get('step'), 2); assert.equal(s.pack().story.step, 'bronka');
});
