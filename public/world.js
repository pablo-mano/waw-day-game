// The city: terrain, painted ground, buildings, water, bridges, trees, lamps, and the lookups the game needs.
import * as THREE from './lib/three.module.min.js';
import { Streets } from './streets.js';
import { NIGHT, SHINE, lamplit, paintLamps, shining, sparks } from './light.js';
import { prepareMetro } from './metro/index.js';
import { Ways } from './ways.js';
import { Decks } from './decks.js';
import { Stream, light, small } from './stream.js';
import { prepareBridges, buildCrossings } from './landmarks/bridges.js';
import { preparePoniatowski, buildPoniatowski } from './landmarks/poniatowski.js';
import { prepareSrednicowy, buildSrednicowy } from './landmarks/srednicowy.js';
import { MIRROR, lampUniforms } from './light.js';
import { surfaces, PICK, GRASS, ASPHALT, SETTS } from './ground.js';
import { forest, KINDS } from './trees.js';
import { trims } from './trim.js';
import { Zoo } from './zoo/index.js';
import { prepareLandmarks, buildLandmarks, tickLandmarks } from './landmarks/index.js';

export const X0 = -5280, Z0 = -3000, W = 7680, D = 5520, S = 20; // keep in step with tools/build_city.py
const CH = 240, NX = W / CH, NZ = D / CH;
const NXV = W / S + 1, NZV = D / S + 1;
// road classes, in the order the data uses
export const RW = [14, 14, 11, 9.5, 8, 6.5, 6, 5.5, 4, 6, 2.4, 1.8, 2.2, 2.4, 3, 3];
export const DRIVE = c => c >= 2 && c <= 6;
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// the height of a flat piece of ground, given three corners [x, z, y]
const plane = ([a, p, q], x, z) => { const d = (p[0] - a[0]) * (q[1] - a[1]) - (p[1] - a[1]) * (q[0] - a[0]), u = ((x - a[0]) * (q[1] - a[1]) - (z - a[1]) * (q[0] - a[0])) / d, v = ((p[0] - a[0]) * (z - a[1]) - (p[1] - a[1]) * (x - a[0])) / d; return a[2] + (p[2] - a[2]) * u + (q[2] - a[2]) * v; };

const TOWN = ['#d9a760', '#c98a63', '#8fa07a', '#e0c890', '#c77a5c', '#d8b8a0', '#a9b0a0', '#e2b56f', '#b9695a', '#cfc0a0'], WARM = ['#d9c9a8', '#cdb894', '#c9b9a4', '#d6c2a0', '#bfa988', '#cbb0a0', '#c7c0b2', '#b9a58c', '#dccfb8', '#c4a184'], PALE = ['#c9c5bb', '#d3cec2', '#bdb8ae', '#cfc4b0', '#c2c4c4'], GLASS = ['#8fa3ad', '#7f929c', '#9aa8ac', '#6f838e']; // walls: the Old Town, other old houses, blocks, office towers

export class World {
  constructor() { this.group = new THREE.Group(); this.near = new Map(); this.decks = new Decks(this); this.uniforms = { time: { value: 0 } }; this.stream = new Stream(this); }

  // first: places [x, z] that are seen right after the start, so what stands there is built before it
  async load(progress, first = []) {
    const names = ['terrain', 'buildings', 'roads', 'areas', 'bridges', 'points', 'wz', 'rail', 'zoo'];
    let done = 0;
    const got = await Promise.all(names.map(async n => {
      const r = await fetch(`./data/${n}.json`);
      if (!r.ok) throw new Error(`${n}: ${r.status}`);
      const j = await r.json(); progress(++done / names.length * .6); return j;
    }));
    names.forEach((n, i) => this[{ rail: 'railway', zoo: 'zooPlan' }[n] || n] = got[i]);
    const pause = () => new Promise(r => setTimeout(r));
    this.pts = Object.fromEntries(this.points.map(p => [p.k, p.p]));
    prepareLandmarks(this); this.ways = new Ways(this); this.ways.wz.prepare(); prepareBridges(this); preparePoniatowski(this); prepareSrednicowy(this); prepareMetro(this); this.zoo = new Zoo(this, this.zooPlan); this.index(); progress(.68); await pause();
    this.graph(); progress(.76); await pause();
    this.ground(); progress(.86); await pause();
    this.buildBuildings(); this.plants(); progress(.9); await pause();
    buildLandmarks(this); progress(.92); await pause();
    this.water(); this.buildBridges(); this.ways.wz.build(this.group); buildCrossings(this); if (this.poniatowski) buildPoniatowski(this); if (this.line) buildSrednicowy(this); this.zoo.stream(this.stream); this.lampList(); progress(.94); await pause();
    let n = 0; for (const [x, z] of first) { let t = performance.now(); for (const _ of this.stream.rushing(x, z, 450)) if (performance.now() - t > 60) { await pause(); t = performance.now(); } progress(.94 + .06 * ++n / first.length); }
    progress(1);
  }

  // ---------- lookups ----------
  h(i, j) { return this.terrain[Math.min(NZV - 1, Math.max(0, j))][Math.min(NXV - 1, Math.max(0, i))] / 10; }
  land(x, z) {
    const low = this.ways?.low(x, z); if (low !== null && low !== undefined) return low; // a road in a cutting
    return this.hill(x, z);
  }
  hill(x, z) {
    const u = (x - X0) / S, v = (z - Z0) / S, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const p = this.h(i, j), q = this.h(i + 1, j), r = this.h(i, j + 1), s = this.h(i + 1, j + 1);
    return a + b < 1 ? p + (q - p) * a + (r - p) * b : s + (r - s) * (1 - a) + (q - s) * (1 - b);
  }
  // height to stand on; y is where the walker is now, so that one can go over a bridge or under it
  height(x, z, y = -1e9) {
    const under = this.ways?.find(x, z, y); if (under) return under.floor;
    let g = this.land(x, z);
    for (const s of this.brGrid.get(this.key(x, z)) || []) {
      const dx = s[3] - s[0], dz = s[5] - s[2], L = dx * dx + dz * dz || 1;
      const t = ((x - s[0]) * dx + (z - s[2]) * dz) / L;
      if (t < -.02 || t > 1.02) continue;
      if (Math.abs((x - s[0]) * dz - (z - s[2]) * dx) / Math.sqrt(L) > s[6] / 2) continue;
      const by = s[1] + (s[4] - s[1]) * t;
      if (by > g && by - y < 1.6) g = by;
    }
    return Math.max(g, this.decks.reach(x, z, y) ?? g);
  }
  key(x, z) { return Math.floor((x - X0) / 20) + Math.floor((z - Z0) / 20) * 1000; }
  put(map, x0, z0, x1, z1, v) {
    for (let i = Math.floor((x0 - X0) / 20); i <= Math.floor((x1 - X0) / 20); i++)
      for (let j = Math.floor((z0 - Z0) / 20); j <= Math.floor((z1 - Z0) / 20); j++) {
        const k = i + j * 1000; let a = map.get(k); if (!a) map.set(k, a = []); a.push(v);
      }
  }
  index() {
    this.bGrid = new Map(); this.brGrid = new Map(); this.rGrid = new Map();
    this.chunks = Array.from({ length: NX * NZ }, () => ({ a: [], r: [], b: [], x: [] }));
    const box = (p, st, o) => {
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (let i = 0; i < p.length; i += st) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + st - 1]); d = Math.max(d, p[i + st - 1]); }
      return o.box = [a / 10, b / 10, c / 10, d / 10];
    };
    const chunked = (o, k, m) => {
      const [a, b, c, d] = o.box;
      for (let i = Math.max(0, Math.floor((a - m - X0) / CH)); i <= Math.min(NX - 1, Math.floor((c + m - X0) / CH)); i++)
        for (let j = Math.max(0, Math.floor((b - m - Z0) / CH)); j <= Math.min(NZ - 1, Math.floor((d + m - Z0) / CH)); j++)
          this.chunks[i + j * NX][k].push(o);
    };
    for (const o of this.buildings) { const b = box(o.r, 2, o); chunked(o, 'b', 2); if (!(o.m > 2.2)) this.put(this.bGrid, b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1, o); }
    for (const o of this.areas) { box(o.p[0], 2, o); chunked(o, 'a', 1); }
    for (const o of this.roads) {
      box(o.p, 2, o); if (o.u) continue; if (!o.b) chunked(o, 'r', 10);
      if (o.c < 10 || o.c === 20) for (let i = 0; i + 3 < o.p.length; i += 2) {
        const s = [o.p[i] / 10, o.p[i + 1] / 10, o.p[i + 2] / 10, o.p[i + 3] / 10, o];
        this.put(this.rGrid, Math.min(s[0], s[2]) - 8, Math.min(s[1], s[3]) - 8, Math.max(s[0], s[2]) + 8, Math.max(s[1], s[3]) + 8, s);
      }
    }
    for (const o of this.bridges) for (let i = 0; i + 5 < o.p.length; i += 3) {
      const s = o.p.slice(i, i + 6).map(v => v / 10); s.push(o.w);
      const m = Math.max(8, o.w / 2); this.put(this.brGrid, Math.min(s[0], s[3]) - m, Math.min(s[2], s[5]) - m, Math.max(s[0], s[3]) + m, Math.max(s[2], s[5]) + m, s);
    }
    const c = this.pts.crossing;
    for (let i = 0; i < c.length; i += 2) {
      const x = c[i] / 10, z = c[i + 1] / 10, n = this.nearRoad(x, z, o => o.c < 9);
      if (!n || n.d > 3) continue;
      const o = { x, z, a: Math.atan2(n.s[3] - n.s[1], n.s[2] - n.s[0]), w: RW[n.s[4].c], box: [x, z, x, z] };
      chunked(o, 'x', 8);
    }
  }
  nearRoad(x, z, ok) {
    let best = null;
    for (const s of this.rGrid.get(this.key(x, z)) || []) {
      if (!ok(s[4])) continue;
      const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1)));
      const d = Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t);
      if (!best || d < best.d) best = { d, s };
    }
    return best;
  }
  // y, if given: how high one stands, for places under the houses
  inside(x, z, y) {
    if (y !== undefined && this.ways.find(x, z, y)) return null;
    for (const o of this.bGrid.get(this.key(x, z)) || []) {
      const b = o.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue; if (y !== undefined && o.abs && (y > o.y + o.h || y + 1.5 < o.from)) continue;
      if (pip(o.r, x, z) && !(o.o || []).some(h => pip(h, x, z))) return o;
    }
    return null;
  }
  chunk(x, z) { return this.chunks[Math.floor((x - X0) / CH) + Math.floor((z - Z0) / CH) * NX]; }
  // is there grass underfoot: a park or a lawn, but not the road or path across it
  grass(x, z) {
    const c = this.chunk(x, z); if (!c || !c.a.some(o => o.k < 5 && x > o.box[0] && x < o.box[2] && z > o.box[1] && z < o.box[3] && o.p.reduce((n, r) => n ^ pip(r, x, z), 0))) return false;
    return !this.nearHard(c, x, z);
  }
  nearHard(c, x, z) {
    for (const o of c.r) {
      if (o.c > 15) continue; const w = RW[o.c] / 2, b = o.box; if (x < b[0] - w || x > b[2] + w || z < b[1] - w || z > b[3] + w) continue;
      for (let i = 0; i + 3 < o.p.length; i += 2) { const ax = o.p[i] / 10, az = o.p[i + 1] / 10, dx = o.p[i + 2] / 10 - ax, dz = o.p[i + 3] / 10 - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - ax - dx * t, z - az - dz * t) < w) return true; }
    }
    return false;
  }
  // what can be heard here: trees around (0 to 1), metres to the river and to the nearest big street
  surroundings(x, z) {
    let n = 0; const T = this.chunk(x, z)?.tree || []; for (let i = 0; i < T.length; i += 2) if (Math.abs(T[i] - x) < 28 && Math.abs(T[i + 1] - z) < 28) n++;
    let river = 1e9, road = 1e9; for (const r of [0, 15, 30, 50, 80, 120]) { for (let a = 0; a < 6.28 && river > 1e8; a += .524) if (this.land(x + Math.cos(a) * r, z + Math.sin(a) * r) < -.6) river = r; }
    for (const r of [0, 20, 45, 80]) for (let a = 0; a < 6.28 && road > 1e8; a += .785) { const q = this.nearRoad(x + Math.cos(a) * r, z + Math.sin(a) * r, o => o.c <= 4); if (q) road = r + q.d; }
    return { trees: Math.min(1, n / 14), river, road };
  }
  // pushes a circle out of the walls
  collide(p, rad) {
    if (this.ways.keep(p, rad)) return;
    for (let k = 0; k < 2; k++) for (const o of this.bGrid.get(this.key(p.x, p.z)) || []) {
      const b = o.box; if (p.x < b[0] - rad || p.x > b[2] + rad || p.z < b[1] - rad || p.z > b[3] + rad) continue;
      if (p.y > o.y + o.h || p.y < o.from) continue;
      for (const r of [o.r, ...(o.o || [])]) for (let i = 0, n = r.length; i < n; i += 2) {
        const ax = r[i] / 10, az = r[i + 1] / 10, bx = r[(i + 2) % n] / 10, bz = r[(i + 3) % n] / 10, dx = bx - ax, dz = bz - az;
        const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz || 1)));
        const ex = p.x - ax - dx * t, ez = p.z - az - dz * t, d = Math.hypot(ex, ez);
        if (d < rad && d > 1e-4) { p.x += ex / d * (rad - d); p.z += ez / d * (rad - d); }
      }
    }
  }

  // is there something solid at this point, for the camera of somebody at y0
  shut(x, y, z, y0) { return this.ways.shut(x, y, z, y0) ?? this.decks.shut(x, y, z, y0) ?? ((this.inside(x, z)?.h ?? -1) + y0 > y || this.land(x, z) > y - .25); }

  // ---------- route finding ----------
  graph() {
    this.rail = new Map(); // which tram rails begin or end at a point
    for (const o of this.roads) if (o.c === 20) for (const k of [`${o.p[0]},${o.p[1]}`, `${o.p[o.p.length - 2]},${o.p[o.p.length - 1]}`]) { let a = this.rail.get(k); if (!a) this.rail.set(k, a = []); a.push(o); }
    this.solid = []; // round obstacles the game puts in the way: [centre, radius]
    this.walk = this.net(o => !o.x && o.c >= 2 && o.c <= 15, c => c <= 4 ? 2 : c <= 6 ? 1.25 : c === 12 ? 1.2 : 1);
    this.road = this.net(o => !o.x && o.c <= 8, c => c <= 6 ? 1 : 2.5, true); this.streets = new Streets(this);
    Object.assign(this, { nx: this.walk.nx, nz: this.walk.nz, adj: this.walk.adj });
  }
  // oneway: keep to the direction of one-way streets
  net(use, cost, oneway = false) {
    const id = new Map(), nx = [], nz = [], adj = [], back = [], cls = [];
    const deep = new Set(), shallow = new Set(), node = (x, z, c) => { const k = (x + 30000) * 100000 + z + 30000; let n = id.get(k); if (n === undefined) { id.set(k, n = nx.length); nx.push(x / 10); nz.push(z / 10); adj.push([]); back.push([]); cls.push(c); } cls[n] = Math.min(cls[n], c); return n; };
    for (const o of this.roads) if (use(o)) { const f = cost(o.c); for (let i = 0; i + 3 < o.p.length; i += 2) { const a = node(o.p[i], o.p[i + 1], o.c), b = node(o.p[i + 2], o.p[i + 3], o.c), l = Math.hypot(nx[a] - nx[b], nz[a] - nz[b]) * f; if (!oneway || o.d !== -1) { adj[a].push(b, l); back[b].push(a, l); } if (!oneway || o.d !== 1) { adj[b].push(a, l); back[a].push(b, l); } if (o.u) { deep.add(a); deep.add(b); } else shallow.add(a).add(b); } }
    // keep only the biggest connected piece
    const spread = (s, seen, ...links) => { const list = [s]; seen[s] = 1; for (let i = 0; i < list.length; i++) for (const l of links) for (let k = 0, a = l[list[i]]; k < a.length; k += 2) if (!seen[a[k]]) { seen[a[k]] = 1; list.push(a[k]); } return list; };
    const seen = new Uint8Array(nx.length); let keep = [];
    for (let s = 0; s < nx.length; s++) if (!seen[s]) { const l = spread(s, seen, adj, back); if (l.length > keep.length) keep = l; }
    // with one-way streets, of that only the part where a car can get from every point to every other
    if (oneway) for (let i = 0; i < keep.length; i++) { const s = keep[i * 7919 % keep.length], to = new Uint8Array(nx.length); spread(s, to, back); const l = spread(s, new Uint8Array(nx.length), adj).filter(n => to[n]); if (l.length > keep.length / 2) { keep = l; break; } }
    keep.sort((a, b) => a - b);
    const grid = new Map(); for (const i of keep) if (!deep.has(i) || shallow.has(i)) this.put(grid, nx[i], nz[i], nx[i], nz[i], i);
    return { nx, nz, adj, cls, grid };
  }
  node(x, z, net = this.walk, ok = null) {
    let b = -1, bd = 1e9; const i0 = Math.floor((x - X0) / 20), j0 = Math.floor((z - Z0) / 20);
    for (let r = 0; r < 14; r++) {
      for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) === r)
        for (const n of net.grid.get(i + j * 1000) || []) { if (ok && !ok(n)) continue; const d = Math.hypot(net.nx[n] - x, net.nz[n] - z); if (d < bd) { bd = d; b = n; } }
      if (b >= 0 && bd < r * 20) break;
    }
    return b;
  }
  route(ax, az, bx, bz, net = this.walk) {
    const { nx, nz, adj } = net, s = this.node(ax, az, net), e = this.node(bx, bz, net); if (s < 0 || e < 0) return [];
    const g = new Map([[s, 0]]), from = new Map(), heap = [[0, s]], closed = new Set();
    const push = v => { let i = heap.push(v) - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const p = (i - 1) >> 1;[heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (; ;) { let m = i, a = 2 * i + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (a + 1 < heap.length && heap[a + 1][0] < heap[m][0]) m = a + 1; if (m === i) break;[heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return t; };
    while (heap.length) {
      const n = pop()[1]; if (n === e) break; if (closed.has(n)) continue; closed.add(n);
      const gn = g.get(n), a = adj[n];
      for (let i = 0; i < a.length; i += 2) { const m = a[i], c = gn + a[i + 1]; if (c < (g.get(m) ?? 1e9)) { g.set(m, c); from.set(m, n); push([c + Math.hypot(nx[m] - nx[e], nz[m] - nz[e]), m]); } }
    }
    if (!from.has(e) && s !== e) return [];
    const out = [[bx, bz]]; for (let n = e; n !== undefined; n = from.get(n)) out.push([nx[n], nz[n]]);
    out.reverse(); if (net === this.walk) for (const [c, r] of this.solid) this.around(out, c.x, c.z, r + .7); return out;
  }
  // bends a path around a round obstacle, such as a stall, the shorter way
  around(p, cx, cz, r) {
    let a = null, b = null, i0 = 0, i1 = 0;
    for (let i = 0; i + 1 < p.length; i++) {
      const ax = p[i][0] - cx, az = p[i][1] - cz, dx = p[i + 1][0] - cx - ax, dz = p[i + 1][1] - cz - az, A = dx * dx + dz * dz, B = ax * dx + az * dz, D = B * B - A * (ax * ax + az * az - r * r); if (!A || D <= 0) continue;
      const q = Math.sqrt(D), t0 = Math.max(0, (-B - q) / A), t1 = Math.min(1, (-B + q) / A); if (t0 >= t1) continue;
      if (!a) { a = Math.atan2(az + dz * t0, ax + dx * t0); i0 = i; } b = Math.atan2(az + dz * t1, ax + dx * t1); i1 = i + 1;
    }
    if (a === null) return; const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)), n = Math.max(1, Math.ceil(Math.abs(d) / .4)), arc = []; for (let k = 0; k <= n; k++) arc.push([cx + Math.cos(a + d * k / n) * r, cz + Math.sin(a + d * k / n) * r]);
    p.splice(i0 + 1, i1 - i0 - 1, ...arc);
  }

  // ---------- painted ground ----------
  paint(g, x0, z0, k, set, fine) {
    const P = (p, close) => { g.moveTo((p[0] / 10 - x0) * k, (p[1] / 10 - z0) * k); for (let i = 2; i < p.length; i += 2) g.lineTo((p[i] / 10 - x0) * k, (p[i + 1] / 10 - z0) * k); if (close) g.closePath(); };
    const line = (list, col, w) => { g.strokeStyle = col; for (const o of list) { g.lineWidth = w(o) * k; g.beginPath(); P(o.p); g.stroke(); } };
    g.lineCap = g.lineJoin = 'round';
    const col = ['#71804a', '#7a8a4d', '#5d6b3c', '#8a7c50', '#7d8f5a', '#c5b48e', '#b8afa1', '#8d857b', , '#4e6468'];
    for (const o of set.a) { g.fillStyle = col[o.k]; g.beginPath(); for (const r of o.p) P(r, true); g.fill('evenodd'); }
    if (fine) { g.strokeStyle = 'rgba(40,34,28,.05)'; for (const w of [1.4, .6]) { g.lineWidth = w * k; g.beginPath(); for (const o of set.b) if (!(o.m > 1)) P(o.r, true); g.stroke(); } }
    const R = c => set.r.filter(c);
    line(R(o => o.c === 21), '#6d655c', () => 4.4);
    line(R(o => o.c >= 2 && o.c <= 6), '#8f897f', o => RW[o.c] + 6.4);
    line(R(o => o.c >= 2 && o.c <= 6), '#c0b9ad', o => RW[o.c] + 6);
    line(R(o => o.c === 11 || o.c === 14), '#a69a80', o => RW[o.c]);
    line(R(o => o.c === 10 || o.c === 13 || o.c === 15), '#bdb5a8', o => RW[o.c]);
    line(R(o => o.c === 9), '#b3a899', o => RW[o.c]);
    line(R(o => o.c === 12), '#a2705f', o => RW[o.c]);
    line(R(o => o.c === 8), '#807c77', o => RW[o.c]);
    line(R(o => o.c === 7), '#a0978b', o => RW[o.c]);
    line(R(o => o.c >= 2 && o.c <= 6), '#d3cdc1', o => RW[o.c] + .5);
    line(R(o => o.c >= 2 && o.c <= 6), '#5b5a5b', o => RW[o.c]);
    if (fine) {
      g.lineCap = 'butt'; g.setLineDash([3 * k, 4.5 * k]); line(R(o => o.c >= 2 && o.c <= 4), '#d8d5cc', () => .14); g.setLineDash([]);
      for (const c of set.x) {
        g.save(); g.translate((c.x - x0) * k, (c.z - z0) * k); g.rotate(c.a); g.fillStyle = '#e4e1d8';
        for (let y = -c.w / 2 + .3; y < c.w / 2 - .2; y += 1) g.fillRect(-2 * k, y * k, 4 * k, .5 * k);
        g.restore();
      }
    }
    line(R(o => o.c === 20), '#77716a', () => 2.7);
    if (fine) for (const [w, c] of [[1.62, '#3b3836'], [1.42, '#77716a']]) line(R(o => o.c === 20), c, () => w);
    if (fine) for (const [w, c] of [[1.62, '#494340'], [1.42, '#6d655c']]) line(R(o => o.c === 21), c, () => w);
  }
  ground() {
    const px = 4096, k = px / D, cv = Object.assign(document.createElement('canvas'), { width: Math.round(W * k), height: px }), g = cv.getContext('2d');
    g.fillStyle = '#aaa294'; g.fillRect(0, 0, cv.width, px);
    this.paint(g, X0, Z0, k, { a: this.areas, r: this.roads.filter(o => !o.b && !o.u), b: [], x: [] }, false);
    const tex = once(new THREE.CanvasTexture(cv)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    this.baseMat = this.groundMat(tex); this.tiles = [];
    const seg = CH / S;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const pos = [], uv = [], uv1 = [], idx = [], x0 = X0 + i * CH, z0 = Z0 + j * CH;
      for (let b = 0; b <= seg; b++) for (let a = 0; a <= seg; a++) {
        const x = x0 + a * S, z = z0 + b * S; pos.push(x, this.h(i * seg + a, j * seg + b), z);
        uv.push((x - X0) / W, 1 - (z - Z0) / D); uv1.push(a / seg, 1 - b / seg);
      }
      const n = seg + 1; for (let b = 0; b < seg; b++) for (let a = 0; a < seg; a++) {
        const parts = this.ways.square(x0 + a * S, z0 + b * S, S); if (parts) { for (const [r, low] of parts) { const v = pos.length / 3; for (const [x, z] of r) { pos.push(x, low ? plane(low, x, z) : this.hill(x, z), z); uv.push((x - X0) / W, 1 - (z - Z0) / D); uv1.push((x - x0) / CH, 1 - (z - z0) / CH); } for (let q = 1; q + 1 < r.length; q++) idx.push(v, v + q + 1, v + q); } continue; }
        const p = a + b * n; idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1); }
      const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('uv1', new THREE.Float32BufferAttribute(uv1, 2));
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, this.baseMat); m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); this.tiles.push(m);
    }
    // the map for the corner of the screen: the same drawing, in map colours
    const mk = 2600 / D, mc = Object.assign(document.createElement('canvas'), { width: Math.round(W * mk), height: 2600 }), m = mc.getContext('2d');
    m.fillStyle = '#e9e4d8'; m.fillRect(0, 0, mc.width, mc.height);
    const T = p => { m.moveTo((p[0] / 10 - X0) * mk, (p[1] / 10 - Z0) * mk); for (let i = 2; i < p.length; i += 2) m.lineTo((p[i] / 10 - X0) * mk, (p[i + 1] / 10 - Z0) * mk); };
    for (const [ks, c] of [[[0, 1, 2, 3, 4], '#c3d3a4'], [[9], '#8fb9d6']]) { m.fillStyle = c; for (const o of this.areas) if (ks.includes(o.k)) { m.beginPath(); o.p.forEach(T); m.fill('evenodd'); } }
    m.lineCap = m.lineJoin = 'round';
    for (const [t, c, w] of [[o => o.c > 8 && o.c < 16, '#fff', 1.8], [o => o.c === 20 || o.c === 21, '#a79d92', 1.5], [o => o.c < 9, '#c9bfae', o => RW[o.c] + 4], [o => o.c < 9, '#fff', o => RW[o.c] + 2]]) {
      m.strokeStyle = c; for (const o of this.roads) if (!o.u && t(o)) { m.lineWidth = (typeof w === 'number' ? w : w(o)) * mk; m.beginPath(); T(o.p); m.stroke(); }
    }
    m.fillStyle = '#cfc3b2'; for (const o of this.buildings) { if (o.pool) continue; m.beginPath(); T(o.r); (o.o || []).forEach(T); m.fill('evenodd'); }
    this.map = mc; this.mapK = mk;
  }
  groundMat(map) {
    const m = new THREE.MeshStandardMaterial({ map, roughness: .93 });
    m.onBeforeCompile = s => {
      lamplit(s); Object.assign(s.uniforms, { surfaces: this.surfaces ||= surfaces(), time: this.uniforms.time, mirror: MIRROR, holes: this.holes.list, holeAt: this.holes.at, holeFar: this.holes.far });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;uniform vec4 holes[${this.holes.list.value.length}];uniform vec4 holeAt;uniform float holeFar;uniform sampler2DArray surfaces;uniform float time,mirror;float gHigh=.5,gPool=0.,gFilm=0.;vec3 gSlope=vec3(0.);float gRough=0.;${NOISE}${PICK}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 d=vWp.xz-holeAt.xy; if(dot(d,d)<holeFar){ vec2 q=vec2(d.x*holeAt.z-d.y*holeAt.w,d.x*holeAt.w+d.y*holeAt.z); for(int i=0;i<${this.holes.list.value.length};i++){ vec4 h=holes[i]; if(q.x>h.x&&q.y>h.y&&q.x<h.z&&q.y<h.w) discard; } } } // the stairwells of the metro
        { float d=length(vViewPosition), n=vn(vWp.xz*.35)*.5+vn(vWp.xz*1.7)*.3; vec2 oT=abs(vWp.xz-vec2(-180.,-1305.))-vec2(250.,265.);
          float what=surface(diffuseColor.rgb,step(max(oT.x,oT.y),0.)), close=1.-smoothstep(70.,150.,d); vec4 t=texture(surfaces,vec3(vWp.xz*.5,what)); vec3 c=diffuseColor.rgb;
          if(c.b>c.g&&c.g>c.r+.03){ t=vec4(.5,.5,.5,1.); gRough=-.8; } // ponds are painted too
          else if(what==${GRASS}.){ vec4 t2=texture(surfaces,vec3(mat2(.31,.17,-.17,.31)*vWp.xz,what)); t=mix(t,t2,.4); t.r=mix(1.,t.r*2.,.95)*.5; float dry=smoothstep(.45,.8,vn(vWp.xz*.13)*.6+vn(vWp.xz*.6)*.4); c=mix(c,c*vec3(1.35,1.08,.75),dry*.45); c*=.8+.35*n; gRough=.02; }
          else if(what==${ASPHALT}.&&c.r<.27){ float crack=(1.-smoothstep(0.,.012,abs(vn(vWp.xz*.45+vn(vWp.xz*2.3)*.35)-.5)))*step(.56,vn(vWp.xz*.05+7.)); c*=.84+.32*n; c*=1.-.5*crack*exp(-d*.045);
            vec2 q=vWp.xz/9., i=floor(q), o=(fract(q)-.2-.6*vec2(hh(i),hh(i+4.7)))*9.; float r=length(o); if(hh(i+2.2)>.72&&r<.36&&d<90.&&c.b>.08&&c.r-c.g<.05){ float rim=smoothstep(.02,.0,abs(r-.33)), bars=step(.5,fract(o.x*9.))*step(.5,fract(o.y*9.)); c=vec3(.075)*(1.+.6*bars-.5*rim); t=vec4(.5,.5,.5,.5); gRough=-.45; } } // covers of the sewers
          else { c*=.86+.26*n; float stain=smoothstep(.62,.85,vn(vWp.xz*.8+3.)*.7+vn(vWp.xz*5.)*.3); c*=1.-.14*stain; }
          c*=mix(1.,t.r*2.,.35+.65*close); diffuseColor.rgb=c; gHigh=what==${GRASS}.?2.:t.a; gSlope=vec3(t.g*2.-1.004,0.,t.b*2.-1.004)*close*(what==${GRASS}.?.5:what==${SETTS}.?.9:.6); }`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+gRough,.05,1.);
        gOwn=1.; if(wet>.001){ vec3 w=vWp; float k=wet*openSky(w); vec2 q=w.xz; float low=vn(q*.17+3.)*.45+vn(q*.61)*.33+vn(q*2.3)*.1+(1.-min(gHigh,1.))*.12; bool lawn=gHigh>1.; // water gathers in the hollows, first between the stones
          gPool=lawn?0.:smoothstep(.72-.12*k,.755-.12*k,low)*smoothstep(.25,.8,k)*(1.-smoothstep(60.,170.,length(vViewPosition))); gFilm=k*(lawn?.25:1.);
          diffuseColor.rgb*=1.-(lawn?.22:.46)*k-.22*gPool; roughnessFactor=mix(mix(roughnessFactor,lawn?.7:.36,k),.035,gPool); gSlope*=1.-.93*gPool; gSlope*=1.-k*(1.-.65*exp(-length(vViewPosition)*.05));
          if(rain>.01&&gPool>.05&&length(vViewPosition)<26.) for(int i=0;i<2;i++){ vec2 g=q*(2.6+float(i)*.9)+float(i)*7.3, c=floor(g); float a=hh(c+float(i)), f=fract(time*(1.1+.5*a)+a*9.); vec2 o=fract(g)-.3-.4*vec2(hh(c+3.1),hh(c+8.7)); float r=length(o), e=r-f*.42; gSlope.xz+=o/(r+.01)*sin(e*70.)*exp(-e*e*900.)*(1.-f)*.16*rain*step(a,.75)*gPool; } }`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+(viewMatrix*vec4(gSlope,0.)).xyz);')
        // what the lamps draw on wet stone: the look is thrown back by it and followed up to the height of the lamps
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if(gFilm>.01&&lampsOn>.01){ vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz), e=normalize((vec4(-vViewPosition,0.)*viewMatrix).xyz), r=reflect(e,n); if(r.y>.02){ float fr=.03+.97*pow(1.-max(0.,-dot(e,n)),4.), s=0.; for(int i=0;i<5;i++){ float h=mix(3.2+float(i)*1.7,6.4+float(i)*.25,gPool); vec2 at=(vWp.xz+r.xz*(h/r.y)-lampAt)/${lampUniforms.wide.toFixed(1)}+.5; if(at.x>0.&&at.y>0.&&at.x<1.&&at.y<1.) s+=smoothstep(mix(.36,.5,gPool),.6,texture2D(lampGlow,at).r); }
          reflectedLight.directSpecular+=vec3(1.,.66,.34)*lampsOn*s*fr*mix(.3*gFilm,1.2,gPool); } }`)
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=1.-mirror*max(gPool,gFilm*.3);');
    };
    return m;
  }
  // sharp ground only around the player, a tile a frame
  detail(x, z) {
    const want = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const dx = Math.max(0, Math.abs(X0 + (i + .5) * CH - x) - CH / 2), dz = Math.max(0, Math.abs(Z0 + (j + .5) * CH - z) - CH / 2), d = Math.hypot(dx, dz);
      if (d < 190) want.push([d, i + j * NX]);
    }
    want.sort((a, b) => a[0] - b[0]);
    const ids = new Set(want.map(w => w[1]));
    for (const [k, m] of this.near) if (!ids.has(k)) { this.tiles[k].material = this.baseMat; m.map.dispose(); m.dispose(); this.near.delete(k); }
    for (const [, k] of want) if (!this.near.has(k)) {
      const px = 1536, cv = Object.assign(document.createElement('canvas'), { width: px, height: px }), g = cv.getContext('2d');
      g.fillStyle = '#aaa294'; g.fillRect(0, 0, px, px);
      this.paint(g, X0 + (k % NX) * CH, Z0 + Math.floor(k / NX) * CH, px / CH, this.chunks[k], true);
      const t = once(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.channel = 1;
      const m = this.groundMat(t); this.near.set(k, m); this.tiles[k].material = m; return true;
    }
    return false;
  }

  // ---------- buildings ----------
  // Squares of the city. Far away each is one plain mass; the houses with their roofs are built when the player comes closer.
  buildBuildings() {
    const big = 480, cells = new Map(); this.blocks = []; this.mat = this.facade();
    for (const o of this.buildings) {
      if (o.hide) continue; // a landmark stands here
      const key = Math.floor(((o.box[0] + o.box[2]) / 2 - X0) / big) + ',' + Math.floor(((o.box[1] + o.box[3]) / 2 - Z0) / big), c = cells.get(key); c ? c.push(o) : cells.set(key, [o]);
    }
    for (const [name, list] of cells) this.stream.add({ name, box: around(list), far: 800, plain: this.mass(list, true), make: () => { this.mass(list, false); } });
    trims(this, (o, C) => this.wallColour(o, C));
  }
  // the colour of a house's wall goes into C; returns the number by which this house differs from the others
  wallColour(o, C) {
    const cx = (o.box[0] + o.box[2]) / 2, cz = (o.box[1] + o.box[3]) / 2, seed = rnd(o.g), k = o.k || 0, pal = k === 0 ? (cx > -900 && cx < 200 && cz < -720 && cz > -1900 ? TOWN : WARM) : k === 1 ? PALE : GLASS;
    C.set(k === 3 ? '#cdbd9b' : pal[Math.floor(seed * pal.length)]).multiplyScalar(.8); return seed;
  }
  // plain: seen from afar, with simpler outlines, flat roofs and without sheds. Unlike the houses it is added to the list of what the haze can hide
  mass(list, plain) {
    const s = { p: [], n: [], c: [], u: [], t: [], i: [] };
    const C = new THREE.Color(), R = new THREE.Color();
    for (let o of list) {
      const cx = (o.box[0] + o.box[2]) / 2, cz = (o.box[1] + o.box[3]) / 2;
      if (plain) { const w = o.box[2] - o.box[0], d = o.box[3] - o.box[1]; if (o.h < 6 && w * d < 160) continue; const roof = o.i || o.s ? Math.min(o.q, o.h - (o.m || 0) - .1) : 0; o = { ...o, i: 0, s: 0, flat: o.i, h: o.h - roof * (o.s ? .35 : .5), r: plainer(o.r), o: (o.o || []).filter(h => Math.abs(area(h)) > 40000).map(plainer) }; }
      const seed = this.wallColour(o, C), k = o.k || 0, old = cx > -900 && cx < 200 && cz < -720 && cz > -1900;
      const y0 = o.y + (o.m || 0) - (o.m ? 0 : 3), roofH = o.i || o.s ? o.q : 0, hip = o.i || o.flat, top = o.y + o.h - (o.i || o.s ? Math.min(roofH, o.h - (o.m || 0) - .1) : 0);
      const cell = [2.7, 3.1, 1.6, 3][k], shop = k === 0 && o.h > 9 && !o.m && rnd(o.g + .5) > (old ? .62 : .45) ? 1 : 0;
      const wall = (r, flip) => {
        const n = r.length;
        for (let i = 0; i < n; i += 2) {
          let ax = r[i] / 10, az = r[i + 1] / 10, bx = r[(i + 2) % n] / 10, bz = r[(i + 3) % n] / 10; if (flip) [ax, az, bx, bz] = [bx, bz, ax, az];
          const L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
          const nxx = -(bz - az) / L, nzz = (bx - ax) / L, narrow = L < 1.8, cells = narrow ? 1 : Math.max(1, Math.round(L / cell)), v = s.p.length / 3;
          s.p.push(ax, y0, az, bx, y0, bz, bx, top, bz, ax, top, az);
          for (let q = 0; q < 4; q++) { s.n.push(nxx, 0, nzz); s.c.push(C.r, C.g, C.b); s.t.push(k + (shop ? .5 : 0), seed, top - o.y, narrow ? -L : L / cells); } // narrower than a window: marked with a minus
          const lo = y0 - o.y, hi = top - o.y; s.u.push(0, lo, cells, lo, cells, hi, 0, hi); s.i.push(v, v + 1, v + 2, v, v + 2, v + 3);
        }
      };
      const ccw = area(o.r) > 0; wall(o.r, ccw); (o.o || []).forEach(h => wall(h, !(area(h) > 0)));
      // roofs
      if (k === 3) R.set('#a99a7d'); else if (old || (hip && seed < .3)) R.set('#a4553c').offsetHSL(0, 0, (seed - .5) * .08); else R.set(k === 2 ? '#6b7073' : hip ? '#77695f' : '#8b8781').offsetHSL(0, 0, (seed - .5) * .1);
      const tri = (a, b, c) => {
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; if (n[1] < 0) { [b, c] = [c, b]; n = n.map(q => -q); }
        const l = Math.hypot(...n) || 1, v = s.p.length / 3; for (const q of [a, b, c]) { s.p.push(...q); s.n.push(n[0] / l, n[1] / l, n[2] / l); s.c.push(R.r, R.g, R.b); s.u.push(q[0], q[2]); s.t.push(9, seed, 0, 1); }
        s.i.push(v, v + 1, v + 2);
      };
      const P = (r, i, y) => [r[i * 2 % r.length] / 10, y, r[(i * 2 + 1) % r.length] / 10], N = o.r.length / 2;
      const flat = (r, holes, y) => {
        const v = q => { const a = []; for (let i = 0; i < q.length; i += 2) a.push(new THREE.Vector2(q[i] / 10, q[i + 1] / 10)); return a; };
        const c = v(r), h = (holes || []).map(v), all = [c, ...h].flat();
        for (const f of THREE.ShapeUtils.triangulateShape(c, h)) tri(...f.map(i => [all[i].x, y, all[i].y]));
      };
      if (o.i) { for (let i = 0; i < N; i++) { const a = P(o.r, i, top), b = P(o.r, i + 1, top), c = P(o.i, i + 1, o.y + o.h), d = P(o.i, i, o.y + o.h); tri(a, b, c); tri(a, c, d); } flat(o.i, null, o.y + o.h); }
      else if (o.s) {
        const st = o.s === 1 ? [[1, 0], [0, 1]] : [[1, 0], [.92, .38], [.7, .71], [.38, .92], [0, 1]];
        for (let q = 0; q + 1 < st.length; q++) for (let i = 0; i < N; i++) {
          const f = (e, [w, h]) => { const p = P(o.r, e, 0); return [cx + (p[0] - cx) * w, top + h * (o.y + o.h - top), cz + (p[2] - cz) * w]; };
          tri(f(i, st[q]), f(i + 1, st[q]), f(i + 1, st[q + 1])); if (st[q + 1][0]) tri(f(i, st[q]), f(i + 1, st[q + 1]), f(i, st[q + 1]));
        }
      } else flat(o.r, o.o, top);
    }
    const g = new THREE.BufferGeometry(); g.setIndex(s.i);
    for (const [n, a, q] of [['position', s.p, 3], ['normal', s.n, 3], ['color', s.c, 3], ['uv', s.u, 2], ['aT', s.t, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, q));
    const m = new THREE.Mesh(light(small(g)), this.mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; this.group.add(m); if (plain) this.blocks.push(m); return m;
  }
  facade() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, side: THREE.DoubleSide }); m.defines.RECESSED = ''; // light.js then asks gSun how much of the sun gets into the window openings
    m.onBeforeCompile = s => {
      lamplit(s); s.uniforms.night = NIGHT; s.uniforms.shine = SHINE;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aT;flat varying vec4 vT;varying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=aT;vU=uv;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        flat varying vec4 vT;varying vec2 vU;uniform float night;uniform vec3 shine;vec3 gTilt=vec3(0.);float gGlass=0.,gLit=0.,gHome=0.,gSun=1.;vec3 totalInside=vec3(0.);${NOISE}
        float bx(vec2 p,vec2 c,vec2 h,vec2 w){vec2 d=abs(p-c)-h;return (1.-smoothstep(-w.x,w.x,d.x))*(1.-smoothstep(-w.y,w.y,d.y));}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float k=floor(vT.x+.01), sh=fract(vT.x)>.25?1.:0., se=vT.y; vec3 c=diffuseColor.rgb;
          if(k>8.){ float n=vn(vU*.8)*.5+vn(vU*4.)*.5; c*=.82+.36*n; }
          else {
            vec3 P=(vec4(-vViewPosition,0.)*viewMatrix).xyz, W=(vec4(normalize(vNormal),0.)*viewMatrix).xyz, T=vec3(W.z,0.,-W.x); float near=1.-smoothstep(60.,130.,length(P)), ty=fract(se*7.31), wd=abs(vT.w);
            c*=.88+.2*vn(vU*vec2(1.3,.35)+se*50.)+.05*(vn(vU*vec2(9.,7.))-.5);
            float fh=k<.5?3.4:k<1.5?2.9:k<2.5?3.7:3.9; float gf=sh>.5?4.2:(k<2.5?.9:1.);
            float v=(vU.y-gf)/fh; vec2 q=vec2(vU.x,v), f=fract(q), id=floor(q), w=max(fwidth(q),vec2(.004));
            vec2 half_=k<.5?vec2(.2,.29):k<1.5?vec2(.31,.26):k<2.5?vec2(.47,.42):vec2(.17,.36);
            float in_=step(0.,v)*step((id.y+1.)*fh+gf,vT.z+.2)*step(.5,1.+0.*vU.x);
            if(vT.w<0.) in_=0.;
            float far=smoothstep(.16,.6,max(w.x,w.y));
            float g=bx(f,vec2(.5),half_,w), fr=bx(f,vec2(.5),half_+vec2(.03,.022),w);
            float cov=half_.x*half_.y*4.; g=mix(g,cov,far)*in_; fr=mix(fr,cov,far)*in_;
            float r=mix(hh(id+se*91.),.45,far);
            if(k<.5){ c*=1.+.16*bx(vec2(.5,f.y),vec2(.5,.02),vec2(1.,.035),w)*in_; float sill=bx(f,vec2(.5,.5-half_.y-.04),vec2(half_.x+.05,.02),w)*in_*(1.-far); c=mix(c,vec3(.8,.77,.7),sill*.7); }
            if(k>.5&&k<1.5){ c*=1.-.1*bx(f,vec2(.5,0.),vec2(.6,.012),w)*in_*(1.-far); }
            if(k>2.5){ c*=1.-.16*smoothstep(.36,.44,abs(f.x-.5))*(1.-far); }
            c=mix(c,k>1.5&&k<2.5?vec3(.35,.38,.4):vec3(.74,.71,.66),fr*(1.-g)*(1.-far));
            { // what the wall is made of
              float wm=max(fwidth(vU.x)*wd,fwidth(vU.y)), X=vU.x*wd, bare=(1.-g)*(1.-fr);
              if(k<.5&&ty<.2&&vT.z>8.){ float fade=1.-smoothstep(.01,.034,wm); vec2 b=vec2(X/.26,vU.y/.077); b.x+=.5*mod(floor(b.y),2.); vec2 e=abs(fract(b)-.5); float j=max(smoothstep(.45,.49,e.x),smoothstep(.36,.45,e.y)); vec3 br=mix(vec3(.36,.17,.115),vec3(.47,.25,.16),hh(floor(b))); br=mix(vec3(.41,.215,.145),mix(br,vec3(.5,.45,.38),j),fade); c=mix(c,br*(.8+.4*vn(vU*vec2(1.3,.4))),bare); }
              else if(k<.5&&ty<.62&&vT.z>8.){ float st=step(vU.y,gf+(sh>.5?0.:fh*.97)), fade=1.-smoothstep(.02,.12,wm); vec2 b=vec2(X/.95,vU.y/.46); b.x+=.5*mod(floor(b.y),2.); vec2 e=abs(fract(b)-.5); c*=1.-st*fade*bare*.2*max(smoothstep(.475,.495,e.x),smoothstep(.44,.48,e.y)); }
              else if(k<.5) c*=1.+(vn(vec2(X,vU.y)*7.)*.6+vn(vec2(X,vU.y)*23.)*.4-.5)*.14*(1.-smoothstep(.02,.1,wm))*bare;
              if(k>.5&&k<1.5){ float fade=1.-smoothstep(.03,.2,wm); vec2 e=abs(f-.5); c*=1.-.32*fade*bare*max(smoothstep(.485,.496,e.x),smoothstep(.485,.496,e.y)); if(ty<.4){ vec3 band=ty<.13?vec3(.62,.42,.25):ty<.26?vec3(.34,.45,.5):vec3(.55,.5,.3); c=mix(c,band,.75*step(half_.y+.02,abs(f.y-.5))*bare*in_); } }
              c*=1.-.16*bare*(1.-far)*smoothstep(.55,1.,vn(vec2(vU.x*9.,vU.y*.35+se*9.)))*smoothstep(.5,.0,abs(f.x-.5)-half_.x*.6); // where rain runs down
            }
            // the window sits behind the face of the wall: where does the look, and where does the sun, meet the glass
            vec2 at=f-.5; float back=(k<.5?.24:k<1.5?.14:k<2.5?.05:.4)*near*(1.-far), in1=-dot(normalize(P),W), rv=0.; vec2 per=vec2(1./wd,1./fh);
            if(back>.004&&in1>.03){ vec3 ray=normalize(P); at+=vec2(dot(ray,T),ray.y)*per*back/in1; float seen=bx(at,vec2(0.),half_,w); rv=g*(1.-seen);
              float in2=dot(shine,W); if(in2>.02){ vec2 e=at+vec2(dot(shine,T),shine.y)*per*back/in2; gSun=1.-g*seen*(1.-bx(e,vec2(0.),half_,w*1.5)); } gSun*=1.-.45*rv;
              g*=seen; }
            c=mix(c,vec3(.70,.67,.61)*(abs(at.y)*half_.x>abs(at.x)*half_.y&&at.y>0.?.55:.85),rv);
            float sash=k<2.5&&k>1.5?0.:g*(1.-bx(at,vec2(0.),half_-vec2(.05*per.x*2.,.05*per.y*2.),w))*(1.-far);
            float mul=k<2.5&&k>1.5?0.:max(sash,g*max(bx(at,vec2(0.),vec2(.012,half_.y),w),k<.5?bx(at,vec2(0.,half_.y*.36),vec2(half_.x,.012),w):0.)*(1.-far));
            vec3 gl=mix(vec3(.05,.065,.075),vec3(.16,.19,.2),r*.6+f.y*.3); if(k<1.5||k>2.5){ float dr=half_.x*(.35+.6*hh(id+se*13.)), cu=r>.8?1.:r>.3?smoothstep(dr-.01,dr+.01,abs(at.x)):0.; gl=mix(gl,vec3(.46,.43,.37)*(.75+.25*sin(at.x*190.)*(1.-far)),cu*.6*(1.-far)+step(.72,r)*.55*far); }
            gTilt=(T*(r-.5)+vec3(0.,hh(id+se*5.)-.5,0.))*.035*near;
            if(k>1.5&&k<2.5) gl=mix(vec3(.09,.13,.16),c*.45,r*.5);
            c=mix(c,mix(gl,vec3(.66,.64,.59),mul*.9),g); gGlass=g*(1.-mul); gLit=g*step(.93,r)*(1.-step(1.5,k)); gHome=mix(g*step(.66,hh(id+se*37.)),cov*in_*(k>1.5&&k<2.5?.1:.3),far);
            if(sh>.5&&vU.y<4.2&&vT.w>0.){ float x=vU.x*.5; vec2 p=vec2(fract(x),vU.y), ww=vec2(max(fwidth(x),.004),max(fwidth(vU.y),.01)); float hs=hh(vec2(floor(x),se*77.));
              float win=bx(p,vec2(.5,1.75),vec2(.43,1.35),ww); float sg=bx(p,vec2(.5,3.5),vec2(.46,.27),ww);
              vec3 sc=hs<.25?vec3(.12,.2,.33):hs<.5?vec3(.42,.12,.1):hs<.75?vec3(.13,.28,.2):vec3(.16,.15,.15);
              vec3 inn=mix(vec3(.05,.055,.06),vec3(.17,.14,.1),smoothstep(3.2,.6,vU.y)*(.6+.4*hs)); float lamp=.25, sW=wd*2.;
              if(near>0.&&win>0.){ // a room behind the glass: where the look meets its walls, its floor, its ceiling or the shelves at the back
                vec3 o=vec3((p.x-.5)*sW,p.y,0.), d=vec3(dot(normalize(P),T),normalize(P).y,max(in1,.03)); if(abs(d.x)<1e-3) d.x=1e-3; if(abs(d.y)<1e-3) d.y=1e-3; float dx=(sign(d.x)*sW*.5-o.x)/d.x, dy=((d.y>0.?3.2:.2)-o.y)/d.y, dz=3.6/d.z, e=min(dx,min(dy,dz)); vec3 h=o+d*e, q3;
                float away=h.z/3.6; if(e==dz){ vec2 sf=vec2(h.x/.42,h.y/.55); float up=fract(sf.y); vec2 at3=floor(sf)+hs*9.; // three kinds of shops: full shelves, clothes on a rail, a bar with pictures on the wall
                  if(hs<.4){ vec3 ware=.1+.4*vec3(hh(at3),hh(at3+3.7),hh(at3+8.1)); ware=mix(vec3(dot(ware,vec3(.33))),ware,.45)*vec3(1.1,1.,.82); q3=mix(vec3(.30,.26,.2),ware*(.75+.5*hh(floor(vec2(h.x/.09,sf.y)))),step(.12,up)*step(up,.45+.45*hh(at3+1.3))*step(.08,fract(sf.x))*step(h.y,2.6)); }
                  else if(hs<.7){ float cl=hh(vec2(floor(h.x/.11),hs)); q3=mix(vec3(.45,.43,.4),mix(vec3(.13,.14,.17),vec3(.42,.36,.29),cl)*(.7+.6*fract(cl*7.)),step(.75+.35*fract(cl*3.),h.y)*step(h.y,1.75)*step(abs(h.x),sW*.38)); q3=mix(q3,vec3(.1),step(abs(h.y-1.8),.02)*step(abs(h.x),sW*.4)); }
                  else { vec2 pc=vec2(fract(h.x/1.3)-.5,h.y-1.9); q3=mix(vec3(.36,.29,.22),sc*.6+.12,step(abs(pc.x),.26)*step(abs(pc.y),.33)); q3=mix(q3,vec3(.17,.1,.06)*(1.+.3*step(.5,fract(h.x*4.))),step(h.y,1.15)); q3=mix(q3,vec3(.5,.47,.4),step(abs(h.y-1.17),.03)); } }
                else if(e==dy) q3=d.y>0.?vec3(.42,.4,.36)+1.1*step(abs(fract(h.z/1.2)-.5),.07)*step(abs(h.x),sW*.36):vec3(.26,.2,.15)*(.8+.2*step(.5,fract(h.z*1.6+floor(h.x*1.6)*.5))); else q3=mix(vec3(.4,.37,.32),sc,.35);
                q3*=(1.-.45*away)*(.55+.45*smoothstep(0.,1.6,h.y))*.62; float wide=1.-smoothstep(.03,.12,ww.x); inn=mix(inn,q3,near*wide); lamp=mix(.25,.0,near*wide); totalInside=q3*near*wide*win; }
              float bars=1.-(1.-bx(p,vec2(.5+.43*(hs>.5?.36:-.36),1.55),vec2(.045/sW,1.2),ww))*(1.-bx(p,vec2(.5,2.62),vec2(.43,.035),ww)), edge=win*(1.-bx(p,vec2(.5,1.75),vec2(.43-.06/sW,1.29),ww)); bars=max(bars*win,edge);
              c=mix(c*.93,inn,win); c=mix(c,vec3(.075,.08,.085),bars); c=mix(c,sc,sg); gGlass=win*(1.-bars); gLit=gGlass*lamp; gSun=1.; totalInside*=1.-bars; }
            c*=1.-.25*(1.-smoothstep(0.,1.1,vU.y));
          } diffuseColor.rgb=c; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.08,gGlass);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(gGlass>0.)normal=normalize(normal+(viewMatrix*vec4(gTilt*gGlass,0.)).xyz);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(floor(vT.x+.01)==2.)metalnessFactor=.55*gGlass;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.72,.38)*(gLit*(.35+.65*night)+gHome*night*.75)+totalInside*vec3(1.,.86,.66)*(.3+.75*night);');
    };
    return m;
  }

  // ---------- river and bridges ----------
  water() {
    const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = c.getContext('2d'), im = g.createImageData(n, n), H = (x, y) => { let v = 0; for (const [a, b, p, w] of [[2, 3, 0, 1], [5, -3, 1, .7], [-4, 7, 2, .5], [9, 5, 4, .35], [-11, 8, 3, .28], [13, -14, 5, .2]]) v += Math.sin((x * a + y * b) / n * Math.PI * 2 + p) * w; return v; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4; im.data[o] = 128 + (H(x + 1, y) - H(x - 1, y)) * 130; im.data[o + 1] = 128 + (H(x, y + 1) - H(x, y - 1)) * 130; im.data[o + 2] = 255; im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(480, 480); this.waves = t;
    const mat = new THREE.MeshStandardMaterial({ color: '#33443f', roughness: .1, normalMap: t }), m = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), mat);
    // three sizes of waves that run across each other; far away they are too small to be seen one by one and make the water rougher instead
    mat.onBeforeCompile = s => { lamplit(s); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `{ vec2 a=vNormalMapUv, d=(texture2D(normalMap,a*1.7).xy+texture2D(normalMap,a.yx*4.3+a*.4).xy+texture2D(normalMap,a*.31-a.yx*.12).xy)*2.-3.; normal=normalize(tbn*vec3(d*.075*exp(-length(vViewPosition)*.0035),1.)); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness+.22*(1.-exp(-length(vViewPosition)*.004));'); };
    m.rotation.x = -Math.PI / 2; m.position.y = -.2; this.group.add(m);
    // land beyond the edge of the data, so that the city does not end in the river
    const far = new THREE.MeshStandardMaterial({ color: '#7d8168', roughness: 1 });
    for (const [x, z, w, d] of [[X0 - 5000, 0, 10000, 22000], [7400, 0, 10000, 22000]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), far); f.rotation.x = -Math.PI / 2; f.position.set(x, x < 0 ? 24 : 5, z); this.group.add(f); }
  }
  buildBridges() {
    const p = [], n = [], c = [], quad = (a, b, d, e, nn, col) => { const u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]), back = (u[1] * w[2] - u[2] * w[1]) * nn[0] + (u[2] * w[0] - u[0] * w[2]) * nn[1] + (u[0] * w[1] - u[1] * w[0]) * nn[2] < 0; for (const q of back ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) { p.push(...q); n.push(...nn); c.push(...col); } };
    const asph = [.105, .103, .105], side = [.42, .4, .37], rail = [.05, .13, .1], walk = [.5, .47, .42];
    for (const o of this.bridges) {
      if (o.hide) continue; const h = o.w / 2, q = o.p.map(v => v / 10), N = q.length / 3, L = [], R = [];
      for (let i = 0; i < N; i++) {
        const a = Math.max(0, i - 1) * 3, b = Math.min(N - 1, i + 1) * 3, dx = q[b] - q[a], dz = q[b + 2] - q[a + 2], l = Math.hypot(dx, dz) || 1, ox = -dz / l, oz = dx / l;
        L.push([q[i * 3], q[i * 3 + 1] + .04, q[i * 3 + 2], ox, oz]); R.push(l);
      }
      const at = (s, off, up) => [s[0] + s[3] * off, s[1] + up, s[2] + s[4] * off];
      for (let i = 0; i + 1 < N; i++) {
        const a = L[i], b = L[i + 1], top = o.c <= 8 ? asph : walk;
        quad(at(a, -h, 0), at(b, -h, 0), at(b, h, 0), at(a, h, 0), [0, 1, 0], top);
        quad(at(a, -h, -1.3), at(a, h, -1.3), at(b, h, -1.3), at(b, -h, -1.3), [0, -1, 0], side);
        for (const e of [-1, 1]) {
          const nn = [a[3] * e, 0, a[4] * e]; quad(at(a, h * e, -1.3), at(b, h * e, -1.3), at(b, h * e, .12), at(a, h * e, .12), nn, side);
          if (o.w > 5 && o.c < 20) { quad(at(a, h * e, 1.02), at(b, h * e, 1.02), at(b, h * e, 1.12), at(a, h * e, 1.12), nn, rail); quad(at(a, h * e, .55), at(b, h * e, .55), at(b, h * e, .6), at(a, h * e, .6), nn, rail); quad(at(a, h * e, 1.12), at(b, h * e, 1.12), at(b, h * e - .1 * e, 1.12), at(a, h * e - .1 * e, 1.12), [0, 1, 0], rail);
            const len = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.max(1, Math.round(len / 2.5)); for (let k = 0; k < m; k++) { const t = k / m, s = a.map((v, j) => v + (b[j] - v) * t), u = s.map((v, j) => v + (b[j] - a[j]) / len * .1); quad(at(s, h * e, 0), at(u, h * e, 0), at(u, h * e, 1.1), at(s, h * e, 1.1), nn, rail); } }
        }
        const g = this.land(a[0], a[2]); if (i % 2 === 1 && a[1] - g > 3.5 && o.w > 5) { const w = h * .8, d = 1.1, dx = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[2] - a[2]) * d, dz = (b[2] - a[2]) / Math.hypot(b[0] - a[0], b[2] - a[2]) * d, y = g - 1 - a[1];
          const k = (s, e) => up => { const v = at(a, w * s, up); return [v[0] + dx * e, v[1], v[2] + dz * e]; }, K = [k(-1, -1), k(1, -1), k(1, 1), k(-1, 1)];
          for (let r = 0; r < 4; r++) { const s = K[r], t = K[(r + 1) % 4], A = s(y), B = t(y), nn = [B[2] - A[2], 0, A[0] - B[0]], l = Math.hypot(...nn); quad(A, B, t(-1.2), s(-1.2), nn.map(v => -v / l), side); } }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide, shadowSide: THREE.BackSide })); m.castShadow = m.receiveShadow = true; this.group.add(m);
  }

  // ---------- trees and lamps ----------
  plants() {
    const n = 256, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = c.getContext('2d');
    for (let i = 0; i < 760; i++) { const a = rnd(i) * 6.283, r = Math.sqrt(rnd(i + 999)) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, l = 38 + rnd(i + 55) * 42; g.save(); g.translate(x, y); g.rotate(rnd(i + 7) * 6.283); g.fillStyle = `hsl(${68 + rnd(i + 3) * 24},${22 + rnd(i + 4) * 14}%,${l}%)`; g.beginPath(); g.ellipse(0, 0, 8, 4.2, 0, 0, 7); g.fill(); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const geo = (cards, r) => {
      const p = [], nn = [], u = [], ix = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < cards; i++) {
        const y = 1 - 2 * (i + .5) / cards, a = i * 2.39996, s = Math.sqrt(1 - y * y), ctr = new THREE.Vector3(Math.cos(a) * s, y * .95, Math.sin(a) * s).multiplyScalar(r * (.5 + .2 * rnd(i))); q.setFromEuler(e.set(rnd(i + 1) * 6, rnd(i + 2) * 6, rnd(i + 3) * 6));
        const b = p.length / 3; for (const [x, z, uu, vv] of [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) { v.set(x, z, 0).multiplyScalar(r * .66).applyQuaternion(q).add(ctr); p.push(v.x, v.y, v.z); v.normalize(); nn.push(v.x, v.y * .8 + .25, v.z); u.push(uu, vv); }
        ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
      }
      const o = new THREE.BufferGeometry(); o.setIndex(ix); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return o;
    };
    const leaf = new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .9 });
    leaf.onBeforeCompile = s => { lamplit(s); s.uniforms.time = this.uniforms.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 w=instanceMatrix*vec4(position,1.);transformed+=.035*vec3(sin(time*1.3+w.x*.7+w.y),0.,cos(time*1.1+w.z*.7+w.y));}');
      // light both faces of a leaf card alike
      s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); };
    const trunkG = new THREE.CylinderGeometry(.11, .19, 1, 6); trunkG.translate(0, .5, 0);
    this.forest = forest(this.uniforms.time);
    this.kit = { near: geo(38, 1), far: geo(12, 1), leaf, trunkG, trunkM: new THREE.MeshStandardMaterial({ color: '#5d4e40', roughness: 1 }) };
    const pole = new THREE.CylinderGeometry(.06, .1, 7, 6); pole.translate(0, 3.5, 0); const head = new THREE.BoxGeometry(.9, .12, .3); head.translate(.35, 7, 0);
    this.kit.lampG = merge([pole, head], ['#3e4443', '#d9d2c0']); this.kit.lampM = shining(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6 }), 'c.r>.5?vec3(3.,2.2,1.3):vec3(0.)'); this.moreLamps();
    const by = (p, k) => { for (let i = 0; i < p.length; i += 2) { const a = Math.floor((p[i] / 10 - X0) / CH), b = Math.floor((p[i + 1] / 10 - Z0) / CH), c = this.chunks[a + b * NX]; if (c) (c[k] ??= []).push(p[i] / 10, p[i + 1] / 10); } };
    by(this.pts.tree, 'tree'); by(this.pts.lamp, 'lamp'); this.pl = new Map();
  }
  lampList() { // once the bridges have their final height
    this.lamps = []; for (let i = 0; i < this.pts.lamp.length; i += 2) { const x = this.pts.lamp[i] / 10, z = this.pts.lamp[i + 1] / 10; this.lamps.push([x, this.height(x, z), z]); } this.group.add(sparks(this.lamps));
  }
  moreLamps() { // the map knows the lamps of about half the streets; the others get some of our own, 32 metres apart on both sides in turn
    const L = this.pts.lamp, key = (x, z) => Math.floor(x / 30) + ',' + Math.floor(z / 30), grid = new Map(), put = (x, z) => { const k = key(x, z); if (!grid.has(k)) grid.set(k, []); grid.get(k).push([x, z]); };
    for (let i = 0; i < L.length; i += 2) put(L[i] / 10, L[i + 1] / 10);
    const lone = (x, z) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const [p, q] of grid.get(key(x + a * 30, z + b * 30)) || []) if (Math.hypot(p - x, q - z) < 26) return false; return true; };
    const stairs = (x, z) => (this.under || []).some(s => Math.hypot(x - s.x, z - s.z) < 260 && s.flights.some(f => { if (!f.street) return false; const [a, t] = s.on(f, ...s.local(x, z)); return a > -2 && a < f.open + 1.5 && Math.abs(t) < f.w + 1; }));
    for (const o of this.roads) {
      if (o.b || o.u || o.x || o.c < 2 || o.c > 7 && o.c !== 9) continue; let left = 12, side = 1;
      for (let i = 0; i + 3 < o.p.length; i += 2) {
        const x = o.p[i] / 10, z = o.p[i + 1] / 10, dx = o.p[i + 2] / 10 - x, dz = o.p[i + 3] / 10 - z, l = Math.hypot(dx, dz) || 1;
        for (; left < l; left += 32) { const off = (RW[o.c] / 2 + .9) * (side = -side), a = x + dx / l * left - dz / l * off, b = z + dz / l * left + dx / l * off; if (lone(a, b) && !this.inside(a, b) && !this.streets.onRoad(a, b, .4) && !this.streets.onRail(a, b) && !stairs(a, b)) { put(a, b); L.push(Math.round(a * 10), Math.round(b * 10)); } }
        left -= l;
      }
    }
  }
  *lampsNear(x, z, r) { for (const l of this.lamps) if (Math.abs(l[0] - x) < r && Math.abs(l[2] - z) < r) yield l; }
  // which tree stands here: whole rows and groves are of one kind, with a stranger here and there. Poplars only where a tall tree may stand
  kind(x, z) {
    const v = (a, b) => { const i = Math.floor(a), j = Math.floor(b); return rnd(i * 12.9 + j * 78.2 + 4); }, k = rnd(x * .37 + z) < .22 ? rnd(z * .7 + x) : v(x / 70, z / 70), kd = k < .46 ? 0 : k < .74 ? 1 : k < .9 ? 2 : 3;
    return kd === 3 && rnd(x + z * 3) < .35 ? 0 : kd;
  }
  leaves() { return [...this.pl.values()].map(p => p.g); } // trees and lamps, which are no roofs
  grow(x, z, range) {
    let made = 0;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = i + j * NX, d = Math.hypot(Math.max(0, Math.abs(X0 + (i + .5) * CH - x) - CH / 2), Math.max(0, Math.abs(Z0 + (j + .5) * CH - z) - CH / 2)), lv = d < 110 ? 2 : d < range ? 1 : 0, cur = this.pl.get(k);
      if ((cur?.lv || 0) === lv || (cur && cur.lv === 2 && lv === 1 && d < 170)) continue;
      if (lv && made > (range > 1000 ? 4 : 1)) continue;
      if (cur) { cur.g.traverse(o => o.isInstancedMesh && o.dispose()); this.group.remove(cur.g); this.pl.delete(k); }
      if (!lv) continue; made++;
      const c = this.chunks[k], g = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), T = c.tree || [], n = T.length / 2, col = new THREE.Color();
      if (n) {
        // near: a mesh for each kind of tree; far: one for all, in the shape of a linden made slimmer or broader
        const sets = [[], [], [], []]; for (let e = 0; e < n; e++) sets[lv === 2 ? this.kind(T[e * 2], T[e * 2 + 1]) : 0].push(e);
        sets.forEach((set, s) => {
          if (!set.length) return; const a = new THREE.InstancedMesh(this.forest[lv === 2 ? 'near' : 'far'][s], this.forest.mat, set.length);
          set.forEach((e, at) => {
            const tx = T[e * 2], tz = T[e * 2 + 1], kd = this.kind(tx, tz), K = KINDS[kd], r = rnd(tx + tz * 3), H = (7.4 + r * 5.1) * [1, .97, 1.08, 1.45][kd], w = H * (.92 + .16 * rnd(tx * 1.7)) * (lv === 2 ? 1 : K.wide / KINDS[0].wide), [h, sa, l] = K.tint;
            q.setFromAxisAngle(up, r * 40); M.compose(new THREE.Vector3(tx, this.land(tx, tz), tz), q, new THREE.Vector3(w, H, w)); a.setMatrixAt(at, M); a.setColorAt(at, col.setHSL(h + (r - .5) * .035, sa, l + (rnd(tx) - .5) * .14));
          });
          a.castShadow = a.receiveShadow = lv === 2; g.add(a);
        });
      }
      const L = c.lamp || []; if (lv === 2 && L.length) {
        const a = new THREE.InstancedMesh(this.kit.lampG, this.kit.lampM, L.length / 2);
        for (let e = 0; e < L.length; e += 2) { const r = this.nearRoad(L[e], L[e + 1], o => o.c < 10), an = r ? Math.atan2(-(((r.s[1] + r.s[3]) / 2) - L[e + 1]), ((r.s[0] + r.s[2]) / 2) - L[e]) : 0; q.setFromAxisAngle(up, an); M.compose(new THREE.Vector3(L[e], this.height(L[e], L[e + 1]), L[e + 1]), q, new THREE.Vector3(1, 1, 1)); a.setMatrixAt(e / 2, M); }
        a.castShadow = true; g.add(a);
      }
      this.group.add(g); this.pl.set(k, { lv, g });
    }
    return made > 0;
  }
  // blocks and ground that the haze hides anyway are not drawn
  cull(x, z, far) {
    if (Math.hypot(x - (this.cx ?? 1e9), z - (this.cz ?? 1e9)) < 40 && far === this.cf) return; Object.assign(this, { cx: x, cz: z, cf: far });
    for (const m of this.tiles) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; m.visible = Math.hypot(b.center.x - x, b.center.z - z) - b.radius < far; }
    for (const o of this.stream.items) { const seen = o.tall || this.stream.away(o, x, z) < far; if (o.plain) o.plain.visible = seen && !o.on; if (o.on && !o.own) o.g.visible = seen; }
  }
  tick(t, x, z, range) {
    paintLamps(x, z, (...a) => this.lampsNear(...a));
    this.ways.tick(t); tickLandmarks(this, x, z); this.trains?.tick(t + (this.trains.shift || 0), x, z); this.zoo.tick(t, x, z, range); this.cull(x, z, range < 400 ? 2400 : range < 600 ? 2800 : range < 1200 ? 3600 : 5200); this.uniforms.time.value = t; this.waves.offset.set(t * .006, t * .004);
    this.busy = this.detail(x, z) || this.grow(x, z, range) || this.stream.tick(x, z, range < 400 ? .55 : range < 600 ? .75 : range < 1200 ? 1 : 1.35);
  }
}

const NOISE = `
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
`;
// a picture that is painted once: when the graphics card has it, the canvas gives its memory back
const once = t => { t.onUpdate = () => { t.onUpdate = null; t.image.width = t.image.height = 0; }; return t; };
function area(r) { let a = 0; for (let i = 0, n = r.length; i < n; i += 2) a += r[i] * r[(i + 3) % n] - r[(i + 2) % n] * r[i + 1]; return a; }
// an outline without the corners that hardly show; at least four stay
function plainer(r, near = 12) {
  let p = []; for (let i = 0; i < r.length; i += 2) p.push([r[i], r[i + 1]]);
  for (let gone = true; gone && p.length > 4;) { gone = false; for (let i = 0; i < p.length && p.length > 4; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l > 1 && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l < near) { p.splice(i, 1); gone = true; } } near = Math.min(near, 5); }
  return p.flat();
}
export const around = list => list.reduce((b, o) => { for (let i = 0; i < o.r.length; i += 2) { b[0] = Math.min(b[0], o.r[i] / 10); b[1] = Math.min(b[1], o.r[i + 1] / 10); b[2] = Math.max(b[2], o.r[i] / 10); b[3] = Math.max(b[3], o.r[i + 1] / 10); } return b; }, [1e9, 1e9, -1e9, -1e9]);
function pip(r, x, z) { x *= 10; z *= 10; let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; }
// joins geometries; a colour given with each is written into its vertices
export function merge(list, cols) {
  const p = [], n = [], c = [], col = new THREE.Color();
  list.forEach((g, i) => { const q = g.index ? g.toNonIndexed() : g; p.push(...q.attributes.position.array); n.push(...q.attributes.normal.array); if (cols) { col.set(cols[i]); for (let k = 0; k < q.attributes.position.count; k++) c.push(col.r, col.g, col.b); } });
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (cols) o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return o;
}
