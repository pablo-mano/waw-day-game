// Places where the city lies on two levels: a road in a cutting with walls (the ground itself is lower there) and covered ways
// under the streets (a tunnel, a passage with escalators), which one can only be in when already at their height.
import { WZ } from './landmarks/wz.js';

const EPS = 1e-6;
// what of a convex piece lies left of the line a-b (sign 1) or right of it (sign -1); points are [x, z]
function side(poly, a, b, sign) {
  const f = p => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * sign, out = [];
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], u = f(p), v = f(q); if (u >= 0) out.push(p); if ((u > 0 && v < 0) || (u < 0 && v > 0)) { const t = u / (u - v); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
  return out;
}
const area = r => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
export const left = r => area(r) > 0 ? r : [...r].reverse();
export const clip = (poly, by) => by.reduce((p, a, i) => p.length < 3 ? [] : side(p, a, by[(i + 1) % by.length], 1), poly);
function minus(poly, by) { const out = []; let rest = poly; by.forEach((a, i) => { if (rest.length < 3) return; const b = by[(i + 1) % by.length], o = side(rest, a, b, -1); if (o.length > 2 && Math.abs(area(o)) > 1e-3) out.push(o); rest = side(rest, a, b, 1); }); return out; }

export class Ways {
  constructor(world) {
    this.w = world; this.pits = []; this.gaps = []; this.list = []; this.rooms = []; this.box = null;
    this.wz = new WZ(world, this);
  }
  // a piece of lowered ground: three or four corners [x, z, y]
  pit(q) { const r = q.map(p => [p[0], p[1]]); if (area(r) < 0) q = [...q].reverse(); const o = { r: left(r), tri: q.length > 3 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [q], box: bounds(q) }; this.pits.push(o); this.box = bounds([...q, ...(this.box ? [[this.box[0], this.box[1]], [this.box[2], this.box[3]]] : [])]); return o; }
  // the lowered ground at a spot, or null
  low(x, z) {
    const B = this.box; if (!B || x < B[0] || x > B[2] || z < B[1] || z > B[3]) return null;
    for (const o of this.pits) { const b = o.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
      for (const [a, p, q] of o.tri) { const d = (p[0] - a[0]) * (q[1] - a[1]) - (p[1] - a[1]) * (q[0] - a[0]), u = ((x - a[0]) * (q[1] - a[1]) - (z - a[1]) * (q[0] - a[0])) / d, v = ((p[0] - a[0]) * (z - a[1]) - (p[1] - a[1]) * (x - a[0])) / d; if (u >= -EPS && v >= -EPS && u + v <= 1 + EPS) return a[2] + (p[2] - a[2]) * u + (q[2] - a[2]) * v; } }
    return null;
  }
  // the ground of one 20-metre square, cut to shape: [corners, true when lowered], or null when nothing is cut there
  square(x, z, s) {
    const c = left([[x, z], [x + s, z], [x + s, z + s], [x, z + s]]), hit = l => l.filter(o => o.box[0] < x + s && o.box[2] > x && o.box[1] < z + s && o.box[3] > z), pits = hit(this.pits), gaps = hit(this.gaps); if (!pits.length && !gaps.length) return null;
    let rest = [left([[x, z], [x, z + s], [x + s, z]]), left([[x + s, z], [x, z + s], [x + s, z + s]])]; for (const o of [...pits, ...gaps]) rest = rest.flatMap(p => minus(p, o.r));
    return [...rest.map(p => [p, null]), ...pits.flatMap(o => o.tri.map(t => [clip(left(t.map(p => [p[0], p[1]])), c), t])).filter(q => q[0].length > 2)];
  }
  // the edges where the lowered ground meets the rest: [x, z, bottom, top] at both ends. Whatever is `made` elsewhere is left out
  edges(made) {
    const out = []; for (const o of this.pits) o.r.forEach((a, i) => {
      const b = o.r[(i + 1) % o.r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 4)), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; if (made(a, b)) return;
      for (let k = 0; k < n; k++) { const P = t => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, z, this.low(x - uz * .05, z + ux * .05) ?? this.w.land(x, z), this.w.land(x + uz * .06, z - ux * .06)]; }, at = (t, s) => { const h = P(s), e = P(t); return [e[0], e[1], h[2], h[3]]; }, e = Math.min(.3, .15 * n / L), p = at(k / n, (k + e) / n), q = at((k + 1) / n, (k + 1 - e) / n); if (Math.max(p[3] - p[2], q[3] - q[2]) > .02) out.push({ p, q, n: [uz, -ux] }); }
    }); return out;
  }
  // a covered way along a line of [x, z, floor]; w: half its width, h: its height
  way(o) { let s = 0; o.at = o.p.map((p, i) => i ? s += Math.hypot(p[0] - o.p[i - 1][0], p[1] - o.p[i - 1][1]) : 0); o.len = s; const b = bounds(o.p), m = o.w + 2; o.box = [b[0] - m, b[1] - m, b[2] + m, b[3] + m]; this.list.push(o); return o; }
  // which covered way somebody at this height is in; s: metres along it, t: metres to the side
  find(x, z, y) {
    if (!(y > -1e8)) return null;
    for (const o of this.list) {
      const b = o.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; let best = null;
      for (let i = 0; i + 1 < o.p.length; i++) { const p = o.p[i], q = o.p[i + 1], L = o.at[i + 1] - o.at[i], ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, a = (x - p[0]) * ux + (z - p[1]) * uz, t = (x - p[0]) * -uz + (z - p[1]) * ux, c = Math.max(i ? 0 : -o.end, Math.min(L + (i + 2 === o.p.length ? o.end : 0), a)), d = Math.hypot(a - c, t); if (!best || d < best.d) best = { d, i, t, s: o.at[i] + c, off: Math.abs(a - c), k: c / L, ux, uz, o }; }
      if (best.off > .5 || Math.abs(best.t) > o.w) continue; const k = Math.max(0, Math.min(1, best.k)), f = o.p[best.i][2] + (o.p[best.i + 1][2] - o.p[best.i][2]) * k; best.floor = f; best.roof = o.roof?.(best.s, f) ?? f + o.h; if (y > f - 1.6 && y < best.roof) return best;
    }
    return null;
  }
  // keeps somebody between the walls of the way they are in; false when they are in none
  keep(p, rad) {
    const q = this.find(p.x, p.z, p.y); if (!q || q.s <= 0 || q.s >= q.o.len) return false; const lane = q.o.lane?.(q), m = lane ? Math.max(.05, lane.half - .28) : q.o.w - rad, c = lane ? lane.t : 0, t = Math.max(c - m, Math.min(c + m, q.t)), d = t - q.t; p.x -= q.uz * d; p.z += q.ux * d; return true;
  }
  // an escalator takes along whoever stands on it
  carry(p, dt) { const q = this.find(p.x, p.z, p.y), l = q && q.o.lane?.(q); if (!l || !l.v) return; p.x += q.ux * l.v * dt; p.z += q.uz * l.v * dt; }
  // is this point behind a wall, seen by somebody at height y0; null when that is for the city to say
  shut(x, y, z, y0) {
    const q = this.find(x, z, y); if (q) return y > q.roof - .2 || y < q.floor + .2 || Math.abs(q.t) > q.o.w - .15;
    return this.rooms.some(r => y > r.y + r.h - .2 && y0 < r.y + r.h && y0 > r.y - 1 && Math.hypot(x - r.x, z - r.z) < r.d && inRing(r.r, x, z)) || null;
  }
  tick(t) { this.wz.tick(t); }
}
const bounds = l => l.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
export function inRing(r, x, z) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }
