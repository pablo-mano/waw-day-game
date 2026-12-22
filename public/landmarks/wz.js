// The W-Z route by the Old Town: the cuttings, the tunnel under Castle Square, and the escalators from the road up to the square.
import { Kit, picture, ccw, grow } from './kit.js';
import { TILE, win } from './route.js';

const E = -64, W = [-266, -1001.3], ROAD = 21.5, HALF = 8.5, HIGH = 5.2; // the ends of the tunnel, the road at its eastern end, half its width, its height
const STONE = '#b9ab90', PALE = '#cbbfa6', DOOR = [-1045.6, -1040.4, 3]; // the way to the escalators: from, to, height
const TOP = [-135.8, -1052.2], RUN = 19, DIR = [-.9923, -.1241], GO = 2.3, PITCH = .4, SPEED = .62; // the escalators: upper end, length on the map, which way they rise, half their width
const HOUSE = [-133, -1053.5]; // a spot inside the house they come up in
const mix = (a, b, t) => a + (b - a) * t;

export class WZ {
  constructor(world, ways) { this.w = world; this.ways = ways; }
  // before the city is built: the shape of the ground, and the roads and rails that the map leaves out because of the tunnel
  prepare() {
    const { w, ways } = this, raw = (x, z) => w.hill(x, z), d = w.wz;
    // the eastern cutting, wide enough for the two slip roads beside the main one, up to where the hillside is as low as the road
    const st = [[E, -1015.5, -1050], [-35.4, -1012.3, -1052.5], [-31, -1011.9, -1053], [-8, -1002.2, -1054], [20, -1001.8, -1054.5], [40, -1004.5, -1057], [72, -1010.5, -1066.5]], y = [ROAD, 21.5, 21.5, 21.5, 21.5, 21.4];
    for (let i = 0; i + 1 < st.length; i++) { const [a, s, n] = st[i], [b, S, N] = st[i + 1], e = y[i + 1]; ways.pit([[a, s, y[i]], [b, S, e ?? raw(b, S)], [b, N, e ?? raw(b, N)], [a, n, y[i]]]); }
    ways.pit([[-35.4, -1052.5, ROAD], [-31, -1053, ROAD], [-31, -1069, raw(-31, -1069)], [-35.4, -1069, raw(-35.4, -1069)]]); // steps up to the castle gardens
    // the western one, rising to plac Bankowy
    const ax = [[...W, 26], [-300, -995.2, 27.7], [-340, -988.2, 30], [-370, -983, 31.9], [-398, -977.9, null]], half = [11, 11, 10.6, 10.2, 9.5], rim = ax.map(([x, z, h], i) => { const p = ax[Math.max(0, i - 1)], q = ax[Math.min(ax.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l; return [1, -1].map(e => { const X = x + nx * half[i] * e, Z = z + nz * half[i] * e; return [X, Z, h ?? raw(X, Z)]; }); });
    this.west = [rim[0][0], rim[0][1]]; for (let i = 0; i + 1 < rim.length; i++) ways.pit([rim[i][0], rim[i + 1][0], rim[i + 1][1], rim[i][1]]);
    // the tunnel and the passage
    const line = []; for (let i = 0; i < d.road.length; i += 2) { const x = d.road[i] / 10, z = d.road[i + 1] / 10; if (x < E - 5 && x > W[0] + 5) line.push([x, z]); } const all = [[E, -1026.2], ...line, W]; let len = 0; const at = all.map((p, i) => i ? len += Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) : 0);
    this.tunnel = ways.way({ p: all.map((p, i) => [...p, mix(ROAD, 26, at[i] / len)]), w: HALF, h: HIGH, end: 1.6, road: true });
    const ty = this.top = raw(...TOP), foot = [TOP[0] - DIR[0] * RUN, TOP[1] - DIR[1] * RUN], k = this.k = (ty - ROAD) / RUN, open = this.open = 3.4 / k; this.foot = foot;
    this.lanes = [{ t: -1.45, half: .6, v: SPEED }, { t: 0, half: .7, v: 0 }, { t: 1.45, half: .6, v: -SPEED }]; let last = 0;
    this.stairs = ways.way({ p: [[E, -1043, ROAD], [...foot, ROAD], [...TOP, ty]], w: GO, h: 3, end: .5, roof: (s, f) => last - s < open ? ty + 3.6 : f + 3, lane: q => last - q.s >= RUN || q.s >= last ? null : this.lanes.reduce((a, b) => Math.abs(b.t - q.t) - b.half < Math.abs(a.t - q.t) - a.half ? b : a) }); last = this.stairs.len;
    const P = (s, t) => [TOP[0] - DIR[0] * s - DIR[1] * t, TOP[1] - DIR[1] * s + DIR[0] * t], r = [P(0, -GO), P(0, GO), P(open, GO), P(open, -GO)]; this.P = P; const g = r.map(p => p); if (cross(g) < 0) g.reverse(); ways.gaps.push({ r: g, box: [Math.min(...g.map(p => p[0])), Math.min(...g.map(p => p[1])), Math.max(...g.map(p => p[0])), Math.max(...g.map(p => p[1]))] });
    this.roads(raw); this.solids();
  }
  roads() {
    const { w } = this, d = w.wz, dm = v => Math.round(v * 10), name = 'Aleja „Solidarności”';
    const split = (p, xs) => { const out = [[p[0], p[1]]]; for (let i = 2; i < p.length; i += 2) { const [a, b] = out[out.length - 1], c = p[i], e = p[i + 1]; for (const x of xs.map(dm).filter(x => (x - a) * (x - c) < 0).sort((u, v) => Math.abs(u - a) - Math.abs(v - a))) out.push([x, Math.round(b + (e - b) * (x - a) / (c - a))]); out.push([c, e]); } return out; };
    const parts = (o, xs, kind) => { const l = split(o.p, xs), res = []; let cur = [l[0]], k = null; for (let i = 1; i < l.length; i++) { const m = kind((l[i - 1][0] + l[i][0]) / 20); if (k !== null && m !== k) { res.push([k, cur]); cur = [l[i - 1]]; } k = m; cur.push(l[i]); } res.push([k, cur]); return res.map(([k, c]) => { const q = { ...o, p: c.flat() }; delete q.b; if (k) q[k] = 1; return q; }); };
    const under = x => x < -66.2 && x > W[0] ? 'u' : x > 72 && x < 935 ? 'b' : '';
    // the ends of the tram lines are those of the rails they join
    const ends = new Set(); for (const o of w.roads) if (o.c === 20) for (const i of [0, o.p.length - 2]) ends.add(o.p[i] + ',' + o.p[i + 1]); const snap = p => { for (const i of [0, p.length - 2]) for (const dx of [0, -1, 1]) for (const dz of [0, -1, 1]) if (ends.has(`${p[i] + dx},${p[i + 1] + dz}`)) { p[i] += dx; p[i + 1] += dz; return snap2(p, i, ends); } return p; }, snap2 = (p, i) => { const j = i ? 0 : p.length - 2; for (const dx of [0, -1, 1]) for (const dz of [0, -1, 1]) if (ends.has(`${p[j] + dx},${p[j + 1] + dz}`)) { p[j] += dx; p[j + 1] += dz; return p; } return p; };
    const add = [...parts({ c: 3, n: name, p: d.road }, [W[0]], under), ...d.trams.flatMap(p => parts({ c: 20, p: snap([...p]) }, [-66.3, W[0], 72, 935], under))];
    // the main road and the pavements beside it are on the ground, not on a bridge, as far as the viaduct
    w.roads = w.roads.flatMap(o => { if (!o.b || o.c > 12) return [o]; const n = o.p.length, x = [o.p[0], o.p[n - 2]], z = [o.p[1], o.p[n - 1]]; return Math.min(...x) < 0 && Math.max(...x) > 1000 && Math.min(...x) > -700 && Math.min(...z) > -11700 && Math.max(...z) < -10100 ? parts(o, [72], under) : [o]; });
    w.roads.push(...add);
    // paths do not go over the edge of a cutting
    const B = this.ways.box; w.roads = w.roads.flatMap(o => {
      if (o.b || o.u || o.c > 15 || !o.p.some((v, i) => !(i % 2) && v / 10 > B[0] - 30 && v / 10 < B[2] + 30 && o.p[i + 1] / 10 > B[1] - 30 && o.p[i + 1] / 10 < B[3] + 30)) return [o];
      const out = []; let cur = [o.p[0], o.p[1]]; for (let i = 2; i < o.p.length; i += 2) { const a = o.p[i - 2] / 10, b = o.p[i - 1] / 10, c = o.p[i] / 10, e = o.p[i + 1] / 10, n = Math.ceil(Math.hypot(c - a, e - b) / .5) || 1; let y = (a > E - 3 && this.ways.find(a, b, ROAD)?.floor) || w.land(a, b), fall = false; for (let k = 1; k <= n && !fall; k++) { const X = a + (c - a) * k / n, Z = b + (e - b) * k / n, h = this.ways.find(X, Z, y)?.floor ?? w.land(X, Z); fall = Math.abs(h - y) > .9; y = h; } if (fall) { if (cur.length > 2) out.push(cur); cur = [o.p[i], o.p[i + 1]]; } else cur.push(o.p[i], o.p[i + 1]); } if (cur.length > 2) out.push(cur);
      if (out.length === 1 && out[0].length === o.p.length) return [o]; return out.map(p => ({ ...o, p }));
    });
    // the way up the steps and through the passage, joined to the paths at both ends
    const node = (x, z, r = 25) => { let b = null, bd = r; for (const o of w.roads) if (o.c >= 9 && o.c <= 15 && !o.x && !o.b && !o.u) for (let i = 0; i < o.p.length; i += 2) { const q = Math.hypot(o.p[i] / 10 - x, o.p[i + 1] / 10 - z); if (q < bd && Math.abs(w.land(o.p[i] / 10, o.p[i + 1] / 10) - w.land(x, z)) < 2) { bd = q; b = [o.p[i], o.p[i + 1]]; } } return b || [dm(x), dm(z)]; };
    this.door = this.P(-4, 8.5); const out = this.P(-4, 11.5), low = node(-34, -1046), P = l => l.flatMap(p => p.map(dm)), up = node(...out);
    w.roads.push({ c: 10, u: 1, p: [...low, ...P([[E + 2, -1043], this.foot, TOP, this.P(-3, 0), this.door, out]), ...up] }, { c: 13, p: [...low, ...P([[-33.2, -1052], [-33.2, -1069.5]]), ...node(-20, -1069.5, 40)] });
  }
  solids() { // walls that keep people in or out
    const { w, ways } = this, add = (a, b, y0, y1, t = .35, more = {}) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l * t / 2, z = (b[1] - a[1]) / l * t / 2; w.buildings.push({ r: [a[0] - z, a[1] + x, b[0] - z, b[1] + x, b[0] + z, b[1] - x, a[0] + z, a[1] - x].map(v => Math.round(v * 10)), h: y1 - y0, y: y0, g: -1, hide: -1, ...more }); };
    const face = (a, b) => (Math.abs(a[0] - E) < .1 && Math.abs(b[0] - E) < .1) || [a, b].every(p => this.west.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < .1)); this.rim = ways.edges(face);
    for (const { p, q, n } of this.rim) if (Math.max(p[3] - p[2], q[3] - q[2]) > .9) add([p[0] + n[0] * .2, p[1] + n[1] * .2], [q[0] + n[0] * .2, q[1] + n[1] * .2], Math.min(p[3], q[3]), Math.max(p[3], q[3]) + 1.05);
    // the two walls with the mouths of the tunnel
    const y = w.land(E - 1, -1030); this.sq = y; for (const [a, b] of [[-1050, DOOR[0]], [DOOR[1], -1026.2 - HALF], [-1026.2 + HALF, -1015.5]]) add([E, a], [E, b], y, y + 1.05); add([E - .2, -1050], [E - .2, -1015.5], y, y + 1.05, .35, { from: y - 2 });
    const [a, b] = this.west, L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = s => [mix(a[0], b[0], s / L), mix(a[1], b[1], s / L)], c = L / 2, Y = this.wy = w.hill(...W); add(a, at(c - HALF), Y, Y + 1.05); add(at(c + HALF), b, Y, Y + 1.05); add(a, b, Y, Y + 1.05, .35, { from: Y - 2 });
    // the house at the top: hollow, with a door to the square
    const o = this.house = w.buildings.find(o => !o.hide && o.r.length < 30 && ring(o).some(p => Math.hypot(p[0] + 122, p[1] + 1046) < 2.5) && ring(o).some(p => Math.hypot(p[0] + 142, p[1] + 1061) < 2.5)); if (!o) throw new Error('the house with the escalators is gone');
    o.hide = 'john'; o.m = Math.max(o.m || 0, 3); o.hollow = true; const r = this.ring = ccw(ring(o)); this.edge = r.reduce((b, p, i) => { const q = r[(i + 1) % r.length], d = gap(p, q, this.door); return d < b[0] ? [d, i] : b; }, [1e9, 0])[1];
    r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (i !== this.edge) return add(p, q, y, y + o.h, .6); const s = ((this.door[0] - p[0]) * (q[0] - p[0]) + (this.door[1] - p[1]) * (q[1] - p[1])) / l, f = t => [mix(p[0], q[0], t / l), mix(p[1], q[1], t / l)]; this.gate = s; add(p, f(s - 1.6), y, y + o.h, .6); add(f(s + 1.6), q, y, y + o.h, .6); });
    const P = this.P, g = GO + .12, O = this.open; for (const [p, q] of [[P(0, -g), P(O, -g)], [P(0, g), P(O, g)], [P(O, -g), P(O, g)]]) add(p, q, y, y + 1, .2, { from: y - 1.4 });
    ways.rooms.push({ r, x: HOUSE[0], z: HOUSE[1], d: 20, y: this.top, h: 3.6 });
    for (const b of w.buildings) if (!b.hide && !b.m) { const [x, z] = ring(b)[0], l = this.ways.low(x, z); if (l !== null && b.h < 6) b.y = l; } // a kiosk stands on the lowered ground
  }

  // ---------- what one sees ----------
  build(parent) {
    const k = new Kit(0, 0, 0), up = [0, 1, 0]; this.walls(k); this.tube(k); this.shaft(k); this.home(k); k.build(parent); this.belts(parent); return k;
  }
  walls(k) {
    for (const { p, q, n } of this.rim) {
      const t = Math.max(p[3] - p[2], q[3] - q[2]), N = [-n[0], 0, -n[1]], at = (a, y, o) => [a[0] + n[0] * o, y, a[1] + n[1] * o]; k.face('stone', STONE, [at(p, p[2] - .3, 0), at(q, q[2] - .3, 0), at(q, q[3] + .02, 0), at(p, p[3] + .02, 0)], N); if (t < .9) continue;
      const rail = (o0, o1, y0, y1, col) => { for (const [o, s] of [[o0, 1], [o1, -1]]) k.face('stone', col, [at(p, p[3] + y0, o), at(q, q[3] + y0, o), at(q, q[3] + y1, o), at(p, p[3] + y1, o)], N.map(v => v * s)); k.face('stone', col, [at(p, p[3] + y1, o0), at(q, q[3] + y1, o0), at(q, q[3] + y1, o1), at(p, p[3] + y1, o1)], [0, 1, 0]); }; rail(0, .34, -.1, .95, STONE); rail(-.07, .41, .95, 1.07, PALE);
    }
    // steps by the slip road
    const s = this.ways.pits.find(o => Math.abs(o.box[0] + 35.4) < .1), n = 56; for (let i = 0; i < n; i++) { const z = z => this.ways.low(-33, z) ?? 0, a = -1053 - i / n * 15.9, b = a - 15.9 / n, y = Math.max(z(a - .01), z(b + .01)); k.box('stone', '#a89d8a', -33.2, y - .5, (a + b) / 2, 4.3, .52, 15.9 / n); }
    // the wall over the road, under the square
    const wall = (w, y0, y1, holes) => { // openings: [from, to, height above y0]
      let a = 0; for (const [p, q, h] of holes) { k.panel('stone', STONE, w, a, p, y0 - .3, y1); k.panel('stone', STONE, w, p, q, y0 + h, y1); a = q; for (const [s, e] of [[p - .55, p], [q, q + .55]]) k.block('stone', PALE, w, s, e, y0 - .3, y0 + h + .55, .18, -.6); k.block('stone', PALE, w, p, q, y0 + h, y0 + h + .55, .18, -.6); } k.panel('stone', STONE, w, a, w.L, y0 - .3, y1);
      k.block('stone', PALE, w, 0, w.L, y0 - .3, y0 + .35, .12); for (const h of [y1 - .35, y1 + .95]) k.block('stone', PALE, w, 0, w.L, h, h + .15, .16, -.45); k.panel('stone', STONE, w, 0, w.L, y1 - .2, y1 + .95, 0); k.face('stone', STONE, [w.p(0, y1 - .2, -.34), w.p(w.L, y1 - .2, -.34), w.p(w.L, y1 + .95, -.34), w.p(0, y1 + .95, -.34)], w.N.map(v => -v));
      for (let s = 2; s < w.L; s += 4) if (!holes.some(([p, q]) => s > p - 1 && s < q + 1)) k.block('stone', PALE, w, s - .3, s + .3, y0, y1 - .35, .1);
    };
    const e = k.side([E, -1050], [E, -1015.5]), flip = e.n[0] < 0 ? k.side([E, -1015.5], [E, -1050]) : e, z = v => flip === e ? v + 1050 : -1015.5 - v, H = [[z(-1026.2 - HALF), z(-1026.2 + HALF), HIGH], [z(DOOR[0]), z(DOOR[1]), DOOR[2]]].map(([a, b, h]) => [Math.min(a, b), Math.max(a, b), h]).sort((a, b) => a[0] - b[0]); wall(flip, ROAD, this.sq, H);
    const [p, q] = this.west, a = k.side(p, q), b = a.n[0] < 0 ? a : k.side(q, p); wall(b, 26, this.wy, [[b.L / 2 - HALF, b.L / 2 + HALF, HIGH]]);
    k.sign(board(['Plac Zamkowy', 'schody ruchome']), E + .22, ROAD + DOOR[2] + 1.35, (DOOR[0] + DOOR[1]) / 2, 5.2, 1.3, [1, 0], .35);
    for (const v of [z(DOOR[0]) , z(DOOR[1])]) { const c = flip.p(v, ROAD + 2.6, .55); k.box('metal', '#26231f', c[0], c[1], c[2], .16, .5, .3); k.box('lamp', '#ffe2ae', c[0] + .09, c[1] + .06, c[2], .04, .36, .22); }
  }
  // a strip along a covered way from t0 to t1 at height h over its floor
  strip(k, o, mat, col, t0, t1, h, up = 1, from = 0, to = o.len, h1 = h) {
    const at = (i, t, h) => { const p = o.p, q = p[i], a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; if (i === 0 && Math.abs(q[0] - E) < .1) { ux = -1; uz = 0; } return [q[0] - uz * t, q[2] + h, q[1] + ux * t]; };
    for (let i = 0; i + 1 < o.p.length; i++) { if (o.at[i] < from - .01 || o.at[i + 1] > to + .01) continue; const a = at(i, t0, h), b = at(i + 1, t0, h), c = at(i + 1, t1, h1), d = at(i, t1, h1); k.face(mat, col, [a, b, c, d], Math.abs(t1 - t0) < .001 ? (() => { const s = Math.sign(t0) * -up, dx = b[0] - a[0], dz = b[2] - a[2]; return [-dz * s, 0, dx * s]; })() : [0, up, 0]); }
  }
  tube(k) {
    const o = this.tunnel, S = (...a) => this.strip(k, o, ...a), H = HALF; S('indoor', '#5a5958', -7, 7, .03); for (const e of [-1, 1]) {
      S('tiles', '#a59f94', e * 7, e * H, .16); S('tiles', '#8d877c', e * 7, e * 7, 0, 1, 0, o.len, .16); S('tiles', '#d8cfb8', e * H, e * H, 0, 1, 0, o.len, 2.4); S('tiles', '#6d5a48', e * (H - .03), e * (H - .03), 2.4, 1, 0, o.len, 2.62); S('indoor', '#c3baa6', e * H, e * H, 2.6, 1, 0, o.len, 4.2); S('indoor', '#cdc6b6', e * H, e * (H - 1.4), 4.2, -1, 0, o.len, HIGH); S('lamp', '#ffe9c2', e * (H - 1.75), e * (H - 1.5), HIGH - .04, -1);
      for (const [c, d] of [[1.05, .07], [2.49, .07]]) S('metal', '#8b8782', e * c, e * (c + d), .05);
    }
    S('indoor', '#cdc6b6', 1.4 - H, H - 1.4, HIGH, -1); S('indoor', '#d8d5cc', -.08, .08, .045);
    // ribs of the vault
    for (let s = 6; s < o.len - 3; s += 6) { let i = 0; while (o.at[i + 1] < s) i++; const f = (s - o.at[i]) / (o.at[i + 1] - o.at[i]), p = [0, 1, 2].map(j => mix(o.p[i][j], o.p[i + 1][j], f)), a = Math.atan2(o.p[i + 1][1] - o.p[i][1], o.p[i + 1][0] - o.p[i][0]); k.box('indoor', '#b9b1a0', p[0], p[2] + HIGH - .22, p[1], .5, .24, H * 2 - 2.6, a); }
  }
  shaft(k) {
    const o = this.stairs, S = (...a) => this.strip(k, o, ...a), b = o.at[1], y = this.top, P = (s, t, h) => { const p = this.P(s, t); return [p[0], y - this.k * s + h, p[1]]; }, G = GO, up = [0, 1, 0];
    S('tiles', '#9d968a', -G, G, .02, 1, 0, b); S('indoor', '#d9d2c2', -G, G, 3, -1, 0, b); S('lamp', '#fff0d0', -.22, .22, 2.96, -1, 0, b); for (const e of [-1, 1]) { S('tiles', '#cfc2a4', e * G, e * G, 0, 1, 0, b, 1.5); S('tiles', '#7d6a55', e * (G - .02), e * (G - .02), 1.5, 1, 0, b, 1.64); S('indoor', '#d9d2c2', e * G, e * G, 1.6, 1, 0, b, 3); }
    const side = e => { const p = P(0, 0, 0), q = P(0, -e, 0); return [q[0] - p[0], 0, q[2] - p[2]]; };
    for (const e of [-1, 1]) k.face('tiles', '#cfc2a4', [P(0, e * G, 0), P(RUN, e * G, 0), P(RUN, e * G, 3), P(this.open, e * G, 3), [...P(0, e * G, 0)].map((v, i) => i === 1 ? y + .02 : v)], side(e));
    k.face('indoor', '#d9d2c2', [P(this.open, -G, 3), P(RUN, -G, 3), P(RUN, G, 3), P(this.open, G, 3)], [0, -1, 0]); for (let s = this.open + 1; s < RUN - 1; s += 2.4) k.face('lamp', '#fff0d0', [P(s, -.2, 2.95), P(s + 1.4, -.2, 2.95), P(s + 1.4, .2, 2.95), P(s, .2, 2.95)], [0, -1, 0]);
    const n = Math.round((y - ROAD) / .165), ds = RUN / n, h = (y - ROAD) / n; for (let i = 0; i < n; i++) { const Y = y - i * h, Q = (s, t, v) => { const p = this.P(s, t); return [p[0], v, p[1]]; }; k.face('tiles', '#b5aa97', [Q(i * ds, -.7, Y), Q((i + 1) * ds, -.7, Y), Q((i + 1) * ds, .7, Y), Q(i * ds, .7, Y)], up); k.face('tiles', '#8f8677', [Q((i + 1) * ds, -.7, Y), Q((i + 1) * ds, .7, Y), Q((i + 1) * ds, .7, Y - h), Q((i + 1) * ds, -.7, Y - h)], [-DIR[0], 0, -DIR[1]]); }
    // the balustrades between the lanes, with black handrails
    for (const [a, c] of [[-GO, -2.05], [-.85, -.7], [.7, .85], [2.05, GO]]) { k.face('metal', '#8f9294', [P(0, a, .55), P(RUN, a, .55), P(RUN, c, .55), P(0, c, .55)], up); for (const t of [a, c]) k.face('metal', '#a9adb0', [P(-.3, t, -.3), P(RUN + .2, t, -.3), P(RUN + .2, t, .55), P(-.3, t, .55)], side(t === a ? 1 : -1)); const m = (a + c) / 2; k.face('metal', '#76797b', [P(-.3, a, -.2), P(-.3, c, -.2), P(-.3, c, .55), P(-.3, a, .55)], [DIR[0], 0, DIR[1]]); k.face('metal', '#76797b', [P(RUN + .2, a, -.2), P(RUN + .2, c, -.2), P(RUN + .2, c, .55), P(RUN + .2, a, .55)], [-DIR[0], 0, -DIR[1]]); k.bar('metal', '#17181a', P(-.35, m, .86), P(RUN + .3, m, .86), .055); for (let s = 0; s <= RUN; s += 1.9) k.bar('metal', '#8f9294', P(s, m, .5), P(s, m, .84), .025, .025, 4); }
    for (const t of [-1.45, 1.45]) { k.face('metal', '#6d7174', [P(-.9, t - .6, 0), P(.1, t - .6, 0), P(.1, t + .6, 0), P(-.9, t + .6, 0)].map(p => [p[0], y + .03, p[2]]), up); k.face('metal', '#6d7174', [P(RUN - .3, t - .6, 0), P(RUN + .9, t - .6, 0), P(RUN + .9, t + .6, 0), P(RUN - .3, t + .6, 0)].map(p => [p[0], ROAD + .05, p[2]]), up); }
    // railings round the opening in the floor above
    const R = (a, b) => { k.bar('metal', '#2a2b2d', [a[0], y + 1, a[1]], [b[0], y + 1, b[1]], .04); const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / .16); for (let i = 0; i <= n; i++) { const x = mix(a[0], b[0], i / n), z = mix(a[1], b[1], i / n); k.bar('metal', '#2a2b2d', [x, y, z], [x, y + 1, z], i % 8 ? .011 : .03, i % 8 ? .011 : .03, 4); } }, g = GO + .12, q = this.P, O = this.open; R(q(0, -g), q(O + .1, -g)); R(q(0, g), q(O + .1, g)); R(q(O + .1, -g), q(O + .1, g));
    k.face('indoor', '#d9d2c2', [P(O, -G, 3), P(O, G, 3), ...[G, -G].map(t => { const p = this.P(O, t); return [p[0], y + .02, p[1]]; })], [DIR[0], 0, DIR[1]]);
  }
  home(k) { // the John house: shop-front height hall below, two floors and a tiled roof above
    const r = this.ring, y = this.top, h = 3.6, T = this.sq + this.house.h, col = '#d9c08d', trim = '#efe6d2', rows = [win(1.1, 1.75, 1.05, { trim, sill: trim, hood: trim }), win(4.35, 1.6, 1.05, { trim, sill: trim })].map(q => ({ ...q, y: q.y + y + h + .35 })); k.facade(r, y + h + .35, T, rows, { mat: 'plaster', col, bay: 2.9, min: 2.4 }); k.cornice('plaster', trim, r, [[.12, y + h, y + h + .35], [.2, T - .35, T - .12], [.42, T - .12, T + .1]]); k.hip('tile', TILE, grow(four(r), .45), T + .1, T + 5, .28);
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], w = k.side(p, q), o = { mat: 'stone', col: '#c4b696', bay: 3.4, min: 2.4 }, low = [{ ...win(.9, 1.9, 1.7, { arch: true, trim: PALE }), y: y + .7, h: 2.2 }]; if (w.L < .05) return;
      const inner = (a, b, y0, y1) => k.face('indoor', '#e2d8c0', [w.p(a, y0, -.32), w.p(b, y0, -.32), w.p(b, y1, -.32), w.p(a, y1, -.32)], w.N.map(v => -v));
      if (i !== this.edge) { k.wall(w, y - .4, y + h, low, o); inner(0, w.L, y, y + h); return; }
      const s = this.gate, a = s - 1.6, b = s + 1.6, H = 2.9, cut = (u, v) => { const x = k.side([p[0] + w.d[0] * u, p[1] + w.d[1] * u], [p[0] + w.d[0] * v, p[1] + w.d[1] * v]); if (x.L > .05) k.wall(x, y - .4, y + h, low, o); }; cut(0, a); cut(b, w.L); inner(0, a, y, y + h); inner(b, w.L, y, y + h); inner(a, b, y + H, y + h); k.panel('stone', o.col, w, a, b, y + H, y + h);
      for (const [u, v] of [[a - .3, a], [b, b + .3]]) k.block('stone', PALE, w, u, v, y - .2, y + H + .3, .14, -.34); k.block('stone', PALE, w, a, b, y + H, y + H + .3, .14, -.34); const c = w.p(s, y + H + .52, .17); k.sign(board(['Trasa W-Z', 'schody ruchome']), ...c, 3.9, .56, w.n, .35); for (const u of [a - .75, b + .75]) { const c = w.p(u, y + 2.3, .25); k.box('metal', '#26231f', ...c, .2, .55, .2); k.box('lamp', '#ffe2ae', c[0], c[1] + .08, c[2], .23, .36, .23); }
    });
    k.cap('indoor', '#e6deca', r, y + h - .04, -1); const P = this.P, O = this.open; k.cap('tiles', '#a59c8c', r, (u, v) => this.w.hill(u, v) + .03, 1, [[P(0, -GO), P(0, GO), P(O, GO), P(O, -GO)]]); for (const [s, t] of [[-3.4, 0], [3, 4.6], [9, 4.6], [-3.4, 5.5]]) { const p = this.P(s, t); k.box('lamp', '#fff0d0', p[0], y + h - .1, p[1], .9, .06, .9); }
  }
  belts(parent) { // the moving steps
    this.moving = [-1.45, 1.45].map((t, i) => { const k = new Kit(0, 0, 0), n = Math.floor(RUN / PITCH) - 1, dh = this.k * PITCH; for (let j = 1; j < n; j++) { const Q = (s, u, h) => { const p = this.P(s, u); return [p[0], this.top - j * dh + h, p[1]]; }, s = j * PITCH, a = t - .58, b = t + .58; k.face('metal', '#74797d', [Q(s, a, 0), Q(s + PITCH, a, 0), Q(s + PITCH, b, 0), Q(s, b, 0)], [0, 1, 0]); k.face('metal', '#3a3e42', [Q(s + PITCH, a, 0), Q(s + PITCH, b, 0), Q(s + PITCH, b, -dh), Q(s + PITCH, a, -dh)], [-DIR[0], 0, -DIR[1]]); k.face('metal', '#d9b21c', [Q(s + PITCH - .05, a, .004), Q(s + PITCH, a, .004), Q(s + PITCH, b, .004), Q(s + PITCH - .05, b, .004)], [0, 1, 0]); } const g = k.build(parent); g.traverse(o => o.castShadow = false); return [g, i ? 1 : -1]; });
  }
  tick(t) { for (const [g, way] of this.moving || []) { const f = ((t * SPEED / PITCH) % 1 + 1) % 1, k = way > 0 ? f : 1 - f; g.position.set(-DIR[0] * PITCH * k, -this.k * PITCH * k, -DIR[1] * PITCH * k); g.updateMatrix(); g.updateMatrixWorld(true); } }
}
// the four corners of a house whose outline has small steps
const four = r => { r = [...r]; while (r.length > 4) { let m = 1e9, k = 0; r.forEach((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], s = Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])); if (s < m) { m = s; k = i; } }); r.splice(k, 1); } return r; };
const cross = r => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
const ring = o => { const r = []; for (let i = 0; i < o.r.length; i += 2) r.push([o.r[i] / 10, o.r[i + 1] / 10]); return r; };
const gap = (p, q, a) => { const x = q[0] - p[0], z = q[1] - p[1], t = Math.max(0, Math.min(1, ((a[0] - p[0]) * x + (a[1] - p[1]) * z) / (x * x + z * z || 1))); return Math.hypot(a[0] - p[0] - x * t, a[1] - p[1] - z * t); };
const board = ([a, b]) => picture(1024, 256, (c, w, h) => { c.fillStyle = '#1d3f73'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '600 112px Barlow, sans-serif'; c.fillText(a, w / 2, 96, w - 60); c.font = '500 66px Barlow, sans-serif'; c.fillText(b, w / 2, 192, w - 60); });
