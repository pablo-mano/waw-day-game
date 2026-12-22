// The Golden Duck of Ostrogski Castle: a hundred ducats to spend by sunset, to the last one, and only on oneself. Or not.
import * as THREE from '../lib/three.module.min.js';
import { merge } from '../world.js';
import { Challenge, Someone, V, far, openWay, stand } from './base.js';
import { DUCK as X } from './text.js';

const ALL = 100, DAY = 420, QUICK = 120; // ducats, seconds until sunset, seconds left for the third star
// price, x, z, colour of the awning; exactly two shopping lists come to a hundred
const SHOPS = [[41, 388, 690, '#8c2f39'], [37, 300, 440, '#2d5fa3'], [25, 545, 372, '#7a4a8c'], [23, 330, 170, '#c07a1f'], [15, 640, 60, '#2d6a63'], [10, 215, -20, '#c8452f'], [7, 480, 140, '#d08a9a']];

export class Duck extends Challenge {
  constructor(g) {
    super(g, 'duck', X, [562, 160], (g, spot, yaw) => new Bird(g, spot, yaw)); this.solo = true;
    this.front = V(this.spot[0] + Math.sin(this.yaw) * 2.6, 0, this.spot[1] + Math.cos(this.yaw) * 2.6); this.spare = g.scooters.add(this.spot[0] + Math.sin(this.yaw - .8) * 3.8, this.spot[1] + Math.cos(this.yaw - .8) * 3.8, this.yaw);
  }
  begin() {
    const g = this.g; this.t = DAY; this.left = ALL; if (g.scooters.near(...this.spot, 14) < 0) g.scooters.bring(this.spare); this.shops ??= SHOPS.map(([price, x, z, col], i) => { const spot = g.openSpot([x, z], 2.2), yaw = openWay(g.world, spot); return { price, item: X.items[i], p: V(spot[0], g.world.height(...spot), spot[1]), yaw, make: () => stand(g, spot, yaw, { col, sign: [X.items[i][1], `${price}`], who: ['f001', 'm002', 'f005', 'm024'][i % 4], tint: ['#d8c8b8', '#ffdcae', '#c9b7a8'][i % 3] }) }; });
    for (const s of this.shops) { s.has = false; s.stand = s.make(); } const v = g.openSpot([455, 262], 1.6); this.poor = new Someone(g, 'm024', v, openWay(g.world, v), '#a89684'); this.list();
  }
  end() { this.shops?.forEach(s => s.stand?.remove()); this.poor?.remove(); this.poor = null; }
  list() { const g = this.g; g.paper([X.list, [0, 1].map(l => X.rules[l] + '\n\n' + SHOPS.map(([p], i) => `${X.items[i][l]}, ${X.streets[i][l]}: ${p}`).join('\n') + '\n\n' + X.keys[l])], () => { if (!this.told) { this.told = true; g.hint(X.how, 9000); } }); }
  key(code) { if (code !== 'KeyL') return false; this.list(); return true; }
  quest() { const b = this.shops.filter(s => s.has); return { say: this.left ? X.say : X.back, more: [0, 1].map(l => `${X.rest[l]} ${this.left}. ${b.length ? b.map(s => s.item[l].toLowerCase()).join(', ') : X.press[l]}`), at: this.left ? null : this.giver.p }; }
  dots() { return this.left ? this.shops.filter(s => !s.has).map(s => s.p) : [this.giver.p]; }
  can(p) {
    if (!this.left && far(this.giver.p, p) < 3.2) return { label: X.show, run: () => this.rich() };
    if (this.left && this.poor && far(this.poor.p, p) < 2.4) return { label: X.give, run: () => this.g.talk(X.soldier, this.poor, () => this.kind()) };
    const s = this.shops.find(s => far(s.p, p) < 3); return s && { label: [0, 1].map(l => `${s.has ? X.undo[l] : X.buy[l]}: ${s.item[l]}, ${s.price}`), run: () => this.buy(s) };
  }
  buy(s) {
    const g = this.g; if (!s.has && s.price > this.left) { g.sfx('bad'); g.hint(X.poor, 4000); return; } s.has = !s.has; this.left += s.has ? -s.price : s.price; g.sfx('coin'); g.objective();
    g.hint(!this.left ? X.zero : s.has ? X.said[this.shops.indexOf(s)] : X.undone, 5000);
  }
  rich() { const n = this.t >= QUICK ? 3 : 2; this.g.finish({ stars: n, title: X.end, text: X.over, note: n < 3 ? X.tip : X.other, heart: this.g.best(this).heart, keep: { rich: true } }); }
  kind() { if (this.g.active() !== this) return; this.g.finish({ stars: 1, title: X.endKind, text: X.overKind, note: X.kindNote, heart: true, keep: { heart: true } }); }
  tick(dt, p) {
    this.t -= dt; for (const s of this.shops) s.stand.tick(dt, p); this.poor.tick(dt, p); const t = Math.max(0, Math.ceil(this.t)); this.g.gauge(X.sunset, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, this.t / DAY, this.t > QUICK ? '#ffc93c' : '#e5532d');
    if (this.t <= 0) this.g.finish({ stars: 0, title: X.late, text: X.overLate, note: X.tip, keep: {} });
  }
}

class Bird { // the duck on her pond; she stands where other challenges have a person
  constructor(g, [x, z], yaw) {
    this.g = g; this.p = V(x, g.world.height(x, z), z); this.yaw = yaw; g.place.solid.push([this.p, 1.75]);
    const put = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = m.receiveShadow = true; o.add(m); return m; }, o = new THREE.Group(); o.position.copy(this.p); g.world.group.add(o); this.o = o;
    const prof = [[1.55, 0], [1.55, .5], [1.45, .58], [1.3, .58], [1.25, .3], [0, .3]].map(([r, y]) => new THREE.Vector2(r, y)); put(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ color: '#b7ad9a', roughness: .85, side: THREE.DoubleSide }));
    const w = put(new THREE.CircleGeometry(1.28, 40), new THREE.MeshStandardMaterial({ color: '#3f6a74', roughness: .06, metalness: .3 }), .46); w.rotation.x = -Math.PI / 2; w.castShadow = false;
    put(new THREE.CylinderGeometry(.42, .5, .62, 24), new THREE.MeshStandardMaterial({ color: '#a59b88', roughness: .9 }), .6);
    const list = [], ball = (x, y, z, a, b, c, rx = 0) => { const q = new THREE.SphereGeometry(1, 20, 14); q.scale(a, b, c); q.rotateX(rx); q.translate(x, y, z); list.push(q); }, cone = (r, h, x, y, z, rx, rz = 0) => { const q = new THREE.ConeGeometry(r, h, 10); q.rotateX(rx); q.rotateZ(rz); q.translate(x, y, z); list.push(q); };
    ball(0, .16, 0, .27, .2, .4); ball(0, .2, .2, .2, .2, .2); cone(.17, .36, 0, .27, -.42, -2.05); for (const s of [-1, 1]) { ball(s * .24, .22, -.04, .06, .14, .28, .15); cone(.07, .22, s * .24, .24, -.32, -1.75); } for (let i = 0; i < 6; i++) ball(0, .28 + i * .05, .27 + Math.sin(i * .6) * .035, .1 - i * .005, .07, .1 - i * .005); ball(0, .62, .3, .125, .12, .135); { const q = new THREE.SphereGeometry(1, 12, 8); q.scale(.07, .025, .12); q.translate(0, .6, .46); list.push(q); }
    const gold = new THREE.MeshStandardMaterial({ color: '#f2b425', roughness: .24, metalness: .75, emissive: '#7a4a00', emissiveIntensity: .55 }), d = this.duck = new THREE.Group(); d.position.y = .9; const m = new THREE.Mesh(merge(list), gold); m.castShadow = true; d.add(m);
    const crown = new THREE.Group(); crown.position.set(0, .73, .29); crown.add(new THREE.Mesh(new THREE.CylinderGeometry(.075, .065, .05, 16, 1, true), Object.assign(gold.clone(), { side: THREE.DoubleSide }))); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.ConeGeometry(.02, .06, 6), gold), a = i / 6 * Math.PI * 2; q.position.set(Math.sin(a) * .07, .05, Math.cos(a) * .07); const e = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), new THREE.MeshStandardMaterial({ color: '#c3202c', roughness: .2 })); e.position.set(q.position.x, .085, q.position.z); crown.add(q, e); } d.add(crown);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.019, 10, 8), new THREE.MeshStandardMaterial({ color: '#0a0a0a', roughness: .1 })); e.position.set(s * .105, .655, .355); d.add(e); } d.rotation.y = yaw; d.scale.setScalar(1.45); o.add(d);
  }
  tick(dt, p) {
    const d = far(this.p, p), t = this.g.G.time; this.o.visible = d < 260; if (d > 120) return; const talk = this.g.talking(this), a = (d < 9 ? Math.atan2(p.x - this.p.x, p.z - this.p.z) : this.yaw + Math.sin(t * .15) * 2) - this.duck.rotation.y; this.duck.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 2);
    this.duck.position.y = .9 + Math.sin(t * 1.7) * .015; this.duck.rotation.x = Math.sin(t * (talk ? 6 : 1.3)) * (talk ? .06 : .02);
  }
}
