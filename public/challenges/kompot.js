// Six glasses of kompot on one tray, from the New Town to the brass band: the tray tilts, Q and E hold it level.
import { Challenge, Kit, Someone, drop, far, openWay, stars } from './base.js';
import { KOMPOT as X } from './text.js';
import * as THREE from '../lib/three.module.min.js';

const ALL = 6, WAY = 160, PUSH = 3.4; // glasses, metres to carry them, how hard a key pushes

export class Kompot extends Challenge {
  constructor(g) { super(g, 'kompot', X, [-458, -1561], 'f005', '#e8d3d6', 2.2); this.solo = true; }
  begin() {
    const g = this.g, w = g.world; if (!this.end3) { const r = w.route(...this.spot, -120, -1097); let d = 0, i = 1; for (; i < r.length - 1 && d < WAY; i++) d += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); this.end3 = g.openSpot(r[i], 1.8); }
    this.man = new Someone(g, 'm002', this.end3, openWay(w, this.end3), '#8fa3c4'); const horn = new Kit().tube(.02, .02, .5, '#e0b03a', 0, 0, 0, Math.PI / 2).tube(.09, .02, .14, '#e0b03a', 0, 0, .3, Math.PI / 2).box(.03, .12, .14, '#c9962f', 0, -.05, 0).mesh(.3); horn.position.set(-.27, .95, .16); horn.rotation.x = .9; this.man.q.root.add(horn); this.horn = horn;
    this.tray = new THREE.Group(); this.tray.add(new Kit().tube(.27, .25, .025, '#b9bec2', 0, 0, 0).mesh(.35)); this.cups = Array.from({ length: ALL }, (_, i) => { const a = i / ALL * 6.28, m = new Kit().tube(.034, .028, .1, '#c8324a', Math.cos(a) * .17, .065, Math.sin(a) * .17).tube(.037, .03, .02, '#f3e4e4', Math.cos(a) * .17, .122, Math.sin(a) * .17).mesh(.15); this.tray.add(m); return m; }); this.tray.position.set(-.1, 1.14, .5); g.me.root.add(this.tray);
    Object.assign(this, { left: ALL, b: 0, vb: 0, calm: 2.5, t: 0 }); g.G.hands = 'carry'; g.hint(X.how, 12000);
  }
  end() { this.man?.remove(); drop(this.horn); drop(this.tray); this.man = this.tray = null; this.g.G.hands = ''; }
  quest() { return { say: X.say, more: [0, 1].map(l => `${X.glasses[l]} ${this.left} / ${ALL}. ${X.keys[l]}`), at: this.man?.p }; }
  dots() { return this.man ? [this.man.p] : []; }
  key(code) { return ['KeyQ', 'KeyE', 'KeyF', 'Space'].includes(code); }
  tick(dt, p) {
    const g = this.g, G = g.G, k = g.keys, go = Math.min(1, G.v / 1.5); this.t += dt; this.calm -= dt; this.man.tick(dt, p); G.hands = 'carry';
    const push = (k.has('KeyE') ? 1 : 0) - (k.has('KeyQ') ? 1 : 0), t = this.t, wob = (Math.sin(t * .83) + Math.sin(t * 1.37 + 1) * .8 + Math.sin(t * 2.9 + 2) * .4) * (.2 + go * .75); this.vb += (this.b * 1.1 + wob - (G.turn || 0) * go * 1.5 + push * PUSH + (G.vy > .5 ? 6 : 0)) * dt * (this.calm > 0 ? .25 : 1); this.vb *= Math.exp(-1.2 * dt); this.b += this.vb * dt;
    this.tray.rotation.z = -this.b * .55; const a = Math.abs(this.b); g.gauge(this.b < -.25 ? X.lefts : this.b > .25 ? X.rights : X.level, `${this.left} / ${ALL}`, .5 + this.b / 2, a > .7 ? '#e5532d' : a > .4 ? '#f0a72c' : '#7ac74f');
    if (a >= 1) { this.left--; this.cups[this.left].visible = false; this.b = this.vb = 0; this.calm = 2; g.sfx('smash'); g.objective(); if (!this.left) return g.finish({ stars: 0, title: X.late, text: X.overLate, note: X.tip, keep: {} }); g.hint(X.oops[(ALL - this.left) % X.oops.length], 3500); }
    if (far(this.man.p, p) < 2.6) { const n = stars(this.left, 3, 5); g.finish({ stars: n, title: X.end, text: [0, 1].map(l => `${X.sum[l].replace('{n}', this.left)} ${X.over[n - 1][l]}`), note: n < 3 ? X.tip : null, keep: { left: Math.max(this.left, g.best(this).left || 0) } }); }
  }
}
