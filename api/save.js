// The saved game of the player who is signed in: read it, replace it, or delete it with the account.
import { readBody, sameSite } from '../server/common.js';
import { clean, cookie, json, load, player, remove, store } from '../server/players.js';

const MAX_BODY = 65536;
const answer = work => async request => {
  if (request.method !== 'GET' && !sameSite(request)) return json(403, { error: 'origin' });
  if (!process.env.DATABASE_URL) return json(503, { error: 'unavailable' });
  try { const id = await player(request); return id ? await work(request, id) : json(401, { error: 'signed out' }); }
  catch (e) { console.error('save', request.method, e.code || e.name); return json(503, { error: 'unavailable' }); }
};

export const GET = answer(async (request, id) => json(200, { player: id, ...await load(id) }));
export const PUT = answer(async (request, id) => {
  const body = await readBody(request, MAX_BODY); if (body === null) return json(413, { error: 'size' });
  let data; try { data = JSON.parse(body); } catch { } const save = clean(data?.save); if (!save || !Number.isInteger(data.rev) || data.rev < 0 || data.rev > 2e9) return json(400, { error: 'invalid' });
  if (data.player !== id) return json(401, { error: 'player' }); // another tab has signed in with another account
  const saved = await store(id, data.rev, save); return saved ? json(200, saved) : json(409, { player: id, ...await load(id) });
});
export const DELETE = answer(async (request, id) => { await remove(id); return json(200, { ok: true }, cookie('')); });
