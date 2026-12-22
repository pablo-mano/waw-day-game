// The basilisk of Krzywe Koło: its look turns people to stone, and its own look, sent back by a mirror, does the same to it.
import * as THREE from '../lib/three.module.min.js';
import { merge } from '../world.js';
import { Challenge, V, far } from './base.js';
import { BASILISK as X } from './text.js';

const MARKET = [-196, -1364], HITS = 3, HALF = .52, RAYS = 16, RINGS = 6; // half the angle of its look, in radians
const STONE = 1.3, SHINE = 3, REACH = 11.5; // seconds until the player is stone, seconds the mirror shines, how near a reflection works

function creature() { // half rooster, half snake, about 1.7 m tall, looking along +z
  const list = [], cols = [], put = (q, c) => { list.push(q); cols.push(c); }, ball = (x, y, z, a, b, c, col, rx = 0, rz = 0) => { const q = new THREE.SphereGeometry(1, 14, 10); q.scale(a, b, c); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); q.translate(x, y, z); put(q, col); };
  const cone = (r, h, x, y, z, col, rx = 0, rz = 0, n = 8) => { const q = new THREE.ConeGeometry(r, h, n); q.rotateX(rx); q.rotateZ(rz); q.translate(x, y, z); put(q, col); }, flush = () => { const g = merge(list, cols); list.length = cols.length = 0; return g; };
  ball(0, .92, 0, .34, .36, .5, '#2a1a12', -.25); ball(0, 1.02, .26, .28, .32, .3, '#4a2416'); for (let i = 0; i < 26; i++) { const a = i * 2.4, k = .5 + (i % 5) * .1; cone(.07, .22, Math.sin(a) * .3 * k, 1.12 + Math.cos(a) * .2, .32 - (i % 6) * .1, ['#7a3518', '#3a2014', '#2c3a22'][i % 3], 2.6, Math.sin(a) * .7, 5); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ball(s * (.34 + i * .012), 1 - i * .035, -.02 - i * .1, .045, .2 - i * .012, .2, ['#2f4a2f', '#3f6138', '#567a3e'][i % 3], -.9, s * -.15);
  for (let i = 0; i < 44; i++) { const k = i / 43, r = .2 * (1 - k * .74); ball(Math.sin(k * 7) * .3 * k, .84 - Math.min(.7, k * 1.5) + (k > .8 ? (k - .8) * 2.6 : 0), -.42 - k * 1.55, r, r, r * 1.15, i % 6 < 4 ? '#2c4a30' : '#76853a'); } // the snake's tail
  const body = flush();
  for (let i = 0; i < 5; i++) ball(0, .02 + i * .1, i * .035, .15 - i * .012, .11, .15 - i * .012, i % 2 ? '#7a3518' : '#4a2416'); ball(0, .55, .19, .15, .15, .18, '#5a2a17'); cone(.065, .24, 0, .52, .44, '#d9a441', Math.PI / 2); for (const s of [-1, 1]) ball(s * .045, .4, .33, .035, .08, .04, '#b3261c');
  for (let i = 0; i < 5; i++) cone(.05, .2 - Math.abs(i - 2) * .025, 0, .73 - Math.abs(i - 1.5) * .02, .3 - i * .07, '#c22b1f', -.25 * i, 0, 6); for (const s of [-1, 1]) { ball(s * .143, .585, .275, .009, .036, .011, '#050505'); const q = new THREE.BoxGeometry(.03, .025, .13); q.rotateX(.45); q.translate(s * .115, .64, .28); put(q, '#2a1a12'); } const head = flush();
  for (const s of [-1, 1]) ball(s * .115, .585, .26, .035, .04, .035, '#ffffff'); const eyes = flush();
  const cyl = new THREE.CylinderGeometry(.035, .03, .5, 7); cyl.translate(0, -.25, 0); put(cyl, '#c9962f'); ball(0, 0, 0, .09, .14, .1, '#2a1a12'); for (const a of [-.5, 0, .5, Math.PI]) { const q = new THREE.ConeGeometry(.026, .2, 5); q.rotateX(Math.PI / 2); q.translate(0, -.49, .1); q.rotateY(a); put(q, '#c9962f'); } const leg = flush();
  return { body, head, eyes, leg };
}

export class Basilisk extends Challenge {
  constructor(g) {
    super(g, 'basilisk', X, [-205, -1432], 'm002', '#d9c7b0', 1.7); this.solo = true;
    const p = creature(), skin = this.skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }); this.stone = new THREE.MeshStandardMaterial({ color: '#77746c', roughness: .95 }); const mesh = q => { const m = new THREE.Mesh(q, skin); m.castShadow = true; return m; };
    const o = this.o = new THREE.Group(); this.head = new THREE.Group(); this.head.position.set(0, 1.12, .34); this.eyes = new THREE.Mesh(p.eyes, new THREE.MeshBasicMaterial({ color: '#d8ff3e' })); this.head.add(mesh(p.head), this.eyes); this.legs = [-1, 1].map(s => { const m = mesh(p.leg); m.position.set(s * .15, .52, .02); return m; }); o.add(mesh(p.body), this.head, ...this.legs); o.visible = false; g.world.group.add(o);
    // its look: a fan on the ground, cut off by the houses
    const n = (RAYS + 1) * (RINGS + 1), idx = [], col = new Float32Array(n * 3); for (let i = 0; i <= RAYS; i++) for (let k = 0; k <= RINGS; k++) { const e = (1 - (Math.abs(i / RAYS * 2 - 1)) ** 4) * (1 - k / RINGS * .85), j = (i * (RINGS + 1) + k) * 3; col[j] = .06 * e; col[j + 1] = .14 * e; col[j + 2] = .015 * e; if (i < RAYS && k < RINGS) { const a = i * (RINGS + 1) + k, b = a + RINGS + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.BufferAttribute(this.fan = new Float32Array(n * 3), 3)); f.setAttribute('color', new THREE.BufferAttribute(col, 3)); f.setIndex(idx); this.look3 = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.look3.frustumCulled = false; this.look3.visible = false; g.world.group.add(this.look3);
    this.mirror = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(.25, .03, 8, 32), new THREE.MeshStandardMaterial({ color: '#b98a35', roughness: .35, metalness: .7 })), glass = new THREE.Mesh(new THREE.CircleGeometry(.25, 32), new THREE.MeshStandardMaterial({ color: '#c4dbe6', roughness: .08, metalness: .5, emissive: '#9cc4d6', emissiveIntensity: .35 })), back = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .02, 32), new THREE.MeshStandardMaterial({ color: '#6b4526', roughness: .7 })), grip = new THREE.Mesh(new THREE.CylinderGeometry(.02, .025, .24, 8), rim.material); grip.position.y = -.38; back.rotation.x = Math.PI / 2; back.position.z = -.015; this.mirror.add(rim, glass, back, grip); this.mirror.position.set(-.12, 1.36, .5); this.mirror.visible = false; g.me.root.add(this.mirror);
    this.lanes();
  }
  lanes() { // the lanes of the Old Town it walks through: all points that can be reached from the market square
    const w = this.g.world, ok = n => Math.hypot(w.nx[n] - MARKET[0], w.nz[n] - MARKET[1]) < 125 && w.land(w.nx[n], w.nz[n]) > 12 && !w.inside(w.nx[n], w.nz[n]) && !w.streets.onRoad(w.nx[n], w.nz[n]); let s = -1, bd = 1e9; for (let n = 0; n < w.nx.length; n++) { const d = Math.hypot(w.nx[n] - MARKET[0], w.nz[n] - MARKET[1]); if (d < bd && w.adj[n].length > 3 && ok(n)) { bd = d; s = n; } }
    this.next = new Map([[s, null]]); for (const n of this.next.keys()) { const a = []; for (let i = 0; i < w.adj[n].length; i += 2) { const m = w.adj[n][i]; if (!ok(m)) continue; a.push(m); if (!this.next.has(m)) this.next.set(m, null); } this.next.set(n, a); } this.all = [...this.next.keys()];
  }
  begin() { Object.assign(this, { hits: 0, falls: 0, fear: 0, shine: 1, back: 0, state: 'roam', gaze: 0, head2: 0, over: 0, up: false }); this.o.traverse(m => { if (m.isMesh && m !== this.eyes) m.material = this.skin; }); this.eyes.visible = true; this.head.rotation.set(0, 0, 0); this.place(this.away(this.spot, 60, 110)); this.o.visible = this.look3.visible = true; this.g.hint(X.how, 13000); }
  end() { this.o.visible = this.look3.visible = this.mirror.visible = false; this.g.G.hands = ''; this.grey(0); }
  grey(k) { this.g.renderer.domElement.style.filter = k > .02 ? `grayscale(${Math.min(1, k).toFixed(2)}) brightness(${(1 - k * .25).toFixed(2)})` : ''; }
  place(n) { const w = this.g.world; this.n = n; this.from = -1; this.p = V(w.nx[n], w.height(w.nx[n], w.nz[n]), w.nz[n]); this.path = []; this.a = 0; }
  away([x, z], lo, hi) { const w = this.g.world, d = n => Math.hypot(w.nx[n] - x, w.nz[n] - z), c = this.all.filter(n => d(n) > lo && d(n) < hi && this.next.get(n).length > 1); return c.length ? c[Math.floor(Math.random() * c.length)] : this.all.reduce((a, b) => d(b) > d(a) ? b : a); }
  quest() { return { say: X.say, more: [0, 1].map(l => `${X.count[l]} ${this.hits} / ${HITS}. ${X.keys[l]}`), at: this.p }; }
  dots() { return [this.p]; }
  key(code) { return code === 'KeyQ'; }
  way(to) { // the shortest way through the lanes
    const from = new Map([[this.n, -1]]); for (const n of from.keys()) { if (n === to) break; for (const m of this.next.get(n)) if (!from.has(m)) from.set(m, n); } const p = []; for (let n = to; n !== undefined && n !== this.n && n !== -1; n = from.get(n)) p.unshift(n); return p;
  }
  move(dt, v) {
    const w = this.g.world; let m = v * dt; while (m > 0) { if (!this.path.length) { if (this.state === 'flee') { this.state = 'roam'; this.from = -1; } const a = this.next.get(this.n), c = a.filter(n => n !== this.from); this.path = [c.length ? c[Math.floor(Math.random() * c.length)] : a[0]]; }
      const n = this.path[0], dx = w.nx[n] - this.p.x, dz = w.nz[n] - this.p.z, l = Math.hypot(dx, dz); if (l > .05) this.to = Math.atan2(dx, dz); if (l <= m) { this.p.x = w.nx[n]; this.p.z = w.nz[n]; this.from = this.n; this.n = n; this.path.shift(); m -= l + 1e-4; } else { this.p.x += dx / l * m; this.p.z += dz / l * m; m = 0; } }
    this.p.y = w.height(this.p.x, this.p.z, this.p.y + .5);
  }
  spread(range) { // lays the fan out; how far each ray gets is kept in this.len
    const w = this.g.world, y0 = this.p.y; this.len = []; for (let i = 0; i <= RAYS; i++) { const a = this.gaze + (i / RAYS * 2 - 1) * HALF, s = Math.sin(a), c = Math.cos(a); let d = .5; while (d < range && !w.inside(this.p.x + s * d, this.p.z + c * d)) d += .5; this.len.push(d); for (let k = 0; k <= RINGS; k++) { const q = .4 + (d - .4) * k / RINGS, x = this.p.x + s * q, z = this.p.z + c * q, j = (i * (RINGS + 1) + k) * 3; this.fan[j] = x; this.fan[j + 1] = w.height(x, z, y0 + 1) + .12; this.fan[j + 2] = z; } } this.look3.geometry.attributes.position.needsUpdate = true;
  }
  sees(p) { const d = far(this.p, p), a = Math.atan2(p.x - this.p.x, p.z - this.p.z) - this.gaze, r = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(r) > HALF) return false; return d < this.len[Math.round((r / HALF + 1) / 2 * RAYS)] && Math.abs(p.y - this.p.y) < 4; }
  tick(dt, p) {
    const g = this.g, G = g.G, t = G.time; if (this.over) { if ((this.over -= dt) <= 0) this.won(); return; }
    // the mirror
    const want = g.keys.has('KeyQ') && !G.ride; if (!want) this.empty = false; if (this.shine <= 0) this.empty = true; this.up = want && !this.empty; this.shine = Math.max(0, Math.min(1, this.shine + dt * (this.up ? -1 / SHINE : 1 / 4.5))); G.hands = this.up ? 'carry' : ''; this.mirror.visible = this.up;
    // the beast
    const d = far(this.p, p), range = 14 + this.hits * 2, to = Math.atan2(p.x - this.p.x, p.z - this.p.z), flee = this.state === 'flee', seen = !flee && this.len && this.sees(p), heard = !flee && d < 15 && G.v > 3; this.move(dt, flee ? 6.5 : seen ? .25 : 1.5 + this.hits * .35);
    const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, dt * k); this.a = turn(this.a, seen ? to : this.to ?? 0, flee ? 9 : 4); this.gaze = turn(this.gaze, seen || heard ? to : this.a + Math.sin(t * .9) * .75, seen ? 5 : 2.4);
    this.look3.visible = !flee && d < 90; if (this.look3.visible) this.spread(range); else this.len = null; const o = this.o, v = flee ? 3 : seen ? .4 : 1; o.position.copy(this.p); o.rotation.y = this.a; o.position.y += Math.abs(Math.sin(t * 6 * v)) * .04; const q = Math.atan2(Math.sin(this.gaze - this.a), Math.cos(this.gaze - this.a)); this.head.rotation.set(seen ? .12 : Math.sin(t * 6) * .06, Math.max(-1.2, Math.min(1.2, q)), 0); this.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 6 * v + i * Math.PI) * (seen ? .1 : .5));
    // who looks at whom
    const toward = Math.atan2(this.p.x - p.x, this.p.z - p.z) - G.face, faces = Math.abs(Math.atan2(Math.sin(toward), Math.cos(toward))) < .75, blocks = seen && this.up && faces, need = 1 + this.hits * .35;
    if (blocks && d < REACH) { this.back += dt; if (this.back >= need) return this.hit(); } else this.back = Math.max(0, this.back - dt * .7);
    if (seen && !blocks) { this.fear += dt / STONE; this.beep = (this.beep || 0) - dt; if (this.beep <= 0) { this.beep = .3; g.sfx('tick'); } if (this.fear >= 1) return this.petrify(); } else this.fear = Math.max(0, this.fear - dt * .45); this.grey(this.fear);
    if (this.back > .05) g.gauge(X.reflect, `${Math.round(this.back / need * 100)}%`, this.back / need, '#ffd34d'); else if (this.fear > .02) g.gauge(X.fear, `${Math.round(this.fear * 100)}%`, this.fear, '#b9b4a8'); else g.gauge(X.mirror, this.empty ? g.t(X.empty) : `${Math.round(this.shine * 100)}%`, this.shine, this.empty ? '#8d9499' : '#8fd0ee'); if (blocks && d >= REACH && t > (this.nag || 0)) { this.nag = t + 5; g.hint(X.closer, 3000); }
  }
  hit() {
    const g = this.g; this.back = 0; this.fear = 0; this.grey(0); this.hits++; g.objective(); g.sfx('coin'); if (this.hits < HITS) { g.hint(X.hits[this.hits - 1], 6000); this.state = 'flee'; this.path = this.way(this.away([this.p.x, this.p.z], 45, 100)); return; }
    this.o.traverse(m => { if (m.isMesh && m !== this.eyes) m.material = this.stone; }); this.eyes.visible = this.look3.visible = this.mirror.visible = false; g.G.hands = ''; g.gauge(null); this.over = 3.2; g.hint(X.hits[2], 5000);
  }
  petrify() { const g = this.g; this.fear = 0; this.falls++; g.sfx('bad'); g.fade(() => { if (g.active() !== this) return; this.grey(0); g.jump(this.front, this.look); this.shine = 1; this.back = 0; if (far(this.p, this.front) < 35) this.place(this.away(this.spot, 60, 110)); this.state = 'roam'; g.hint(X.fell, 7000); }); }
  won() { const n = Math.max(1, 3 - this.falls), was = this.g.best(this).falls; this.g.finish({ stars: n, title: X.end, text: X.over[n - 1], note: n < 3 ? X.tip : null, keep: { falls: Math.min(this.falls, was ?? 99) } }); }
}
