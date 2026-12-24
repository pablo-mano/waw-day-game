// Sending email through Resend, and the addresses players leave with their reports.
export const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const FORGET = "DELETE FROM report_followups WHERE consent_at < now() - interval '1 year'"; // nobody's address is kept longer, whatever happened to the report
// one plain address: no names, lists or line breaks, so it cannot become more than one recipient
export const isAddress = s => s.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(s);

// plain text only. Returns '' when it was sent, otherwise why not; key stops the same email from going out twice
export async function send({ to, subject, text, key }) {
  const { RESEND_API_KEY: secret, RESEND_EMAIL_DOMAIN: domain } = process.env; if (!secret || !domain) return 'not set up';
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: JSON.stringify({ from: `Waw-Day <zgloszenia@${domain}>`, to: [to], subject, text }) });
    return r.ok ? '' : String(r.status);
  } catch (e) { return e.name; }
}
