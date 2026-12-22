// Signing in with a Google account, and out again. GOOGLE_CLIENT_ID is public; no Google secret is needed.
import { createRemoteJWKSet, errors, jwtVerify } from 'jose';
import { readBody, sameSite } from '../server/common.js';
import { cookie, json, load, signIn, signOut } from '../server/players.js';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs')); // Google's public keys, kept between calls
const ready = () => process.env.GOOGLE_CLIENT_ID && process.env.DATABASE_URL;

export const GET = () => json(200, { client: ready() ? process.env.GOOGLE_CLIENT_ID : null }); // what the Google button needs

export async function POST(request) {
  if (!sameSite(request)) return json(403, { error: 'origin' });
  if (!ready()) return json(503, { error: 'unavailable' });
  let credential; try { credential = JSON.parse(await readBody(request, 8192)).credential; } catch { } if (typeof credential !== 'string') return json(400, { error: 'invalid' });
  try {
    const { payload } = await jwtVerify(credential, keys, { audience: process.env.GOOGLE_CLIENT_ID, issuer: ['https://accounts.google.com', 'accounts.google.com'], algorithms: ['RS256'], requiredClaims: ['sub', 'exp'] });
    const { id, token } = await signIn(payload.sub), name = payload.given_name || payload.name; // the name goes back to the browser and is not saved here
    return json(200, { player: id, name: typeof name === 'string' ? name.slice(0, 40) : '', ...await load(id) }, cookie(token));
  } catch (e) {
    if (e instanceof errors.JOSEError && !(e instanceof errors.JWKSTimeout)) return json(401, { error: 'token' });
    console.error('not signed in', e.code || e.name); return json(503, { error: 'unavailable' });
  }
}
export async function DELETE(request) {
  if (!sameSite(request)) return json(403, { error: 'origin' });
  try { await signOut(request); return json(200, { ok: true }, cookie('')); } catch (e) { console.error('not signed out', e.code || e.name); return json(503, { error: 'unavailable' }); }
}
