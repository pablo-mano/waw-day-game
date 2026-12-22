// Hot pierogi: four customers, one bag that cools down, and a scooter. The player picks the order; bumps let the steam out.
import * as THREE from '../lib/three.module.min.js';
import { merge } from '../world.js';
import { Challenge, Someone, V, far, stars, openWay } from './base.js';
import { PIEROGI as X } from './text.js';

const HOT = 92, AIR = 22, SLOW = 330, BUMP = 4; // degrees when packed and outside, seconds until two thirds of the heat are gone, degrees lost by a crash
const TO = [['m002', 936, -585, '#cbbfae'], ['f001', 190, -125, '#ffdcae'], ['f005', 501, 290, '#d9c8c2'], ['m024', 429, 410, '#c7b3a2']]; // the boulevard, the University gate, Okólnik, Foksal

export class Pierogi extends Challenge {
  constructor(g) { super(g, 'pierogi', X, [640, -545], 'f001', '#d6c3b4', 3); this.solo = true; this.cart(); this.spare = g.scooters.add(this.spot[0] + Math.sin(this.yaw - .9) * 3.2, this.spot[1] + Math.cos(this.yaw - .9) * 3.2, this.yaw); }
  cart() { // a small stand next to Mrs Zosia, with a steaming pot
    const bx = (w, h, d, x, y, z) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y, z); return q; }, tube = (r, h, x, y, z) => { const q = new THREE.CylinderGeometry(r, r, h, 20); q.translate(x, y, z); return q; }, list = [], cols = [], put = (q, c) => { list.push(q); cols.push(c); };
    put(bx(2, .75, .8, 0, .72, 0), '#2d6a63'); put(bx(2.1, .06, .9, 0, 1.12, 0), '#d9c3a3'); for (const s of [-1, 1]) { put(bx(.06, 1.35, .06, s * .95, 1.8, -.35), '#e9e4d6'); put(bx(.06, 1.35, .06, s * .95, 1.8, .35), '#e9e4d6'); const w = new THREE.CylinderGeometry(.3, .3, .07, 20); w.rotateZ(Math.PI / 2); w.translate(s * 1.04, .3, 0); put(w, '#23262a'); }
    for (let i = 0; i < 8; i++) put(bx(.27, .06, 1.3, -.945 + i * .27, 2.5, 0), i % 2 ? '#efe7d6' : '#c8452f'); for (let i = 0; i < 8; i++) put(bx(.27, .2, .03, -.945 + i * .27, 2.38, .65), i % 2 ? '#efe7d6' : '#c8452f');
    put(tube(.24, .32, -.55, 1.31, 0), '#aab0b3'); put(tube(.25, .03, -.55, 1.48, 0), '#8d9497'); for (let i = 0; i < 4; i++) put(bx(.34, .09, .26, .45, 1.2 + i * .1, 0), i % 2 ? '#f0ead9' : '#e4d9bd');
    const m = new THREE.Mesh(merge(list, cols), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); m.castShadow = m.receiveShadow = true;
    const tex = this.g.canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#efe7d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d6a63'; c.font = '700 italic 84px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Pierogi', w / 2, h / 2 + 6); }), s = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .45), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 })); s.position.set(0, .74, .41);
    const o = new THREE.Group(); o.add(m, s); const a = this.yaw, x = this.spot[0] - Math.sin(a) * .7 + Math.cos(a) * 1.75, z = this.spot[1] - Math.cos(a) * .7 - Math.sin(a) * 1.75; // beside her, so that the sign shows
    o.position.set(x, this.g.world.height(x, z), z); o.rotation.y = a; this.g.world.group.add(o); this.g.place.solid.push([V(x, 0, z), 1.05]);
    this.steam = [0, 1, 2].map(() => { const q = new THREE.Sprite(this.puff ??= new THREE.SpriteMaterial({ transparent: true, opacity: .35, depthWrite: false, map: this.g.canvasTex(64, 64, c => { const r = c.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); }) })); o.add(q); return q; });
  }
  idle(dt, p) { super.idle(dt, p); const t = this.g.G.time; this.steam.forEach((q, i) => { const k = (t * .35 + i / 3) % 1; q.position.set(-.55 + Math.sin(t + i) * .05, 1.5 + k * .8, 0); q.scale.setScalar((.15 + k * .4) * (k > .8 ? (1 - k) * 5 : 1)); }); for (const c of this.to || []) c.who.tick(dt, p); }
  begin() {
    const g = this.g; this.t = 0; this.lost = 0; this.wait = 0; g.G.bump = 0;
    this.to = TO.map(([model, x, z, tint], i) => { const s = g.openSpot([x, z], 1.8); return { who: new Someone(g, model, s, openWay(g.world, s), tint), x: X.to[i], got: 0 }; });
    const near = g.scooters.near(...this.spot, 14); if (near < 0) g.scooters.bring(this.spare); g.hint(X.how, 11000);
  }
  end() { this.to?.forEach(c => c.who.remove()); this.to = null; }
  get heat() { return AIR + (HOT - AIR) * Math.exp(-this.t / SLOW) - this.lost; }
  left() { return this.to.filter(c => !c.got); }
  next() { const p = this.g.G.pos; return this.left().reduce((a, b) => !a || far(b.who.p, p) < far(a.who.p, p) ? b : a, null); }
  quest() { const c = this.next(); return { say: X.say, more: c ? [`${c.x.who[0]} · ${4 - this.left().length} / 4`, `${c.x.who[1]} · ${4 - this.left().length} / 4`] : null, at: c?.who.p }; }
  dots() { return this.left().map(c => c.who.p); }
  can(p) { const c = this.left().find(c => far(c.who.p, p) < 3.3); return c && { label: X.give, run: () => this.give(c) }; }
  give(c) {
    const h = c.got = Math.max(AIR, this.heat), k = h >= 60 ? 0 : h >= 45 ? 1 : 2, g = this.g; g.sfx('coin'); g.hint([0, 1].map(i => `${c.x.who[i]}, ${Math.round(h)}°C: ${X.said[k][i]}`), 6000); g.objective(); if (this.left().length) return;
    const mean = this.to.reduce((a, b) => a + b.got, 0) / 4, n = stars(mean, 44, 53), best = Math.max(Math.round(mean), g.best(this).heat || 0);
    g.finish({ stars: n, title: X.end, text: [0, 1].map(i => `${X.mean[i]} ${Math.round(mean)}°C. ${X.over[n - 1][i]}`), note: n < 3 ? X.tip : null, keep: { heat: best } });
  }
  tick(dt) {
    const g = this.g; this.t += dt; this.wait -= dt; if (g.G.bump) { if (this.wait <= 0) { this.lost += BUMP; this.wait = 2; g.sfx('bump'); g.hint(X.bump, 3500); } g.G.bump = 0; }
    const h = this.heat; g.gauge(X.bag, `${Math.round(h)}°C`, (h - 30) / (HOT - 30), h > 60 ? '#e5532d' : h > 45 ? '#f0a72c' : '#7fb9d1'); if (Math.floor(this.t * 2) !== this.shown) { this.shown = Math.floor(this.t * 2); g.objective(); }
  }
}
