// The author's page for telling a player that their report is implemented. The link to it, with a secret code, comes in the email about the report.
// Opening the link only shows the page, because mail programs open links by themselves; the button sends.
import { readBody, sameSite, transaction } from '../server/common.js';
import { FORGET, UUID, send } from '../server/mail.js';

const GAME = 'https://day-in-warsaw.app', MAX_NOTE = 1000;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const page = (status, body) => new Response(`<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>Waw-Day: zgłoszenie wdrożone</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><style>body{margin:0;background:#0a2b5e;color:#fff;font:500 18px/1.5 "Segoe UI",sans-serif}main{max-width:60ch;margin:0 auto;padding:36px 22px}h1{font-size:28px;line-height:1.2;margin:0 0 12px}blockquote{margin:16px 0;padding:12px 16px;background:#0006;border-radius:6px;white-space:pre-wrap;overflow-wrap:anywhere}label{display:block;font-weight:600}textarea{display:block;box-sizing:border-box;width:100%;margin:6px 0 16px;padding:10px;font:inherit;border:0;border-radius:6px}button{font:inherit;font-weight:700;color:#fff;background:#d42027;border:0;border-radius:6px;padding:11px 22px;cursor:pointer}</style></head><body><main>${body}</main></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin', 'X-Robots-Tag': 'noindex', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" } });
const gone = () => page(404, '<h1>Nie ma już komu wysłać wiadomości</h1><p>Wiadomość została już wysłana, gracz wycofał zgodę albo minął rok od zgłoszenia. Adres został usunięty.</p>');
const down = e => { console.error('implemented', e.code || e.name); return page(503, '<h1>Baza danych nie odpowiada</h1><p>Spróbuj ponownie za chwilę.</p>'); };
const find = async (c, t) => { await c.query(FORGET); return (await c.query('SELECT f.report_id AS id, f.email, r.env, r.title, r.message, r.lang, r.kind FROM report_followups f JOIN reports r ON r.id = f.report_id WHERE f.done = $1 FOR UPDATE OF f', [t])).rows[0]; };
const form = (t, r, note = '', error = '') => page(error ? 502 : 200, `<h1>${r.kind === 'mission' ? 'Propozycja misji' : 'Błąd'} nr ${r.id}</h1>${error && `<p role="alert"><b>${error}</b></p>`}<blockquote>${esc([r.title, r.message].filter(Boolean).join('\n\n'))}</blockquote><p>Gracz dostanie jedną wiadomość ${r.lang === 'pl' ? 'po polsku' : 'po angielsku'}, że to już jest w grze. Potem jego adres zniknie z bazy.</p><form method="post" action="/api/implemented"><input type="hidden" name="t" value="${esc(t)}"><label>Dopisek od ciebie (niekonieczny)<textarea name="note" rows="4" maxlength="${MAX_NOTE}">${esc(note)}</textarea></label><button>Wdrożone, wyślij wiadomość</button></form>`);

function letter({ lang, kind, title, message }, note) {
  const pl = lang === 'pl', chars = [...message], quote = title || chars.slice(0, 200).join('') + (chars.length > 200 ? '…' : ''), mission = kind === 'mission';
  return pl ? { subject: mission ? 'Twoja misja jest już w Waw-Day' : 'Zgłoszony przez ciebie błąd w Waw-Day jest naprawiony', text: ['Cześć!', mission ? 'Misja, którą proponujesz w swoim zgłoszeniu, jest już w grze:' : 'Błąd z twojego zgłoszenia jest już naprawiony:', `„${quote}”`, note, `Sprawdź: ${GAME}`, 'Dziękuję za pomoc!\nPaweł Manowiecki, autor Waw-Day', '--\nPiszę, bo przy zgłoszeniu w grze podano ten adres i zgodę na taką wiadomość. To jedyna wiadomość w tej sprawie, a adres usuwamy z bazy po jej wysłaniu.'] }
    : { subject: mission ? 'Your mission is now in Waw-Day' : 'The bug you reported in Waw-Day is fixed', text: ['Hello!', mission ? 'The mission you suggested is now in the game:' : 'The bug you reported is now fixed:', `“${quote}”`, note, `See for yourself: ${GAME}`, 'Thank you for your help!\nPaweł Manowiecki, author of Waw-Day', '--\nYou get this because this address was left with a report in the game, with consent to this message. It is the only one about this report, and the address is deleted from our database once it is sent.'] };
}

export async function GET(request) {
  const t = new URL(request.url, GAME).searchParams.get('t') || ''; if (!UUID.test(t)) return gone();
  try { const r = await transaction(c => find(c, t)); return r ? form(t, r) : gone(); } catch (e) { return e.code === '42P01' ? gone() : down(e); }
}
export async function POST(request) {
  if (!sameSite(request)) return page(403, '<h1>Otwórz link z wiadomości jeszcze raz</h1>');
  const body = await readBody(request, 16384), data = new URLSearchParams(body || ''), t = data.get('t') || ''; if (!UUID.test(t)) return gone();
  const note = (data.get('note') || '').replace(/\r\n?/g, '\n').trim().slice(0, MAX_NOTE);
  try {
    return await transaction(async c => { // the row stays locked while the email goes out, so a second click waits and then finds nothing
      const r = await find(c, t); if (!r) return gone();
      const { subject, text } = letter(r, note), failed = await send({ to: r.email, subject, text: text.filter(Boolean).join('\n\n'), key: `waw-implemented-${r.env}-${r.id}` });
      if (failed) { console.error('report', r.id, 'player not told', failed); return form(t, r, note, 'Wiadomość nie wyszła. Spróbuj ponownie za chwilę.'); }
      await c.query("UPDATE reports SET status = 'implemented' WHERE id = $1", [r.id]); await c.query('DELETE FROM report_followups WHERE report_id = $1', [r.id]);
      return page(200, '<h1>Wysłane</h1><p>Gracz już wie, a jego adres zniknął z bazy.</p>');
    });
  } catch (e) { return e.code === '42P01' ? gone() : down(e); }
}
