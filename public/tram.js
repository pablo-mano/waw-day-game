// Mr Zygmunt's tram, line 13: from Praga over the Śląsko-Dąbrowski Bridge to the Old Town, with a pendulum in the cab that must hang still. Chapter 4 of the story.
import * as THREE from './lib/three.module.min.js';
import { Someone, Kit, V } from './challenges/base.js';
import { texture } from './dials.js';
import * as S from './story.js';

// the track as the rails of the map run, in metres: x, z, x, z …
const TRACK = [1297.4, -2000.5, 1299.4, -1997.2, 1312.7, -1976.2, 1316, -1970.6, 1335.5, -1938.2, 1341.4, -1928.5, 1341.1, -1922.9, 1340.6, -1919.6, 1339.6, -1916.1, 1338.6, -1913.9, 1335.8, -1909.5, 1332.3, -1905.7, 1327.9, -1902.3, 1244, -1844.5, 1216, -1825.5, 1177.7, -1799.1, 1030.8, -1696.4, 939.9, -1632.5, 934.1, -1628.2, 687.2, -1455.7, 145.3, -1076, 136.8, -1070.2, 128.9, -1065.2, 117.1, -1058.4, 110.7, -1055.1, 99, -1049.5, 87.7, -1044.9, 66, -1037.5, 52.4, -1034.3, 39.1, -1031.9, 22, -1029.7, 3.1, -1028.4];
const STEP = 3, TOP = 13.5, PUSH = 1.15, BRAKE = 1.7, JERK = 1; // metres a second, a second squared and cubed
const SWING = 3.6, LOSS = .16, LIMIT = 1.72; // the pendulum: how fast and how freely it swings, and the push at which it hits its case
const ZY = ['Mr Zygmunt', 'Pan Zygmunt'], wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), cap = (v, a, b) => Math.max(a, Math.min(b, v));

export class TramRide {
  // g: world, scene, G, src, place, traffic(), gauge, tell(who, text, seconds), hint, sfx, step(), arrived(hits)
  constructor(g) {
    this.g = g; const P = this.line(); this.len = (P.length - 1) * STEP; this.start = 66; this.end = this.len - 64; const at = s => this.at(s); this.bend = this.end - 235; this.water = at(0) && this.find(760, -1507); this.ducksAt = this.start + 250;
    this.car = new THREE.Group(); this.car.visible = false; g.scene.add(this.car); this.seg = g.traffic().trams.length ? [0, 1, 2].map(i => { const m = g.traffic().trams[0].s[i], o = new THREE.Mesh(m.geometry, m.material); o.castShadow = o.receiveShadow = true; this.car.add(o); return o; }) : []; this.cab();
    // Mr Zygmunt waits on the pavement next to the front of his tram
    const f = at(this.start - 3), s = [-1, 1].map(e => [f.x + Math.cos(f.a) * 3.6 * e, f.z - Math.sin(f.a) * 3.6 * e, e]).sort((a, b) => this.roads(a) - this.roads(b))[0]; this.side = s[2]; this.man = new Someone({ world: g.world, src: g.src, place: g.place, talking: () => g.G.talk?.who === 'zygmunt' }, 'm002', [s[0], s[1]], f.a + Math.PI / 2 * s[2], '#4a5a78');
    const q = [f.x + Math.cos(f.a) * 5.6 * s[2], f.z - Math.sin(f.a) * 5.6 * s[2]]; g.place.zygmunt = V(q[0], 0, q[1]); g.place.zygmuntAt = this.man.p; const e = at(this.end); g.place.tram = V(e.x, 0, e.z); this.solid = Array.from({ length: 12 }, (_, i) => { const p = at(this.start - 1 - i * 2.3); return [V(p.x, 0, p.z), 1.75]; }); this.s = this.start; this.v = 0; this.pose();
    this.birds();
  }
  roads([x, z]) { const r = this.g.world.nearRoad(x, z, o => o.c < 9); return r && r.d < 6 ? 6 - r.d : 0; }
  line() { // points every STEP metres, rounded at the corners, with the height and the bend of the track
    const w = this.g.world, raw = []; for (let i = 0; i < TRACK.length; i += 2) raw.push([TRACK[i], TRACK[i + 1]]); const p = [raw[0]]; let left = STEP;
    for (let i = 1; i < raw.length; i++) { let a = raw[i - 1]; const b = raw[i]; for (let d = Math.hypot(b[0] - a[0], b[1] - a[1]); d >= left; d = Math.hypot(b[0] - a[0], b[1] - a[1])) { a = [a[0] + (b[0] - a[0]) * left / d, a[1] + (b[1] - a[1]) * left / d]; p.push(a); left = STEP; } left -= Math.hypot(b[0] - a[0], b[1] - a[1]); }
    let q = p; for (let k = 0; k < 14; k++) q = q.map((c, i) => i && i < q.length - 1 ? [0, 1].map(j => (q[i - 1][j] + 2 * c[j] + q[i + 1][j]) / 4) : c); let y; const h = q.map(([x, z]) => y = w.height(x, z, y)); const soft = h.map((_, i) => { let s = 0, n = 0; for (let j = Math.max(0, i - 3); j <= Math.min(h.length - 1, i + 3); j++) { s += h[j]; n++; } return s / n; });
    return this.p = q.map(([x, z], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)]; return { x, y: soft[i], z, a: Math.atan2(b[0] - a[0], b[1] - a[1]) }; });
  }
  at(s) { const f = cap(s / STEP, 0, this.p.length - 1.001), i = Math.floor(f), t = f - i, a = this.p[i], b = this.p[i + 1]; return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, a: a.a + wrap(b.a - a.a) * t, k: wrap(b.a - a.a) / STEP }; }
  find(x, z) { let b = 0, bd = 1e9; this.p.forEach((q, i) => { const d = Math.hypot(q.x - x, q.z - z); if (d < bd) { bd = d; b = i; } }); return b * STEP; }

  cab() { // what the driver sees: the desk, the window frame and the pendulum in its case
    const k = new Kit(), dark = '#1d2326', grey = '#4c5558', red = '#c8201c', c = this.inside = new THREE.Group(); k.box(2.2, .1, .75, dark, 0, 1.38, 3.82, .22).box(2.24, .7, .1, grey, 0, 1.02, 3.5).box(2.3, .12, .12, red, 0, 1.32, 4.17); for (const e of [-1, 1]) k.box(.09, 1.6, .11, dark, e * 1.12, 2.1, 4.12).box(.09, 1.5, .09, dark, e * 1.14, 2.05, 2.55).box(.06, .1, 1.7, dark, e * 1.14, 1.4, 3.35); k.box(2.32, .2, .2, dark, 0, 2.86, 4.08).box(.05, .05, .02, '#ffb84d', -.75, 1.47, 3.7).box(.05, .05, .02, '#6fbf5a', -.65, 1.47, 3.7).box(.32, .02, .2, '#0d3b52', -.05, 1.46, 3.78, .22).tube(.02, .02, .24, '#8b8b88', .62, 1.5, 3.62, .3).ball(.045, .045, .045, '#c8201c', .62, 1.63, 3.66);
    const m = k.mesh(); m.castShadow = false; c.add(m); const box = new Kit(), w = '#6b3f22'; for (const e of [-1, 1]) box.box(.03, .62, .1, w, e * .27, 0, 0); box.box(.57, .03, .1, w, 0, .31, 0).box(.57, .03, .1, w, 0, -.31, 0); const p = this.case = new THREE.Group(); p.position.set(.17, 2.24, 3.86); p.scale.setScalar(.8); p.rotation.y = Math.PI - .16; p.add(box.mesh());
    const card = new THREE.Mesh(new THREE.PlaneGeometry(.52, .6), new THREE.MeshBasicMaterial({ map: texture(260, 300, (g, W, H) => { g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, H); g.lineWidth = 34; const o = Math.PI / 2; for (const [a, b, col] of [[-.62, -.44, '#c8362a'], [-.44, -.26, '#e5a62c'], [-.26, .26, '#7aa35a'], [.26, .44, '#e5a62c'], [.44, .62, '#c8362a']]) { g.strokeStyle = col; g.beginPath(); g.arc(W / 2, 26, 216, o + a, o + b); g.stroke(); } }), color: '#d8d0c0' })); card.position.z = -.02; p.add(card);
    const rod = this.rod = new THREE.Group(); rod.position.set(0, .25, .02); const brass = new THREE.MeshStandardMaterial({ color: '#d0a044', roughness: .25, metalness: .7, emissive: '#5a3f10', emissiveIntensity: .5 }), r = new THREE.Mesh(new THREE.BoxGeometry(.012, .38, .006), brass), b = new THREE.Mesh(new THREE.SphereGeometry(.05, 20, 14), brass); r.position.y = -.19; b.position.y = -.4; b.scale.z = .4; rod.add(r, b); p.add(rod); c.add(p); this.g.scene.add(c); c.visible = false;
  }
  birds() { // a family of ducks that has to cross the rails
    const k = (col, s) => { const q = new Kit(); q.ball(.11 * s, .1 * s, .17 * s, col, 0, .17 * s, 0).ball(.075 * s, .075 * s, .075 * s, col === '#d8b23c' ? col : '#2f5b3a', 0, .32 * s, .12 * s).box(.05 * s, .02 * s, .07 * s, '#e08a2c', 0, .31 * s, .21 * s).box(.03 * s, .08 * s, .03 * s, '#e08a2c', -.04 * s, .04 * s, 0).box(.03 * s, .08 * s, .03 * s, '#e08a2c', .04 * s, .04 * s, 0); return q.mesh(); }; this.flock = [k('#7a6248', 1.25), ...Array.from({ length: 5 }, () => k('#d8b23c', .62))]; for (const d of this.flock) { d.visible = false; this.g.scene.add(d); }
  }

  // ---------- driving ----------
  board() { // the game shows a black screen meanwhile
    const { G } = this.g; this.s = this.start; this.v = this.acc = 0; this.x = [0, 0]; this.w = [0, 0]; this.hits = 0; this.coolT = this.still = 0; this.said = {}; this.duck = { on: 0, t: 0 }; G.tram = true; G.v = G.vy = 0; G.yaw = G.face = this.at(this.s).a; G.pitch = .1; this.inside.visible = this.car.visible = true; this.pose(); this.seat(); this.g.hint('hTram', 14000); this.g.tell(ZY, S.DRIVE.go, 8);
  }
  off() { const { G } = this.g; if (!G.tram) return; G.tram = false; this.inside.visible = false; this.g.gauge(null); for (const d of this.flock) d.visible = false; }
  seat() { const { G } = this.g, q = this.at(this.s + 3), c = Math.cos(q.a), s = Math.sin(q.a); G.pos.set(q.x - c * .32 - s * .15, q.y + .55, q.z + s * .32 - c * .15); }
  say(k, sec = 7) { if (this.said[k]) return; this.said[k] = 1; this.g.tell(ZY, S.DRIVE[k], sec); }
  pose() {
    if (!this.seg.length) return; this.seg.forEach((m, i) => { const a = this.at(this.s + 4.2 - i * 8.9), b = this.at(this.s - 4.2 - i * 8.9); m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.rotation.set(0, Math.atan2(a.x - b.x, a.z - b.z), 0); }); const f = this.seg[0]; this.inside.position.copy(f.position); this.inside.rotation.copy(f.rotation);
  }
  drive(dt, f) { // f: from full brake, -1, to full power, 1
    const { G } = this.g; f = cap(f, -1, 1); if (this.s > this.len - 34) f = -1; const was = this.at(this.s).a; let want = f > 0 ? f * PUSH * (1 - this.v / TOP) : f < 0 ? f * BRAKE : this.v > .05 ? -.06 : 0; if (!this.v && f <= 0) want = 0;
    this.acc += cap(want - this.acc, -JERK * dt, JERK * dt); this.v += this.acc * dt; if (this.v <= 0) { this.v = 0; if (f <= 0) this.acc = 0; else this.acc = Math.max(0, this.acc); } this.s = Math.min(this.len - 6, this.s + this.v * dt); this.gas = f;
    // the pendulum lags behind every change: along the tram and across it
    const q = this.at(this.s), push = [-this.acc, this.v * this.v * q.k * .65]; for (let n = Math.max(1, Math.ceil(dt / .02)), h = dt / n, i = 0; i < n; i++) for (const j of [0, 1]) { this.w[j] += (SWING * SWING * (push[j] - this.x[j]) - 2 * LOSS * SWING * this.w[j]) * h; this.x[j] += this.w[j] * h; }
    const big = Math.hypot(...this.x); this.coolT -= dt; if (big > LIMIT) { const k = LIMIT / big * .9; for (const j of [0, 1]) { this.x[j] *= k; this.w[j] *= -.35; } if (this.coolT <= 0) { this.g.sfx('bump'); this.g.tell(ZY, S.DRIVE.hit[this.hits % S.DRIVE.hit.length], 5); this.hits++; this.coolT = 2.2; } }
    this.rod.rotation.z = cap((this.x[0] - this.x[1]) / LIMIT * .56, -.56, .56); this.pose(); this.seat(); G.v = this.v; const t = wrap(q.a - was); G.face = q.a; G.yaw += t;
    const k = Math.min(1, big / LIMIT); this.g.gauge(S.T.pend, `${Math.round(this.v * 3.6)} km/h`, k, k > .82 ? '#e5532d' : k > .5 ? '#f0a72c' : '#7fb96a'); this.ducks(dt);
    if (this.s > this.water - 60) this.say('bridge', 6); if (this.s > this.water + 330 && this.hits < 3) this.say('half', 6); if (this.s > this.bend) this.say('bend', 6); if (this.s > this.end - 130) this.say('stop', 7);
    this.still = this.v < .2 && this.s > this.end - 24 ? this.still + dt : 0; if (this.still > .8 && !this.done) { this.done = true; if (this.s > this.end + 14) this.say('past', 5); this.g.arrived(this.hits); }
  }
  ducks(dt) { // they walk on as long as it takes, and never come to harm
    const d = this.duck, q = this.at(this.ducksAt), gap = this.ducksAt - this.s; if (!d.on && gap < 175) { d.on = 1; this.g.tell(ZY, S.DRIVE.ducks, 7); } if (!d.on || d.on > 2) return; d.t += dt; const c = Math.cos(q.a), s = Math.sin(q.a);
    if (d.on === 1 && gap < 9) { d.on = 2; d.fly = 0; this.g.sfx('flap'); this.g.tell(ZY, S.DRIVE.flew, 6); } if (d.on === 1 && this.v < .3 && gap < 90) d.wait = (d.wait || 0) + dt; if (d.on === 2) d.fly += dt;
    let left = 0; this.flock.forEach((m, i) => { d.u ??= this.flock.map((_, n) => -1.6 - n * .75); const go = d.on === 2 || d.wait > .4 ? 1.1 : d.u[i] < .5 - i * .35 ? .5 : 0; d.u[i] += go * dt * (d.on === 2 ? 5 : 1); const u = d.u[i], y = d.on === 2 ? Math.min(6, d.fly * d.fly * 4) : Math.abs(Math.sin(d.t * 9 + i)) * .03; m.visible = u < 7; if (m.visible) left++; m.position.set(q.x + c * u, q.y + .05 + y, q.z - s * u); m.rotation.y = q.a + Math.PI / 2 + Math.sin(d.t * 9 + i) * .1; });
    if (!left) { if (d.on === 1) this.g.tell(ZY, S.DRIVE.gone, 5); d.on = 3; }
  }
  get heard() { const { x, y, z } = this.g.G.pos; return Object.assign(this.ear ??= { behind: () => null }, { x, y, z, v: this.v, d: this.s }); } // for the sounds, which keep a note on it
  route() { const o = [], a = Math.floor(this.s / STEP), b = Math.floor(this.end / STEP); for (let i = a; i < b; i += 4) o.push([this.p[i].x, this.p[i].z]); o.push([this.p[b].x, this.p[b].z]); return o; }
  view(cam) { const { G } = this.g, c = Math.cos(G.pitch * .8); cam.position.set(G.pos.x, G.pos.y + 1.5, G.pos.z); cam.lookAt(cam.position.x + Math.sin(G.yaw) * c, cam.position.y - Math.sin(G.pitch * .8), cam.position.z + Math.cos(G.yaw) * c); }

  tick(dt, p) { // the waiting tram and its driver
    const { G, place } = this.g, id = this.g.step(), near = Math.hypot(p.x - this.man.p.x, p.z - this.man.p.z), here = id === 'zygmunt' || id === 'tram'; if (!G.tram && here && this.s !== this.start) { this.s = this.start; this.v = 0; this.done = false; this.pose(); }
    const far = Math.hypot(p.x - this.seg[0]?.position.x, p.z - this.seg[0]?.position.z), show = G.tram || (here || this.s !== this.start) && far < 700; if (!here && !G.tram && far > 220) this.s = this.start; this.car.visible = show && (here || G.tram || this.s !== this.start); this.g.traffic().hush = this.car.visible && far < 700;
    const on = this.car.visible && !G.tram && here; if (on !== this.blocked) { this.blocked = on; for (const s of this.solid) { const i = place.solid.indexOf(s); if (on && i < 0) place.solid.push(s); if (!on && i >= 0) place.solid.splice(i, 1); } } this.man.q.root.visible = false; if (!G.tram && near < 130) this.man.tick(dt, p);
  }
}
