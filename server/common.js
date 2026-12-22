// What the functions in api/ share: the database connection and the checks on what comes in.
import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';

let pool;
export function db() {
  if (!pool) {
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 });
    pool.on('error', e => console.error('idle database connection', e.code));
    attachDatabasePool(pool);
  }
  return pool;
}
// all or nothing; a connection that cannot be rolled back is thrown away
export async function transaction(work) {
  const c = await db().connect(); let bad;
  try { await c.query('BEGIN'); const r = await work(c); await c.query('COMMIT'); return r; }
  catch (e) { await c.query('ROLLBACK').catch(r => { bad = r; }); throw e; } finally { c.release(bad); }
}
export function sameSite(request) {
  const origin = request.headers.get('origin');
  try { return new URL(origin).host === request.headers.get('host'); } catch { return false; }
}
export async function readBody(request, max) {
  if (Number(request.headers.get('content-length')) > max) return null;
  const parts = []; let n = 0;
  for await (const part of request.body ?? []) { n += part.length; if (n > max) return null; parts.push(part); }
  return Buffer.concat(parts).toString('utf8');
}
