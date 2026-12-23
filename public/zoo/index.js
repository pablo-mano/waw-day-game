// The Warsaw zoo: grounds, fences, ponds, houses, boards and the animals. The plan is in data/zoo.json (tools/build_zoo.py).
import * as THREE from '../lib/three.module.min.js';
import { Kit, picture, rnd, ccw, grow, area } from '../landmarks/kit.js';
import { clip, left } from '../ways.js';
import { Herd } from './herd.js';
import { clock } from './shape.js';
import { BOARDS } from './text.js';

// who lives in an enclosure: [animal, how many, more]. deep: how far it sinks in the water
const HERDS = {
  flamingo: [['flamingo', 11, { swim: .32 }], ['flamingo', 9]], swan: [['swan', 4, { swim: .17 }]], duck: [['duck', 16, { swim: .07 }], ['duck', 5]], stork: [['stork', 4]], pelican: [['pelican', 6, { swim: .2 }], ['pelican', 3]],
  polarbear: [['polarbear', 2]], otter: [['otter', 3, { swim: .13 }]], seal: [['seal', 4, { swim: .24 }], ['seal', 2]], penguin: [['penguin', 14]],
  wolf: [['wolf', 4]], manedwolf: [['manedwolf', 2]], boar: [['boar', 5, { young: 2 }]], capybara: [['capybara', 6, { young: 2 }]], kangaroo: [['kangaroo', 8, { young: 2 }]], emu: [['emu', 4]], redpanda: [['redpanda', 2]], kea: [['parrot', 4]], lemur: [['lemur', 9, { young: 2 }]],
  chimp: [['chimp', 6, { young: 2 }]], gorilla: [['gorilla', 4, { young: 1 }]], elephant: [['elephant', 4, { young: 1 }]], rhino: [['rhino', 2]], ostrich: [['ostrich', 5]], tiger: [['tiger', 2]], snowleopard: [['snowleopard', 2]], cheetah: [['cheetah', 3]], lynx: [['lynx', 2]], jaguar: [['jaguar', 2]], tapir: [['tapir', 2]],
  bear: [['bear', 3]], lion: [['lion', 1], ['lioness', 4, { young: 2 }]], giraffe: [['giraffe', 5, { young: 1 }]], bongo: [['bongo', 4]], hippo: [['hippo', 2, { swim: .72 }], ['hippo', 1]], zebra: [['zebra', 7, { young: 1 }]], horse: [['horse', 6, { young: 1 }]], camel: [['camel', 4]], alpaca: [['alpaca', 7, { young: 2 }]],
  bison: [['bison', 6, { young: 1 }]], deer: [['deer', 7]], elk: [['elk', 3]], goat: [['goat', 9, { young: 3 }]], antelope: [['antelope', 7, { young: 1 }]], warthog: [['warthog', 4]], markhor: [['markhor', 6]], turtle: [['turtle', 5]],
};
// houses that get a shape of their own: x, z, what, height. Birds in the cages: how many
const HOUSES = [[593, -2274, 'hall', 8.5], [692, -2149, 'hall', 9], [766, -2250, 'hall', 7.5], [231, -2586, 'hall', 7], [346, -2500, 'hall', 7.5], [534, -2250, 'hall', 6], [440, -2423, 'hall', 6], [394, -2442, 'hall', 5.5], [798, -2033, 'hall', 5.5], [768, -2070, 'hall', 5.5],
  [612, -2003, 'villa', 7.6], [557, -1983, 'owl', 4.2, 6], [543, -2281, 'owl', 4.2, 2], [474, -2281, 'eagle', 5, 2], [416, -2213, 'eagle', 5, 3], [643, -1943, 'condor', 6.5, 3], [655, -2176, 'crane', 4.2, 2], [626, -1968, 'parrot', 3.6, 9], [441, -2053, 'igloo', 1.5], [444, -2048, 'igloo', 1.2]];
const SAND = { lion: 5, elephant: 5, rhino: 5, giraffe: 5, ostrich: 5, zebra: 5, camel: 5, antelope: 5, cheetah: 5, warthog: 5, penguin: 5, flamingo: 1, tiger: 1, bear: 3, polarbear: 6, hippo: 6, seal: 6, otter: 6, chimp: 1, gorilla: 1, boar: 3, wolf: 2, lynx: 2, snowleopard: 3, markhor: 3, bison: 3 }; // kind of ground, as in areas.json
const ROCKS = ['bear', 'polarbear', 'snowleopard', 'markhor', 'tiger', 'lion', 'penguin', 'seal', 'cheetah', 'lynx', 'jaguar', 'warthog', 'wolf', 'otter'], FRAMES = ['chimp', 'gorilla', 'lemur'], FEEDERS = ['elephant', 'giraffe', 'zebra', 'horse', 'camel', 'bison', 'deer', 'bongo', 'alpaca', 'antelope', 'elk'];
const HIGH = { rail: 1.15, beam: 1.4, mesh: 3, glass: 3.2, wall: 1.15, cage: 3.6, ditch: 1.1, fence: 2.1 }, FAR = 210;

const pairs = l => { const o = []; for (let i = 0; i < l.length; i += 2) o.push([l[i], l[i + 1]]); return o; };
const inside = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const gap = (a, b, x, z) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const edge = (r, x, z) => r.reduce((d, p, i) => Math.min(d, gap(p, r[(i + 1) % r.length], x, z)), 1e9);
const bounds = r => r.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
// a fence that ends at a house goes on a little way into its wall, so that nobody slips through
const longer = l => { const e = (a, b) => { const L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + (a[0] - b[0]) / L * .5, a[1] + (a[1] - b[1]) / L * .5]; }, n = l.length - 1; return Math.hypot(l[0][0] - l[n][0], l[0][1] - l[n][1]) < .1 ? l : [e(l[0], l[1]), ...l.slice(1, n), e(l[n], l[n - 1])]; };
const middle = r => { const b = bounds(r); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; };

export class Zoo {
  constructor(world, plan) {
    this.w = world; this.zone = pairs(plan.zone); this.box = bounds(this.zone); this.gates = plan.gates; this.moat = plan.moat.map(pairs); this.herds = []; this.boards = []; this.cells = new Map();
    this.pens = plan.pens.map(p => ({ name: p.a, kind: p.k, r: pairs(p.r), lines: p.e.map(pairs) })); for (const p of this.pens) p.box = bounds(p.r); this.fences = plan.fences.map(pairs);
    this.houses(); this.ground(); this.block();
  }
  has(x, z) { const b = this.box; return x > b[0] && x < b[2] && z > b[1] && z < b[3] && inside(this.zone, x, z); }

  // ---- before the city is built ----
  houses() {
    this.home = []; const w = this.w;
    for (const o of w.buildings) {
      if (o.hide) continue; const r = pairs(o.r.map(v => v / 10)), [x, z] = middle(r); if (!this.has(x, z)) continue;
      const s = HOUSES.filter(h => Math.hypot(h[0] - x, h[1] - z) < (h[2] === 'igloo' ? 2.5 : 8)).sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0], A = Math.abs(area(r));
      o.hide = 'zoo'; o.h = s?.[3] ?? (A < 60 ? 3 : A < 260 ? 3.8 : 5.2); this.home.push({ o, r: ccw(r), x, z, A, what: s?.[2] || 'house', birds: s?.[4] || 0 });
    }
  }
  ground() {
    const w = this.w, flat = r => r.flat().map(v => Math.round(v * 10)), low = w.areas.filter(a => a.k < 7), top = w.areas.filter(a => a.k >= 7);
    this.ponds = top.filter(a => a.k === 9 && this.has(...middle(pairs(a.p[0].map(v => v / 10))))).map(a => a.p.map(r => pairs(r.map(v => v / 10)))); this.ponds.push(...this.moat.map(m => [m]));
    w.areas = [{ k: 0, p: [flat(this.zone)] }, ...low, ...this.pens.map(p => ({ k: SAND[p.name] ?? 1, p: [flat(p.r)] })), ...top, ...this.moat.map(m => ({ k: 9, p: [flat(m)] }))];
    // paths inside the enclosures are for the keepers
    for (const o of w.roads) { const n = Math.floor(o.p.length / 4) * 2, x = o.p[n] / 10, z = o.p[n + 1] / 10; if (o.c >= 7 && o.c < 16 && this.has(x, z) && this.pens.some(p => [[x, z], ...pairs(o.p.map(v => v / 10))].some(q => inside(p.r, ...q) && edge(p.r, ...q) > .5))) o.x = 1; }
    // trees grow in the enclosures, but not in ponds, in houses, or right at the fence
    this.trees = []; const t = w.pts.tree, keep = []; for (let i = 0; i < t.length; i += 2) {
      const x = t[i] / 10, z = t[i + 1] / 10, b = this.box; if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) { const p = this.pens.find(q => x > q.box[0] && x < q.box[2] && z > q.box[1] && z < q.box[3] && inside(q.r, x, z)); if (this.wet(x, z, .5) || this.gates.some(g => Math.hypot(g[0] - x, g[1] - z) < 9) || p && (edge(p.r, x, z) < 1.6 || Math.abs(area(p.r)) < 500 || rnd(x + z) > .55)) continue; if (p) this.trees.push([x, z]); }
      keep.push(t[i], t[i + 1]);
    } w.pts.tree = keep;
  }
  wet(x, z, m = 0) { return this.ponds.some(p => { const b = p.box ??= bounds(p[0]); return x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m && (inside(p[0], x, z) && !p.slice(1).some(h => inside(h, x, z)) || m && edge(p[0], x, z) < m); }); }
  block() { // fences stop people like thin walls
    const add = (a, b, h) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) return; const ux = (b[0] - a[0]) / L * .1, uz = (b[1] - a[1]) / L * .1; this.w.buildings.push({ r: [[a[0] - ux - uz, a[1] - uz + ux], [b[0] + ux - uz, b[1] + uz + ux], [b[0] + ux + uz, b[1] + uz - ux], [a[0] - ux + uz, a[1] - uz - ux]].flat().map(v => Math.round(v * 10)), h: h + Math.abs(this.w.land(...a) - this.w.land(...b)), y: Math.min(this.w.land(...a), this.w.land(...b)), g: -1, hide: -1 }); };
    const cut = (l, h) => { for (let i = 0; i + 1 < l.length; i++) { const L = Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]), n = Math.max(1, Math.ceil(L / 25)), P = k => [l[i][0] + (l[i + 1][0] - l[i][0]) * k / n, l[i][1] + (l[i + 1][1] - l[i][1]) * k / n]; for (let k = 0; k < n; k++) add(P(k), P(k + 1), h); } };
    for (const p of this.pens) for (const l of p.lines) cut(longer(l), HIGH[p.kind]); for (const l of this.fences) cut(l, HIGH.fence);
    const g = this.entry(); for (const s of [-1, 1]) { const x = g.x + g.ux * s * 3.6, z = g.z + g.uz * s * 3.6; add([x - g.ux * .7, z - g.uz * .7], [x + g.ux * .7, z + g.uz * .7], 4); }
  }
  // the main gate on Ratuszowa: where it is and which way it faces
  entry() { return this.main ??= (() => { const [x, z] = this.gates.reduce((a, g) => Math.hypot(g[0] - 604, g[1] + 1881) < Math.hypot(a[0] - 604, a[1] + 1881) ? g : a); let b = 1e9, u = [1, 0]; this.zone.forEach((p, i) => { const q = this.zone[(i + 1) % this.zone.length], d = gap(p, q, x, z), L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < b && L > 3) { b = d; u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; } }); const out = this.has(x - u[1] * 6, z + u[0] * 6) ? -1 : 1; return { x, z, ux: u[0], uz: u[1], nx: -u[1] * out, nz: u[0] * out }; })(); }

  // ---- what one sees ----
  kit(x, z) { const S = 150, i = Math.floor(x / S), j = Math.floor(z / S), k = i + ',' + j; let c = this.cells.get(k); if (!c) this.cells.set(k, c = Object.assign(new Kit((i + .5) * S, 0, (j + .5) * S), { wire: [], pane: [] })); return c; }
  // built when somebody comes near, a few enclosures at a time
  stream(s) { const zoo = this; this.item = s.add({ name: 'zoo', box: this.box, far: 620, own: true, make: () => zoo.build() }); }
  *build() {
    this.herds = []; this.boards = []; this.cells = new Map(); this.on = false;
    const g = this.group = new THREE.Group(); this.w.group.add(g); const M = this.materials(); let n = 0;
    for (const p of this.pens) { for (const l of p.lines) this.fence(l, p.kind); if (p.kind === 'cage') this.net(p.r, HIGH.cage); if (++n % 6 === 0) yield; } for (const l of this.fences) this.fence(l, 'fence');
    yield; for (const h of this.home) { this.house(h); if (++n % 4 === 0) yield; } this.gate(); yield; this.water(M.water); yield; for (const p of this.pens) { yield; this.fill(p); } yield; this.signs(); yield;
    for (const k of this.cells.values()) { const o = k.build(g); for (const [list, mat] of [[k.wire, M.wire], [k.pane, M.pane]]) if (list.length) o.add(sheet(list, mat)); o.updateMatrixWorld(true); if (++n % 3 === 0) yield; } this.cells = null; this.start();
  }
  materials() {
    const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d'); g.strokeStyle = '#59625c'; g.lineWidth = 4; g.beginPath(); for (const [a, b, d, e] of [[0, 32, 32, 0], [32, 0, 64, 32], [64, 32, 32, 64], [32, 64, 0, 32]]) { g.moveTo(a, b); g.lineTo(d, e); } g.stroke();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return { wire: new THREE.MeshStandardMaterial({ map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: .6 }), pane: new THREE.MeshStandardMaterial({ color: '#a9c4c0', transparent: true, opacity: .16, roughness: .05, metalness: .2, side: THREE.DoubleSide, depthWrite: false }),
      water: new THREE.MeshStandardMaterial({ color: '#3f5b58', roughness: .13, metalness: .25, normalMap: this.w.waves, normalScale: new THREE.Vector2(.3, .3), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }) };
  }
  fence(l, kind) {
    const H = HIGH[kind], step = { rail: 2.6, beam: 3, mesh: 3, glass: 2.4, wall: 4, cage: 2.4, ditch: 3, fence: 3 }[kind], Y = (x, z) => this.w.land(x, z);
    for (let i = 0; i + 1 < l.length; i++) {
      const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)); if (L < .1) continue; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let q = 0; q < n; q++) {
        const A = [a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n], B = [a[0] + (b[0] - a[0]) * (q + 1) / n, a[1] + (b[1] - a[1]) * (q + 1) / n], k = this.kit(...A), p = k.local(...A), r = k.local(...B), y0 = Y(...A), y1 = Y(...B), m = [(p[0] + r[0]) / 2, (p[1] + r[1]) / 2], ym = Math.min(y0, y1), ll = L / n;
        const bar = (mat, col, h, w, off = 0) => k.bar(mat, col, [p[0], y0 + h, p[1]], [r[0], y1 + h, r[1]], w, w, 5);
        if (kind === 'rail') { k.box('plaster', '#6d5539', p[0], y0 - .3, p[1], .13, H + .35, .13, ang); bar('plaster', '#7d6344', H - .08, .055); bar('plaster', '#7d6344', H * .55, .045); bar('plaster', '#7d6344', H * .2, .04); }
        else if (kind === 'beam') { k.box('metal', '#59635f', p[0], y0 - .3, p[1], .24, H + .4, .24, ang); bar('metal', '#6a7571', H - .15, .085); bar('metal', '#6a7571', H * .5, .07); }
        else if (kind === 'ditch') { k.box('plaster', q % 2 ? '#4f5f34' : '#566838', m[0], ym - .2, m[1], ll + .05, H + .1 + rnd(A[0]) * .12, .85, ang); }
        else if (kind === 'wall') { k.box('stone', '#a59d8c', m[0], ym - .5, m[1], ll + .04, .5 + .72, .3, ang); k.box('metal', '#59635f', p[0], y0 + .5, p[1], .07, H - .5, .07, ang); bar('metal', '#6a7571', H, .04); }
        else {
          const low = kind === 'glass' ? .35 : 0, col = kind === 'fence' ? '#38473d' : '#4c5651'; k.box('metal', col, p[0], y0 - .3, p[1], .08, H + .38, .08, ang); bar('metal', col, H, .03); if (kind === 'glass') k.box('stone', '#a59d8c', m[0], ym - .4, m[1], ll + .04, .4 + low + Math.abs(y1 - y0), .26, ang); if (kind === 'fence') k.box('stone', '#a59d8c', m[0], ym - .4, m[1], ll + .04, .55, .2, ang);
          k[kind === 'glass' ? 'pane' : 'wire'].push([[p[0], y0 + low, p[1]], [r[0], y1 + low, r[1]], [r[0], y1 + H, r[1]], [p[0], y0 + H, p[1]]]);
        }
      }
    }
  }
  net(r, h) { const c = middle(r), k = this.kit(...c), y = this.w.land(...c) + h, V = r.map(p => new THREE.Vector2(...k.local(...p))); for (const t of THREE.ShapeUtils.triangulateShape(V, [])) { const q = t.map(i => [V[i].x, y, V[i].y]); k.wire.push([...q, q[2]]); } }
  house({ o, r, x, z, A, what, birds }) {
    const k = this.kit(x, z), R = ccw(r.map(p => k.local(...p))), y = o.y, H = y + o.h, s = rnd(x * .7 + z), c = k.local(x, z);
    const win = (a, h, w, more) => ({ y: y + a, h, w, frame: '#e9e3d4', ...more });
    if (what === 'igloo') { const q = Math.min(1.9, Math.sqrt(A / 3)); k.lathe('plaster', '#e6e6e2', ...c, [[q, y - .2], [q, y + .2], [q * .9, y + o.h * .55], [q * .55, y + o.h * .9], [0, y + o.h]], 16); return; }
    if (birds) { // a cage: posts, netting, perches and the birds on them
      const b = bounds(r), list = []; k.along(R, 2.2, (u, v) => k.box('metal', '#4c5651', u, y - .3, v, .09, o.h + .3, .09)); R.forEach((p, i) => { const q = R[(i + 1) % R.length]; k.bar('metal', '#4c5651', [p[0], H, p[1]], [q[0], H, q[1]], .05); k.box('stone', '#9d9584', (p[0] + q[0]) / 2, y - .4, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]), .7, .22, Math.atan2(q[1] - p[1], q[0] - p[0])); k.wire.push([[p[0], y + .3, p[1]], [q[0], y + .3, q[1]], [q[0], H, q[1]], [p[0], H, p[1]]]); }); this.net(r, H - this.w.land(...middle(r)));
      for (let i = 0; i < 90 && list.length < birds; i++) { const u = b[0] + rnd(i + x) * (b[2] - b[0]), v = b[1] + rnd(i * 1.7 + z) * (b[3] - b[1]); if (!inside(r, u, v) || edge(r, u, v) < 1 || list.some(q => Math.hypot(q[0] - u, q[2] - v) < 1.3)) continue; const g = this.w.land(u, v), h = what === 'crane' ? 0 : .9 + rnd(i) * (o.h - 2.4), p = k.local(u, v), a = rnd(i + 9) * 6.28; if (h) { k.bar('plaster', '#6a5238', [p[0], g - .2, p[1]], [p[0], g + h, p[1]], .08, .06); k.bar('plaster', '#6a5238', [p[0] - Math.cos(a) * .55, g + h - .04, p[1] + Math.sin(a) * .55], [p[0] + Math.cos(a) * .55, g + h - .04, p[1] - Math.sin(a) * .55], .045); } list.push([u, g + h, v, a]); }
      this.herds.push(new Herd(what, list.length, { y: (a, b) => this.w.land(a, b) }, { perch: list, seed: s })); this.board(what, r, x, z); return;
    }
    if (what === 'villa') { // a white modernist cube of 1931 with a terrace on the roof
      const W = '#e9e5da', opt = { mat: 'plaster', col: W, bay: 3.2, pad: .5, min: 2 }; k.facade(R, y - 1, H - .9, [win(1.1, 1.5, 1.7, { sill: '#cfc9ba' }), win(4.2, 1.5, 1.7, { sill: '#cfc9ba' })], opt); k.walls('plaster', W, R, H - .9, H); k.cap('stone', '#aaa494', R, H - .75); const w = k.side(R[0], R[1]); k.block('plaster', W, w, .4, Math.min(w.L - .3, 4.6), y + 3.5, y + 3.7, 1.5); k.block('plaster', W, w, .4, Math.min(w.L - .3, 4.6), y + 3.7, y + 4.6, 1.5, 1.38);
      k.box('plaster', W, c[0], H - .75, c[1], 4, 2.6, 4, Math.atan2(w.d[1], w.d[0])); this.board('villa', r, x, z); return; }
    const big = what === 'hall', wall = big ? ['#cdbb97', '#c3b8a2', '#b9a88c'][Math.floor(s * 3)] : ['#b99a6b', '#8a6b48', '#a9a08a', '#7d8a68', '#c2ae88'][Math.floor(s * 5)], roof = big ? ['#5d6b5c', '#6c6f6c', '#7a5b48'][Math.floor(s * 7) % 3] : ['#6b4a38', '#5a6155', '#77706a'][Math.floor(s * 9) % 3];
    const simple = R.length <= 5 && A < 300; k.facade(R, y - 1, H - .4, big ? [win(.9, Math.min(4, o.h - 2.4), 2.7, { cross: .7 })] : o.h > 3.4 ? [win(1, 1.3, 1.2)] : [], { mat: big ? 'plaster' : 'plaster', col: wall, bay: big ? 3.8 : 3.4, pad: .5, min: 2.6 }); k.walls('plaster', wall, R, H - .4, H);
    if (simple) k.hip('tile', roof, grow(R, .5), H - .1, H + Math.min(2.2, Math.sqrt(A) * .16), .35); else { k.cornice('metal', roof, R, [[.45, H - .25, H + .1]]); k.cap('metal', roof, grow(R, .4), H + .1); }
    if (!big || A < 500) return; const n = Math.min(5, Math.floor(A / 230)); for (let i = 0, m = 0; i < 40 && m < n; i++) { const b = bounds(r), u = b[0] + rnd(i + x) * (b[2] - b[0]), v = b[1] + rnd(i * 3 + z) * (b[3] - b[1]); if (!inside(r, u, v) || edge(r, u, v) < 4) continue; const p = k.local(u, v); k.box('metal', '#5a645f', p[0], H, p[1], 4.4, .5, 4.4, .5); k.hip('glass', '#6d8a90', [[-2.1, -2.1], [2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]].map(([a, e]) => [p[0] + a * Math.cos(.5) - e * Math.sin(.5), p[1] + a * Math.sin(.5) + e * Math.cos(.5)]), H + .5, H + 1.7, .1); m++; }
  }
  gate() {
    const g = this.entry(), k = this.kit(g.x, g.z), p = k.local(g.x, g.z), a = Math.atan2(g.uz, g.ux), y = this.w.land(g.x, g.z), at = (s, n = 0) => [p[0] + g.ux * s + g.nx * n, p[1] + g.uz * s + g.nz * n];
    for (const s of [-1, 1]) { const q = at(s * 3.6); k.box('stone', '#c9bfa8', q[0], y - .5, q[1], 1.4, 5.1, .9, a); k.box('stone', '#a89c84', q[0], y + 4.6, q[1], 1.6, .22, 1.1, a); }
    const m = at(0); k.box('metal', '#35503f', m[0], y + 3.55, m[1], 5.8, 1, .3, a);
    const T = picture(1024, 176, (c, w, h) => { c.fillStyle = '#35503f'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3ead2'; c.font = '700 118px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WARSZAWSKIE ZOO', w / 2, h / 2 + 8, w - 50); });
    for (const s of [-1, 1]) { const q = at(0, s * .165); k.sign(T, q[0], y + 4.05, q[1], 5.7, .96, [g.nx * s, g.nz * s]); }
  }
  // ponds lie on the ground, cut along its squares so that they follow it exactly
  water(mat) {
    const S = 20, p = [], uv = [], tri = (a, b, c) => { for (const q of [a, b, c]) { p.push(q[0], this.w.land(...q) + .05, q[1]); uv.push(q[0] / 12000, q[1] / 12000); } };
    for (const pond of this.ponds) {
      const r = left(pond[0]), b = bounds(r);
      for (let x = Math.floor(b[0] / S) * S; x < b[2]; x += S) for (let z = Math.floor(b[1] / S) * S; z < b[3]; z += S) for (const t of [[[x, z], [x + S, z], [x, z + S]], [[x + S, z], [x + S, z + S], [x, z + S]]]) {
        let q = clip(r, left(t)); if (q.length < 3) continue; const V = q.map(v => new THREE.Vector2(...v)); for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(V, [])) { const [A, B, C] = [q[i], q[j], q[k]], mid = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]; if (pond.slice(1).some(h => inside(h, ...mid))) continue; const cr = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(cr) > 1e-4) cr < 0 ? tri(A, B, C) : tri(A, C, B); }
      }
      if (!this.moat.includes(pond[0])) pond.forEach(l => l.forEach((a, i) => { const e = l[(i + 1) % l.length], L = Math.hypot(e[0] - a[0], e[1] - a[1]), n = Math.max(1, Math.round(L / 1.6)); for (let q = 0; q < n; q++) { const u = a[0] + (e[0] - a[0]) * (q + .5) / n, v = a[1] + (e[1] - a[1]) * (q + .5) / n, k = this.kit(u, v), t = rnd(u + v); k.box('stone', ['#978e7c', '#a39a88', '#88806f'][Math.floor(t * 3)], ...[k.local(u, v)].flatMap(c => [c[0], this.w.land(u, v) - .2, c[1]]), L / n + .1, .3 + t * .1, .4 + t * .25, Math.atan2(e[1] - a[1], e[0] - a[0]) + (t - .5) * .25); } }));
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; this.group.add(m);
  }
  // rocks, frames and feeders in an enclosure, and its animals
  fill(p) {
    const w = this.w, b = p.box, homes = this.home.filter(h => h.x > b[0] - 40 && h.x < b[2] + 40 && h.z > b[1] - 40 && h.z < b[3] + 40), trees = this.trees.filter(t => inside(p.r, ...t)), things = [], S = Math.abs(area(p.r)), body = { elephant: 2.2, rhino: 1.8, giraffe: 1.8, hippo: 1.8, bison: 1.5, camel: 1.4 }[p.name] ?? (S < 700 ? .6 : 1);
    const free = (x, z, wet, m = body * .55) => inside(p.r, x, z) && edge(p.r, x, z) > m && this.wet(x, z) === !!wet && !homes.some(h => inside(h.r, x, z) || edge(h.r, x, z) < m) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < m * .6 + .3) && !things.some(t => Math.hypot(t[0] - x, t[1] - z) < t[2] + m * .7);
    const pick = (n, seed, wet, m, q = b) => { const o = []; for (let i = 0; i < n * 25 && o.length < n; i++) { const x = q[0] + rnd(i * 1.31 + seed) * (q[2] - q[0]), z = q[1] + rnd(i * 2.17 + seed + 40) * (q[3] - q[1]); if (free(x, z, wet, m)) o.push([x, z]); } return o; };
    if (ROCKS.includes(p.name)) for (const [x, z] of pick(Math.min(7, 2 + Math.floor(S / 350)), 3, false, 2.2)) { const s = .7 + rnd(x) * 1.1; things.push([x, z, s]); const k = this.kit(x, z), c = k.local(x, z); for (let i = 0; i < 4; i++) { const t = rnd(x + i), q = s * (.45 + t * .5); k.ball('stone', ['#8f8878', '#a0978a', '#7d776b'][i % 3], c[0] + (rnd(z + i) - .5) * s, w.land(x, z) + q * .15, c[1] + (t - .5) * s, q, q * (.5 + t * .4), q * .9, 7); } }
    if (FRAMES.includes(p.name)) for (const [x, z] of pick(2, 5, false, 2.4)) { things.push([x, z, 1.9]); const k = this.kit(x, z), c = k.local(x, z), y = w.land(x, z), P = (a, h, d) => [c[0] + a, y + h, c[1] + d], W = '#7a6042'; for (const [a, d, h] of [[-1.6, -1.2, 4], [1.6, -1.2, 3.2], [1.6, 1.2, 4.4], [-1.6, 1.2, 2.8]]) k.bar('plaster', W, P(a, -.3, d), P(a, h, d), .12, .09); k.box('plaster', '#8a6f4e', c[0], y + 2.3, c[1], 3.4, .12, 2.6); for (const [q, r] of [[P(-1.6, 3.6, -1.2), P(1.6, 3, -1.2)], [P(1.6, 3.9, 1.2), P(-1.6, 2.7, 1.2)], [P(-1.6, .1, -2.9), P(-.6, 2.3, -1.2)], [P(1.6, 4.1, 1.2), P(3.4, .1, 2.2)]]) k.bar('plaster', W, q, r, .08); }
    if (FEEDERS.includes(p.name)) for (const [x, z] of pick(1, 8, false, 2.6)) { things.push([x, z, 1.1]); const k = this.kit(x, z), c = k.local(x, z), y = w.land(x, z), h = p.name === 'giraffe' ? 3.4 : 1; for (const [a, d] of [[-.9, -.5], [.9, -.5], [.9, .5], [-.9, .5]]) k.box('plaster', '#6d5539', c[0] + a, y - .2, c[1] + d, .12, h + 1.5, .12); k.box('plaster', '#7d6344', c[0], y + h - .45, c[1], 2, .5, 1.1); k.ball('plaster', '#b79b55', c[0], y + h + .1, c[1], .95, .4, .5, 8); k.hip('tile', '#6b4a38', [[-1.3, -.9], [1.3, -.9], [1.3, .9], [-1.3, .9]].map(([a, d]) => [c[0] + a, c[1] + d]), y + h + 1.2, y + h + 1.8, .3); }
    // two thirds of the spots are near the board, so that there is something to see from the path
    const v = this.board(p.name, p.r, ...middle(p.r)), near = v ? [v.x - 17, v.z - 17, v.x + 17, v.z + 17] : b, some = (n, far, seed, wet) => [...pick(n, seed, wet, undefined, near), ...pick(far, seed + 7, wet)];
    const pen = { spots: some(30, 14, 11, false), wet: some(26, 12, 23, true), free, y: (x, z) => w.land(x, z) }; HERDS[p.name].forEach(([kind, n, more = {}], i) => this.herds.push(new Herd(kind, n, pen, { ...more, seed: i + p.r.length })));
  }
  // where a board stands: outside the fence, as close as possible to a path, but not on it
  board(name, r, x, z) {
    if (!BOARDS[name]) return; this.paths ??= this.w.roads.filter(o => !o.x && o.c >= 4 && o.c < 16 && this.has(o.p[0] / 10, o.p[1] / 10)).flatMap(o => { const q = pairs(o.p.map(v => v / 10)); return q.slice(1).map((b, i) => [q[i], b]); }); let best = null;
    r.forEach((a, i) => { const b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 1.5); for (let k = 0; k < n; k++) { const f = (k + .5) / n; let nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; const px = a[0] + (b[0] - a[0]) * f, pz = a[1] + (b[1] - a[1]) * f; if (inside(r, px + nx * .4, pz + nz * .4)) { nx = -nx; nz = -nz; } const X = px + nx * .75, Z = pz + nz * .75; if (this.pens.some(p => inside(p.r, X, Z)) || this.home.some(h => edge(h.r, X, Z) < .5 || inside(h.r, X, Z)) || this.wet(X, Z, .3)) continue; let d = 1e9; for (const s of this.paths) { const g = gap(...s, X + nx * .8, Z + nz * .8); if (g < d) d = g; } const cost = Math.abs(d - 1.2) + Math.hypot(px - x, pz - z) * .04 + (d < .9 ? 4 : 0); if (!best || cost < best.cost) best = { cost, x: X, z: Z, nx, nz }; } });
    if (best) this.boards.push({ ...best, name }); return best;
  }
  signs() {
    const W = 512, H = 176, cols = 4, rows = Math.ceil(this.boards.length / cols), T = picture(W * cols, H * rows, c => this.boards.forEach((b, i) => {
      const x = i % cols * W, y = Math.floor(i / cols) * H, t = BOARDS[b.name]; c.fillStyle = '#35503f'; c.fillRect(x, y, W, H); c.fillStyle = '#f3ead2'; c.fillRect(x + 8, y + 8, W - 16, H - 16); c.fillStyle = '#2b3f33'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = '700 58px Barlow, sans-serif'; c.fillText(t[1], x + W / 2, y + 52, W - 40); c.font = '500 36px Barlow, sans-serif'; c.fillText(t[0], x + W / 2, y + 102, W - 40); c.font = '600 italic 28px Barlow, sans-serif'; c.fillStyle = '#7a6a4a'; c.fillText(t[2], x + W / 2, y + 143, W - 40); }));
    const p = [], uv = [], n = []; this.boards.forEach((b, i) => {
      const y = this.w.land(b.x, b.z), k = this.kit(b.x, b.z), c = k.local(b.x, b.z), ux = b.nz, uz = -b.nx, a = Math.atan2(uz, ux); for (const s of [-.42, .42]) k.box('plaster', '#6d5539', c[0] + ux * s, y - .2, c[1] + uz * s, .07, 1.5, .07, a); // the face leans back a little
      const P = (s, h, o) => [b.x + ux * s + b.nx * o, y + h, b.z + uz * s + b.nz * o], q = [P(-.62, .98, .16), P(.62, .98, .16), P(.62, 1.4, .02), P(-.62, 1.4, .02)], u = i % cols / cols, v = 1 - Math.floor(i / cols) / rows; for (const j of [0, 1, 2, 0, 2, 3]) { p.push(...q[j]); n.push(b.nx * .95, .32, b.nz * .95); uv.push(u + (j === 1 || j === 2 ? 1 / cols : 0), v - (j < 2 ? 1 / rows : 0)); }
      const B = q.map(e => [...k.local(e[0] - b.nx * .03, e[2] - b.nz * .03), e[1] - .01]).map(e => [e[0], e[2], e[1]]); k.face('plaster', '#5a462f', B, [-b.nx, -.3, -b.nz]);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.group.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: T, roughness: .7, side: THREE.DoubleSide })));
  }
  start() { for (const h of this.herds) this.group.add(h.mesh); }
  // the board within reach
  near(p) { if (!this.item.on || !this.group.visible) return null; let b = null, d = 2.6; for (const q of this.boards) { const e = Math.hypot(q.x + q.nx * .8 - p.x, q.z + q.nz * .8 - p.z); if (e < d) { d = e; b = q; } } return b && BOARDS[b.name]; }
  tick(t, x, z, range) {
    if (!this.item.on) return; const b = this.box, d = Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - z, 0, z - b[3])); this.group.visible = d < 700; clock.value = t; const dt = Math.max(0, Math.min(.06, t - (this.t ?? t))); this.t = t; if (d > FAR) { if (this.on) for (const h of this.herds) h.mesh.visible = false; this.on = false; return; }
    this.on = true; for (const h of this.herds) h.tick(dt, x, z, range < 600 ? 110 : FAR);
  }
}
function sheet(list, mat) { // netting or glass; u and v in metres, so that the wires are the same size everywhere
  const p = [], uv = [], i = []; for (const q of list) { const v = p.length / 3, L = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]), flat = Math.abs(q[2][1] - q[0][1]) < .01, K = 9; q.forEach((e, j) => { p.push(...e); uv.push(...(flat ? [e[0] * K, e[2] * K] : [(j === 1 || j === 2 ? L : 0) * K, (e[1] - q[0][1]) * K])); }); i.push(v, v + 1, v + 2, v, v + 2, v + 3); }
  const g = new THREE.BufferGeometry(); g.setIndex(i); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
}
