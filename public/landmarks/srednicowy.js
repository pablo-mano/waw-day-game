// The cross-city railway from the mouth of its tunnel to the yards in Praga: a cutting, banks and small bridges over the streets of
// Powiśle, the steel bridge over the Vistula, the stop by the stadium, and the trains. It is measured along the line, because the
// line bends: d in metres from the tunnel mouth, growing eastwards, s to the side of the second track (positive is south).
import * as THREE from '../lib/three.module.min.js';
import { Kit } from './kit.js';

const AT = [1500, 0, -400]; // the frame of the drawing
// The height of the rails (d, y) is an estimate. After the last point the line runs on the ground of the yards.
const RAIL = [[-200, 19.2], [0, 19.4], [240, 18.8], [749, 19], [1297, 19.2], [1600, 16.8], [2160, 15.6], [2300, 15.4], [2470, null]], END = 2470, EDGE = 2700;
// The bridge has five spans on the piers of 1931, the longest of 94 m, and is 445 m long; two steel trusses, one for each pair of tracks, with the rails on top
const PIERS = [781, 873.6, 966.9, 1060.6, 1154, 1246.9], DEEP = 7.6, SHORE = [749, 1297];
// bridges over streets: from, to, columns between
const GAPS = [[255.5, 305, 285], [432, 465.5], [639.5, 669], [...SHORE], [1606, 1630], [2117, 2160.5, 2138.5], [2232, 2297, 2264]];
// platforms: from, to, the side facing one track and the side facing the other, both as functions of the offsets of the tracks
const STOPS = [[30, 236, o => o[1] + 1.75, o => o[2] - 1.75], [30, 236, o => o[3] + 1.75, () => 22.4], [1692, 1926, o => o[1] + 1.75, o => o[2] - 1.75]];
const STONE = '#a49a89', PALE = '#bdb4a3', CONCRETE = '#aaa497', GRASS = '#66713f', BALLAST = '#6f675d', STEEL = '#8b9a97', DARK = '#6d7b79', IRON = '#59625f';

const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t)), dm = v => Math.round(v * 10);
const steps = (a, b, l) => { const n = Math.max(1, Math.round((b - a) / l)); return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n]); };
const gap = d => GAPS.find(([a, b]) => d > a && d < b);

class Line {
  constructor(world, data) {
    this.w = world; this.off = data.off; this.from = data.from; this.step = data.step; this.p = []; for (let i = 0; i < data.axis.length; i += 2) this.p.push([data.axis[i] / 10, data.axis[i + 1] / 10]);
    this.n = this.p.map((_, i) => { const a = this.p[Math.max(0, i - 1)], b = this.p[Math.min(this.p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    this.grid = new Map(); this.p.forEach((p, i) => { if (i) world.put(this.grid, p[0] - 75, p[1] - 75, p[0] + 75, p[1] + 75, i - 1); });
  }
  seg(d) { const f = Math.max(0, Math.min(this.p.length - 1.0001, (d - this.from) / this.step)), i = Math.floor(f); return [i, f - i]; }
  at(d, s = 0) { const [i, t] = this.seg(d), g = k => this.p[i][k] + (this.p[i + 1][k] - this.p[i][k]) * t + (this.n[i][k] + (this.n[i + 1][k] - this.n[i][k]) * t) * s; return [g(0), g(1)]; }
  side(d) { const [i, t] = this.seg(d); return [0, 1].map(k => mix(this.n[i][k], this.n[i + 1][k], t)); }
  tracks(d) { const [i, t] = this.seg(d); return this.off.map(o => mix(o[i], o[i + 1], t)); }
  // [d, s] of a point near the line, or null
  local(x, z) {
    let best = null; for (const i of this.grid.get(this.w.key(x, z)) || []) { const p = this.p[i], q = this.p[i + 1], ux = (q[0] - p[0]) / this.step, uz = (q[1] - p[1]) / this.step, L = Math.hypot(ux, uz), a = ((x - p[0]) * ux + (z - p[1]) * uz) / L, c = Math.max(0, Math.min(this.step, a)), px = p[0] + ux * c, pz = p[1] + uz * c, l = Math.hypot(x - px, z - pz); if (!best || l < best[2]) best = [this.from + i * this.step + c, ((x - px) * -uz + (z - pz) * ux) >= 0 ? l : -l, l]; }
    return best;
  }
  height(d) { let i = 1; while (i < RAIL.length - 1 && RAIL[i][0] < d) i++; const [a, p] = RAIL[i - 1], [b, q] = RAIL[i]; return mix(p, q ?? this.w.hill(...this.at(d)) + .12, (d - a) / (b - a)); }
  // the edges of the top of the bank
  rim(d) { const o = this.tracks(d); return [o[0] - 2.8, d > 28 && d < 238 ? 22.8 : o[3] + 2.8]; }
  land(d, s) { return this.w.land(...this.at(d, s)); }
}

export function prepareSrednicowy(world) {
  if (!world.railway) return; const L = world.line = new Line(world, world.railway), ends = [...new Set([0, END, ...GAPS.flatMap(g => [g[0], g[1]])])].sort((a, b) => a - b);
  const pt = (o, i) => L.local(o.p[i] / 10, o.p[i + 1] / 10), within = (d, s, m = 0) => { const [l, r] = L.rim(d); return s > l - m && s < r + m; };
  // ---- small houses of the map where the platforms are, and what is left of the bridge there
  world.buildings = world.buildings.filter(o => { let x = 0, z = 0; const n = o.r.length / 2; for (let i = 0; i < n * 2; i += 2) { x += o.r[i] / n; z += o.r[i + 1] / n; } const q = L.local(x / 10, z / 10); return !(q && q[0] > 5 && q[0] < END && o.h < 9 && within(q[0], q[1], .3)); });
  // ---- how far the foot of the bank may reach on each side before it meets a road or a house
  const N = Math.ceil(END / 10) + 1, room = [new Float32Array(N).fill(60), new Float32Array(N).fill(60)];
  const meet = (x, z, half) => { const q = L.local(x, z); if (!q || q[0] < 0 || q[0] > END || gap(q[0])) return; const [l, r] = L.rim(q[0]), e = q[1] < (l + r) / 2 ? 0 : 1, m = Math.max(0, (e ? q[1] - r : l - q[1]) - half - .6), i = Math.round(q[0] / 10); for (let j = Math.max(0, i - 1); j <= Math.min(N - 1, i + 1); j++) room[e][j] = Math.min(room[e][j], m); };
  const trace = (p, half, close) => { const n = p.length; for (let i = 0; i + (close ? 0 : 2) < n; i += 2) { const ax = p[i] / 10, az = p[i + 1] / 10, bx = p[(i + 2) % n] / 10, bz = p[(i + 3) % n] / 10; if (!L.grid.has(world.key(ax, az)) && !L.grid.has(world.key(bx, bz))) continue; const m = Math.ceil(Math.hypot(bx - ax, bz - az) / 4) || 1; for (let j = 0; j <= m; j++) meet(ax + (bx - ax) * j / m, az + (bz - az) * j / m, half); } };
  // footpaths that would run through the bank end at its edge
  const shut = (x, z) => { const q = L.local(x, z); return q && q[0] > -.5 && q[0] < END - 60 && within(q[0], q[1], .5) && (!gap(q[0]) || PIERS.some(d => Math.abs(q[0] - d) < 3 && q[1] > -12 && q[1] < 17.6)); };
  world.roads = world.roads.flatMap(o => {
    if (o.b || o.u || o.c < 7 || o.c > 15) return [o]; const p = o.p, out = []; let cur = [p[0], p[1]], cut = false; if (!p.some((_, i) => i % 2 === 0 && L.grid.has(world.key(p[i] / 10, p[i + 1] / 10)))) return [o];
    for (let i = 2; i < p.length; i += 2) { const n = Math.ceil(Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) / 5) || 1; let bad = false; for (let j = 0; j <= n && !bad; j++) bad = shut(mix(p[i - 2], p[i], j / n) / 10, mix(p[i - 1], p[i + 1], j / n) / 10); if (bad) { cut = true; if (cur.length > 2) out.push(cur); cur = [p[i], p[i + 1]]; } else cur.push(p[i], p[i + 1]); }
    if (!cut) return [o]; if (cur.length > 2) out.push(cur); return out.map(q => ({ ...o, p: q }));
  });
  const width = [14, 14, 11, 9.5, 8, 6.5, 6, 5.5, 4, 6, 2.4, 1.8, 2.2, 2.4, 3, 3];
  for (const o of world.roads) if (!o.b && !o.u && o.c !== 21) trace(o.p, o.c === 20 ? 1.8 : width[o.c] / 2 + (o.c <= 6 ? 2.6 : 0)); for (const o of world.buildings) trace(o.r, .4, true);
  for (const o of world.bridges) { const p = []; for (let i = 0; i < o.p.length; i += 3) p.push(o.p[i], o.p[i + 2]); trace(p, o.w / 2); }
  // ---- the cutting in front of the tunnel, at the level of the rails
  for (const [a, b] of steps(0, 120, 10)) { const [l, r] = L.rim(a + .01), [m, q] = L.rim(b - .01), deep = [[a, l], [a, r], [b, m], [b, q], [a, (l + r) / 2]].some(([d, s]) => world.hill(...L.at(d, s)) > L.height(d) - .45); if (deep) { world.ways.pit([[a, l], [b, m], [b, q], [a, r]].map(([d, s]) => [...L.at(d, s), L.height(d) - .4])); L.cut = b; } }
  // ---- the outline of the banks: [d, foot, rim, rim, foot] with the slope of each side
  L.bank = []; for (let i = 0; i + 1 < ends.length; i++) { const a = ends[i], b = ends[i + 1]; if (gap((a + b) / 2)) continue; const row = d => { const [l, r] = L.rim(d === a ? d + .01 : d - .01), y = L.height(d) - .4, f = [l, r].map((s, e) => { const k = e ? 1 : -1, [j, t] = [Math.min(N - 2, Math.floor(d / 10)), d / 10 % 1], free = Math.min(room[e][j], room[e][j + (t ? 1 : 0)]); let h = y - world.hill(...L.at(d, s + k * .5)); if (h < .5) return 0; h = y - world.hill(...L.at(d, s + k * Math.min(free, h * 1.5))); const run = Math.min(free, h * 1.5); return run < h * .35 ? 0 : run; }); return { d, y, l, r, f }; }; L.bank.push(steps(a, b, 10).flatMap(([p, q], j) => j ? [row(q)] : [row(p), row(q)])); }
  const box = (q, y0, y1) => world.buildings.push({ r: q.flatMap(([d, s]) => L.at(d, s).map(dm)), h: y1 - y0, y: y0, g: -1, hide: -1 });
  for (const rows of L.bank) for (let i = 0; i + 1 < rows.length; i++) { const p = rows[i], q = rows[i + 1]; if (q.d > END - 60) break; const c = [[p.d, p.l - p.f[0]], [q.d, q.l - q.f[0]], [q.d, q.r + q.f[1]], [p.d, p.r + p.f[1]]], g = c.map(([d, s]) => world.hill(...L.at(d, s))); box(c, Math.min(...g) - 1, Math.max(p.y + 4, ...g.map(h => h + 2.5))); }
  for (const [a, b, m] of GAPS) if (m) for (const s of columns(L, m)) box([[m - .8, s - .8], [m + .8, s - .8], [m + .8, s + .8], [m - .8, s + .8]], L.land(m, s) - 1, L.height(m) - 1.5);
  for (const d of PIERS) if (L.land(d, 0) > -.5) box([[d - 2.6, -11.4], [d + 2.6, -11.4], [d + 2.6, 17], [d - 2.6, 17]], L.land(d, 0) - 2, L.height(d) - 2);
  // ---- trees, lamps and the like where the line now stands
  for (const k in world.pts) { const l = world.pts[k], keep = []; for (let i = 0; i + 1 < l.length; i += 2) { const q = L.local(l[i] / 10, l[i + 1] / 10); if (q && q[0] > 0 && q[0] < END - 60) { const rows = L.bank.find(r => q[0] >= r[0].d && q[0] <= r[r.length - 1].d), o = rows?.find(o => o.d >= q[0]) || { f: [0, 0] }, [a, b] = L.rim(q[0]), m = k === 'tree' ? 2.5 : .5; if (q[1] > a - Math.max(m, o.f[0] + .5) && q[1] < b + Math.max(m, o.f[1] + .5)) continue; } keep.push(l[i], l[i + 1]); } world.pts[k] = keep; }
  // the map in the corner shows the line, the ground does not
  for (const i of [0, 1, 2, 3]) { const p = []; for (let d = 0; d <= 2390; d += 10) p.push(...L.at(d, L.tracks(d)[i]).map(dm)); world.roads.push({ c: 21, b: 1, p }); }
}
const columns = (L, d) => { const [a, b] = L.rim(d); return [.12, .37, .63, .88].map(t => a + (b - a) * t); };

export function buildSrednicowy(world) {
  const L = world.line, k = new Kit(...AT), up = [0, 1, 0], down = [0, -1, 0], V = (d, s, y) => { const [x, z] = L.at(d, s); return [x - AT[0], y, z - AT[2]]; }, Y = d => L.height(d), out = (d, e) => { const n = L.side(d); return [n[0] * e, 0, n[1] * e]; }, ahead = (d, e) => { const n = L.side(d); return [n[1] * e, 0, -n[0] * e]; };
  const flat = (mat, col, a, b, s, t, h, to = up) => k.face(mat, col, [V(a, s[0], Y(a) + h), V(b, s[1], Y(b) + h), V(b, t[1], Y(b) + h), V(a, t[0], Y(a) + h)], to);
  const wall = (mat, col, a, b, s, h0, h1, e) => k.face(mat, col, [V(a, s[0], Y(a) + h0), V(b, s[1], Y(b) + h0), V(b, s[1], Y(b) + h1), V(a, s[0], Y(a) + h1)], out((a + b) / 2, e));
  const beam = (col, p, q, w, h) => { // a flat steel bar between two points [d, s, y]: its sides, top and bottom
    const P = (o, i, j) => V(o[0], o[1] + i * w, o[2] + j * h), steep = Math.abs(p[0] - q[0]) < .1, H = steep ? (o, i, j) => V(o[0] + j * h, o[1] + i * w, o[2]) : P, m = (p[0] + q[0]) / 2;
    for (const e of [-1, 1]) k.face('metal', col, [H(p, e, -1), H(q, e, -1), H(q, e, 1), H(p, e, 1)], out(m, e)); for (const e of [-1, 1]) k.face('metal', col, [H(p, -1, e), H(q, -1, e), H(q, 1, e), H(p, 1, e)], steep ? ahead(m, e) : [0, e, 0]); };
  const rail = (a, b, s, e) => { for (const h of [.55, 1.05]) k.bar('metal', IRON, V(a, s[0], Y(a) + h), V(b, s[1], Y(b) + h), .03, .03, 3); for (const [d] of steps(a, b, 2.5)) { const t = mix(s[0], s[1], (d - a) / (b - a)); k.bar('metal', IRON, V(d, t, Y(d) - .1), V(d, t, Y(d) + 1.05), .035, .035, 3); } };
  // ---- the bed of the track, from the tunnel to the yards
  const cuts = [...new Set([0, END, 30, 236, 1692, 1926, ...GAPS.flatMap(g => g.slice(0, 2)), ...PIERS])].sort((a, b) => a - b), bed = cuts.slice(1).flatMap((b, i) => steps(cuts[i], b, 10));
  for (const [a, b] of bed) {
    const [l, r] = L.rim(a + .01), [m, q] = L.rim(b - .01), g = gap((a + b) / 2); flat('stone', BALLAST, a, b, [l, m], [r, q], -.36);
    L.tracks(a).forEach((s, i) => { const t = L.tracks(b)[i]; flat('plaster', '#7b7166', a, b, [s - 1.7, t - 1.7], [s + 1.7, t + 1.7], -.2); for (const e of [-1, 1]) { k.face('plaster', '#7b7166', [V(a, s + e * 1.7, Y(a) - .2), V(b, t + e * 1.7, Y(b) - .2), V(b, t + e * 2.1, Y(b) - .36), V(a, s + e * 2.1, Y(a) - .36)], up); flat('metal', '#a08d7d', a, b, [s + e * .72 - .04, t + e * .72 - .04], [s + e * .72 + .04, t + e * .72 + .04], 0); wall('metal', '#6a4f3f', a, b, [s + e * .76, t + e * .76], -.2, 0, e); wall('metal', '#6a4f3f', a, b, [s + e * .68, t + e * .68], -.2, 0, -e); }
      for (const [d] of steps(a, b, 1.25)) { const o = mix(s, t, (d - a) / (b - a)); flat('plaster', '#a39c8f', d, d + .26, [o - 1.25, o - 1.25], [o + 1.25, o + 1.25], -.15); } });
    if (g) for (const [e, s] of [[-1, [l, m]], [1, [r, q]]]) { rail(a, b, s, e); wall('metal', STEEL, a, b, s, -1.1, -.2, e); wall('metal', DARK, a, b, s, -.36, -.2, -e); }
  }
  // ---- banks and walls
  for (const rows of L.bank) {
    for (let i = 0; i + 1 < rows.length; i++) { const p = rows[i], q = rows[i + 1]; for (const e of [0, 1]) {
      const o = e ? 1 : -1, s = [e ? p.r : p.l, e ? q.r : q.l], f = [s[0] + o * p.f[e], s[1] + o * q.f[e]], foot = (d, v) => world.hill(...L.at(d, v + o * .1)), g = [foot(p.d, f[0]), foot(q.d, f[1])], h = (p.y - g[0] + q.y - g[1]) / 2, run = (p.f[e] + q.f[e]) / 2, n = out((p.d + q.d) / 2, o);
      if (h < -.2) { k.face('stone', STONE, [V(p.d, s[0], p.y - .3), V(q.d, s[1], q.y - .3), V(q.d, s[1], g[1] + .9), V(p.d, s[0], g[0] + .9)], n.map(v => -v)); for (const [w, m] of [[.45, n]]) { k.face('stone', STONE, [V(p.d, s[0] + o * w, g[0] - .5), V(q.d, s[1] + o * w, g[1] - .5), V(q.d, s[1] + o * w, g[1] + .9), V(p.d, s[0] + o * w, g[0] + .9)], m); k.face('stone', PALE, [V(p.d, s[0], g[0] + .9), V(q.d, s[1], g[1] + .9), V(q.d, s[1] + o * w, g[1] + .9), V(p.d, s[0] + o * w, g[0] + .9)], up); } continue; }
      const grass = run > h * .7; k.face(grass ? 'plaster' : 'stone', grass ? GRASS : CONCRETE, [V(p.d, s[0], p.y + .04), V(q.d, s[1], q.y + .04), V(q.d, f[1], g[1] - .4), V(p.d, f[0], g[0] - .4)], [n[0], run ? run / h : 0, n[2]]);
      if (!grass && h > 1) { k.face('stone', PALE, [V(p.d, s[0], p.y + .35), V(q.d, s[1], q.y + .35), V(q.d, s[1] + o * .25, q.y + .35), V(p.d, s[0] + o * .25, p.y + .35)], up); for (const [w, m] of [[0, n.map(v => -v)], [.25, n]]) k.face('stone', PALE, [V(p.d, s[0] + o * w, p.y - .3), V(q.d, s[1] + o * w, q.y - .3), V(q.d, s[1] + o * w, q.y + .35), V(p.d, s[0] + o * w, p.y + .35)], m); }
      if (h > 1.6 && run) { const c = [V(p.d, f[0], g[0]), V(q.d, f[1], g[1])]; for (const t of [.6, 1.25]) k.bar('metal', IRON, [c[0][0], c[0][1] + t, c[0][2]], [c[1][0], c[1][1] + t, c[1][2]], .025, .025, 3); for (const t of [0, .25, .5, .75]) { const b = [0, 1, 2].map(j => mix(c[0][j], c[1][j], t)); k.bar('metal', IRON, [b[0], b[1] - .3, b[2]], [b[0], b[1] + 1.3, b[2]], .04, .04, 4); } }
    } }
    for (const [o, e] of [[rows[0], -1], [rows[rows.length - 1], 1]]) if (o.d > 1 && o.d < END - 1) { const a = o.l - o.f[0], b = o.r + o.f[1], low = Math.min(world.hill(...L.at(o.d, a)), world.hill(...L.at(o.d, b)), world.hill(...L.at(o.d, 0))) - 1.5; k.face('stone', CONCRETE, [V(o.d, a, low), V(o.d, b, low), V(o.d, o.r, o.y), V(o.d, o.l, o.y)], ahead(o.d, e)); }
  }
  // ---- the mouth of the tunnel: two openings in a wall of stone
  { const [l, r] = L.rim(0), y = Y(0) - .4, top = Math.max(world.hill(...L.at(-1, l)), world.hill(...L.at(-1, r)), y + 6.4) + 1, o = L.tracks(0), F = (mat, col, d, s, t, a, b) => k.face(mat, col, [V(d, s, a), V(d, t, a), V(d, t, b), V(d, s, b)], ahead(0, 1)), h = [[o[0] - 2.3, o[1] + 2.3], [o[2] - 2.3, o[3] + 2.3]];
    F('stone', STONE, .3, l - .4, r + .4, y + 6, top); F('stone', PALE, .36, l - .5, r + .5, top - .5, top); F('stone', STONE, .3, l - .4, h[0][0], y - .5, y + 6); F('stone', STONE, .3, h[0][1], h[1][0], y - .5, y + 6); F('stone', STONE, .3, h[1][1], r + .4, y - .5, y + 6); k.face('stone', PALE, [V(.36, l - .5, top), V(.36, r + .5, top), V(-.6, r + .5, top), V(-.6, l - .5, top)], up);
    for (const [s, t] of h) { F('lamp', '#0b0a09', .12, s, t, y - .5, y + 6); F('stone', PALE, .34, s - .3, t + .3, y + 6, y + 6.4); } }
  // ---- bridges over the streets
  for (const [a, b, m] of GAPS) {
    if (a === SHORE[0]) continue; for (const [p, q] of steps(a, b, 10)) { const [l, r] = L.rim(p), [n, t] = L.rim(q); flat('plaster', '#8d877c', p, q, [l, n], [r, t], -.75, down);
      for (const u of [0, .25, .5, .75, 1]) { const s = [mix(l, r, u), mix(n, t, u)], e = u < .5 ? -1 : 1, i = u === 0 ? .1 : u === 1 ? -.1 : 0; for (const f of [-1, 1]) wall('metal', u % 1 ? DARK : STEEL, p, q, [s[0] + i + f * .12, s[1] + i + f * .12], -1.85, -.7, f); flat('metal', DARK, p, q, [s[0] + i - .3, s[1] + i - .3], [s[0] + i + .3, s[1] + i + .3], -1.85, down); } }
    if (m) { for (const s of columns(L, m)) k.lathe('plaster', CONCRETE, V(m, s, 0)[0], V(m, s, 0)[2], [[.7, L.land(m, s) - 1], [.6, Y(m) - 2.6]], 12); const [l, r] = L.rim(m); for (const e of [-1, 1]) k.face('plaster', CONCRETE, [V(m + e * .8, l + .4, Y(m) - 2.7), V(m + e * .8, r - .4, Y(m) - 2.7), V(m + e * .8, r - .4, Y(m) - 1.85), V(m + e * .8, l + .4, Y(m) - 1.85)], ahead(m, e)); k.face('plaster', '#8d877c', [V(m - .8, l + .4, Y(m) - 2.7), V(m + .8, l + .4, Y(m) - 2.7), V(m + .8, r - .4, Y(m) - 2.7), V(m - .8, r - .4, Y(m) - 2.7)], down); for (const e of [l + .4, r - .4]) k.face('plaster', CONCRETE, [V(m - .8, e, Y(m) - 2.7), V(m + .8, e, Y(m) - 2.7), V(m + .8, e, Y(m) - 1.85), V(m - .8, e, Y(m) - 1.85)], out(m, e < 0 ? -1 : 1)); }
  }
  river(k, L, { V, Y, beam, flat, wall, out, ahead });
  platforms(k, L, { V, Y, flat, wall, ahead });
  // ---- masts and wires
  const masts = [18]; while (masts[masts.length - 1] < END - 45) masts.push(masts[masts.length - 1] + 46.7);
  masts.forEach((d, i) => { const [l, r] = L.rim(d), a = l + .5, b = r - .5, y = Y(d); for (const s of [a, b]) k.bar('metal', IRON, V(d, s, y - .5), V(d, s, y + 7.6), .16, .11, 6); for (const h of [6.9, 7.5]) k.bar('metal', IRON, V(d, a, y + h), V(d, b, y + h), .05, .05, 4); const n = Math.round((b - a) / 1.6); for (let j = 0; j < n; j++) k.bar('metal', IRON, V(d, mix(a, b, j / n), y + (j % 2 ? 7.5 : 6.9)), V(d, mix(a, b, (j + 1) / n), y + (j % 2 ? 6.9 : 7.5)), .025, .025, 3);
    const o = L.tracks(d); for (const s of o) k.bar('metal', IRON, V(d, s, y + 6.9), V(d, s, y + 5.7), .03, .03, 3); if (!i) return; const c = masts[i - 1]; L.tracks(c).forEach((s, j) => { for (const [p, q] of steps(c, d, 23)) { const S = v => mix(s, o[j], (v - c) / (d - c)), H = v => 6.9 - .9 * (1 - (2 * (v - c) / (d - c) - 1) ** 2); k.bar('metal', '#3c3a37', V(p, S(p), Y(p) + 5.7), V(q, S(q), Y(q) + 5.7), .018, .018, 3); k.bar('metal', '#3c3a37', V(p, S(p), Y(p) + H(p)), V(q, S(q), Y(q) + H(q)), .018, .018, 3); } }); });
  k.build(world.group); world.trains = new Trains(world, L); return k;
}

function river(k, L, { V, Y, beam, flat, wall, out, ahead }) {
  const down = [0, -1, 0], sets = [[-6.2, 2], [2.9, 10.6]], low = d => Y(d) - DEEP;
  for (const d of PIERS) (L.w.piers ??= []).push([...L.at(d, -10), ...L.at(d, 15.4), 2.7, 'srednicowy']); // what a boat runs into
  PIERS.forEach((d, i) => { // granite below, concrete above, the ends pointed against the ice
    const g = L.land(d, 0), base = Math.min(-5, g - 2), end = i === 0 || i === PIERS.length - 1, ring = (w, m) => [[d - w, -8 - m], [d, -11.4 - m], [d + w, -8 - m], [d + w, 13.4 + m], [d, 16.8 + m], [d - w, 13.4 + m]].map(([u, s]) => { const p = V(u, s, 0); return [p[0], p[2]]; }), y = low(d) - .5; k.prism('stone', '#9a9081', ring(2.7, .3), base, 4.2); k.prism('stone', STONE, ring(2.3, 0), 4.2, y - .7); k.prism('stone', PALE, ring(2.6, .25), y - .7, y);
    if (end) { const f = [[d - 1.3, -6.4], [d + 1.3, -6.4], [d + 1.3, 11], [d - 1.3, 11]].map(([u, s]) => { const p = V(u, s, 0); return [p[0], p[2]]; }); k.prism('stone', CONCRETE, f, y, Y(d) - 2.5); } });
  for (let i = 0; i + 1 < PIERS.length; i++) {
    const a = PIERS[i] + (i ? .5 : 1.6), b = PIERS[i + 1] - (i < 4 ? .5 : 1.6), n = 12, D = j => a + (b - a) * j / n, T = d => Y(d) - 1.15, B = d => low(d);
    for (const [s0, s1] of sets) {
      for (const s of [s0, s1]) for (let j = 0; j < n; j++) {
        const p = D(j), q = D(j + 1); beam(STEEL, [p, s, T(p)], [q, s, T(q)], .32, .38); beam(STEEL, [p, s, B(p)], [q, s, B(q)], .3, .34); const f = j % 2 === 0; beam(STEEL, f ? [p, s, B(p)] : [p, s, T(p)], f ? [q, s, T(q)] : [q, s, B(q)], .2, .26); beam(DARK, [p, s, B(p)], [p, s, T(p)], .14, .14); if (j === n - 1) beam(DARK, [q, s, B(q)], [q, s, T(q)], .2, .2);
      }
      for (let j = 0; j <= n; j++) { const d = D(j), bar = (y, r) => k.bar('metal', DARK, V(d, s0, y), V(d, s1, y), r, r, 4); bar(T(d), .16); bar(B(d), .14); if (j < n) { const e = D(j + 1); k.bar('metal', DARK, V(d, j % 2 ? s0 : s1, B(d)), V(e, j % 2 ? s1 : s0, B(e)), .09, .09, 4); } if (!(j % 3)) { k.bar('metal', DARK, V(d, s0, B(d)), V(d, s1, T(d)), .08, .08, 4); k.bar('metal', DARK, V(d, s1, B(d)), V(d, s0, T(d)), .08, .08, 4); } }
    }
    for (const [p, q] of steps(a, b, 10)) flat('metal', DARK, p, q, [-6.9, -6.9], [11.4, 11.4], -.72, down);
  }
  // from the banks to the first and last pier: plain girders
  for (const [a, b] of [[SHORE[0], PIERS[0]], [PIERS[5], SHORE[1]]]) for (const [p, q] of steps(a, b, 10)) { flat('metal', DARK, p, q, [-6.8, -6.8], [11.3, 11.3], -.75, down); for (const s of [-6.2, 2, 2.9, 10.6]) { for (const e of [-1, 1]) wall('metal', STEEL, p, q, [s + e * .15, s + e * .15], -2.5, -.7, e); flat('metal', DARK, p, q, [s - .35, s - .35], [s + .35, s + .35], -2.5, down); } }
}

function platforms(k, L, { V, Y, flat, wall, ahead }) {
  for (const [a, b, from, to] of STOPS) {
    const s = d => from(L.tracks(d)), t = d => to(L.tracks(d)), roof = [a + 14, b - 14], up = [0, 1, 0];
    for (const [p, q] of steps(a, b, 10)) {
      const S = [s(p), s(q)], T = [t(p), t(q)]; flat('stone', '#b3ada1', p, q, S, T, .76); for (const [o, e] of [[S, -1], [T, 1]]) { wall('stone', CONCRETE, p, q, o, -.4, .76, e); flat('plaster', '#d9d2bd', p, q, o.map(v => v - e * .75), o.map(v => v - e * .6), .78); }
      if (p >= roof[0] - 1 && q <= roof[1] + 1) { const c = [(S[0] + T[0]) / 2, (S[1] + T[1]) / 2], w = i => Math.min(4.6, (T[i] - S[i]) / 2 - .5), l = [c[0] - w(0), c[1] - w(1)], r = [c[0] + w(0), c[1] + w(1)]; for (const [u, h, g, i] of [[l, 4.75, c, -1], [c, 4.35, r, 1]]) { const h2 = i < 0 ? 4.35 : 4.75; for (const [z, o, col] of [[0, 1, '#c9c4b8'], [-.18, -1, '#b9b3a6']]) k.face('plaster', col, [V(p, u[0], Y(p) + h + z), V(q, u[1], Y(q) + h + z), V(q, g[1], Y(q) + h2 + z), V(p, g[0], Y(p) + h2 + z)], [0, o, 0]); }
        wall('plaster', PALE, p, q, l, 4.5, 4.85, -1); wall('plaster', PALE, p, q, r, 4.5, 4.85, 1); k.lathe('plaster', CONCRETE, V(p, c[0], 0)[0], V(p, c[0], 0)[2], [[.22, Y(p) + .76], [.22, Y(p) + 3.6], [.7, Y(p) + 4.3]], 10); const m = V((p + q) / 2, (c[0] + c[1]) / 2, Y(p) + .76), n = L.side(p), g = Math.atan2(-n[0], n[1]); k.box('metal', '#6a4b34', m[0], m[1] + .42, m[2], 2.2, .07, .5, g); for (const x of [-.8, .8]) k.box('metal', IRON, m[0] + Math.cos(g) * x, m[1], m[2] + Math.sin(g) * x, .08, .42, .4, g); k.box('lit', '#fff2d8', m[0], m[1] + 3.5, m[2], 3, .08, .18, g); }
    }
    for (const [d, e] of [[a, -1], [b, 1]]) k.face('stone', CONCRETE, [V(d, s(d), Y(d) - .4), V(d, t(d), Y(d) - .4), V(d, t(d), Y(d) + .76), V(d, s(d), Y(d) + .76)], ahead(d, e));
  }
}

// ---- trains: where each one is follows from the time alone. They wait at the platforms, come out of the tunnel and go on to the yards
const CARS = { // half length, then what is drawn: u runs along the car
  front: [9.6, k => shell(k, 9.6, '#e6e2d6', '#b8322a', '#d9b23c', 1)], middle: [9.6, k => shell(k, 9.6, '#e6e2d6', '#b8322a', '#d9b23c', 0)],
  coach: [12.4, k => shell(k, 12.4, '#d9dcdc', '#27466e', '#8a9296', 0)], engine: [9.2, k => shell(k, 9.2, '#27466e', '#d9dcdc', '#8a9296', 2)],
};
function shell(k, H, main, band, line, nose) {
  const W = 1.42, y0 = .75, y1 = 3.55, h = H - .25, cab = nose ? 1.1 : 0, x1 = h, side = (mat, col, a, b, p, q, e, o = 0) => k.face(mat, col, [[a, p, e * (W + o)], [b, p, e * (W + o)], [b, q, e * (W + o)], [a, q, e * (W + o)]], [0, 0, e]), both = nose === 2 ? [-1, 1] : [1];
  for (const e of [-1, 1]) { side('metal', main, -h, h, y0, y1, e); side('metal', band, -h, h, y0, 1.3, e, .012); side('metal', line, -h, h, 1.3, 1.4, e, .012); k.face('metal', '#8b8f8e', [[-h, y1, e * W], [h, y1, e * W], [h, 4.05, e * .8], [-h, 4.05, e * .8]], [0, 1, e]);
    if (nose < 2) { const n = H > 10 ? 9 : 6, w = 2 * h / n; for (let i = 0; i < n; i++) { const c = -h + w * (i + .5), door = H > 10 ? i === 0 || i === n - 1 : i === 1 || i === 4; if (door) { side('metal', H > 10 ? band : line, c - .7, c + .7, y0 + .1, 3.1, e, .02); side('glass', '#1d262b', c - .5, c + .5, 1.9, 2.95, e, .03); } else side('glass', '#1d262b', c - w * .4, c + w * .4, 1.85, 2.95, e, .02); } } else for (const c of [-h + .8, h - .8]) side('glass', '#1d262b', c - .4, c + .4, 2.2, 3, e, .02); }
  k.face('metal', '#7e8281', [[-h, 4.05, -.8], [h, 4.05, -.8], [h, 4.05, .8], [-h, 4.05, .8]], [0, 1, 0]); k.box('metal', '#2b2b2a', 0, .35, 0, h * 1.1, .42, 2.3);
  for (const e of [-1, 1]) { const front = both.includes(e) && nose; k.face('metal', front ? band : '#3a3b3b', [[e * h, y0, -W], [e * h, y0, W], [e * h, y1, W], [e * h, 4.05, .8], [e * h, 4.05, -.8], [e * h, y1, -W]], [e, 0, 0]); if (front) { const f = e * (h + .02); k.face('glass', '#151c20', [[f, 2.1, -1.2], [f, 2.1, 1.2], [f, 3.35, 1.2], [f, 3.35, -1.2]], [e, 0, 0]); for (const s of [-1, 1]) k.box('lamp', '#fff3d2', e * h, 1.45, s * .95, .1, .2, .3); } else k.box('metal', '#262626', e * (h + .12), 1, 0, .3, 2.2, 1.3);
    const c = e * H * .68; k.box('metal', '#2b2b2a', c, .42, 0, 3, .4, 2); for (const x of [-1.1, 1.1]) for (const s of [-1, 1]) k.bar('metal', '#4c4a48', [c + x, .44, s * .64], [c + x, .44, s * .8], .44, .44, 10); }
  if (nose) { const c = nose === 2 ? 3 : -2; for (const s of [-.5, .5]) { k.bar('metal', '#3a3b3b', [c, 4.1, s], [c + 1.2, 4.85, s], .03, .03, 3); k.bar('metal', '#3a3b3b', [c + 1.2, 4.85, s], [c, 5.6, s], .03, .03, 3); } k.bar('metal', '#3a3b3b', [c, 5.62, -.8], [c, 5.62, .8], .04, .04, 3); }
}
const PULL = .8;
class Trains {
  constructor(world, L) {
    this.L = L; this.g = new THREE.Group(); world.group.add(this.g); const suburban = [['front', 0], ['middle', 0], ['middle', 0], ['front', 1]], far = [['engine', 0], ...Array(6).fill(['coach', 0])];
    // track, direction, speed, stops, how often one comes, how long after the start of the hour
    this.runs = [[3, 1, 17, [135, 1809], 260, 20, suburban], [2, -1, 17, [135, 1809], 260, 150, suburban], [1, 1, 24, [], 310, 90, far], [0, -1, 24, [], 310, 235, far]].map(([track, dir, v, halts, every, late, cars]) => {
      let u = 0; const set = cars.map(([kind, back]) => { const h = CARS[kind][0], c = { kind, back, u: u + h }; u += 2 * h; return c; }), X = [-150, ...halts, EDGE + u].map((d, i, l) => i && i < l.length - 1 ? d + dir * u / 2 : d); if (dir < 0) { X.reverse(); X[X.length - 1] = -150 - u; X[0] = EDGE; } else X[0] = -100;
      const legs = []; let t = 0; for (let i = 1; i < X.length; i++) { const D = Math.abs(X[i] - X[i - 1]), T = D / v + v / PULL; legs.push([t, T, X[i - 1], D]); t += T + 22; } return { track, dir, v, legs, every: Math.max(every, t + 5), late, set };
    });
    const count = {}; for (const r of this.runs) for (const c of r.set) c.i = (count[c.kind] = (count[c.kind] ?? -1) + 1); this.kinds = {};
    for (const kind in count) { const k = new Kit(0, 0, 0); CARS[kind][1](k); this.kinds[kind] = k.build(new THREE.Group()).children.map(m => { const q = new THREE.InstancedMesh(m.geometry, m.material, count[kind] + 1); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; this.g.add(q); return q; }); }
    this.m = new THREE.Matrix4(); this.none = new THREE.Matrix4().makeScale(0, 0, 0);
  }
  head(r, t) { t = ((t + r.late) % r.every + r.every) % r.every; let leg = r.legs[0]; for (const l of r.legs) if (t >= l[0]) leg = l; const [t0, T, x, D] = leg, v = r.v, s = Math.max(0, Math.min(T, t - t0)), up = v / PULL, go = s < up ? PULL * s * s / 2 : s > T - up ? D - PULL * (T - s) ** 2 / 2 : v * (s - up / 2); return x + r.dir * go; }
  tick(t, x, z) {
    this.g.visible = x > 0 && z > -2400 && z < 1500; if (!this.g.visible) return; const L = this.L, X = new THREE.Vector3(), Yv = new THREE.Vector3(), Z = new THREE.Vector3();
    for (const r of this.runs) { const head = this.head(r, t); for (const c of r.set) {
      const d = head - r.dir * c.u, h = CARS[c.kind][0]; let m = this.none; if (d > -h - 3 && d < EDGE) { const P = q => { const [px, pz] = L.at(q, L.tracks(q)[r.track]); return [px, L.height(q), pz]; }, f = r.dir * (c.back ? -1 : 1), a = P(d - f * h * .68), b = P(d + f * h * .68); X.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); Z.crossVectors(X, Yv.set(0, 1, 0)).normalize(); Yv.crossVectors(Z, X); m = this.m.makeBasis(X, Yv, Z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
      for (const q of this.kinds[c.kind]) q.setMatrixAt(c.i, m); } }
    for (const k in this.kinds) for (const q of this.kinds[k]) q.instanceMatrix.needsUpdate = true;
  }
}
