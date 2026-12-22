// Trains at one platform: two tracks, each with a train that comes, opens its doors on the platform side and leaves.
import * as THREE from '../lib/three.module.min.js';
import { Mesher, V, sign } from './mesher.js';

const CARS = 6, CAR = 18.9, GAP = .55, LEN = CARS * CAR + (CARS - 1) * GAP, HALF = 1.36, OFF = 1.55; // OFF: from the edge of the platform to the middle of the track
const DOORS = [-7, -2.35, 2.35, 7], DW = .68; // middles of the doorways in a car, half their width
const COME = 7, STAY = 15, GO = 7, WAIT = 8, ALL = COME + STAY + GO + WAIT;
const ENDS = { M1: ['Kabaty', 'Młociny'], M2: ['Bródno', 'Bemowo'] };

export class Trains {
  constructor(st, h, parent, mats) {
    this.h = h; this.st = st; const u = h.axis === 'u', mid = (h.from + h.to) / 2; this.mid = mid; this.t = Math.random() * 6 + 6;
    // a train is hidden where it is in the tunnel
    const n = new THREE.Vector3(u ? 1 : 0, 0, u ? 0 : 1).applyAxisAngle(V(0, 1, 0), st.plan.a), a = st.city(u ? h.from : h.c, u ? h.c : h.from), b = st.city(u ? h.to : h.c, u ? h.c : h.to), planes = [new THREE.Plane().setFromNormalAndCoplanarPoint(n, a), new THREE.Plane().setFromNormalAndCoplanarPoint(n.clone().negate(), b)];
    const own = {}, mat = k => own[k] ??= Object.assign(mats[k].clone(), { clippingPlanes: planes, envMap: mats[k].envMap || null }), use = Object.fromEntries(['white', 'red', 'yellow', 'dark', 'navy', 'steel', 'pale', 'lamp', 'glow', 'tail'].map(k => [k, mat(k)])); use.pane = new THREE.MeshStandardMaterial({ color: '#1a2226', roughness: .06, metalness: .2, transparent: true, opacity: .55, envMap: mats.steel.envMap, clippingPlanes: planes });
    this.tracks = (h.side ? [h.side] : [-1, 1]).map((side, i) => {
      const g = new THREE.Group(), cross = h.c + side * (h.half + OFF); g.rotation.y = u ? Math.PI / 2 : 0; g.position.set(u ? mid : cross, h.y, u ? cross : mid); parent.add(g);
      // in the frame of the train z runs along it; near: the side where the platform is
      const near = -side * (u ? -1 : 1) , body = this.body(use); for (const [geo, m] of body) { const o = new THREE.InstancedMesh(geo, m, CARS), M = new THREE.Matrix4(); for (let c = 0; c < CARS; c++) o.setMatrixAt(c, M.setPosition(0, 0, this.car(c))); o.frustumCulled = false; g.add(o); }
      const leaf = (d, sx) => { const o = new THREE.Group(); for (const [geo, m] of this.leaf(use)) { const q = new THREE.InstancedMesh(geo, m, CARS * 4), M = new THREE.Matrix4(); let n = 0; for (let c = 0; c < CARS; c++) for (const z of DOORS) q.setMatrixAt(n++, M.setPosition(sx * (HALF + .01), 0, this.car(c) + z + d * DW / 2)); q.frustumCulled = false; o.add(q); } g.add(o); return o; };
      const doors = [leaf(-1, near), leaf(1, near)]; leaf(-1, -near); leaf(1, -near); const cabs = new Mesher(); for (const e of [-1, 1]) this.cab(cabs, e * LEN / 2, e); cabs.build(g, use, { receive: false });
      // which way it runs: trains keep right. ENDS: the ends that lie towards + and -
      const to = h.side ? -side : side, way = u ? to : -to; return { g, side, way, u, doors, near, clock: this.t + i * ALL / 2, line: h.line, end: ENDS[h.line][way > 0 ? 0 : 1] };
    });
    this.boards(parent, h, u);
  }
  car(c) { return -LEN / 2 + CAR / 2 + c * (CAR + GAP); }
  body(mats) {
    const m = new Mesher(), L = CAR / 2, R = 2.55, out = [];
    m.box(-HALF, -.12, -L, HALF, 0, L, 'dark'); m.box(-HALF + .15, -.95, -L + .6, HALF - .15, -.12, L - .6, 'dark', 't'); m.box(-HALF, R - .2, -L, HALF, R, L, 'pale', 'b'); m.box(-HALF + .2, R, -L + .3, HALF - .2, R + .18, L - .3, 'pale', 'b'); m.box(-HALF + .06, R - .24, -L, HALF - .06, R - .2, L, 'white', 't'); for (const x of [-.7, .7]) m.box(x - .09, R - .27, -L + .3, x + .09, R - .245, L - .3, 'lamp');
    const cuts = [-L, ...DOORS.flatMap(d => [d - DW, d + DW]), L];
    for (const s of [-1, 1]) for (let i = 0; i < cuts.length; i += 2) {
      const a = cuts[i], b = cuts[i + 1], x0 = s > 0 ? HALF - .08 : -HALF, x1 = x0 + .08; m.box(x0, 0, a, x1, .92, b, 'white'); m.box(x0, 1.86, a, x1, R - .2, b, 'white'); for (const [p, q] of [[a, a + .16], [b - .16, b]]) m.box(x0, .92, p, x1, 1.86, q, 'white'); m.box(x0 + .02, .92, a + .16, x1 - .02, 1.86, b - .16, 'pane'); m.box(s > 0 ? x1 : x0 - .008, .62, a, s > 0 ? x1 + .008 : x0, .74, b, 'red'); m.box(s > 0 ? x1 : x0 - .008, .54, a, s > 0 ? x1 + .008 : x0, .62, b, 'yellow');
      if (b - a > 2) { m.box(s > 0 ? HALF - .52 : -HALF + .08, .38, a + .25, s > 0 ? HALF - .08 : -HALF + .52, .48, b - .25, 'navy'); m.box(s > 0 ? HALF - .16 : -HALF + .08, .48, a + .25, s > 0 ? HALF - .08 : -HALF + .16, .9, b - .25, 'navy'); }
      for (const z of [a, b]) if (Math.abs(z) < L - .1) m.box(s * (HALF - .3) - .02, 0, z - .02, s * (HALF - .3) + .02, R - .2, z + .02, 'yellow');
    }
    for (const e of [-1, 1]) m.box(-.95, 0, e > 0 ? L : -L - GAP / 2, .95, 2.2, e > 0 ? L + GAP / 2 : -L, 'dark');
    const g = new THREE.Group(); m.build(g, mats, { receive: false }); for (const o of g.children) out.push([o.geometry, o.material]); return out;
  }
  leaf(mats) { const m = new Mesher(), w = DW / 2; m.box(-.03, .02, -w, .03, .8, w, 'yellow'); m.box(-.03, 1.9, -w, .03, 2.18, w, 'yellow'); for (const s of [-1, 1]) m.box(-.03, .8, s > 0 ? w - .09 : -w, .03, 1.9, s > 0 ? w : -w + .09, 'yellow'); m.box(-.015, .8, -w + .09, .015, 1.9, w - .09, 'pane'); const g = new THREE.Group(); m.build(g, mats, { receive: false }); return g.children.map(o => [o.geometry, o.material]); }
  cab(m, z, e) { // the front: a dark window over a red and white mask
    const d = e * .5, Z = z + e * .02, P = (x, y, k) => V(x, y, Z + k), H = HALF, eye = V(0, 1, z - e * 4), f = (pts, mat) => m.face(pts, mat, eye, true);
    f([P(-H, -.75, d * .8), P(H, -.75, d * .8), P(H, .95, d), P(-H, .95, d)], 'white'); f([P(-H, .95, d), P(H, .95, d), P(H * .9, 2.55, 0), P(-H * .9, 2.55, 0)], 'dark'); for (const s of [-1, 1]) { f([P(s * H, -.75, d * .8), P(s * H, .95, d), P(s * H * .9, 2.55, 0), P(s * H, 2.55, 0), P(s * H, -.75, 0)], 'white'); const x = s * .95; f([P(x - .2, .42, d + e * .02), P(x + .2, .42, d + e * .02), P(x + .2, .6, d + e * .03), P(x - .2, .6, d + e * .03)], e > 0 ? 'lamp' : 'tail'); } f([P(-H, .68, d + e * .012), P(H, .68, d + e * .012), P(H, .86, d + e * .015), P(-H, .86, d + e * .015)], 'red');
  }
  boards(parent, h, u) { // over the platform: where the trains on either side go, and in how many minutes
    this.screens = this.tracks.map(k => { const c = Object.assign(document.createElement('canvas'), { width: 768, height: 128 }), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshBasicMaterial({ map: t }), L = h.to - h.from; for (const f of [.12, .5, .88]) for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .4), m), a = h.from + L * f, x = h.c + k.side * (h.half - 1.5), g = new THREE.Mesh(this.case ??= new THREE.BoxGeometry(2.5, .48, .1), this.st.mats.dark); for (const [q, e] of [[o, s * .056], [g, 0]]) { if (q === g && s < 0) continue; q.position.set(u ? a + e : x, h.y + 3, u ? x : a + e); q.rotation.y = u ? (s > 0 ? Math.PI / 2 : -Math.PI / 2) : (s > 0 ? 0 : Math.PI); parent.add(q); } } return { c, t, k, was: '' }; });
  }
  write(s) {
    const k = s.k, w = this.left(k), x = k.open > .5 ? 'na peronie' : w < 9 ? 'wjeżdża' : `${Math.ceil(w / 60)} min`; if (x === s.was) return; s.was = x; const c = s.c.getContext('2d'); c.fillStyle = '#0b0c0e'; c.fillRect(0, 0, 768, 128); c.fillStyle = k.line === 'M1' ? '#1d5fb8' : '#d42027'; c.fillRect(14, 20, 104, 88); c.fillStyle = '#fff'; c.font = '700 62px Barlow, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(k.line, 66, 67); c.fillStyle = '#ffb52e'; c.font = '600 58px Barlow, sans-serif'; c.textAlign = 'left'; c.fillText(k.end, 140, 67, 320); c.textAlign = 'right'; c.fillText(x, 752, 67, 270); s.t.needsUpdate = true;
  }
  left(k) { const c = k.clock % ALL; return c < COME ? COME - c : c < COME + STAY ? 0 : ALL - c + COME; }
  tick(dt) {
    for (const k of this.tracks) {
      k.clock += dt; const c = k.clock % ALL, far = LEN + 14; let d = 0, open = 0; if (c < COME) d = -((1 - c / COME) ** 2) * far; else if (c < COME + STAY) { const q = c - COME; open = Math.max(0, Math.min(1, (q - .5) / .9, (STAY - 1 - q) / .9)); } else if (c < COME + STAY + GO) d = ((c - COME - STAY) / GO) ** 2 * far; else d = 1e4;
      k.open = open; k.g.visible = d < 1e3; const z = this.mid + d * k.way; if (k.u) k.g.position.x = z; else k.g.position.z = z; const s = open * open * (3 - 2 * open) * DW * .97; k.doors[0].position.z = -s; k.doors[1].position.z = s; k.speed = c < COME ? 2 * (1 - c / COME) * far / COME : c > COME + STAY ? 2 * (c - COME - STAY) / GO * far / GO : 0;
    }
    this.screens.forEach(s => this.write(s));
  }
  far(k, u, v) { const [a, c] = k.u ? [u, v] : [v, u], z = (k.u ? k.g.position.x : k.g.position.z), e = Math.max(z - LEN / 2, Math.min(z + LEN / 2, a)); return { d: Math.hypot(a - e, c - this.h.c - k.side * (this.h.half + OFF)), v: k.speed || 0 }; } // metres to the train, and its speed
  // an open doorway close to the spot (u, v), or null
  door(u, v) { for (const k of this.tracks) { if (k.open < .8) continue; const [a, c] = k.u ? [u, v] : [v, u]; const e = (c - this.h.c) * k.side; if (e < this.h.half - 1.5 || e > this.h.half + 1) continue; for (let i = 0; i < CARS; i++) for (const z of DOORS) if (Math.abs(a - this.mid - this.car(i) - z) < 1.5) return k; } return null; }
  stand(side) { // puts a train at the platform with its doors open, and says where somebody gets off
    const k = this.tracks.find(k => k.side === side); k.clock = COME + 1.6; const a = this.mid + this.car(2) + DOORS[2], c = this.h.c + side * (this.h.half - .9); return k.u ? [a, c] : [c, a];
  }
}
