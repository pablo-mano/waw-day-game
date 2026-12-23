// Sailing on the Vistula: the boat with its captain, two landing stages, the current, sandbanks, the tour boat and its waves, and what happens on the water in chapter 3.
// Along the river everything is measured as [s, o]: s metres downstream from the south edge of the map, o metres to the right of the middle, towards Praga.
import * as THREE from './lib/three.module.min.js';
import { merge } from './world.js';
import { Someone, Kit, V, drop } from './challenges/base.js';
import * as S from './story.js';

const WATER = -.2, WET = -.45, DRY = -.24; // the surface; ground lower than WET is deep enough for a landing stage, and the boat runs into what is higher than DRY
const TOP = 6.4, BACK = -1.9, STREAM = 1.3; // metres a second: with the motor, backwards, and the current in the middle
const SOFT = 2.3, DOCKING = 1.9; // a harder knock than this breaks a glass dome; how slow one has to be to moor
const CARGO = 10, CLOTHS = 5, ABOARD = ['sail', 'cloths', 'bridges', 'moor']; // the steps of the story that happen on the water
const STRIPES = ['#c8451f', '#e07b1a', '#2f6b3c', '#c8451f', '#f0b52c', '#5b2a6e', '#e07b1a', '#1f1a1c'];
const BRONKA = ['Captain Bronka', 'Kapitan Bronka'];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), cap = (v, a, b) => Math.max(a, Math.min(b, v));

const HOME = S.STEPS.findIndex(s => s.id === 'home'); // from here on the boat is there for everybody
export class River {
  // g: world, scene, G, me(), src, store, keys, canvasTex, sfx(kind), tell(who, text, seconds), hint, gauge, place, next(), moored(), step()
  constructor(g) {
    this.g = g; this.line = this.middle(); this.x = this.z = this.a = this.v = this.turn = 0; this.vel = [0, 0]; this.t = 0; this.hitAt = -9; this.waves = []; this.cloths = []; this.wet = 0; this.loaded = 0; this.carrying = false; this.roll = this.pitch = 0;
    this.bridges = Object.fromEntries(['poniatowski', 'srednicowy', 'swietokrzyski'].map(n => [n, (g.world.piers || []).filter(p => p[5] === n).map(p => { const q = this.near((p[0] + p[2]) / 2, (p[1] + p[3]) / 2); return [q.s, q.o]; })]));
    const mid = n => { const l = this.bridges[n].filter(p => Math.abs(p[1]) < 85).map(p => p[0]); return l.reduce((a, b) => a + b, 0) / (l.length || 1); }; this.at1 = mid('poniatowski'); this.at2 = mid('srednicowy');
    this.docks = [this.dock(this.near(2050, 1080).s, 'Port Czerniakowski'), this.dock(this.near(1285, -215).s, 'Bulwary')];
    const [p, q] = this.docks; this.mid = this.clearing(p.s + 150, 0); this.gate = q.s - 95; // where the first lesson ends, and where one has to slow down
    this.build(); this.banks(); this.marks(); this.liner();
    g.place.port = p.end; g.place.pile = p.pile; g.place.bronka = p.stand; this.captain = new Someone({ world: g.world, src: g.src, place: g.place, talking: () => g.G.talk?.who === 'bronka' }, 'f001', [p.stand.x, p.stand.z], p.yaw, '#7f93a8'); g.place.bronkaAt = this.captain.p; this.cap(); this.ashore();
  }

  // ---------- the river as a line ----------
  middle() { // the middle of the water in every 20 metres of the map, smoothed, and how wide it is there
    const w = this.g.world, rows = []; for (let z = 1230; z >= -1470; z -= 20) { let best = [0, 0], from = null; for (let x = 100; x <= 2390; x += 5) { const wet = w.land(x, z) < WET && x < 2385; if (wet) from ??= x; else if (from !== null) { if (x - from > best[1] - best[0]) best = [from, x]; from = null; } } rows.push([(best[0] + best[1]) / 2, z]); }
    const p = rows.map((_, i) => { let x = 0, n = 0; for (let k = Math.max(0, i - 4); k <= Math.min(rows.length - 1, i + 4); k++) { x += rows[k][0]; n++; } return { x: x / n, z: rows[i][1], s: 0 }; }); for (let i = 1; i < p.length; i++) p[i].s = p[i - 1].s + Math.hypot(p[i].x - p[i - 1].x, p[i].z - p[i - 1].z);
    this.end = p[p.length - 1].s; return p;
  }
  near(x, z) { // [s, o] of a point, and which way the river runs there
    let b = null; const p = this.line; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], l = c.s - a.s, dx = (c.x - a.x) / l, dz = (c.z - a.z) / l, k = cap((x - a.x) * dx + (z - a.z) * dz, 0, l), ex = x - a.x - dx * k, ez = z - a.z - dz * k, d = ex * ex + ez * ez; if (!b || d < b.d) b = { d, s: a.s + k, o: ex * -dz + ez * dx, dx, dz }; } return b;
  }
  at(s, o = 0) { const p = this.line; let i = 1; while (i < p.length - 1 && p[i].s < s) i++; const a = p[i - 1], c = p[i], l = c.s - a.s, dx = (c.x - a.x) / l, dz = (c.z - a.z) / l, k = s - a.s; return { x: a.x + dx * k - dz * o, z: a.z + dz * k + dx * o, dx, dz, a: Math.atan2(dx, dz) }; }
  clearing(s, o) { const q = this.at(s, o); return V(q.x, WATER, q.z); }
  gap(name, o) { // the middle of the deep water between the two piers that are closest to o
    if ((this.gaps ??= {})[name + o] !== undefined) return this.gaps[name + o]; const l = this.bridges[name].filter(p => Math.abs(p[1]) < 140).sort((a, b) => a[1] - b[1]); let q = null, far = 1e9; for (let i = 1; i < l.length; i++) { const d = Math.abs((l[i][1] + l[i - 1][1]) / 2 - o); if (l[i][1] - l[i - 1][1] > 26 && d < far) { far = d; q = [l[i - 1], l[i]]; } }
    if (!q) return o; const w = this.g.world, s = (q[0][0] + q[1][0]) / 2, deep = k => { for (let e = -45; e <= 45; e += 9) { const m = this.at(s + e, k); if (w.land(m.x, m.z) > -.6) return false; } return true; }; let best = null, from = null; for (let k = Math.ceil(q[0][1] + 4); k <= q[1][1] - 3; k++) { const ok = k <= q[1][1] - 4 && deep(k); if (ok) from ??= k; else if (from !== null) { if (!best || k - from > best[1] - best[0]) best = [from, k]; from = null; } }
    return this.gaps[name + o] = best ? (best[0] + best[1]) / 2 : (q[0][1] + q[1][1]) / 2;
  }

  // ---------- landing stages ----------
  dock(want, name) { // on the left bank, where the way from the street to the water is shortest
    const w = this.g.world; let best = null;
    for (let s = want - 180; s <= want + 180; s += 12) {
      let edge = null, bank = null; for (let o = -20; o > -230; o -= 1) { const q = this.at(s, o), h = w.land(q.x, q.z); if (edge === null && h > WET) edge = o; if (edge !== null && h > .75) { bank = o; break; } } if (bank === null || edge - bank > 34) continue;
      const q = this.at(s, bank - 7); if (w.inside(q.x, q.z) || w.land(q.x, q.z) < .6 || w.land(q.x, q.z) > 9) continue; const n = w.node(q.x, q.z); if (n < 0) continue; const road = Math.hypot(w.nx[n] - q.x, w.nz[n] - q.z), k = road * 2 + (edge - bank) + Math.abs(s - want) * .25 + Math.max(0, w.land(q.x, q.z) - 3) * 8; if (!best || k < best.k) best = { k, s, edge, bank };
    }
    best ??= { s: want, edge: -110, bank: -120 }; const { s, edge, bank } = best, tip = edge + 8, h0 = w.land(this.at(s, bank).x, this.at(s, bank).z), P = (d, o) => { const q = this.at(s, o); return [q.x + q.dx * d, q.z + q.dz * d]; }, y = (x, z) => { const o = this.near(x, z).o; return .75 + (h0 + .06 - .75) * cap((edge - 1 - o) / Math.max(2, edge - 1 - bank), 0, 1); };
    w.decks.add([P(-1.3, bank - 1.5), P(1.3, bank - 1.5), P(1.3, tip + .1), P(-1.3, tip + .1)], y); w.decks.add([P(-5, tip), P(5, tip), P(5, tip + 2.6), P(-5, tip + 2.6)], .75);
    (w.piers ??= []).push([...P(0, edge), ...P(0, tip), 1.4, 'dock'], [...P(-4.4, tip + 1.3), ...P(4.4, tip + 1.3), 1.3, 'dock']);
    const k = new Kit(), g = new THREE.Group(), q0 = this.at(s, 0), yaw = q0.a, wood = ['#8a6b49', '#7d6041', '#93744f'], put = (d, o, W, H, D, Y, col, rx = 0) => { const [x, z] = P(d, o); k.put(new THREE.BoxGeometry(W, H, D), col, 0, 0, 0, rx, 0, 0); k.list[k.list.length - 1].rotateY(yaw).translate(x, Y, z); }; // D runs downstream, W across
    for (let o = bank - 1.4, i = 0; o < tip; o += .5, i++) { const [x, z] = P(0, o); put(0, o, .46, .08, 2.6, y(x, z) - .04, wood[i % 3]); } for (let d = -4.9, i = 0; d <= 4.9; d += .5, i++) put(d, tip + 1.3, 2.6, .08, .46, .71, wood[(i + 1) % 3]);
    for (let o = bank + 2; o < tip; o += 3.5) for (const d of [-1.2, 1.2]) { const [x, z] = P(d, o); put(d, o, .2, 3, .2, y(x, z) - 1.4, '#5d4630'); } for (const d of [-4.7, 0, 4.7]) for (const o of [tip + .3, tip + 2.4]) put(d, o, .24, 3.4, .24, -.4, '#5d4630'); for (const d of [-3.4, 3.4]) { put(d, tip + 2.2, .3, .3, .3, .9, '#d9d4c4'); }
    const m = k.mesh(.9); g.add(m);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .5), new THREE.MeshStandardMaterial({ roughness: .6, map: this.g.canvasTex(736, 160, (c, W, H) => { c.fillStyle = '#0f3f86'; c.fillRect(0, 0, W, H); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(9, 9, W - 18, H - 18); c.fillStyle = '#fff'; c.font = '600 72px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText(name, W / 2, 104, W - 60); }) })), [sx, sz] = P(2.5, bank - 1.6); sign.position.set(sx, w.land(sx, sz) + 2.1, sz); sign.rotation.y = yaw + Math.PI / 2; const back = sign.clone(); back.rotation.y += Math.PI; for (const [q, e] of [[sign, 1], [back, -1]]) { q.position.x += Math.sin(sign.rotation.y) * .06 * e; q.position.z += Math.cos(sign.rotation.y) * .06 * e; } g.add(sign, back); const post = new Kit().box(.09, 2.3, .09, '#6a7278', sx, w.land(sx, sz) + 1.1, sz).mesh(); g.add(post); w.group.add(g);
    const v = ([x, z]) => V(x, w.height(x, z, 3), z), berth = P(0, tip + 4.15), pile = P(-3.2, bank - 4), stand = P(1.4, bank - 5.2);
    return { s, tip, yaw, g, end: V(...[P(0, tip + 1.2)].map(([x, z]) => [x, .75, z])[0]), berth: V(berth[0], WATER, berth[1]), pile: v(pile), stand: v(stand), land: v(P(-1.6, bank - 6.5)) };
  }

  // ---------- the boat ----------
  build() {
    // a flat-bottomed wooden boat of the kind used on the Vistula: long, low, both ends rising out of the water
    const N = 16, L = 4.5, sec = i => { const u = i / N * 2 - 1, e = Math.abs(u), w = .98 * (1 - e ** 3.2 * (u > 0 ? .78 : .55)), up = e ** 3 * (u > 0 ? .62 : .3); return { z: u * L, w, b: w * .74, y: -.16 + up, t: .56 + up * .85 }; }, p = [], c = [], col = new THREE.Color();
    const quad = (a, b, d, e, h) => { col.set(h); for (const q of [a, b, d, a, d, e]) { p.push(...q); c.push(col.r, col.g, col.b); } };
    for (let i = 0; i < N; i++) { const a = sec(i), b = sec(i + 1);
      for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) { const f = (q, j) => [s * (q.b + (q.w - q.b) * j / 3), q.y + (q.t - q.y) * j / 3, q.z]; quad(f(a, k), f(b, k), f(b, k + 1), f(a, k + 1), ['#4a3524', '#5b4029', '#6c4d31'][k]); } const r = (q, d, h) => [s * (q.w + d), q.t + h, q.z]; quad(r(a, -.07, .03), r(b, -.07, .03), r(b, .04, .03), r(a, .04, .03), '#a77d4d'); quad(r(a, .04, .03), r(b, .04, .03), r(b, .04, -.06), r(a, .04, -.06), '#8c673e'); }
      quad([-a.b, a.y, a.z], [-b.b, b.y, b.z], [b.b, b.y, b.z], [a.b, a.y, a.z], '#3b2b1e'); const y = q => Math.max(.19, q.y + .12), w = q => q.b + (q.w - q.b) * .4; quad([-w(a), y(a), a.z], [-w(b), y(b), b.z], [w(b), y(b), b.z], [w(a), y(a), a.z], i % 2 ? '#8d6a45' : '#83623f'); }
    for (const i of [0, N]) { const a = sec(i); quad([-a.b, a.y, a.z], [a.b, a.y, a.z], [a.w, a.t, a.z], [-a.w, a.t, a.z], '#5b4029'); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.computeVertexNormals();
    const o = this.boat = new THREE.Group(), hull = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: 2, shadowSide: 2 })); hull.castShadow = hull.receiveShadow = true; o.add(hull);
    const k = new Kit(); for (const z of [-3.1, 3]) k.box(1.6, .07, .42, '#a77d4d', 0, .57, z); k.box(1.72, .07, .2, '#8c673e', 0, .5, 1.75).box(1.72, .07, .2, '#8c673e', 0, .5, -1.9);
    k.box(.3, .5, .34, '#2d3a44', .1, .95, -4.45).box(.13, .95, .16, '#23292e', .1, .35, -4.62).tube(.025, .03, .95, '#23292e', .16, .95, -3.95, Math.PI / 2 + .12); // the motor and its tiller
    k.tube(.03, .03, 5.4, '#b08a58', -.86, .72, .2, Math.PI / 2).tube(.03, .03, .62, '#2b2320', 0, 1.24, 4.0).box(.16, .22, .16, '#ffd99a', 0, 1.62, 4.0).box(.2, .04, .2, '#2b2320', 0, 1.75, 4.0); // the pole along the side and the lantern on the bow
    const fit = k.mesh(.7); o.add(fit); this.g.world.group.add(o);
    // six crates of clocks, each with a striped cloth over it
    const cr = new Kit(); for (const x of [-.29, 0, .29]) cr.box(.02, .4, .56, '#b98f5c', x * 1.0, .2, 0); cr.box(.62, .36, .5, '#a27a4a', 0, .19, 0); for (const y of [.08, .2, .32]) for (const s of [-1, 1]) cr.box(.66, .075, .02, '#c79c67', 0, y, s * .27); this.crateGeo = cr.geometry(); this.crateMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
    this.weave = this.g.canvasTex(256, 64, (q, W, H) => { for (let i = 0; i < 32; i++) { q.fillStyle = STRIPES[i % 8]; q.fillRect(i * 8, 0, 8, H); } }); this.wool = new THREE.MeshStandardMaterial({ map: this.weave, roughness: .95, side: 2 });
    const crate = cloth => { const h = new THREE.Group(), m = new THREE.Mesh(this.crateGeo, this.crateMat); m.castShadow = m.receiveShadow = true; h.add(m); if (cloth) { const q = new THREE.Mesh(new THREE.BoxGeometry(.7, .05, .6), this.wool); q.position.y = .41; q.castShadow = true; h.add(q); h.cloth = q; } return h; };
    this.cargo = Array.from({ length: 6 }, (_, i) => { const h = crate(i < CLOTHS); h.position.set(i % 2 ? .36 : -.36, .2, -1.25 + Math.floor(i / 2) * .72); o.add(h); return h; });
    this.stack = Array.from({ length: 6 }, (_, i) => { const h = crate(i < CLOTHS), q = this.docks[0].pile; h.position.set(q.x + [0, .8, .1, .85, .3, .9][i] - .4, q.y + (i > 3 ? .47 : 0), q.z + [0, .1, .75, .8, .3, .4][i] - .4); h.rotation.y = i * .2 - .3; this.g.world.group.add(h); return h; });
    this.load = new THREE.Group(); for (const y of [0, .46]) { const h = crate(y > 0); h.position.set(0, .82 + y, .47); this.load.add(h); } this.load.visible = false; this.g.me().root.add(this.load);
    // foam behind the boat
    const M = 34; this.trail = []; const w = this.wake = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#dfe8e6', roughness: 1, transparent: true, depthWrite: false, vertexColors: true, side: 2 })); w.frustumCulled = false; w.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 15), 3)); w.geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(M * 15).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); w.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(M * 20).fill(1), 4)); const ix = []; for (let i = 0; i + 1 < M; i++) for (let e = 0; e < 4; e++) { const a = i * 5 + e; ix.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } w.geometry.setIndex(ix); w.renderOrder = 1; w.visible = false; this.g.world.group.add(w); this.M = M;
  }
  cap() { const m = new Kit().tube(.125, .118, .07, '#f2efe6', 0, 0, 0).tube(.128, .128, .035, '#16263d', 0, -.045, 0).box(.17, .015, .1, '#16263d', 0, -.06, .13).mesh(.7), b = this.captain.q.bones.Head?.b; if (!b) return; this.captain.q.root.updateMatrixWorld(true); const s = b.getWorldScale(V()), q = b.getWorldQuaternion(new THREE.Quaternion()).invert(), r = this.captain.q.root.getWorldQuaternion(new THREE.Quaternion()); m.scale.setScalar(1 / s.x); m.quaternion.copy(q).multiply(r); m.position.copy(V(0, .235, .02).applyQuaternion(m.quaternion).divideScalar(s.x)); b.add(m); this.hat = m; }

  // ---------- sandbanks, buoys, the tour boat ----------
  banks() {
    const a = this.at1, b = this.at2, q = this.docks[1].s; this.sand = [[a - 330, 18, 22, 7], [a - 215, -34, 25, 6.5], [a + (b - a) * .8, this.gap('poniatowski', -20) - 38, 24, 6.5], [b + (q - b) * .3, this.gap('srednicowy', -20) - 20, 27, 7], [b + (q - b) * .6, this.gap('srednicowy', -20) + 46, 25, 6]].map(([s, o, l, w]) => ({ ...this.at(s, o), s, o, l, w })); this.terns = [];
    const col = new THREE.Color(), bird = new Kit().ball(.09, .08, .2, '#f4f4f0', 0, .16, 0).ball(.055, .055, .07, '#1c1f22', 0, .25, .15).box(.02, .02, .09, '#d8542c', 0, .24, .24).box(.012, .09, .012, '#d8542c', -.03, .05, 0).box(.012, .09, .012, '#d8542c', .03, .05, 0).box(.05, .02, .2, '#c9ced0', 0, .2, -.2).geometry(), wing = new THREE.BoxGeometry(.36, .015, .13).translate(.2, 0, 0), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }), grey = new THREE.MeshStandardMaterial({ color: '#d5dadc', roughness: .8 });
    for (const [j, B] of this.sand.entries()) {
      const n = 28, m = 7, p = [], c = [], ix = []; for (let r = 0; r <= m; r++) for (let i = 0; i < n; i++) { const f = r / m, t = i / n * Math.PI * 2, k = 1 + .1 * Math.sin(t * 3 + j) + .06 * Math.sin(t * 5 + j * 2); p.push(Math.sin(t) * B.w * f * k * 1.15, WATER + .5 * (1 - f ** 1.8) - .1 * f, Math.cos(t) * B.l * f * k * 1.08); col.set(f > .8 ? '#8f7d5c' : f > .6 ? '#b29d74' : '#cdb98d'); c.push(col.r, col.g, col.b); }
      for (let r = 0; r < m; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
      const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const e = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); e.receiveShadow = true; e.position.set(B.x, 0, B.z); e.rotation.y = B.a; this.g.world.group.add(e);
      for (let i = 0; i < 6; i++) { const u = Math.sin(i * 2.4 + j) * B.w * .45, v = (i / 5 - .5) * B.l * 1.1, h = new THREE.Group(), body = new THREE.Mesh(bird, mat), W = [1, -1].map(s => { const q = new THREE.Mesh(wing, grey); q.scale.x = s; q.position.y = .2; q.visible = false; h.add(q); return q; }); h.add(body); const s = Math.sin(B.a), k = Math.cos(B.a); h.position.set(B.x + u * k + v * s, WATER + .42, B.z - u * s + v * k); h.rotation.y = i * 1.7; this.g.world.group.add(h); this.terns.push({ h, W, home: h.position.clone(), y: h.rotation.y, up: 0, ph: i }); }
    }
  }
  marks() { // red and green buoys show the way through the two bridges
    for (const [n, s] of [['poniatowski', this.at1], ['srednicowy', this.at2]]) { const o = this.gap(n, -20); for (const [d, col] of [[-13, '#c8281f'], [13, '#1d7a45']]) for (const e of [-26, 24]) { const q = this.at(s + e, o + d), m = new Kit().tube(.42, .5, .5, col, 0, .1, 0).tube(.05, .32, 1.1, col, 0, .85, 0).ball(.1, .1, .1, '#f5e6a8', 0, 1.45, 0).mesh(.5); m.position.set(q.x, WATER, q.z); this.g.world.group.add(m); (this.buoys ??= []).push(m); } }
    const m = this.lesson = new Kit().tube(.5, .6, .6, '#f0a72c', 0, .1, 0).tube(.06, .4, 1.4, '#f0a72c', 0, 1, 0).mesh(.5); m.position.copy(this.mid); this.g.world.group.add(m); this.buoys.push(m);
  }
  liner() { // the tour boat
    const k = new Kit(), W = '#f1f2ee', B = '#1d4f86'; k.box(4.6, 1.5, 20, B, 0, .4, -1).box(4.7, .22, 21, W, 0, 1.2, -1); for (let i = 0; i < 5; i++) k.box(4.6 - i * .85, 1.5, .9, B, 0, .4, 9.3 + i * .85); k.box(4, 1.9, 15, W, 0, 2.2, -2).box(4.05, .9, 13.6, '#2b3f4c', 0, 2.35, -2).box(4.4, .14, 16.4, W, 0, 3.2, -2).box(2.6, 1.7, 2.6, W, 0, 4.1, 3.4).box(2.65, .8, 2.3, '#2b3f4c', 0, 4.3, 3.5).box(3.9, .1, 9, '#d42027', 0, 5.3, -4.6); for (const z of [-9, -.4]) for (const x of [-1.8, 1.8]) k.tube(.05, .05, 2.1, '#cfd4d6', x, 4.25, z); for (let i = 0; i < 9; i++) k.box(.42, .75, .3, ['#c8451f', '#3f6d8c', '#d9b13b', '#6a7f4a'][i % 4], (i % 3 - 1) * 1.1, 3.75, -8 + Math.floor(i / 3) * 2.6).ball(.13, .15, .13, '#d9a27c', (i % 3 - 1) * 1.1, 4.28, -8 + Math.floor(i / 3) * 2.6);
    this.ship = k.mesh(.5); this.ship.visible = false; this.g.world.group.add(this.ship); this.shipS = 0; this.shipOn = false;
    const n = 60, m = 8, p = [], c = [], ix = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n * 2 - 1, v = j / m * 2 - 1, h = Math.cos(v * Math.PI / 2) ** 2, f = 1 - Math.abs(u) ** 4; p.push(u * 90, h * .55 * f, v * 3 + Math.sin(u * 23) * .25); c.push(.35 + h ** 3 * .65, .42 + h ** 3 * .58, .43 + h ** 3 * .57, f * h ** .8 * .72); if (i < n && j < m) { const a = i * (m + 1) + j; ix.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1); } }
    this.crest = new THREE.BufferGeometry(); this.crest.setIndex(ix); this.crest.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.crest.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); this.crest.computeVertexNormals(); this.foam = new THREE.MeshStandardMaterial({ color: '#8ba3a6', vertexColors: true, transparent: true, depthWrite: false, roughness: .25, side: 2 });
  }
  shipO(s) { const a = this.gap('poniatowski', 35), b = this.gap('srednicowy', 35), t = cap((s - this.at1 - 40) / Math.max(1, this.at2 - this.at1 - 80), 0, 1); return a + (b - a) * t; } // it keeps to the same way under both bridges

  // ---------- on board and ashore ----------
  get id() { return this.g.step(); }
  get story() { return ABOARD.includes(this.id); } // the captain and the clocks are on board
  get free() { return S.STEPS.findIndex(s => s.id === this.id) >= HOME; }
  get where() { const i = this.g.store.get('dock', 1); return this.free ? this.docks[i] || this.docks[1] : this.docks[0]; } // where the boat waits
  get broken() { return cap(this.g.store.get('bowls', 0), 0, CARGO - 1); }
  start(id) { const q = id === 'sail' ? null : id === 'cloths' ? this.at(this.docks[0].s + 150, 0) : id === 'bridges' ? this.at(this.at1 - 110, this.gap('poniatowski', -20)) : this.at(this.gate + 8, -20); return q ? [q.x, q.z, q.a] : [this.docks[0].berth.x, this.docks[0].berth.z, this.docks[0].yaw]; }
  put(x, z, a) { Object.assign(this, { x, z, a, v: 0, turn: 0, roll: 0, pitch: 0, vel: [0, 0] }); this.trail.length = 0; }
  board() { // the game shows a black screen meanwhile
    const { G } = this.g, id = this.id, d = this.where; this.put(...(this.story ? this.start(id) : [d.berth.x, d.berth.z, d.yaw])); G.boat = true; this.cast = false; this.gas = 0; G.v = G.vy = 0; G.yaw = G.face = this.a; G.pitch = .2; this.carrying = false; this.load.visible = false; G.hands = ''; this.enter(id); this.drive(0, 0, 0);
    if (id === 'sail') this.g.hint('hBoat', 14000);
  }
  ashore() { // the boat goes back to its landing stage
    const { G } = this.g, d = this.where; if (G.boat) this.g.gauge(null); G.boat = false; this.wake.visible = false; this.clear(); this.put(d.berth.x, d.berth.z, d.yaw); this.carrying = false; this.load.visible = false; if (G.hands === 'carry') G.hands = ''; this.captainAshore(); this.pose(0);
  }
  captainAshore() { const d = this.free ? this.docks[1] : this.docks[0], c = this.captain, r = c.q.root; if (r.parent !== this.g.world.group) this.g.world.group.add(r); c.p.copy(d.stand); c.yaw = d.yaw + Math.PI / 2; r.position.copy(c.p); r.rotation.set(0, c.yaw, 0); }
  clear() { for (const c of this.cloths) { c.m.removeFromParent(); c.m.geometry.dispose(); c.m.material.dispose(); } this.cloths = []; for (const w of this.waves) w.m.removeFromParent(); this.waves = []; this.shipOn = false; this.ship.visible = false; }
  enter(id) { // a step of the story begins on the water
    this.clear(); this.g.gauge(null); if (id === 'cloths') this.blow(); if (id === 'bridges') { this.shipOn = true; this.passed = false; this.shipS = Math.max(this.at2 + 220, this.near(this.x, this.z).s + 330); this.told = 0; this.say(S.SAIL.bridges); }
  }
  say(l, sec = 7) { this.g.tell(BRONKA, l, sec); }

  // ---------- cloths on the water ----------
  blow() {
    this.wet = 0; this.got = 0; this.say(S.SAIL.wind, 8); this.g.sfx('flap'); const me = this.near(this.x, this.z);
    [-16, 20, -26, 12, 30].forEach((o, i) => { const q = this.at(me.s + 58 + i * 40, o), m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.5, 10, 5).rotateX(-Math.PI / 2), this.wool.clone()); m.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage); this.g.world.group.add(m); this.cloths.push({ m, x: q.x, z: q.z, from: [this.x, this.z], t: -i * .35, soak: 85 + i * 22, a: i }); });
  }
  float(dt) {
    let left = 0, worst = 1, near = null, far = 1e9;
    for (const c of this.cloths) {
      if (c.done) continue; c.t += dt; const u = cap(c.t / 2.4, 0, 1), m = c.m; m.visible = c.t > 0; if (u >= 1) { const q = this.flow(c.x, c.z); c.x += q[0] * dt * .8; c.z += q[1] * dt * .8; }
      m.position.set(c.from[0] + (c.x - c.from[0]) * u, WATER + .06 + Math.sin(u * Math.PI) * 9 + (1 - u) * .9, c.from[1] + (c.z - c.from[1]) * u); m.rotation.set(Math.sin(c.t * 5) * .8 * (1 - u), c.a + c.t * .1 + (1 - u) * c.t * 2, Math.cos(c.t * 4) * .9 * (1 - u), 'YXZ');
      const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, Math.sin(P.getX(i) * 2.6 + c.t * 2.2) * .07 + Math.sin(P.getZ(i) * 3 + c.t * 1.7) * .05); P.needsUpdate = true;
      const dry = cap(1 - Math.max(0, c.t - 2.4) / c.soak, 0, 1); m.material.color.setScalar(.35 + .65 * dry); const d = Math.hypot(c.x - this.x, c.z - this.z); if (u >= 1 && d < 4.8) { c.done = true; m.removeFromParent(); this.got++; this.g.sfx('coin'); this.cargo[this.got - 1].cloth.visible = true; continue; }
      if (!dry) { c.done = true; m.removeFromParent(); this.wet++; this.g.sfx('splash'); this.say(S.SAIL.soaked); continue; } left++; worst = Math.min(worst, dry); if (d < far) { far = d; near = c; }
    }
    if (near) this.g.place.cloths = V(near.x, 0, near.z); this.g.gauge(S.T.dry, `${this.got} / ${CLOTHS}`, worst, worst < .3 ? '#e5532d' : worst < .6 ? '#f0a72c' : '#7fb9d1');
    if (!left) { this.g.gauge(null); this.g.next(); this.enter('bridges'); if (!this.wet) this.say(S.SAIL.allDry, 9); }
  }

  // ---------- the tour boat and its waves ----------
  sail(dt) {
    if (this.shipOn) {
      const me = this.near(this.x, this.z), M = this.at1 + 150; this.shipS -= (me.s < M - 5 && this.shipS > M ? cap((this.shipS - M) / (M - me.s) * 6.5, .8, 7.5) : 4.6) * dt; // it hurries or dawdles so that they meet halfway between the bridges, where there is room
      const s = this.shipS, o = this.shipO(s), q = this.at(s, o); this.ship.visible = true; this.ship.position.set(q.x, WATER + Math.sin(this.t * .8) * .04, q.z); this.ship.rotation.y = q.a + Math.PI;
      if (!this.told && s - me.s < 190) { this.told = 1; this.say(S.SAIL.ship, 8); }
      if (!this.passed && s - me.s < 14) { this.passed = true; this.say(S.SAIL.wave, 9); const n = [-(-q.dz) * .82 - q.dx * .57, -q.dx * .82 - q.dz * .57], bx = this.x + this.vel[0] * 9, bz = this.z + this.vel[1] * 9; // the crests run away from the ship, forwards and to the side, and meet the boat in nine seconds if it goes on like this
        for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(this.crest, this.foam); m.rotation.y = Math.atan2(n[0], n[1]); m.renderOrder = 2; this.g.world.group.add(m); this.waves.push({ m, n, x: bx - n[0] * (28 + i * 9), z: bz - n[1] * (28 + i * 9), t: 0 }); } this.bad = this.good = 0; }
      if (s < this.at1 - 420) { this.shipOn = false; this.ship.visible = false; }
    }
    for (const w of [...this.waves]) {
      w.t += dt; const was = w.left ?? 1; w.x += w.n[0] * 3.1 * dt; w.z += w.n[1] * 3.1 * dt; w.m.position.set(w.x, WATER, w.z); const fade = cap((34 - w.t) / 5, 0, 1); w.m.scale.y = fade * cap(w.t / 2, .1, 1); const now = w.left = this.side(w);
      if (this.g.G.boat && !w.met && was > 0 && now <= 0 && fade > .5) { w.met = true; const h = Math.sin(this.a) * w.n[0] + Math.cos(this.a) * w.n[1]; this.g.sfx('splash'); if (h < -.7) this.good++; else { this.bad++; this.roll += (Math.sin(this.a - Math.atan2(w.n[0], w.n[1])) > 0 ? 1 : -1) * .3; if (this.bad === 1) this.crack(S.SAIL.rolled); } if (this.good === 3) this.say(S.SAIL.bow); }
      if (!fade) { w.m.removeFromParent(); this.waves.splice(this.waves.indexOf(w), 1); }
    }
  }
  side(w) { return (this.x - w.x) * w.n[0] + (this.z - w.z) * w.n[1]; } // metres the crest still has to go to the boat
  swell(x, z) { let h = 0; for (const w of this.waves) { const d = (x - w.x) * w.n[0] + (z - w.z) * w.n[1]; if (Math.abs(d) < 3) h += .55 * w.m.scale.y * Math.cos(d / 3 * Math.PI / 2) ** 2; } return h; }

  // ---------- moving ----------
  flow(x, z) { const q = this.near(x, z), k = STREAM * cap(1.15 - (q.o / 125) ** 2, .15, 1); return [q.dx * k, q.dz * k]; }
  crack(line) { // a glass dome breaks; there is always at least one left
    if (!this.story) return; const n = Math.min(CARGO - 1, this.broken + 1); this.g.store.set('bowls', n); this.g.sfx('smash'); this.say(line || S.SAIL.crack[n % S.SAIL.crack.length], 6);
  }
  knock(v) { if (v < .5 || this.t - this.hitAt < 2.2) return; this.hitAt = this.t; this.g.sfx('bump'); this.roll += .05 * Math.min(3, v) * (Math.random() < .5 ? -1 : 1); if (v > SOFT) this.crack(); }
  drive(dt, f, r) { // f: motor, r: rudder, both from -1 to 1
    this.t += dt; const { G } = this.g, w = this.g.world; f = cap(f, -1, 1); r = cap(r, -1, 1);
    const want = f > 0 ? f * TOP : f < 0 ? -f * BACK : 0; this.v += (want - this.v) * Math.min(1, dt * (f ? .55 : .4)); const bite = cap(Math.abs(this.v) / 2.4, .22, 1) * (this.v < -.3 ? -1 : 1); this.turn += (-r * .74 * bite - this.turn) * Math.min(1, dt * 2.6); this.a = wrap(this.a + this.turn * dt);
    const q = this.flow(this.x, this.z), k = Math.min(1, dt * 1.8), berthed = !f && !this.cast; if (f) this.cast = true; this.gas = f; const tx = Math.sin(this.a) * this.v + (berthed ? 0 : q[0]), tz = Math.cos(this.a) * this.v + (berthed ? 0 : q[1]); this.vel[0] += (tx - this.vel[0]) * k; this.vel[1] += (tz - this.vel[1]) * k; this.x += this.vel[0] * dt; this.z += this.vel[1] * dt;
    // what the boat runs into: three circles along it against piers, the banks, sand and the ship
    const hit = (nx, nz, deep, soft) => { this.x += nx * deep; this.z += nz * deep; const v = -(this.vel[0] * nx + this.vel[1] * nz); if (v <= 0) return; this.vel[0] += nx * v * 1.15; this.vel[1] += nz * v * 1.15; const fwd = Math.sin(this.a) * nx + Math.cos(this.a) * nz; this.v *= 1 - Math.min(1, Math.abs(fwd) * 1.1) * .8; this.knock(v * soft); };
    const sh = this.ship.visible ? [[this.ship.position.x - Math.sin(this.ship.rotation.y) * 9, this.ship.position.z - Math.cos(this.ship.rotation.y) * 9, this.ship.position.x + Math.sin(this.ship.rotation.y) * 10, this.ship.position.z + Math.cos(this.ship.rotation.y) * 10, 2.6]] : [];
    for (const e of [3.4, 0, -3.4]) {
      const at = () => [this.x + Math.sin(this.a) * e, this.z + Math.cos(this.a) * e];
      for (const p of [...(w.piers || []), ...sh]) { const [x, z] = at(); if (Math.abs(p[0] - x) > 45 || Math.abs(p[1] - z) > 45) continue; const dx = p[2] - p[0], dz = p[3] - p[1], u = cap(((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), ex = x - p[0] - dx * u, ez = z - p[1] - dz * u, d = Math.hypot(ex, ez) || .01, R = p[4] + .95; if (d < R) { this.twist(e, ex / d, ez / d, dt); hit(ex / d, ez / d, R - d, 1); } }
      const [x, z] = at(); if (w.land(x, z) > DRY) { let nx = w.land(x - 2, z) - w.land(x + 2, z), nz = w.land(x, z - 2) - w.land(x, z + 2); const l = Math.hypot(nx, nz); if (l < .02) { const n = this.near(x, z), s = Math.sign(n.o) || 1; nx = n.dz * s; nz = -n.dx * s; } else { nx /= l; nz /= l; } this.twist(e, nx, nz, dt); hit(nx, nz, Math.min(.5, .12 + 2.5 * dt), .8); }
      for (const b of this.sand) { const [x, z] = at(), dx = x - b.x, dz = z - b.z, s = Math.sin(b.a), c = Math.cos(b.a), u = (dx * c - dz * s) / (b.w + .8), v = (dx * s + dz * c) / (b.l + .8), d = Math.hypot(u, v); if (d < 1) { let nx = u / (b.w + .8), nz = v / (b.l + .8); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const X = nx * c + nz * s, Z = -nx * s + nz * c; this.twist(e, X, Z, dt); hit(X, Z, Math.min(.4, (1 - d) * b.w), .45); if (!this.stuck) { this.stuck = true; if (this.story && this.t - this.hitAt > .1) this.say(S.SAIL.sand); } } }
    }
    const n = this.near(this.x, this.z), end = n.s < 14 ? 1 : n.s > this.end - 14 ? -1 : 0; if (end) { hit(n.dx * end, n.dz * end, .3, 0); if (this.t > (this.edge || 0)) { this.edge = this.t + 9; this.g.hint('hEdge', 5000); } }
    this.pose(dt); this.people(dt); const s = Math.sin(this.a), c = Math.cos(this.a); G.pos.set(this.x - s * 1.6, .1, this.z - c * 1.6); G.face = this.a; G.v = Math.hypot(...this.vel); G.vy = 0; this.speed = G.v;
    if (dt) this.play(n, f);
  }
  twist(e, nx, nz, dt) { if (e) this.a = wrap(this.a + (Math.cos(this.a) * nx - Math.sin(this.a) * nz) * Math.sign(e) * dt * 1.1); } // a knock at one end turns the boat
  play(n, f) { // what has to happen next
    const id = this.id, d = this.docks[1]; if (id === 'sail' && Math.hypot(this.x - this.mid.x, this.z - this.mid.z) < 17) { this.g.next(); this.enter('cloths'); }
    else if (id === 'bridges' && n.s > this.gate) { this.g.next(); this.g.gauge(null); this.say(S.SAIL.slow, 8); }
    else if (id === 'moor' && this.atDock(d)) this.g.moored();
  }
  atDock(d) { const x = this.x - d.berth.x, z = this.z - d.berth.z, s = Math.sin(d.yaw), c = Math.cos(d.yaw); return Math.abs(x * s + z * c) < 8.5 && Math.abs(x * c - z * s) < 5.5 && this.speed < DOCKING; }
  get landing() { return this.story ? this.id !== 'moor' && this.cast && this.atDock(this.docks[0]) ? 0 : -1 : this.docks.findIndex(d => this.atDock(d)); } // the landing stage one can get off at now
  ready(p) { const d = this.where; return !this.g.G.boat && (this.story || this.free) && Math.hypot(p.x - d.end.x, p.z - d.end.z) < 2.6; } // somebody on the shore can get in
  goal() { // where the captain wants to go
    const id = this.id, p = this.g.place; return id === 'sail' ? this.mid : id === 'cloths' ? p.cloths || null : id === 'bridges' ? this.way() : id === 'moor' ? this.docks[1].berth : null;
  }
  way() { const s = this.near(this.x, this.z).s, [n, m] = s < this.at1 + 4 ? ['poniatowski', this.at1] : s < this.at2 + 4 ? ['srednicowy', this.at2] : ['', 0]; return n ? this.clearing(m + 5, this.gap(n, -20)) : this.clearing(this.gate + 10, -20); } // through the next bridge, then on to the landing stage

  // ---------- how it looks ----------
  pose(dt) {
    const s = Math.sin(this.a), c = Math.cos(this.a), h = (u, v) => this.swell(this.x + s * v + c * u, this.z + c * v - s * u), F = h(0, 3.4), B = h(0, -3.4), L = h(1, 0), R = h(-1, 0), k = Math.min(1, dt * 7);
    this.pitch += (Math.atan2(B - F, 6.8) - this.v * .0025 - this.pitch) * k; this.roll += (Math.atan2(L - R, 2) * .8 + this.turn * .09 * Math.min(1, Math.abs(this.v) / 4) + Math.sin(this.t * 1.1) * .012 - this.roll) * Math.min(1, dt * 2.4);
    this.boat.position.set(this.x, WATER + .05 + Math.max((F + B) / 2, h(0, 0) * .85) + Math.sin(this.t * .9) * .025, this.z); this.boat.rotation.set(this.pitch, this.a, this.roll, 'YXZ'); this.boat.updateMatrixWorld();
  }
  people(dt) { // the player at the tiller, the captain on the bow
    const me = this.g.me(), r = me.root; r.visible = true; const p = this.boat.localToWorld(V(0, .19, -3.05)); r.position.copy(p); r.rotation.copy(this.boat.rotation); me.tick(dt, 0, 'sit');
    const q = this.captain.q; if (this.story) { const o = q.root; o.visible = true; if (o.parent !== this.boat) { this.boat.add(o); o.position.set(0, .19, 3.05); o.rotation.set(0, Math.PI, 0); this.captain.p.set(0, -99, 0); } q.tick(dt, 0, 'sit' + (this.g.G.talk || this.g.telling() ? ' talk' : '')); }
    this.foamy(dt);
  }
  foamy(dt) {
    const w = this.wake, M = this.M, s = Math.sin(this.a), c = Math.cos(this.a), x = this.x - s * 4.2, z = this.z - c * 4.2, t = this.trail; for (const q of t) q.t += dt; if (!t.length || Math.hypot(t[0].x - x, t[0].z - z) > .8) { t.unshift({ x, z, a: this.a, t: 0, v: Math.abs(this.v) }); if (t.length > M) t.length = M; }
    const P = w.geometry.attributes.position, C = w.geometry.attributes.color; for (let i = 0; i < M; i++) { const q = t[Math.min(i, t.length - 1)], h = .35 + q.t * .42, X = Math.cos(q.a), Z = -Math.sin(q.a), a = i < t.length ? cap(q.v / 6, 0, 1) * cap(1 - q.t / 5.5, 0, 1) * (1 - i / M) * .6 : 0; for (let j = 0; j < 5; j++) { const e = [-1.5, -.9, 0, .9, 1.5][j]; P.setXYZ(i * 5 + j, q.x + X * h * e, WATER + .03, q.z + Z * h * e); C.setW(i * 5 + j, a * Math.min(1, i / 3 + .15) * [0, .7 + .3 * Math.sin(q.x * 3 + j), .3, .7 + .3 * Math.sin(q.z * 3 + j), 0][j]); } } P.needsUpdate = C.needsUpdate = true; w.visible = true;
  }

  // ---------- every frame, also when nobody sails ----------
  tick(dt, p) { // p: where the player looks from
    const { G } = this.g, id = this.id, near = Math.hypot(p.x - this.x, p.z - this.z) < 700; this.boat.visible = near || G.boat; if (!G.boat) { this.t += dt; if (near) this.pose(dt); if (this.captain.q.root.parent === this.boat) this.captainAshore(); this.captain.tick(dt, p); }
    if (id !== this.was) { this.was = id; if (!G.boat) { const d = this.where; this.put(d.berth.x, d.berth.z, d.yaw); this.captainAshore(); if (id === 'crates') this.loaded = 0; } }
    const on = this.story ? 6 : id === 'crates' ? this.loaded : 0, left = id === 'bronka' || S.STEPS.findIndex(s => s.id === id) < S.STEPS.findIndex(s => s.id === 'bronka') ? 6 : id === 'crates' ? 6 - this.loaded - (this.carrying ? 2 : 0) : 0;
    this.cargo.forEach((h, i) => { h.visible = i < on; if (h.cloth && !(G.boat && id === 'cloths')) h.cloth.visible = !(G.boat && id === 'bridges' || id === 'moor') || i < CLOTHS; }); if (G.boat && id === 'cloths') this.cargo.forEach((h, i) => { if (h.cloth) h.cloth.visible = i < this.got; });
    this.stack.forEach((h, i) => h.visible = i < left); this.load.visible = this.carrying && !G.boat; if (this.carrying) { if (id !== 'crates') this.carrying = false; G.hands = this.carrying ? 'carry' : ''; }
    if (G.boat) { if (id === 'cloths' && this.cloths.length) this.float(dt); if (this.story || this.waves.length) this.sail(dt); }
    for (const b of this.terns) { // the terns go up when a boat comes close and settle again behind it
      const far = Math.hypot(p.x - b.home.x, p.z - b.home.z); if (far > 260) { b.h.visible = false; continue; } b.h.visible = true; const up = far < 26 ? 1 : 0; b.up += (up - b.up) * Math.min(1, dt * (up ? 1.6 : .5)); const u = b.up, a = this.t * .9 + b.ph; b.h.position.set(b.home.x + Math.sin(a) * 9 * u, b.home.y + u * (6 + Math.sin(a * 1.3) * 1.2), b.home.z + Math.cos(a) * 9 * u); b.h.rotation.y = u > .1 ? a + Math.PI / 2 : b.y; b.W.forEach((w, i) => { w.visible = u > .04; w.rotation.z = (i ? -1 : 1) * Math.sin(this.t * 13 + b.ph) * .7; });
    }
  }

  // ---------- crates ----------
  get spot() { return this.carrying ? this.docks[0].end : this.docks[0].pile; } // where the next two crates are, or where they go
  crate() { // true when the last ones are on board
    if (!this.carrying) { this.carrying = true; this.g.sfx('click'); return false; } this.carrying = false; this.g.G.hands = ''; this.loaded += 2; this.g.sfx('bump'); return this.loaded >= 6;
  }
}
