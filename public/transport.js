// The metro (real stations and lines) and the car you order from the phone.
import * as THREE from './lib/three.module.min.js';
import { merge } from './world.js';

export class Metro {
  // under: the stations one can walk down to; they have their own entrances
  constructor(world, lines, stations, spot, canvasTex, solid, under) {
    this.lines = lines; this.at = {}; const std = (c, r = .7, m = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...m });
    const steel = std('#7d868a', .35, { metalness: .6 }), glass = std('#9fc0c8', .06, { transparent: true, opacity: .32 }), roof = std('#39434a', .5), dark = new THREE.MeshBasicMaterial({ color: '#0b0d10' }), lit = new THREE.MeshBasicMaterial({ color: '#f7e9c4' });
    for (const [id, name, x0, z0] of stations) {
      if (under.get(id)) { this.at[id] = { id, name, ...under.front(id), deep: true }; continue; }
      const [x, z] = spot([x0, z0], 2.6), y = world.height(x, z), g = new THREE.Group(), r = world.nearRoad(x, z, o => o.c < 9); g.position.set(x, y, z); if (r) g.rotation.y = Math.atan2((r.s[0] + r.s[2]) / 2 - x, (r.s[1] + r.s[3]) / 2 - z); world.group.add(g);
      const box = (w, h, d, X, Y, Z, m, sh = true) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(X, Y, Z); b.castShadow = sh; b.receiveShadow = true; g.add(b); return b; };
      box(3.6, .16, 4.4, 0, 2.75, 0, roof); for (const X of [-1.65, 1.65]) { box(.05, 2.5, 4, X, 1.35, 0, glass, false); for (const Z of [-2, 0, 2]) box(.1, 2.7, .1, X, 1.35, Z, steel); } box(3.3, 2.5, .05, 0, 1.35, -2, glass, false);
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.6), dark); hole.rotation.x = -Math.PI / 2; hole.position.set(0, .06, -.1); g.add(hole);
      for (let i = 0; i < 5; i++) box(2.9, .02, .28, 0, .075 - i * .001, 1.5 - i * .62, std(['#a9a79f', '#83817b', '#5e5d59', '#3c3b39', '#232322'][i]), false);
      box(2.6, .07, .1, 0, 2.62, 1.6, lit, false);
      const ls = lines.filter(l => l.stops.includes(id)), sign = canvasTex(1024, 160, (c, w, h) => { c.fillStyle = '#1d2830'; c.fillRect(0, 0, w, h); c.font = '600 76px Barlow, sans-serif'; c.textBaseline = 'middle'; ls.forEach((l, i) => { c.fillStyle = l.col; c.fillRect(24 + i * 132, 28, 116, 104); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(l.id, 82 + i * 132, 84); }); c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText(name, 40 + ls.length * 132, 84, w - 60 - ls.length * 132); });
      const s = new THREE.Mesh(new THREE.PlaneGeometry(3.5, .55), new THREE.MeshStandardMaterial({ map: sign, emissive: '#fff', emissiveMap: sign, emissiveIntensity: .35 })); s.position.set(0, 2.98, 2.23); g.add(s); box(3.6, .6, .06, 0, 2.98, 2.18, roof);
      const M = canvasTex(256, 256, (c, w) => { c.fillStyle = '#d42027'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffd21f'; c.font = '700 210px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', w / 2, w / 2 + 12); }); box(.14, 4.4, .14, 2.3, 2.2, 2, steel); box(.95, .95, .2, 2.3, 4.4, 2, new THREE.MeshStandardMaterial({ map: M, emissive: '#fff', emissiveMap: M, emissiveIntensity: .4 }));
      g.updateMatrixWorld(true); for (const Z of [-1.2, .5]) solid.push([g.localToWorld(new THREE.Vector3(0, 0, Z)), 1.9]);
      this.at[id] = { id, name, p: g.localToWorld(new THREE.Vector3(0, 0, 3.6)), yaw: g.rotation.y };
    }
  }
  near(p, r = 2.4) { for (const s of Object.values(this.at)) if (Math.hypot(s.p.x - p.x, s.p.z - p.z) < r) return s; return null; }
  // fewest stops, changing lines where they cross: [[line, station], ...]
  plan(a, b) {
    const q = [[a, null, []]], seen = new Set([a]);
    while (q.length) { const [s, , path] = q.shift(); if (s === b) return path; for (const l of this.lines) { const i = l.stops.indexOf(s); if (i < 0) continue; for (const n of [l.stops[i - 1], l.stops[i + 1]]) if (n && !seen.has(n)) { seen.add(n); q.push([n, l, [...path, [l, n]]]); } } }
    return [];
  }
}

export class Train { // the inside of a carriage
  constructor(scene, people, Person, canvasTex) {
    const g = this.g = new THREE.Group(); g.visible = false; scene.add(g); const std = (c, r = .6, m = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...m }), box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
    const wall = std('#d9dcd8', .5), pole = std('#f0c419', .35), seat = std('#2d5fa3', .8), floor = std('#5a5e62', .8), door = std('#e4b91a', .5), lamp = new THREE.MeshBasicMaterial({ color: '#fffaf0' });
    box(2.8, .1, 18, 0, -.05, 0, floor); box(2.8, .08, 18, 0, 2.35, 0, wall); for (const x of [-1, 1]) box(.16, .03, 17, x * .75, 2.3, 0, lamp); box(2.8, 2.4, .1, 0, 1.2, -9, wall); box(2.8, 2.4, .1, 0, 1.2, 9, wall); box(.95, 2, .08, 0, 1, -8.93, std('#aab0b0'));
    this.tex = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#08090b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = i % 3 ? '#ffd9a0' : '#cfe2ff'; c.fillRect(60 + i * 165, 34, 52, 7); } c.fillStyle = '#1a1c20'; for (let i = 0; i < 22; i++) c.fillRect(i * 48, 70, 26, 5); }); this.tex.wrapS = THREE.RepeatWrapping; this.tex.repeat.x = 1;
    this.win = new THREE.MeshBasicMaterial({ map: this.tex });
    for (const x of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.5), this.win); o.position.set(x * 1.52, 1.45, 0); o.rotation.y = -x * Math.PI / 2; g.add(o);
      box(.1, .92, 18, x * 1.4, .46, 0, wall); box(.1, .35, 18, x * 1.4, 2.18, 0, wall);
      for (let i = 0; i < 5; i++) { const z = -7.2 + i * 3.6; for (const e of [-.68, .68]) box(.12, 1.95, .1, x * 1.38, 1, z + e, door); box(.1, .9, 1.3, x * 1.37, .46, z, door); box(.1, 1.95, .05, x * 1.38, 1, z, door); }
      for (let i = 0; i < 4; i++) { const z = -5.4 + i * 3.6; box(.46, .1, 2, x * 1.12, .46, z, seat); box(.1, .5, 2, x * 1.33, .74, z, seat); box(.4, .42, 1.9, x * 1.15, .2, z, std('#3b3f44')); for (const e of [-1.06, 1.06]) box(.035, 2.3, .035, x * .9, 1.15, z + e, pole); }
      box(.035, .035, 17, x * .62, 1.98, 0, pole);
    }
    for (const z of [-7.2, -3.6, 0, 3.6]) { box(.045, 2.3, .045, 0, 1.15, z, pole); const l = new THREE.PointLight('#fff4e0', 5.5, 7, 1.5); l.position.set(0, 2.1, z + .8); g.add(l); } g.add(new THREE.AmbientLight('#cfd6e0', .75));
    this.cv = Object.assign(document.createElement('canvas'), { width: 1024, height: 128 }); this.st = new THREE.CanvasTexture(this.cv); this.st.colorSpace = THREE.SRGBColorSpace; const d = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .24), new THREE.MeshBasicMaterial({ map: this.st })); d.position.set(0, 2.14, -5.6); g.add(d); box(1.98, .3, .06, 0, 2.14, -5.64, std('#111'));
    this.p = [[.55, -3.2, 2.2, 0], [-.5, -4.6, .9, 1], [.35, -6.3, -.4, 2], [-.6, -1.4, 1.6, 3]].map(([x, z, a, i]) => { const q = new Person(people[i % people.length]); q.root.position.set(x, 0, z); q.root.rotation.y = a; g.add(q.root); return q; });
  }
  start(from, plan, words) { Object.assign(this, { plan, words, i: 0, t: 0, off: 0, from }); this.board(); }
  board() { const [l, n] = this.plan[this.i], c = this.cv.getContext('2d'); c.fillStyle = '#0a0a0a'; c.fillRect(0, 0, 1024, 128); c.fillStyle = l.col; c.fillRect(16, 18, 120, 92); c.fillStyle = '#fff'; c.font = '600 72px Barlow, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(l.id, 76, 68); c.textAlign = 'left'; c.fillStyle = '#ffb52e'; c.fillText(this.words.name(n), 170, 68, 840); this.st.needsUpdate = true; this.words.say(this.i, l, n); }
  // true when the last stop is reached
  tick(dt, cam) {
    this.t += dt; const run = 5.2, stop = 1.7, v = Math.max(0, Math.min(1, this.t / 1.3, (run - this.t) / 1.3)); this.off += v * dt * 2.6; this.tex.offset.x = this.off; const lit = this.t > run - .5 || (this.t < .5); this.win.color.set(lit ? '#ffffff' : '#c8c8c8'); this.win.map = this.t > run - .35 ? null : this.tex; if (!this.win.map) this.win.color.set('#b9a98c'); if (this.had !== !!this.win.map) { this.had = !!this.win.map; this.win.needsUpdate = true; }
    const s = Math.sin(this.off * 9) * .012 * v; cam.position.set(.12 + s, 1.62 + Math.abs(Math.sin(this.off * 14)) * .006 * v, 2.3); cam.lookAt(-.05 + s * 2, 1.42, -5); this.g.rotation.z = Math.sin(this.off * 3.1) * .006 * v; this.p.forEach(q => q.tick(dt, 0));
    if (this.t > run + stop) { this.t = 0; this.i++; if (this.i >= this.plan.length) return true; this.board(); } return false;
  }
}

export class Ride { // one car: coming, waiting, driving, leaving
  constructor(world, traffic, name, canvasTex) {
    this.w = world; this.tr = traffic; this.state = ''; const g = this.g = new THREE.Group(); g.visible = false; world.group.add(g);
    const a = new THREE.Mesh(traffic.a.geometry, new THREE.MeshStandardMaterial({ color: '#12a08a', roughness: .26, metalness: .35 })), b = new THREE.Mesh(traffic.b.geometry, traffic.b.material); a.castShadow = b.castShadow = true; g.add(a, b, new THREE.Mesh(traffic.c.geometry, traffic.c.material));
    const t = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c6f60'; c.font = '700 italic 96px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 6, w - 20); }), m = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .5 }), s = new THREE.Mesh(new THREE.BoxGeometry(.8, .34, .24), m); s.position.set(0, 1.58, -.3); g.add(s);
  }
  stop(x, z) { const n = this.w.node(x, z, this.w.road, i => this.w.road.cls[i] <= 7); return n < 0 ? null : { n, x: this.w.road.nx[n], z: this.w.road.nz[n] }; }
  // the lane: the road's own line, moved to the right and rounded at the corners
  lane(ax, az, bx, bz) {
    const r = this.w.route(ax, az, bx, bz, this.w.road); r.pop(); if (r.length < 2) return null; let len = 0; const o = [];
    for (let i = 0; i < r.length; i++) { const a = r[Math.max(0, i - 1)], b = r[Math.min(r.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; o.push([r[i][0] - (b[1] - a[1]) / l * 1.8, r[i][1] + (b[0] - a[0]) / l * 1.8]); }
    let p = o; for (let k = 0; k < 2; k++) { const q = [p[0]]; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q.push(p[p.length - 1]); p = q; }
    const at = [0]; for (let i = 1; i < p.length; i++) at.push(len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, at, len };
  }
  go(l) { this.l = l; this.d = 0; this.i = 1; this.v = this.v || 0; }
  point(d, i = this.i) { const { p, at } = this.l; while (i < at.length - 1 && at[i] < d) i++; const k = Math.max(0, Math.min(1, (d - at[i - 1]) / (at[i] - at[i - 1] || 1))); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; }
  order(q, dest) {
    const pick = this.stop(q.x, q.z), to = this.stop(dest.x, dest.z); if (!pick || !to || pick.n === to.n) return false; const R = this.w.road;
    for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, m = 130 + k * 5 + Math.random() * 90, n = this.w.node(pick.x + Math.cos(a) * m, pick.z + Math.sin(a) * m, R, i => R.cls[i] <= 7); if (n < 0) continue; const l = this.lane(R.nx[n], R.nz[n], pick.x, pick.z); if (!l || l.len > 900 || l.len < 70) continue; const trip = this.lane(pick.x, pick.z, to.x, to.z); if (!trip) return false; this.go(l); Object.assign(this, { state: 'coming', due: this.timing(8), pick, to, trip, dest, y: undefined, a: undefined, v: 8, t: 0 }); this.place(); this.g.visible = true; return true; }
    return false;
  }
  place() {
    const [x, z] = this.point(this.d), [u, v] = this.point(Math.min(this.l.len, this.d + 3)); this.x = x; this.z = z; this.y = this.w.height(x, z, this.y ?? 60); if (Math.hypot(u - x, v - z) > .3) { const a = Math.atan2(u - x, v - z); this.a = this.a === undefined ? a : this.a + Math.atan2(Math.sin(a - this.a), Math.cos(a - this.a)) * .35; }
    const f = this.w.height(x + Math.sin(this.a || 0) * 2, z + Math.cos(this.a || 0) * 2, this.y); this.g.position.set(x, this.y, z); this.pitch = (this.pitch || 0) + (Math.atan2(f - this.y, 2) * .8 - (this.pitch || 0)) * .12; this.g.rotation.set(-this.pitch, this.a || 0, 0, 'YXZ');
  }
  // how fast the car may go at d on an empty street: slowly round corners and at the end of its lane
  pace(d, top, i) {
    const left = this.l.len - d, [a, b, c] = [this.point(d, i), this.point(d + 7, i), this.point(d + 15, i)], turn = Math.abs(Math.atan2(Math.sin(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1])), Math.cos(Math.atan2(c[0] - b[0], c[1] - b[1]) - Math.atan2(b[0] - a[0], b[1] - a[1]))));
    const max = Math.min(top, 3 + left * .55); return left > 16 ? Math.min(max, 17 - Math.min(12, turn * 13)) : max;
  }
  gain(v, max, dt) { return v + (max - v) * Math.min(1, dt * (max < v ? 3 : .9)); }
  // drives the lane once in advance: how far the car is after every tenth of a second
  timing(v) { const o = [0], { at, len } = this.l; for (let d = 0, i = 1, k = 1; len - d >= 1.2 && k < 9000; k++) { v = this.gain(v, this.pace(d, 12, i), 1 / 30); d += v / 30; while (i < at.length - 1 && at[i] < d) i++; if (k % 3 === 0) o.push(d); } return o; }
  // seconds until the ordered car is here; people and other cars in its way can only make it longer
  eta() { if (this.state !== 'coming') return 0; let k = 0; while (k < this.due.length && this.due[k] < this.d) k++; return (this.due.length - k) / 10; }
  // what is left of its lane, from the car on
  ahead() { return [[this.x, this.z], ...this.l.p.slice(this.i)]; }
  // moves the car; returns 'there' when it has reached the end of its lane
  // folk: passers-by, whom it lets cross; honk: as for the other cars
  tick(dt, player, folk = [], honk = null) {
    if (!this.state) return ''; this.t += dt; if (this.state === 'waiting') return '';
    const left = this.l.len - this.d; let max = this.pace(this.d, this.state === 'riding' ? 17 : 12); if (this.state !== 'riding') { const dx = player.x - this.x, dz = player.z - this.z, s = Math.sin(this.a || 0), k = Math.cos(this.a || 0); if (dx * s + dz * k > 0 && dx * s + dz * k < 8 && Math.abs(dx * k - dz * s) < 1.6) { max = 0; if (this.state === 'coming' && left < 14) this.hk = 1; this.hk = (this.hk || 0) - dt; if (honk && this.hk <= 0 && this.w.streets.onRoad(player.x, player.z)) { honk(this.x, this.z, .5); this.hk = 2.5; } } }
    for (const q of folk) { if (!q.root.visible || !(q.cross || q.asks)) continue; const dx = q.root.position.x - this.x, dz = q.root.position.z - this.z, s = Math.sin(this.a || 0), k = Math.cos(this.a || 0), ah = dx * s + dz * k; if (ah > (q.asks ? 3 + this.v * .4 : 0) && ah < 8 + this.v * .6 && Math.abs(dx * k - dz * s) < (q.asks ? 4.5 : 3.2)) max = 0; }
    this.v = this.gain(this.v, max, dt); this.d = Math.min(this.l.len, this.d + this.v * dt); while (this.i < this.l.at.length - 1 && this.l.at[this.i] < this.d) this.i++; this.place();
    for (const f of this.tr.cars) { if (f.x === undefined) continue; const dx = f.x - this.x, dz = f.z - this.z, s = Math.sin(this.a), k = Math.cos(this.a), ah = dx * s + dz * k; if (ah > 0 && ah < 34 && Math.abs(dx * k - dz * s) < 2.4) f.x = undefined; }
    return left < 1.2 ? 'there' : '';
  }
  leave() { this.state = 'leaving'; const R = this.w.road; for (let k = 0; k < 20; k++) { const a = Math.random() * 6.28, n = this.w.node(this.x + Math.cos(a) * 260, this.z + Math.sin(a) * 260, R, i => R.cls[i] <= 7); if (n < 0) continue; const l = this.lane(this.x, this.z, R.nx[n], R.nz[n]); if (l && l.len > 150) { this.go(l); return; } } this.gone(); }
  gone() { this.state = ''; this.g.visible = false; this.x = undefined; }
}
