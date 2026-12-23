// Poniatowski Bridge: eight steel spans over the Vistula, the viaduct that carries Aleje Jerozolimskie down to it over Powiśle,
// and the slip roads that wind down to the riverside. Everything is measured in metres in the bridge's own frame:
// d along the middle of the road (0 at the western bank, growing towards Praga), s to the side (positive is south).
import { Kit, rect, circle } from './kit.js';

const O = [1534.26, 254.795], U = [.9481882, -.3177093], N = [.3177093, .9481882], DEG = Math.atan2(U[1], U[0]) * 180 / Math.PI;
const D0 = -868, D1 = 659.4, WEST = 18.5, EAST = 520, SPANS = 8; // ends of the drawn road; the river spans
// The bridge is 506 m long, has eight spans and is 26 m wide since the 1960s; the viaduct is 700 m long. The map data has only a
// straight line down to the ground here, so the height of the road (d, y) is an estimate: null means the ground.
const ROAD = [[D0, null], [-780, 28.9], [-480, 23.4], [-210, 20.6], [-34, 19.7], [250, 20.2], [470, 18.8], [560, 16], [D1, null]];
const LANE = 9.9, BED = 3.3, EDGE = 11.5; // where the asphalt ends, the tram bed ends, people walk
// the viaduct: from, to, kind of bay. 'gap' leaves a way through the middle of the pier at its western end
const BAYS = [[-774.5, -767, 'arch'], ...row(-767, -534, 20), [-534, -519.5, 'arch'], [-519.5, -497, 'arch'], [-497, -481.5, 'solid'], [-481.5, -457.5, 'arch'], [-457.5, -442.5, 'solid'], ...row(-442.5, -283, 13, 'shop'), [-283, -268.5, 'solid'],
  [-268.5, -218.5, 'arch'], [-218.5, -204, 'solid'], ...row(-204, -114, 8), [-114, -77.5, 'arch'], [-77.5, -36, 'arch', 'gap'], [-36, -22, 'arch'], [-22, -8, 'arch'], [-8, 4, 'arch'], [4, WEST, 'solid'], [EAST, D1, 'solid']];
// stairs beside the viaduct: upper end, lower end
const STAIRS = [[-456.8, -444], [-268.8, -282.6], [-218.2, -204.6]], FLIGHT = 14.45, TOWERS = [[8.3, 4.2, WEST], [530.2, EAST - .5, 534.6]];
const SIDE = -816;
const STONE = '#b3a994', PALE = '#c6bda9', CONCRETE = '#b7b0a2', STEEL = '#73827f', DARK = '#56625f', IRON = '#3f4a47';

function row(a, b, n, kind = 'arch') { return Array.from({ length: n }, (_, i) => [a + (b - a) * i / n, a + (b - a) * (i + 1) / n, kind]); }
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t)), dm = v => Math.round(v * 10);
const local = (x, z) => [(x - O[0]) * U[0] + (z - O[1]) * U[1], (x - O[0]) * N[0] + (z - O[1]) * N[1]], at = (d, s) => [O[0] + U[0] * d + N[0] * s, O[1] + U[1] * d + N[1] * s];
// half the width of the deck: wider at the tram stop, where the slip roads branch off
const pier = i => WEST + (EAST - WEST) * i / SPANS;
const half = d => d < -75 ? mix(13, 19, (d + 125) / 50) : mix(19, 13, (d + 45) / 43);
const ground = (world, d, s) => world.land(...at(d, s));
function height(world, d) { let i = 1; while (i < ROAD.length - 1 && ROAD[i][0] < d) i++; const [a, p] = ROAD[i - 1], [b, q] = ROAD[i], y = (e, h) => h ?? ground(world, e, 0) + .08; return mix(y(a, p), y(b, q), (d - a) / (b - a)); }

export function preparePoniatowski(world) {
  const pts3 = o => { const r = []; for (let i = 0; i < o.p.length; i += 3) r.push([...local(o.p[i] / 10, o.p[i + 2] / 10), o.p[i + 1] / 10]); return r; };
  const within = ([d, s]) => d > D0 - 2 && d < D1 + 2 && Math.abs(s) < 30, Y = d => height(world, d);
  const main = world.bridges.filter(o => o.c === 3 && o.w > 12 && pts3(o).filter(within).length > 20); if (main.length < 4) return;
  const P = world.poniatowski = { ribbons: [] }, near = (p, d, s) => Math.hypot(p[0] - d, p[1] - s) < 3;
  // ---- the slip roads and what else leaves the bridge: lines of [d, s, y]
  const ends = (o, a, b) => { const p = pts3(o), q = p[p.length - 1]; return (near(p[0], ...a) && near(q, ...b)) || (near(p[0], ...b) && near(q, ...a)); }, drop = new Set();
  const falling = (o, from, y) => { let p = pts3(o); if (!near(p[0], ...from)) p.reverse(); let len = 0; const l = p.map((q, i) => i ? len += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), low = ground(world, ...p[p.length - 1].slice(0, 2)) + .06; return p.map((q, i) => [q[0], q[1], mix(y, low, l[i] / len)]); };
  for (const [a, b] of [[[-34.3, -40.4], [-29.1, -83.2]], [[-34.3, 35.5], [.6, 93.5]], [[601.2, 32.6], [604, 157.5]]]) for (const o of world.bridges) if (ends(o, a, b)) { drop.add(o); P.ribbons.push({ w: 8.6, p: falling(o, a, Y(a[0])) }); }
  const flat = p => p.map(([d, s]) => [d, s, Y(d)]), slip = (a, b) => world.roads.filter(o => o.c === 3 && o.p.length > 4).forEach(o => { const n = o.p.length, p = local(o.p[0] / 10, o.p[1] / 10), q = local(o.p[n - 2] / 10, o.p[n - 1] / 10); if ((near(p, ...a) && near(q, ...b)) || (near(p, ...b) && near(q, ...a))) { const l = []; for (let i = 0; i < n; i += 2) l.push(local(o.p[i] / 10, o.p[i + 1] / 10)); o.b = 1; P.ribbons.push({ w: 8.6, p: flat(l) }); } });
  slip([0, -6.7], [-34.3, -40.4]); slip([-34.3, -40.4], [-49.8, -11.2]); slip([-34.3, 35.5], [-11.6, 8.6]); slip([-57.9, 11], [-34.3, 35.5]); slip([549.8, 7.5], [601.2, 32.6]); slip([601.2, 32.6], [629.9, 9.4]);
  P.ribbons.push({ w: 6, p: [[SIDE, 12.8, Y(SIDE)], [SIDE, 28, mix(Y(SIDE), ground(world, SIDE, 41), .5)], [SIDE, 41, ground(world, SIDE, 41) + .06]] }); // a side street by the National Museum
  // ---- the pieces from the map data make way for one deck
  for (const o of world.bridges) { const p = pts3(o); if (p.filter(within).length > p.length / 2 && Math.max(...p.map(q => Math.abs(q[1]))) < 40 || (o.c === 20 && p.some(within)) || (o.c === 10 && p.filter(within).length > 5)) drop.add(o); }
  world.bridges = world.bridges.filter(o => !drop.has(o));
  const line = (a, b, step, s, y = Y) => { const n = Math.max(1, Math.ceil((b - a) / step)), r = []; for (let i = 0; i <= n; i++) { const d = a + (b - a) * i / n, [x, z] = at(d, typeof s === 'function' ? s(d) : s); r.push(dm(x), dm(y(d)), dm(z)); } return r; }, add = (w, p) => world.bridges.push({ c: 4, hide: true, w, p });
  add(26, line(D0, D1, 14, 0)); for (const e of [-1, 1]) { add(3.4, line(-125, -2, 6, d => e * (Math.min(half(d), 16) - 1.7))); add(3.6, line(-99, -26, 6, d => e * (half(d) - 1.8))); }
  const lay = (w, p) => add(w, p.flatMap(([d, s, y]) => { const [x, z] = at(d, s); return [dm(x), dm(y), dm(z)]; }));
  for (const { w, p } of P.ribbons) { lay(w, p); for (let i = 1; i + 1 < p.length; i++) { const [a, q, b] = [p[i - 1], p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l * 1.5, z = (b[1] - a[1]) / l * 1.5; lay(w, [[q[0] - x, q[1] - z, q[2]], [q[0] + x, q[1] + z, q[2]]]); } } // the short pieces fill the wedges at the bends
  route(world, Y); solids(world, Y, P);
}

// roads: what runs over the bridge is marked so, the rest is drawn on the ground; footways move onto the pavements
function route(world, Y) {
  const on = d => d > D0 && d < D1, pts = o => { const r = []; for (let i = 0; i < o.p.length; i += 2) r.push(local(o.p[i] / 10, o.p[i + 1] / 10)); return r; }, moved = new Map(), key = (a, b) => a + ',' + b;
  const inner = o => { const p = pts(o), n = p.filter(([d, s]) => on(d) && Math.abs(s) < 27).length; return n > p.length * .6 || (n > 1 && o.b); };
  const steps = o => o.c === 13 && pts(o).some(([d, s]) => STAIRS.some(([a, b]) => d > Math.min(a, b) - 3 && d < Math.max(a, b) + 3) && Math.abs(s) < 16);
  const lost = o => steps(o) || (o.c === 10 && !o.b && pts(o).every(([d, s]) => d > -271 && d < -262 && Math.abs(s) < 4)); // these run through the walls of the stairs
  world.roads = world.roads.filter(o => !lost(o));
  const stop = o => o.c === 10 && !o.b && pts(o).every(([d, s]) => d > -95 && d < -10 && Math.abs(Math.abs(s) - 3.5) < .4); // the platforms of the tram stop
  for (const o of world.roads) if (o.b && o.c === 10 && inner(o)) { const p = pts(o); if (p.every(q => Math.abs(q[1]) < 8) || p.every(q => Math.abs(q[0] + 771) < 3)) { delete o.b; continue; } p.forEach(([d, s], i) => { if (!on(d) || d < D0 + 6 || Math.abs(s) < 8) return; const t = Math.sign(s) * (half(d) - 13 + EDGE), [x, z] = at(d, t); moved.set(key(o.p[i * 2], o.p[i * 2 + 1]), [dm(x), dm(z)]); }); }
  for (const o of world.roads) if (o.c >= 9 && o.c < 16) for (let i = 0; i < o.p.length; i += 2) { const m = moved.get(key(o.p[i], o.p[i + 1])), d = local(o.p[i] / 10, o.p[i + 1] / 10); if (m && (o.b || Y(d[0]) - ground(world, ...d) < 1.2)) [o.p[i], o.p[i + 1]] = m; }
  world.roads = world.roads.flatMap(o => {
    if (stop(o) || (o.c === 3 && !o.b && /Most|Aleja Ks/.test(o.n || '') && pts(o).every(([d, s]) => Math.abs(s) < 12 && ((d > -60 && d < 2) || (d > 540 && d < 640))))) { o.b = 1; return [o]; }
    if (!o.b || !(o.c === 20 || o.c === 3 || o.c === 10) || !inner(o)) return [o];
    const p = pts(o), out = []; let cur = [o.p[0], o.p[1]], kind = null; const flush = () => { if (cur.length > 2) { const q = { ...o, p: cur }; if (!kind) delete q.b; else delete q.x; out.push(q); } };
    for (let i = 1; i < p.length; i++) {
      const [a, s] = p[i - 1], [b, t] = p[i], cuts = [D0, D1].filter(c => (c - a) * (c - b) < 0).sort((u, v) => Math.abs(u - a) - Math.abs(v - a)), legs = [...cuts.map(c => at(c, s + (t - s) * (c - a) / (b - a)).map(dm)), [o.p[i * 2], o.p[i * 2 + 1]]]; let from = a;
      legs.forEach((q, j) => { const to = cuts[j] ?? b, k = on((from + to) / 2); if (kind !== null && k !== kind) { flush(); cur = cur.slice(-2); } kind = k; cur.push(...q); from = to; });
    } flush(); return out;
  });
  // paths on the ground keep clear of the walls of the stairs and of the pier on the Praga bank, and end where a tower stands
  const near = (d, l) => l.some(([a, b]) => d > Math.min(a, b) - 1 && d < Math.max(a, b) + 1), shift = new Map(), P6 = pier(6);
  for (const o of world.roads) if (!o.b && !o.u && o.c >= 9 && o.c < 16) pts(o).forEach(([d, s], i) => {
    let q = null; const a = Math.abs(s); if (a > 12 && a < 17.4 && near(d, [...STAIRS, [-495, -482]])) q = [d, Math.sign(s) * 17.6]; else if (d > -150 && d < -103 && a > 8 && a < half(d) + 2) q = [d, Math.sign(s) * (half(d) + 2.4)]; else if (Math.abs(d - P6) < 5.5 && a < 29) q = [P6 + 6, s];
    if (q) shift.set(key(o.p[i * 2], o.p[i * 2 + 1]), at(...q).map(dm)); });
  for (const o of world.roads) if (!o.b && !o.u && o.c >= 9 && o.c < 16) for (let i = 0; i < o.p.length; i += 2) { const m = shift.get(key(o.p[i], o.p[i + 1])); if (m) [o.p[i], o.p[i + 1]] = m; }
  const shut = ([d, s]) => { const a = Math.abs(s); return (d > EAST - .5 && d < D1 && a < 12.6) || (d > 540 && d < 630 && s > 0 && s < 36) || TOWERS.some(([c, p, q]) => (d > c - 3.6 && d < c + 3.6 && a < 23.4 && a > 12) || (d > p - .3 && d < q + .3 && a < 16)); };
  world.roads = world.roads.flatMap(o => {
    if (o.b || o.u || o.c < 9 || o.c > 15) return [o]; const p = pts(o); if (!p.some(([d, s]) => d > -10 && d < D1 + 5 && Math.abs(s) < 40)) return [o];
    const out = []; let cur = [o.p[0], o.p[1]], cutAt = false; for (let i = 1; i < p.length; i++) { const n = Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])) || 1; let bad = false; for (let j = 0; j <= n && !bad; j++) bad = shut([0, 1].map(k => p[i - 1][k] + (p[i][k] - p[i - 1][k]) * j / n)); if (bad) { cutAt = true; if (cur.length > 2) out.push(cur); cur = [o.p[i * 2], o.p[i * 2 + 1]]; } else cur.push(o.p[i * 2], o.p[i * 2 + 1]); }
    if (!cutAt) return [o]; if (cur.length > 2) out.push(cur); return out.map(q => ({ ...o, p: q }));
  });
  // the way down each flight of stairs, joined to the pavement above and to the nearest path below
  const nodes = (ok, d, s, r, side = 0) => { let b = null, bd = r; for (const o of world.roads) if (o.c >= 4 && o.c <= 15 && o.c !== 13 && ok(o)) for (let i = 0; i < o.p.length; i += 2) { const q = local(o.p[i] / 10, o.p[i + 1] / 10), l = Math.hypot(q[0] - d, q[1] - s); if (l < bd && q[1] * side >= 0) { bd = l; b = [o.p[i], o.p[i + 1]]; } } return b; }, P = (d, s) => at(d, s).map(dm);
  for (const e of [-1, 1]) { // the map has no pavements on the bridge itself
    let from = null; for (const o of world.roads) if (o.b && o.c === 10) pts(o).forEach(([d, s], i) => { if (d < -90 && s * e > 9 && s * e < 16 && (!from || d > from[0])) from = [d, o.p[i * 2], o.p[i * 2 + 1]]; }); if (!from) continue;
    const p = [from[1], from[2]]; for (const d of [-125, -75, -45, -20, ...Array.from({ length: 33 }, (_, i) => i * 20), D1]) if (d > from[0] + 5) p.push(...P(d, e * (half(d) - 13 + EDGE))); const n = nodes(o => !o.b && !o.u, D1 + 2, e * EDGE, 200, e); if (n) p.push(...n); world.roads.push({ c: 10, b: 1, p });
  }
  for (const o of world.roads) if (o.c === 8) { const p = pts(o); if (Math.abs(p[0][0] - SIDE) < 2 && Math.abs(p[0][1]) < 10 && p[1][1] > EDGE) for (const f of world.roads) if (f.b && f.c === 10) { // the side street crosses the pavement
    const l = pts(f), i = l.findIndex((q, j) => j && (q[0] - SIDE) * (l[j - 1][0] - SIDE) <= 0 && q[1] > 8 && q[1] < 20 && l[j - 1][1] > 8); if (i > 0) { const q = P(SIDE, EDGE); f.p.splice(i * 2, 0, ...q); o.p.splice(2, 0, ...q); break; } } }
  for (const [a, b] of STAIRS) for (const e of [-1, 1]) {
    const w = Math.sign(b - a), top = [a + w * .8, e * EDGE], q = P(...top); let best = null, bd = 60; // the pavement gets a point where the stairs begin
    for (const o of world.roads) if (o.b && o.c === 10) { const p = pts(o); for (let i = 0; i + 1 < p.length; i++) if ((p[i][0] - top[0]) * (p[i + 1][0] - top[0]) <= 0 && [p[i], p[i + 1]].every(q => q[1] * e > 8 && q[1] * e < 20) && p[i][0] !== p[i + 1][0]) { best = [o, i]; bd = 0; } }
    if (bd) { const n = nodes(o => o.b, ...top, 8); if (n) world.roads.push({ c: 10, b: 1, p: [...n, ...q] }); } else best[0].p.splice(best[1] * 2 + 2, 0, ...q);
    const foot = P(b + w * 1.6, e * FLIGHT), out = P(b + w * 1.6, e * 17.4), n = nodes(o => !o.b && !o.u, b + w * 1.6, e * 18, 45); world.roads.push({ c: 13, b: 1, p: [...q, ...P(a + w * .8, e * FLIGHT), ...foot] }, { c: 10, p: [...foot, ...out, ...(n || [])] });
  }
}

function solids(world, Y, P) {
  const box = (a, b, s, t, y0, y1, more) => { const r = [[a, s], [b, s], [b, t], [a, t]].flatMap(q => at(...q).map(dm)); world.buildings.push({ r, h: y1 - y0, y: y0, g: -1, hide: -1, ...more }); };
  // the plain blocks of the towers and stairs go, the others stay below the road
  world.buildings = world.buildings.filter(o => {
    let a = 1e9, b = -1e9, s = 1e9, t = -1e9; for (let i = 0; i < o.r.length; i += 2) { const [d, v] = local(o.r[i] / 10, o.r[i + 1] / 10); a = Math.min(a, d); b = Math.max(b, d); s = Math.min(s, v); t = Math.max(t, v); } if (a < D0 || b > D1 || s > 13 || t < -13) { const far = Math.min(Math.abs(s), Math.abs(t)); return !(far < 20 && b - a < 16 && TOWERS.some(([, p, q]) => a > p - 2 && b < q + 2)); }
    if (b - a < 16 && [...STAIRS, [-495.6, -481.6], ...TOWERS.map(q => q.slice(1))].some(([p, q]) => a > Math.min(p, q) - 2 && b < Math.max(p, q) + 2)) return false;
    if (b - a > 100) { P.shops = true; o.hide = 'poniatowski'; } else if (o.y + o.h > Y((a + b) / 2) - 1.4) o.h = Math.max(1, Y((a + b) / 2) - 1.4 - o.y); return true;
  });
  // lamps and trees of the map that would stand in the road or under it
  for (const k of ['tree', 'lamp']) { const l = world.pts[k], keep = []; for (let i = 0; i + 1 < l.length; i += 2) { const [d, s] = local(l[i] / 10, l[i + 1] / 10); if (!(d > D0 && d < D1 && Math.abs(s) < half(d) + (k === 'tree' ? 2 : .8))) keep.push(l[i], l[i + 1]); } world.pts[k] = keep; }
  const wall = 12.5, low = (a, b, e) => Math.min(ground(world, a, e * 12), ground(world, b, e * 12), ground(world, a, 0)) - 1;
  for (const [a, b, kind, gap] of BAYS) {
    if (kind === 'solid') { for (const [p, q] of row(a, b, Math.ceil((b - a) / 16))) { const y = low(p, q, 1), h = Math.min(Y(p), Y(q)) - 1.3; if (h - y > 1.5) box(p, q, -wall, wall, y, h); } continue; }
    if (kind === 'arch') { const y = low(a, a, 1), h = Y(a) - 1.6, w = half(a) - .5; if (gap) { box(a - .7, a + .7, -w, -2.2, y, h); box(a - .7, a + .7, 2.2, w, y, h); } else box(a - .7, a + .7, -w, w, y, h); }
  }
  for (let i = 1; i < SPANS; i++) { const d = pier(i); if (ground(world, d, 0) > -.5) box(d - 2, d + 2, -14, 14, ground(world, d, 0) - 2, Y(d) - 1.6); }
  // stairs: the steps, their landing, and the wall on the open side
  for (const [a, b] of STAIRS) for (const e of [-1, 1]) {
    const w = Math.sign(b - a), t = Y(a), g = ground(world, b, e * FLIGHT) + .05, l = (d0, y0, d1, y1) => world.bridges.push({ c: 4, hide: true, w: 3.1, p: [[d0, y0], [d1, y1]].flatMap(([d, y]) => { const [x, z] = at(d, e * FLIGHT); return [dm(x), dm(y), dm(z)]; }) });
    l(a - w * .2, t, a + w * 1.8, t); l(a + w * 1.7, t, b, g); const o = [e * 15.75, e * 16.1].sort((p, q) => p - q); box(Math.min(a, b), Math.max(a, b), ...o, g - 1, t + 1.1); box(...[a - w * .3, a].sort((p, q) => p - q), ...[e * 13, e * 16].sort((p, q) => p - q), g - 1, t + 1.1);
  }
  for (const [c, a, b] of TOWERS) for (const e of [-1, 1]) { const g = ground(world, c, e * 18) - 1; box(c - 3.3, c + 3.3, ...[e * 13.2, e * 23].sort((p, q) => p - q), g, Y(c) + 13 - g); box(a, b, ...[e * 12.4, e * 15.8].sort((p, q) => p - q), g, Y(c) - .1 - g + 0); }
}

export function buildPoniatowski(world) {
  const { ribbons, shops } = world.poniatowski, k = new Kit(O[0], 0, O[1], DEG), Y = d => height(world, d), G = (d, s) => ground(world, d, s), up = [0, 1, 0], down = [0, -1, 0];
  const strip = (mat, col, a, b, s, t, h, to = up, S = d => 0) => k.face(mat, col, [[a, Y(a) + h, s + S(a, s)], [b, Y(b) + h, s + S(b, s)], [b, Y(b) + h, t + S(b, t)], [a, Y(a) + h, t + S(a, t)]], to);
  const upright = (mat, col, a, b, s, h0, h1, e, S = d => 0) => k.face(mat, col, [[a, Y(a) + h0, s + S(a, s)], [b, Y(b) + h0, s + S(b, s)], [b, Y(b) + h1, s + S(b, s)], [a, Y(a) + h1, s + S(a, s)]], [0, 0, e]);
  const rail = (p, q, n) => { const f = (t, h) => [0, 1, 2].map(j => p[j] + (q[j] - p[j]) * t + (j === 1 ? h : 0)); k.bar('metal', IRON, f(0, 1.1), f(1, 1.1), .05, .05, 4); for (const h of [.2, .65]) k.bar('metal', IRON, f(0, h), f(1, h), .025, .025, 3); for (let j = 0; j < n; j++) k.bar('metal', IRON, f(j / n, 0), f(j / n, 1.1), .035, .035, 4); };
  const lantern = (d, e, s) => { const y = Y(d) + .18, q = [d, y + 9.2, e * (s - 2.6)]; k.bar('metal', IRON, [d, y, e * s], [d, y + 8.6, e * s], .1, .06, 6); k.bar('metal', IRON, [d, y + 8.6, e * s], q, .05, .04, 5); k.box('lit', '#fff2d8', d, y + 9.05, e * (s - 2.7), .3, .12, .7); };
  const swell = (d, s) => Math.sign(s) * (half(d) - 13); // the deck is wider by the tram stop
  const open = (d, e) => (d > -62 && d < -5) || (e > 0 && ((d > 552 && d < 640) || Math.abs(d - SIDE) < 3)) || STAIRS.some(([a, b]) => Math.abs(d - a - Math.sign(b - a) * .9) < .9) || TOWERS.some(([c]) => Math.abs(d - c) < 3.4);
  // ---- the road, cut where something begins or ends
  const cuts = new Set([D0, D1, -125, -75, -62, -45, -5, -2, -93, -16, WEST, EAST, 552, 640, SIDE - 3, SIDE + 3]); for (const [d] of ROAD) cuts.add(d); for (const [a, b] of STAIRS) { cuts.add(a); cuts.add(a + Math.sign(b - a) * 1.8); } for (const [c] of TOWERS) { cuts.add(c - 3.3); cuts.add(c + 3.3); }
  const st = []; [...cuts].sort((a, b) => a - b).forEach((d, i, l) => { if (i) for (const [a] of row(l[i - 1], d, Math.ceil((d - l[i - 1]) / 9))) st.push(a); }); st.push(D1);
  for (let i = 0; i + 1 < st.length; i++) {
    const a = st[i], b = st[i + 1], m = (a + b) / 2; strip('plaster', '#555554', a, b, -LANE, LANE, .04, up, swell); strip('plaster', '#8c877e', a, b, -BED, BED, .07);
    for (const s of [-2.3, -.86, .56, 2]) strip('metal', '#a19d97', a, b, s - .04, s + .04, .09); // the rails follow the map to within a hand's width
    for (const e of [-1, 1]) {
      for (const [s, dash] of [[BED + .35, 0], [LANE - .3, 0], [6.6, 1]]) if (!dash || i % 2) strip('plaster', '#d8d5cc', a, dash ? mix(a, b, .5) : b, e * (s - .06), e * (s + .06), .055, up, s > 5 ? swell : undefined);
      if (m > -93 && m < -16) { strip('stone', '#b1aa9c', a, b, e * 2.9, e * 5.1, .3); upright('stone', '#a7a196', a, b, e * 5.1, .04, .3, e); upright('stone', '#a7a196', a, b, e * 2.9, .04, .3, -e); }
      const free = open(m, e); if (free && m < 552 && m > -62 && m < -5) { strip('plaster', '#555554', a, b, e * LANE, e * 13, .04, up, swell); }
      else { upright('stone', '#a7a196', a, b, e * LANE, .04, .18, -e, swell); strip('stone', '#b7b1a5', a, b, e * LANE, e * 13, .18, up, swell); }
      upright('stone', PALE, a, b, e * 13, -.75, .2, e, swell); strip('stone', '#9e9789', a, b, e * 12.4, e * 13, -.75, down, swell); if (!free) { const w = e * (half(a) - .12), v = e * (half(b) - .12); rail([a, Y(a) + .18, w], [b, Y(b) + .18, v], Math.max(2, Math.round((b - a) / 1.8))); }
    }
    if (i % 4 === 1) for (const e of [-1, 1]) if (!open(m, e)) lantern(m, e, half(m) - 2.6);
  }
  // shelters at the tram stop
  for (const e of [-1, 1]) for (const d of [-80, -50]) { const y = Y(d) + .3; for (const o of [-3, 3]) k.bar('metal', IRON, [d + o, y, e * 4.7], [d + o, y + 2.5, e * 4.7], .05, .05, 5); k.box('metal', IRON, d, y + 2.5, e * 4.2, 7, .12, 1.6); k.box('glass', '#33434a', d, y + .3, e * 4.75, 6, 1.9, .05); }
  // ---- the viaduct: arches of concrete between piers, right across its width
  const wall = d => half(d) - .5;
  BAYS.forEach(([a, b, kind, gap], n) => {
    if (kind === 'solid') { for (const [p, q] of row(a, b, Math.ceil((b - a) / 14))) for (const e of [-1, 1]) { const s = e * wall(p), t = e * wall(q), l = [G(p, s) - .6, G(q, t) - .6]; k.face('stone', CONCRETE, [[p, Math.min(l[0], Y(p) - .75), s], [q, Math.min(l[1], Y(q) - .75), t], [q, Y(q) - .75, t], [p, Y(p) - .75, s]], [0, 0, e]); } for (const [d, e] of [[a, -1], [b, 1]]) if (!(d === D1)) { const y = G(d, 0) - 2; k.face('stone', CONCRETE, [[d, y, -wall(d)], [d, y, wall(d)], [d, Y(d) - .75, wall(d)], [d, Y(d) - .75, -wall(d)]], [e, 0, 0]); } return; }
    const L = b - a, pw = Math.min(.9, L * .09), l = a + pw, r = b - pw, c = (l + r) / 2, R = (r - l) / 2, g = Math.max(G(a, 0), G(b, 0)), crown = Math.min(Y(a), Y(b)) - (L > 20 ? 1.35 : 1.25), rise = Math.max(.5, Math.min(R, crown - g - (L > 20 ? 3.4 : 2.2))), K = L > 20 ? 18 : 10;
    const A = i => { const f = Math.PI * (1 - i / K); return [c + Math.cos(f) * R, crown - rise + Math.sin(f) * rise]; }, foot = Math.min(G(a, 0), G(b, 0), G(a, 12), G(a, -12)) - 1.2, mid = d => Y(d) - .75;
    for (let i = 0; i < K; i++) {
      const [d, y] = A(i), [f, z] = A(i + 1); k.face('plaster', '#a39c8f', [[d, y, -wall(d)], [f, z, -wall(f)], [f, z, wall(f)], [d, y, wall(d)]], [c - (d + f) / 2, -R * .6, 0]);
      for (const e of [-1, 1]) { k.face('plaster', CONCRETE, [[d, y, e * wall(d)], [f, z, e * wall(f)], [f, mid(f), e * wall(f)], [d, mid(d), e * wall(d)]], [0, 0, e]); // and a raised band along the edge of the arch
        const B = i => { const q = Math.PI * (1 - i / K); return [c + Math.cos(q) * (R + .45), crown - rise + Math.sin(q) * (rise + .4)]; }, [p, q] = B(i), [u, v] = B(i + 1), s = e * .1; k.face('plaster', PALE, [[d, y, e * wall(d) + s], [f, z, e * wall(f) + s], [u, Math.min(v, mid(u)), e * wall(u) + s], [p, Math.min(q, mid(p)), e * wall(p) + s]], [0, 0, e]); }
      if (kind === 'shop' && shops) for (const e of [-1, 1]) { const s = e * (wall(d) - .7), base = foot; k.face('brick', '#6d483a', [[d, base, s], [f, base, s], [f, z, s], [d, y, s]], [0, 0, e]); }
    }
    if (kind === 'shop' && shops) for (const e of [-1, 1]) { const s = e * (wall(c) - .62), y = G(c, s); k.box('metal', '#2c3331', c, y + .1, s, 3.2, 3.3, .1); for (const o of [-.78, .78]) k.box('glass', '#2c3a40', c + o, y + .25, s + e * .03, 1.4, 2.95, .1); k.box('glass', '#39474c', c, y + 4.1, s + e * .02, 4.2, 1.3, .1); }
    // the pier at the western end, and half of the next one
    const spring = crown - rise; for (const [p, q, x] of [[a, l, 1], [r, b, -1]]) { for (const e of [-1, 1]) { k.face('stone', CONCRETE, [[p, foot, e * wall(p)], [q, foot, e * wall(q)], [q, mid(q), e * wall(q)], [p, mid(p), e * wall(p)]], [0, 0, e]); }
      const D = x > 0 ? l : r, hole = x > 0 ? gap : BAYS[n + 1]?.[3]; for (const [s, t] of hole ? [[-wall(D), -2.2], [2.2, wall(D)]] : [[-wall(D), wall(D)]]) k.face('stone', '#a79f91', [[D, foot, s], [D, foot, t], [D, spring, t], [D, spring, s]], [x, 0, 0]); if (hole) for (const e of [-1, 1]) k.face('stone', '#a79f91', [[p, foot, e * 2.2], [q, foot, e * 2.2], [q, spring, e * 2.2], [p, spring, e * 2.2]], [0, 0, -e]); }
    if (L > 20) for (const e of [-1, 1]) { const f = wall(c); k.box('stone', PALE, c, crown - .2, e * (f + .12), 1.1, 1.2, .3); } // keystone
  });
  k.face('stone', CONCRETE, [[D0, Y(D0) - 2, -12.5], [D0, Y(D0) - 2, 12.5], [D0, Y(D0), 12.5], [D0, Y(D0), -12.5]], [-1, 0, 0]);
  for (let i = 1; i < SPANS; i++) (world.piers ??= []).push([...at(pier(i), -13), ...at(pier(i), 13), 3.4, 'poniatowski']); // what a boat runs into
  river(k, Y, G); stairs(k, Y, G); towers(k, Y, G);
  // west of the first arch the viaduct is still a bank with walls
  for (const [a, b] of row(D0, -774.5, 9)) for (const e of [-1, 1]) { const g = d => Math.min(Y(d) - .75, G(d, e * 13) - .6); if (Math.max(G(a, e * 13) - Y(a), G(b, e * 13) - Y(b)) < -.3) k.face('stone', CONCRETE, [[a, g(a), e * 12.5], [b, g(b), e * 12.5], [b, Y(b) - .75, e * 12.5], [a, Y(a) - .75, e * 12.5]], [0, 0, e]); }
  // ---- slip roads
  const covered = (d, s, own) => Math.abs(s) < half(d) - .05 && d > D0 && d < D1 || ribbons.some(r => r !== own && r.p.some((p, i) => { const q = r.p[i + 1]; if (!q) return false; const x = q[0] - p[0], z = q[1] - p[1], t = Math.max(0, Math.min(1, ((d - p[0]) * x + (s - p[1]) * z) / (x * x + z * z || 1))); return Math.hypot(d - p[0] - x * t, s - p[1] - z * t) < r.w / 2 - .1; }));
  for (const r of ribbons) {
    const p = []; r.p.forEach((q, i) => { if (i) { const o = r.p[i - 1], n = Math.ceil(Math.hypot(q[0] - o[0], q[1] - o[1]) / 6); for (let j = 1; j <= n; j++) p.push(o.map((v, h) => v + (q[h] - v) * j / n)); } else p.push(q); });
    const edge = p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), V = (i, t, h) => [p[i][0] + edge[i][0] * t, p[i][2] + h, p[i][1] + edge[i][1] * t], h = r.w / 2; let run = 0;
    for (let i = 0; i + 1 < p.length; i++) {
      k.face('plaster', '#555554', [V(i, -h, .035), V(i + 1, -h, .035), V(i + 1, h, .035), V(i, h, .035)], up); k.face('plaster', '#948d80', [V(i, -h, -.9), V(i + 1, -h, -.9), V(i + 1, h, -.9), V(i, h, -.9)], down);
      for (const e of [-1, 1]) { const m = [0, 2].map(j => (V(i, e * h, 0)[j] + V(i + 1, e * h, 0)[j]) / 2), n = [edge[i][0] * e, 0, edge[i][1] * e]; if (covered(...m, r)) continue; const g = G(...m), y = (p[i][2] + p[i + 1][2]) / 2, base = y - g < 4 ? g - y - .5 : -.9; k.face('stone', PALE, [V(i, e * h, base), V(i + 1, e * h, base), V(i + 1, e * h, .3), V(i, e * h, .3)], n); if (y - g > .7) rail(V(i, e * (h - .1), .05), V(i + 1, e * (h - .1), .05), 3); }
      run += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (run > 15) { run = 0; const [d, s, y] = p[i], g = G(d, s); if (y - g > 3 && !(Math.abs(s) < half(d) + 1) && !world.nearRoad(...at(d, s), o => o.c < 9 && !o.b && !o.u)?.d < 7) { k.lathe('plaster', CONCRETE, d, s, [[.65, g - 1], [.6, y - 1.5]], 12); k.box('plaster', CONCRETE, d, y - 1.6, s, 1.2, .75, r.w * .7, Math.atan2(edge[i][1], edge[i][0]) - Math.PI / 2); } }
    }
  }
  k.build(world.group); return k;
}

function river(k, Y, G) { // steel arches under the road, on piers of stone
  const span = (EAST - WEST) / SPANS, K = 12, ribs = [-11.4, -6.9, -2.3, 2.3, 6.9, 11.4], down = [0, -1, 0];
  for (let i = 0; i < SPANS; i++) {
    const a = WEST + span * i + (i ? 2.1 : 0), b = WEST + span * (i + 1) - (i < SPANS - 1 ? 2.1 : 0), y0 = Math.max(4.6, Math.min(Y(a), Y(b)) - 12.6), A = t => [a + (b - a) * t, y0 + (Math.min(Y((a + b) / 2)) - 2.1 - y0) * (1 - (2 * t - 1) ** 2)];
    for (const s of ribs) {
      const rim = Math.abs(s) > 11; for (let j = 0; j < K; j++) { const [d, y] = A(j / K), [f, z] = A((j + 1) / K), P = (q, h, w) => [q[0], q[1] + h, s + w], p = [d, y], q = [f, z];
        for (const e of [-1, 1]) k.face('metal', rim ? STEEL : DARK, [P(p, -.55, e * .25), P(q, -.55, e * .25), P(q, .55, e * .25), P(p, .55, e * .25)], [0, 0, e]); k.face('metal', STEEL, [P(p, .55, -.4), P(q, .55, -.4), P(q, .55, .4), P(p, .55, .4)], [0, 1, 0]); k.face('metal', DARK, [P(p, -.55, -.4), P(q, -.55, -.4), P(q, -.55, .4), P(p, -.55, .4)], down);
        if (j) { const t = Y(d) - 1.3; if (t - y > .8) k.bar('metal', rim ? STEEL : DARK, [d, y + .5, s], [d, t, s], .2, .2, 4); }
      }
      k.face('metal', rim ? STEEL : DARK, [[a, Y(a) - 1.5, s + Math.sign(s) * .2], [b, Y(b) - 1.5, s + Math.sign(s) * .2], [b, Y(b) - .7, s + Math.sign(s) * .2], [a, Y(a) - .7, s + Math.sign(s) * .2]], [0, 0, Math.sign(s)]);
    }
    for (let j = 1; j < K; j++) { const [d, y] = A(j / K); k.bar('metal', DARK, [d, y, -11.4], [d, y, 11.4], .16, .16, 4); k.bar('metal', DARK, [d, Y(d) - 1.1, -11.6], [d, Y(d) - 1.1, 11.6], .3, .3, 4); }
    k.face('metal', DARK, [[a - 2.1, Y(a) - .75, -12.4], [b + 2.1, Y(b) - .75, -12.4], [b + 2.1, Y(b) - .75, 12.4], [a - 2.1, Y(a) - .75, 12.4]], down);
    if (!i) continue; // the pier: rounded towards both sides, with a ledge where the arches stand
    const d = WEST + span * i, g = Math.min(G(d, 0), 0) - 2, body = (w, l) => [...circle(w, 9, 0, 0).slice(0, 5).map(([u, v]) => [d + u, l + v]), ...Array.from({ length: 5 }, (_, j) => { const f = Math.PI + j / 4 * Math.PI; return [d + Math.cos(f) * w, -l + Math.sin(f) * w]; })], ring = (w, l) => { const r = []; for (let j = 0; j <= 8; j++) { const f = j / 8 * Math.PI; r.push([d + Math.cos(f) * w, l + Math.sin(f) * w]); } for (let j = 0; j <= 8; j++) { const f = Math.PI + j / 8 * Math.PI; r.push([d + Math.cos(f) * w, -l + Math.sin(f) * w]); } return r; };
    k.prism('stone', '#988f80', ring(3.4, 13.4), g, 2.6); k.prism('stone', STONE, ring(2.9, 13), 2.6, y0 - .2); k.prism('stone', PALE, ring(3.15, 13), y0 - .2, y0 + .35); k.prism('stone', STONE, ring(2, 11.6), y0 + .35, Y(d) - .76, false);
  }
}

function stairs(k, Y, G) {
  for (const [a, b] of STAIRS) for (const e of [-1, 1]) {
    const w = Math.sign(b - a), t = Y(a), g = G(b, e * FLIGHT), a1 = a + w * 1.8, n = Math.round((t - g) / .19), S0 = e * 13, S1 = e * 15.75, S2 = e * 16.1, D = i => a1 + (b - a1) * i / n, H = i => t - (t - g) * i / n;
    k.face('stone', '#b7b1a5', [[a, t + .05, S0], [a1, t + .05, S0], [a1, t + .05, S1], [a, t + .05, S1]], [0, 1, 0]);
    for (let i = 0; i < n; i++) { k.face('stone', '#b7b1a5', [[D(i), H(i + 1) + .03, S0 - e * .5], [D(i + 1), H(i + 1) + .03, S0 - e * .5], [D(i + 1), H(i + 1) + .03, S1], [D(i), H(i + 1) + .03, S1]], [0, 1, 0]); k.face('stone', '#8f887b', [[D(i), H(i) + .03, S0 - e * .5], [D(i), H(i) + .03, S1], [D(i), H(i + 1) + .03, S1], [D(i), H(i + 1) + .03, S0 - e * .5]], [w, 0, 0]); }
    // the wall on the open side, with a handrail that follows the steps, and round windows in it
    const foot = Math.min(G(a, S2), G(b, S2)) - 1, top = [[a - w * .35, t + 1.05], [a1, t + 1.05], [b, g + 1.15]]; for (let i = 0; i < 2; i++) { const [p, y] = top[i], [q, z] = top[i + 1]; k.face('stone', CONCRETE, [[p, foot, S2], [q, foot, S2], [q, z, S2], [p, y, S2]], [0, 0, e]); k.face('stone', CONCRETE, [[p, foot, S1], [q, foot, S1], [q, z, S1], [p, y, S1]], [0, 0, -e]); k.face('stone', PALE, [[p, y, S1 - e * .08], [q, z, S1 - e * .08], [q, z, S2 + e * .08], [p, y, S2 + e * .08]], [0, 1, 0]); }
    k.face('stone', CONCRETE, [[b, foot, S1], [b, foot, S2], [b, g + 1.15, S2], [b, g + 1.15, S1]], [w, 0, 0]); k.face('stone', CONCRETE, [[a - w * .35, foot, S0 - e * .6], [a - w * .35, foot, S2], [a - w * .35, t + 1.05, S2], [a - w * .35, t + 1.05, S0]], [-w, 0, 0]); k.face('stone', CONCRETE, [[a, t, S0], [a, t, S1], [a, t + 1.05, S1], [a, t + 1.05, S0]], [w, 0, 0]); k.face('stone', PALE, [[a - w * .35, t + 1.05, S0], [a, t + 1.05, S0], [a, t + 1.05, S2], [a - w * .35, t + 1.05, S2]], [0, 1, 0]);
    k.box('stone', PALE, a - w * .2, t + 1.05, e * 15.9, .7, .9, .7); k.lathe('stone', PALE, a - w * .2, e * 15.9, [[.3, t + 1.95], [.42, t + 2.2], [.3, t + 2.5], [0, t + 2.7]], 10);
  }
  for (const e of [-1, 1]) { // across the street from the first stairs, a bastion of the same shape
    const c = -488.6, g = Math.min(G(c - 7, e * 15), G(c + 7, e * 15)) - 1, r = rect(c - 6.9, Math.min(e * 12.4, e * 15.4), c + 6.9, Math.max(e * 12.4, e * 15.4)), y = Math.min(Y(c - 7), Y(c + 7)) - .78; k.prism('stone', CONCRETE, r, g, y); k.cornice('stone', PALE, r, [[.2, y - .5, y]]);
    for (const o of [-4.4, 0, 4.4]) { k.box('stone', '#8f887b', c + o, g + 4, e * 15.42, 1.5, 3, .1); k.box('glass', '#2b373d', c + o, g + 4.2, e * 15.45, 1.1, 2.6, .1); }
  }
}

// the four towers where the river begins and ends: Szyller gave them the look of the Polish Renaissance
function towers(k, Y, G) {
  for (const [c, a, b] of TOWERS) for (const e of [-1, 1]) {
    const y = Y(c), g = Math.min(G(c, e * 14), G(c, e * 23), G(b, e * 14)) - 1.5, sq = (d, s, w, h) => rect(d - w, Math.min(s - h, s + h), d + w, Math.max(s - h, s + h)), mid = e * 16.5, r = sq(c, mid, 3.3, 3.3), n = 10;
    const apse = q => [[c - q, e * 19.6], ...Array.from({ length: n + 1 }, (_, i) => { const f = Math.PI * (1 - i / n); return [c + Math.cos(f) * q, e * (19.6 + Math.sin(f) * q)]; }), [c + q, e * 19.6]];
    // below the road: a base with stairs inside, and the block that ties it to the bridge
    const lower = [{ y: g + 4, h: 2.4, w: .9, arch: true, deep: .5, trim: PALE }, { y: g + 8.6, h: 2, w: .9, arch: true, deep: .5, trim: PALE }], o = { mat: 'stone', col: STONE, bay: 3.1, min: 2.4 };
    k.facade(r, g, y + .1, lower, o); k.prism('stone', STONE, apse(3.1), g, y + 3.6, false); k.cornice('stone', PALE, sq(c, mid, 3.3, 3.3), [[.22, g + 1.5, g + 2.6], [.3, y - .5, y + .1]]);
    const s0 = Math.min(e * 12.4, e * 15.8), s1 = Math.max(e * 12.4, e * 15.8), tie = rect(a, s0, b, s1), t = Math.min(Y(a), Y(b)) + .16; k.prism('stone', STONE, tie, g, t); k.cornice('stone', PALE, tie, [[.25, t - .8, t - .25]]);
    for (const [p, q] of [[a, c - 3.3], [c + 3.3, b]]) if (q - p > 1) { const n = Math.round((q - p) / .55); k.box('stone', PALE, (p + q) / 2, t + .85, e * 15.6, q - p, .2, .42); for (let i = 0; i < n; i++) k.lathe('stone', PALE, p + (i + .5) * (q - p) / n, e * 15.6, [[.1, t], [.17, t + .25], [.08, t + .6], [.13, t + .85]], 6); }
    // above it: a room with a door to the pavement, a loggia, an attic with little spires, and a steep roof
    const z1 = y + 5.2, z2 = y + 9.4, door = [{ y: y + .2, h: 3.1, w: 1.5, arch: true, deep: .6, trim: PALE }], pane = [{ y: y + 1.7, h: 1.9, w: 1, arch: true, deep: .35, trim: PALE, sill: PALE }];
    k.facade(r, y + .1, z1, pane, { ...o, bay: 3.2, not: w => w.n[1] * e < -.5 }); k.facade(r, y + .1, z1, door, { ...o, bay: 7, not: w => !(w.n[1] * e < -.5) }); k.cornice('stone', PALE, r, [[.12, z1 - .7, z1 - .45], [.35, z1 - .25, z1]]);
    k.facade(r, z1, z2, [{ y: z1 + .95, h: 2.35, w: 1.35, arch: true, deep: 1, trim: PALE }], { ...o, bay: 2.1, glass: ['#1c1d1c', '#222423'] }); k.cornice('stone', PALE, r, [[.12, z1 + .75, z1 + .95], [.3, z2 - .5, z2 - .3], [.5, z2 - .3, z2]]);
    k.walls('stone', STONE, r, z2, z2 + 1.3); k.cap('stone', PALE, r, z2 + 1.3); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.pinnacle('stone', PALE, c + u * 3, mid + v * 3, z2 + 1.3, 2.1, .55); for (const [u, v] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { k.box('stone', PALE, c + u * 3.15, z2 + 1.3, mid + v * 3.15, u ? .35 : 2.2, .75, v ? .35 : 2.2); k.pinnacle('stone', PALE, c + u * 3.15, mid + v * 3.15, z2 + 2.05, 1.1, .4); }
    const roof = sq(c, mid, 2.65, 2.65); k.hip('tile', '#74452f', roof, z2 + 1.3, z2 + 5.4, .16); k.lathe('bronze', '#5f7f70', c, mid, [[.42, z2 + 5.4], [.5, z2 + 5.8], [.12, z2 + 6.4], [.06, z2 + 7.6], [0, z2 + 7.7]], 10);
    // half a cone over the rounded side
    const p = apse(3.4), top = [c, y + 6.2, e * 19.6]; k.cap('stone', PALE, apse(3.3), y + 3.6); for (let i = 0; i + 1 < p.length; i++) { const [u, v] = p[i], [m, w] = p[i + 1]; k.face('tile', '#74452f', [[u, y + 3.6, v], [m, y + 3.6, w], top], [(u + m) / 2 - c, 3, (v + w) / 2 - e * 19.6]); }
    for (let i = 1; i < n; i += 3) { const f = Math.PI * i / n, u = Math.cos(f), v = Math.sin(f) * e; k.box('glass', '#2a3338', c + u * 3.02, y + 1.2, e * 19.6 + v * 3.02, .7, 1.7, .5, Math.atan2(v, u) + Math.PI / 2); }
    k.box('stone', PALE, c, y + 3.75, e * 13.12, 1.3, 1.2, .2); k.box('stone', '#8d8371', c, y + 3.9, e * 13.05, .8, .85, .2); // a shield over the door
  }
}
