// Saves bug reports and mission ideas from the game's menu and sends each one by email. An anonymous description of it goes to GitHub as an issue, where the player can follow it. Reading them all happens in the database console.
import { createHmac } from 'node:crypto';
import { waitUntil } from '@vercel/functions';
import { db, readBody, sameSite, transaction } from '../server/common.js';
import { publish } from '../server/issues.js';

const MAX_BODY = 16384, PER_HOUR = 5, PER_DAY_ALL = 500, ISSUES_A_DAY = 50; // the last one keeps a flood from filling the free database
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
  CREATE TABLE IF NOT EXISTS report_limits (sender text NOT NULL, at timestamptz NOT NULL DEFAULT now());`;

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
    await c.query("DELETE FROM report_limits WHERE at < now() - interval '1 day'");
    const { rows: [n] } = await c.query("SELECT count(*)::int AS everyone, (count(*) FILTER (WHERE sender = $1 AND at > now() - interval '1 hour'))::int AS mine FROM report_limits", [who]);
    if (n.mine >= PER_HOUR || n.everyone >= PER_DAY_ALL) { await c.query('ROLLBACK'); return null; }
    await c.query('INSERT INTO report_limits (sender) VALUES ($1)', [who]);
    const { rows: [{ id }] } = await c.query('INSERT INTO reports (env, kind, title, message, lang, context) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id', [process.env.VERCEL_ENV || 'development', report.kind, report.title || null, report.message, report.lang, JSON.stringify(report.context)]);
    await c.query('COMMIT'); return { id, today: n.everyone };
  } catch (e) { await c.query('ROLLBACK').catch(r => { bad = r; }); throw e; } finally { c.release(bad); }
}
const createTables = () => transaction(async c => { await c.query("SELECT pg_advisory_xact_lock(hashtext('waw-reports'))"); await c.query(SCHEMA); });

// plain text only, so nothing a player writes can become a link or markup of ours; a report whose email fails is still in the database
async function email(id, issue, { kind, title, message, lang, context: c }) {
  const { RESEND_API_KEY: key, REPORT_EMAIL_TO: to, RESEND_EMAIL_DOMAIN: domain, VERCEL_ENV: env = 'development' } = process.env; if (!key || !to || !domain) return;
  const first = [...message.replace(/\s+/g, ' ')], what = title || first.slice(0, 60).join('') + (first.length > 60 ? '…' : ''), name = kind === 'mission' ? 'Propozycja misji' : 'Błąd';
  const facts = [['Zadanie', c.step], ['Miejsce na mapie', c.x === undefined || c.z === undefined ? '' : `x ${c.x}, z ${c.z}`], ['Grafika', ['niska', 'średnia', 'wysoka'][c.graphics]], ['Okno', c.screen], ['Przeglądarka', c.browser], ['Język gry', lang]].filter(f => f[1]).map(f => f.join(': '));
  const text = [`${name} nr ${id}${env === 'production' ? '' : ` (${env})`}`, title, message, '--\nTekst powyżej napisał gracz. Uważaj na linki.', facts.join('\n'), issue.url ? `Publiczne zgłoszenie na GitHubie, bez danych osobowych: ${issue.url}` : `Bez zgłoszenia na GitHubie (${issue.why}).`, 'Wszystkie zgłoszenia: https://vercel.com/pawel-6528s-projects/waw-day/stores (waw-day-reports, Data Editor, tabela reports)'].filter(Boolean).join('\n\n');
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `waw-report-${env}-${id}` }, body: JSON.stringify({ from: `Waw-Day <zgloszenia@${domain}>`, to: [to], subject: `[Waw-Day${env === 'production' ? '' : ' ' + env}] ${name}: ${what}`, text }) });
    if (!r.ok) console.error('report', id, 'not emailed', r.status);
  } catch (e) { console.error('report', id, 'not emailed', e.name); }
}

export async function POST(request) {
  if (!sameSite(request)) return reply(403, 'origin');
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return reply(415, 'type');
  let data; try { const body = await readBody(request, MAX_BODY); if (body === null) return reply(413, 'size'); data = JSON.parse(body); } catch { return reply(400, 'invalid'); }
  if (!data || typeof data !== 'object') return reply(400, 'invalid');
  if (data.website) return reply(201); // a field people do not see; only bots fill it in
  const { kind } = data, mission = kind === 'mission', message = clean(data.message, true), title = mission ? clean(data.title) : '';
  if (!(mission || kind === 'bug') || size(message) < 10 || size(message) > 2000 || size(title) > 100 || (mission && size(title) < 3)) return reply(400, 'invalid');
  if (!process.env.DATABASE_URL) { console.error('DATABASE_URL is not set'); return reply(503, 'unavailable'); }
  const report = { kind, title, message, lang: data.lang === 'pl' ? 'pl' : 'en', context: context(data.context) }, who = sender(request);
  try {
    let saved; try { saved = await save(report, who); } catch (e) { if (e.code !== '42P01') throw e; await createTables(); saved = await save(report, who); } // 42P01: the tables are not there yet
    if (saved === null) return reply(429, 'limit');
    const issue = saved.today < ISSUES_A_DAY ? await publish(report, saved.id, request.headers.get('x-vercel-oidc-token')) : { why: 'daily limit' }; // the player waits for the link; without an issue the report is still saved
    waitUntil(email(saved.id, issue, report)); return reply(201, '', process.env.VERCEL_ENV === 'preview' ? issue : { issue: issue.url }); // but not for the email
  } catch (e) { console.error('report not saved', e.code || e.name); return reply(503, 'unavailable'); } // the text itself stays out of the logs
}
