// Players who signed in with Google, and their saved games. No name, email or picture is kept, only the number Google gives the account.
import { createHash, randomBytes } from 'node:crypto';
import { db, transaction } from './common.js';

const COOKIE = '__Host-waw', DAYS = 180, DEVICES = 10; // how long a sign-in lasts, and how many devices can be signed in at once
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS players (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    env text NOT NULL,
    google_sub text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (env, google_sub)
  );
  CREATE TABLE IF NOT EXISTS player_sessions (
    token_hash text PRIMARY KEY,
    player_id uuid NOT NULL REFERENCES players ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
  );
  CREATE INDEX IF NOT EXISTS player_sessions_player ON player_sessions (player_id);
  CREATE TABLE IF NOT EXISTS player_saves (
    player_id uuid PRIMARY KEY REFERENCES players ON DELETE CASCADE,
    rev integer NOT NULL DEFAULT 1,
    updated_at timestamptz NOT NULL DEFAULT now(),
    data jsonb NOT NULL
  );`;
const env = () => process.env.VERCEL_ENV || 'development', hash = token => createHash('sha256').update(token).digest('base64url');

export const json = (status, body, cookie) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) } });
export const cookie = token => `${COOKIE}=${token}; Path=/; Max-Age=${token ? DAYS * 86400 : 0}; HttpOnly; Secure; SameSite=Lax`;
export const token = request => (request.headers.get('cookie') || '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';

export async function signIn(sub) {
  const work = async c => {
    const { rows: [{ id }] } = await c.query('INSERT INTO players (env, google_sub) VALUES ($1, $2) ON CONFLICT (env, google_sub) DO UPDATE SET env = EXCLUDED.env RETURNING id', [env(), sub]), t = randomBytes(32).toString('base64url');
    await c.query('DELETE FROM player_sessions WHERE expires_at < now() OR token_hash IN (SELECT token_hash FROM player_sessions WHERE player_id = $1 ORDER BY expires_at DESC OFFSET $2)', [id, DEVICES - 1]);
    await c.query("INSERT INTO player_sessions (token_hash, player_id, expires_at) VALUES ($1, $2, now() + $3 * interval '1 day')", [hash(t), id, DAYS]);
    return { id, token: t };
  };
  try { return await transaction(work); } catch (e) { if (e.code !== '42P01') throw e; } // 42P01: the tables are not there yet
  await transaction(async c => { await c.query("SELECT pg_advisory_xact_lock(hashtext('waw-players'))"); await c.query(SCHEMA); });
  return transaction(work);
}
export async function player(request) { // the id of whoever is signed in, or null
  const t = token(request); if (!t) return null;
  try { const { rows } = await db().query('SELECT p.id FROM player_sessions s JOIN players p ON p.id = s.player_id WHERE s.token_hash = $1 AND s.expires_at > now() AND p.env = $2', [hash(t), env()]); return rows[0]?.id ?? null; }
  catch (e) { if (e.code === '42P01') return null; throw e; }
}
export const signOut = async request => { const t = token(request); if (t) await db().query('DELETE FROM player_sessions WHERE token_hash = $1', [hash(t)]).catch(e => { if (e.code !== '42P01') throw e; }); };
export const remove = id => db().query('DELETE FROM players WHERE id = $1', [id]); // sessions and the save go with it

export async function load(id) {
  const { rows: [r] } = await db().query('SELECT rev, updated_at, data FROM player_saves WHERE player_id = $1', [id]);
  return r ? { rev: r.rev, at: r.updated_at, save: r.data } : { rev: 0, save: null };
}
// rev is the version the player started from: when another device has saved since, nothing is written and this returns null
export async function store(id, rev, save) {
  const { rows: [r] } = rev ? await db().query('UPDATE player_saves SET rev = rev + 1, updated_at = now(), data = $3 WHERE player_id = $1 AND rev = $2 RETURNING rev, updated_at', [id, rev, JSON.stringify(save)])
    : await db().query('INSERT INTO player_saves (player_id, data) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING rev, updated_at', [id, JSON.stringify(save)]);
  return r ? { rev: r.rev, at: r.updated_at } : null;
}

const num = (v, max = 1e7) => Number.isFinite(v) && Math.abs(v) <= max, nums = (a, n) => Array.isArray(a) && a.length === n && a.every(v => num(v, 1e5));
const entries = (o, max) => o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o).slice(0, max) : [];
const ids = a => Array.isArray(a) ? [...new Set(a)].filter(v => typeof v === 'string' && /^[a-z0-9]{1,24}$/.test(v)).slice(0, 50) : []; // short names, such as those of the clocks
export function clean(s) { // only what is listed here gets saved; null when it is not a save at all
  if (!s || typeof s !== 'object' || s.v !== 1) return null;
  const out = { v: 1, story: null, coffee: s.coffee ? 1 : 0, ch: {} }, t = s.story;
  if (t) {
    if (typeof t !== 'object' || typeof t.step !== 'string' || !/^[a-z0-9]{1,24}$/.test(t.step)) return null;
    out.story = { step: t.step, pages: Array.isArray(t.pages) ? [...new Set(t.pages)].filter(n => Number.isInteger(n) && n >= 0 && n < 50).slice(0, 50) : [], scoot: Object.fromEntries(entries(t.scoot, 600).filter(([k, v]) => /^\d{1,4}$/.test(k) && nums(v, 4))) };
    if (nums(t.at, 4)) out.story.at = t.at; if (Number.isInteger(t.bowls) && t.bowls > 0 && t.bowls < 10) out.story.bowls = t.bowls;
    if (Number.isInteger(t.who) && t.who >= 0 && t.who < 20) out.story.who = t.who; const dials = ids(t.dials); if (dials.length) out.story.dials = dials;
  }
  const clocks = ids(s.clocks); if (clocks.length) out.clocks = clocks;
  for (const [id, c] of entries(s.ch, 100)) if (/^[a-z0-9]{1,24}$/.test(id) && c && typeof c === 'object') out.ch[id] = Object.fromEntries(entries(c, 12).filter(([k, v]) => /^[a-z]{1,12}$/.test(k) && (typeof v === 'boolean' || (num(v) && (k !== 'stars' || (Number.isInteger(v) && v >= 0 && v <= 3))))));
  return out;
}
