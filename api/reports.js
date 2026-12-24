// Saves bug reports and mission ideas from the game's menu and sends each one by email. Reading them all happens in the database console.
// A player who agrees to it can leave an address, to be told once when the report is implemented (see implemented.js), and can take it back.
import { createHmac } from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { db, readBody, sameSite, transaction } from '../server/common.js';
import { FORGET, UUID, isAddress, send } from '../server/mail.js';

const CONSENT = '2026-12-24'; // the version of the consent text (repConsent in story.js); change both together
const MAX_BODY = 16384, PER_HOUR = 5, PER_DAY_ALL = 500; // the last one keeps a flood from filling the free database
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS reports (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_at timestamptz NOT NULL DEFAULT now(),
    env text NOT NULL,
    kind text NOT NULL CHECK (kind IN ('bug', 'mission')),
    status text NOT NULL DEFAULT 'new',
    title text CHECK (char_length(title) <= 100),
    message text NOT NULL CHECK (char_length(message) BETWEEN 10 AND 2000),
    lang text NOT NULL CHECK (lang IN ('en', 'pl')),
    context jsonb NOT NULL DEFAULT '{}'
  );
  CREATE INDEX IF NOT EXISTS reports_created_at ON reports (created_at);
  CREATE TABLE IF NOT EXISTS report_limits (sender text NOT NULL, at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE IF NOT EXISTS report_followups (
    report_id bigint PRIMARY KEY REFERENCES reports ON DELETE CASCADE,
    email text NOT NULL,
    consent text NOT NULL,
    consent_at timestamptz NOT NULL DEFAULT now(),
    done uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
    stop uuid NOT NULL UNIQUE DEFAULT gen_random_uuid()
  );`;

const reply = (status, error, more) => Response.json(error ? { error } : { ok: true, ...more }, { status, headers: { 'Cache-Control': 'no-store' } });
// no control characters, apart from line breaks where they are allowed
const clean = (v, lines) => typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(lines ? /[^\P{Cc}\n]/gu : /\p{Cc}+/gu, lines ? '' : ' ').toWellFormed().trim() : '';
const size = s => [...s].length;

// the address is never stored: only a keyed hash of it, which changes every day and is deleted by the first report sent after a day
function sender(request) {
  const ip = request.headers.get('x-real-ip') || 'unknown', day = new Date().toISOString().slice(0, 10);
  return createHmac('sha256', process.env.DATABASE_URL).update(`${day} ${ip}`).digest('base64url').slice(0, 22);
}
function context(c) { // only what is listed here gets saved
  const out = {}, text = (k, max) => { const v = clean(c?.[k]).slice(0, max).toWellFormed(); if (v) out[k] = v; }, num = k => { if (Number.isFinite(c?.[k])) out[k] = Math.round(c[k]); };
  text('step', 40); text('screen', 20); text('browser', 300); num('x'); num('z'); num('graphics'); return out;
}

async function save(report, who) {
  const c = await db().connect(); let bad;
  try {
    await c.query('BEGIN');
    await c.query("SELECT pg_advisory_xact_lock(hashtext('waw-reports'))"); // one at a time, so the limits hold
    await c.query("DELETE FROM report_limits WHERE at < now() - interval '1 day'"); await c.query(FORGET);
    const { rows: [n] } = await c.query("SELECT count(*)::int AS everyone, (count(*) FILTER (WHERE sender = $1 AND at > now() - interval '1 hour'))::int AS mine FROM report_limits", [who]);
    if (n.mine >= PER_HOUR || n.everyone >= PER_DAY_ALL) { await c.query('ROLLBACK'); return null; }
    await c.query('INSERT INTO report_limits (sender) VALUES ($1)', [who]);
    const { rows: [{ id }] } = await c.query('INSERT INTO reports (env, kind, title, message, lang, context) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id', [process.env.VERCEL_ENV || 'development', report.kind, report.title || null, report.message, report.lang, JSON.stringify(report.context)]);
    const { rows: [follow] } = report.email ? await c.query('INSERT INTO report_followups (report_id, email, consent) VALUES ($1, $2, $3) RETURNING done, stop', [id, report.email, CONSENT]) : { rows: [] };
    await c.query('COMMIT'); return { id, ...follow };
  } catch (e) { await c.query('ROLLBACK').catch(r => { bad = r; }); throw e; } finally { c.release(bad); }
}
const createTables = () => transaction(async c => { await c.query("SELECT pg_advisory_xact_lock(hashtext('waw-reports'))"); await c.query(SCHEMA); });

// plain text only, so nothing a player writes can become a link or markup of ours; a report whose email fails is still in the database
async function email({ id, done }, { kind, title, message, lang, context: c }, site) {
  const { REPORT_EMAIL_TO: to, VERCEL_ENV: env = 'development' } = process.env; if (!to) return;
  const first = [...message.replace(/\s+/g, ' ')], what = title || first.slice(0, 60).join('') + (first.length > 60 ? '…' : ''), name = kind === 'mission' ? 'Propozycja misji' : 'Błąd';
  const facts = [['Zadanie', c.step], ['Miejsce na mapie', c.x === undefined || c.z === undefined ? '' : `x ${c.x}, z ${c.z}`], ['Grafika', ['niska', 'średnia', 'wysoka'][c.graphics]], ['Okno', c.screen], ['Przeglądarka', c.browser], ['Język gry', lang]].filter(f => f[1]).map(f => f.join(': '));
  const text = [`${name} nr ${id}${env === 'production' ? '' : ` (${env})`}`, title, message, '--\nTekst powyżej napisał gracz. Uważaj na linki.', facts.join('\n'), done && `Gracz chce wiedzieć, kiedy to wdrożysz. Gdy zmiana będzie już w grze, otwórz ten link i wyślij wiadomość:\n${site}/api/implemented?t=${done}`, 'Wszystkie zgłoszenia: https://vercel.com/pawel-6528s-projects/waw-day/stores (waw-day-reports, Data Editor, tabela reports)'].filter(Boolean).join('\n\n');
  const failed = await send({ to, subject: `[Waw-Day${env === 'production' ? '' : ' ' + env}] ${name}: ${what}`, text, key: `waw-report-${env}-${id}` }); if (failed) console.error('report', id, 'not emailed', failed);
}

export async function POST(request) {
  if (!sameSite(request)) return reply(403, 'origin');
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return reply(415, 'type');
  let data; try { const body = await readBody(request, MAX_BODY); if (body === null) return reply(413, 'size'); data = JSON.parse(body); } catch { return reply(400, 'invalid'); }
  if (!data || typeof data !== 'object') return reply(400, 'invalid');
  if (data.website) return reply(201); // a field people do not see; only bots fill it in
  const { kind } = data, mission = kind === 'mission', message = clean(data.message, true), title = mission ? clean(data.title) : '';
  if (!(mission || kind === 'bug') || size(message) < 10 || size(message) > 2000 || size(title) > 100 || (mission && size(title) < 3)) return reply(400, 'invalid');
  const address = clean(data.email); if (address && (data.consent !== true || !isAddress(address))) return reply(400, 'email'); // no address without consent
  if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is not set'); return reply(503, 'unavailable'); }
  const report = { kind, title, message, lang: data.lang === 'pl' ? 'pl' : 'en', context: context(data.context), email: address }, who = sender(request);
  try {
    let saved; try { saved = await save(report, who); } catch (e) { if (e.code !== '42P01') throw e; await createTables(); saved = await save(report, who); } // 42P01: the tables are not there yet
    if (saved === null) return reply(429, 'limit');
    waitUntil(email(saved, report, new URL(request.headers.get('origin')).origin)); return reply(201, '', saved.stop && { stop: saved.stop }); // the player does not wait for the email
  } catch (e) { console.error('report not saved', e.code || e.name); return reply(503, 'unavailable'); } // the text itself stays out of the logs
}

// takes back the consent: the addresses left with these reports are deleted, the reports stay
export async function DELETE(request) {
  if (!sameSite(request)) return reply(403, 'origin');
  let data; try { data = JSON.parse(await readBody(request, MAX_BODY)); } catch { } const stop = data?.stop;
  if (!Array.isArray(stop) || !stop.length || stop.length > 100 || !stop.every(s => typeof s === 'string' && UUID.test(s))) return reply(400, 'invalid');
  try { await db().query('DELETE FROM report_followups WHERE stop = ANY($1::uuid[])', [stop]); return reply(200); }
  catch (e) { if (e.code === '42P01') return reply(200); console.error('address not deleted', e.code || e.name); return reply(503, 'unavailable'); }
}
