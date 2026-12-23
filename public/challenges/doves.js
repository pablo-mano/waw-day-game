// The pigeons in front of the Opera: Madame Jadwiga sings only while there are at most two of them in her circle.
import * as THREE from '../lib/three.module.min.js';
import { Challenge, Kit, V, clock, far, stars } from './base.js';
import { DOVES as X } from './text.js';

const N = 14, R = 8, MAY = 2, ARIA = 30, LIMIT = 180; // pigeons, metres, pigeons she puts up with, seconds of singing, seconds until she goes home
const TUNE = [392, 523, 659, 587, 523, 659, 784, 698, 659, 587, 523, 494, 587, 523];

export function dove(fly) { const k = new Kit().ball(.085, .08, .15, '#7d8590', 0, .13, 0, -.2).ball(.05, .05, .055, '#4f6a63', 0, .235, .1).ball(.035, .035, .04, '#5d6671', 0, .275, .125).box(.012, .012, .035, '#d9a441', 0, .27, .175).box(.07, .015, .14, '#5a616b', 0, .1, -.19, .15); for (const s of [-1, 1]) { if (fly) k.box(.3, .012, .13, '#9aa2ad', s * .2, .17, 0, 0, 0, s * .25).box(.1, .013, .11, '#4a5058', s * .37, .215, -.01, 0, 0, s * .25); else k.ball(.02, .055, .13, '#969eaa', s * .08, .14, -.03, -.2); k.box(.01, .07, .01, '#c9635a', s * .03, .035, .01); } return k.geometry(); }

export class Doves extends Challenge {
  constructor(g) {
    super(g, 'doves', X, [-203, -765], 'f005', '#b86a7a', 5); this.solo = true; this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }); this.geo = [dove(false), dove(true)]; const c = this.c = this.giver.p, w = g.world;
    this.birds = Array.from({ length: N }, (_, i) => { const a = i / N * 6.28, r = 2 + (i % 4) * 1.5, m = new THREE.Mesh(this.geo[0], this.mat); m.castShadow = true; m.scale.setScalar(1.35); g.world.group.add(m); return { i, m, x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, a, h: 0, wait: i * .3 }; });
    const pts = [], idx = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; for (const r of [R - .09, R + .09]) { const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; pts.push(x, w.height(x, z) + .1, z); } if (i < 72) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); }
    const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); f.setIndex(idx); this.ring = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.ring.visible = false; w.group.add(this.ring);
  }
  begin() { this.t = 0; this.sung = 0; this.note = 0; this.next = 0; this.was = false; this.ring.visible = true; for (const b of this.birds) { const a = Math.random() * 6.28, r = 1.5 + Math.random() * 5; b.x = this.c.x + Math.cos(a) * r; b.z = this.c.z + Math.sin(a) * r; b.to = null; b.h = 0; b.up = false; } this.g.hint(X.how, 11000); }
  end() { this.ring.visible = false; }
  get inside() { return this.birds.filter(b => !b.up && Math.hypot(b.x - this.c.x, b.z - this.c.z) < R).length; }
  quest() { return { say: X.say, more: [0, 1].map(l => `${X.count[l]} ${this.n ?? N}. ${X.may[l]}`) }; }
  key(code) { return code === 'KeyF'; }
  idle(dt, p) { super.idle(dt, p); if (far(this.c, p) < 130) this.flock(dt, p); else for (const b of this.birds) b.m.visible = false; }
  flock(dt, p) {
    const w = this.g.world, v = this.g.G.v, t = this.g.G.time, on = this.g.active() === this;
    for (const b of this.birds) {
      const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz), run = v > 3 && d < 4.4; b.wait -= dt;
      if (!b.up && (run || d < 1.3)) { // up and away, to a free place behind it
        const a0 = Math.atan2(dz, dx); for (const s of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const a = a0 + s + (Math.random() - .5) * .5, r = 6.5 + Math.random() * 3.5, x = b.x + Math.cos(a) * r, z = b.z + Math.sin(a) * r; if (w.inside(x, z) || Math.hypot(x - this.c.x, z - this.c.z) > 24) continue; b.from = [b.x, b.z]; b.to = [x, z]; b.up = true; b.k = 0; b.len = r; break; }
        if (on && t > (this.flap || 0)) { this.flap = t + .4; this.g.sfx('flap'); }
      }
      if (b.up) { b.k = Math.min(1, b.k + dt * 6.5 / b.len); const e = b.k; b.x = b.from[0] + (b.to[0] - b.from[0]) * e; b.z = b.from[1] + (b.to[1] - b.from[1]) * e; b.h = Math.sin(e * Math.PI) * 2.1; b.a = Math.atan2(b.to[0] - b.from[0], b.to[1] - b.from[1]); if (e >= 1) { b.up = false; b.h = 0; b.to = null; b.wait = .2 + Math.random() * .8; } }
      else if (b.to) { const x = b.to[0] - b.x, z = b.to[1] - b.z, l = Math.hypot(x, z), s = d < 3.6 ? 1.8 : 1.5; if (l < .15) { b.to = null; b.wait = .5 + Math.random() * 2; } else { b.x += x / l * s * dt; b.z += z / l * s * dt; b.a = Math.atan2(x, z); } }
      else if (d < 3.6) { const l = d || 1; b.to = [b.x + dx / l * 2.4, b.z + dz / l * 2.4]; if (w.inside(...b.to)) b.to = null; }
      else if (b.wait <= 0) { const a = Math.random() * 6.28, r = 1.4 + Math.random() * 4.6; b.to = [this.c.x + Math.cos(a) * r, this.c.z + Math.sin(a) * r]; } // back to the crumbs
      const m = b.m, a = b.a - m.rotation.y; m.visible = true; m.geometry = this.geo[b.up ? 1 : 0]; m.position.set(b.x, w.height(b.x, b.z) + b.h, b.z); m.rotation.set(!b.up && !b.to ? Math.max(0, Math.sin(t * 5 + b.i * 2)) * .5 : 0, m.rotation.y + Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9), b.up ? Math.sin(t * 30 + b.i) * .35 : 0);
    }
  }
  tick(dt) {
    const g = this.g; this.t += dt; const n = this.inside, ok = n <= MAY; if (n !== this.n) { this.n = n; g.objective(); }
    if (ok) { this.sung += dt; if ((this.next -= dt) <= 0) { this.next = .5; g.note(TUNE[this.note++ % TUNE.length], .55, .5, 'sine'); } } else this.next = 0; if (ok !== this.was) { this.was = ok; this.ring.material.color.set(ok ? '#ffd34d' : '#fff4d8'); if (!ok && this.sung > 1 && this.t > (this.nag || 0)) { this.nag = this.t + 9; g.hint(X.stop, 3000); } }
    g.gauge(ok ? X.sings : X.waits, clock(LIMIT - this.t), this.sung / ARIA, ok ? '#ffd34d' : '#8d9499');
    if (this.sung >= ARIA) { const s = stars(-this.t, -110, -70); g.finish({ stars: s, title: X.end, text: X.over[s - 1], note: s < 3 ? X.tip : null, keep: { time: Math.min(Math.round(this.t), g.best(this).time ?? 1e9) } }); } else if (this.t >= LIMIT) g.finish({ stars: 0, title: X.late, text: X.overLate, note: X.tip, keep: {} });
  }
}
