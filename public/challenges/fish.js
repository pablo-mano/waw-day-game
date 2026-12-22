// The catfish they call the President: strike when the float goes under, then reel in while he rests and give line when he pulls.
import * as THREE from '../lib/three.module.min.js';
import { Challenge, Kit, V, drop, far } from './base.js';
import { FISH as X } from './text.js';

const CATCH = [{ far: 9, pull: .35, rest: 2.6 }, { far: 11, pull: .75, rest: 1.9 }, { far: 15, pull: 1.15, rest: 1.6 }]; // the boot, the bream, the President: metres of line, how hard it pulls, how long it rests

export class Fish extends Challenge {
  constructor(g) {
    super(g, 'fish', X, [1040, -505], 'm024', '#a9b59a', 2.4); this.solo = true; const w = g.world, [x, z] = this.spot; let best = null; // the nearest water
    for (let a = 0; a < 6.28; a += .13) for (let d = 3; d < 60; d += 1) if (w.land(x + Math.sin(a) * d, z + Math.cos(a) * d) < -.4) { if (!best || d < best.d) best = { a, d }; break; } best ??= { a: this.yaw, d: 20 }; this.sea = best; const s = Math.max(2.6, best.d - 5); this.pier = V(x + Math.sin(best.a) * s, 0, z + Math.cos(best.a) * s); w.collide(this.pier, .6); Object.assign(this.giver.p, { x: this.pier.x + Math.cos(best.a) * 1.9, z: this.pier.z - Math.sin(best.a) * 1.9 }); w.collide(this.giver.p, .5); this.giver.p.y = w.height(this.giver.p.x, this.giver.p.z); this.giver.q.root.position.copy(this.giver.p); this.giver.yaw = best.a; this.look = best.a; this.front = this.pier.clone().add(V(-Math.sin(best.a) * 1.2, 0, -Math.cos(best.a) * 1.2));
  }
  begin() {
    const g = this.g; Object.assign(this, { i: 0, lost: 0, mode: 'idle', T: 0, D: 0, dip: 0 }); this.rod = new Kit().tube(.007, .016, 2.7, '#6b4526', 0, 1.35, 0).tube(.05, .05, .05, '#2b2f33', 0, .35, .04, 0, 0, Math.PI / 2).mesh(.5); this.rod.position.set(-.3, .95, .3); this.rod.rotation.x = .85; g.me.root.add(this.rod);
    this.float = new Kit().ball(.09, .1, .09, '#fbf6e6', 0, 0, 0).ball(.092, .07, .092, '#d42027', 0, .05, 0).tube(.012, .012, .2, '#d42027', 0, .18, 0).mesh(.4); this.float.visible = false; g.world.group.add(this.float); this.line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(27), 3)), new THREE.LineBasicMaterial({ color: '#f4f1e6', transparent: true, opacity: .8 })); this.line.frustumCulled = false; this.line.visible = false; g.world.group.add(this.line);
    this.prize = new Kit().ball(.16, .13, .55, '#4d544a', 0, 0, 0).ball(.19, .1, .2, '#565d50', 0, 0, .42).box(.02, .16, .3, '#3d443b', 0, .06, -.62).tube(.006, .012, .4, '#2f342c', .12, 0, .72, 1.3, .5).tube(.006, .012, .4, '#2f342c', -.12, 0, .72, 1.3, -.5).mesh(.3); this.prize.visible = false; this.prize.scale.setScalar(2.3); g.world.group.add(this.prize); g.hint(X.how, 13000);
  }
  end() { [this.rod, this.float, this.line, this.prize].forEach(drop); this.rod = this.float = this.line = this.prize = null; }
  get here() { return far(this.pier, this.g.G.pos) < 6; }
  quest() { return { say: this.mode === 'reel' ? X.reel : this.mode === 'wait' ? X.wait : X.say, more: this.mode === 'reel' ? X.keysR : [0, 1].map(l => `${this.i + 1} / 3: ${X.prey[this.i][l]}`), at: this.here ? null : this.pier }; }
  dots() { return [this.pier]; }
  can() { return this.here && this.mode === 'idle' && !this.g.G.ride ? { label: X.cast, run: () => this.throw() } : null; }
  key(code) {
    if (code === 'KeyF') return this.mode !== 'idle'; if (code !== 'KeyE') return false; if (this.mode === 'reel') return true; if (this.mode !== 'wait') return false;
    if (this.bite > 0) { this.mode = 'reel'; this.T = .35; this.slack = 0; this.D = CATCH[this.i].far; this.surge = false; this.turn = .8; this.g.sfx('coin'); this.g.hint(X.hooked[this.i], 5000); this.g.objective(); } else this.fail(X.early); return true;
  }
  throw() { const G = this.g.G, a = this.sea.a; this.mode = 'wait'; this.bite = 0; this.wait = 2.5 + Math.random() * 3; this.fakes = 1 + Math.floor(Math.random() * 3); this.dip = 0; G.face = G.yaw = a; const d = CATCH[this.i].far; this.at = V(this.pier.x + Math.sin(a) * (d + 1), -1, this.pier.z + Math.cos(a) * (d + 1)); this.g.sfx('splash'); this.g.objective(); }
  fail(why) { this.lost++; this.mode = 'idle'; this.g.sfx('bad'); this.g.hint(why, 4500); this.g.objective(); this.g.gauge(null); }
  tick(dt, p) {
    const g = this.g, t = g.G.time, F = this.float; if (this.mode !== 'idle' && !this.here) this.fail(X.left); const on = this.mode === 'wait' || this.mode === 'reel'; F.visible = this.line.visible = on;
    if (this.show > 0) { this.show -= dt; this.prize.visible = true; const k = 1 - this.show / 2.6; this.prize.position.set(this.pier.x + Math.sin(this.sea.a) * (3.5 + k * 3) + Math.cos(this.sea.a) * 1.5, -.7 + Math.sin(k * Math.PI) * 2.6, this.pier.z + Math.cos(this.sea.a) * (3.5 + k * 3) - Math.sin(this.sea.a) * 1.5); this.prize.rotation.set(k * 2.4 - 1.1, this.sea.a, 0, 'YXZ'); if (this.show <= 0) { this.prize.visible = false; return this.done(); } }
    if (!on) return; const c = CATCH[this.i], a = this.sea.a;
    if (this.mode === 'wait') {
      if (this.bite > 0) { if ((this.bite -= dt) <= 0) return this.fail(X.late1); } else if ((this.wait -= dt) <= 0) { if (this.fakes-- > 0) { this.dip = .35; this.wait = 1.6 + Math.random() * 2.4; g.note(520, .05, .25); } else { this.bite = 1.15; g.sfx('splash'); } }
      this.dip = Math.max(0, this.dip - dt); g.gauge(X.float, g.t(this.bite > 0 ? X.now : this.dip ? X.nibble : X.still), this.bite > 0 ? 1 : this.dip ? .3 : 0, this.bite > 0 ? '#e5532d' : '#7fb9d1');
    } else {
      if ((this.turn -= dt) <= 0) { this.surge = !this.surge; this.turn = this.surge ? .9 + Math.random() * 1.1 : c.rest * (.7 + Math.random() * .6); if (this.surge) g.sfx('splash'); }
      const hold = g.keys.has('KeyE'), s = this.surge ? c.pull : 0; this.T += (hold ? .3 + s * .38 : -.42 + s * .12) * dt; this.D += (hold ? -(2.1 - s * .9) : s * .55) * dt; this.D = Math.min(this.D, c.far + 5); this.slack = this.T <= .02 ? this.slack + dt : 0; this.T = Math.max(0, this.T); if (hold && t > (this.click || 0)) { this.click = t + .13; g.note(1700, .02, .12); }
      this.at.set(this.pier.x + Math.sin(a) * (this.D + 1) + Math.cos(a) * Math.sin(t * 1.3) * (this.surge ? 1.6 : .5), -1, this.pier.z + Math.cos(a) * (this.D + 1) - Math.sin(a) * Math.sin(t * 1.3) * (this.surge ? 1.6 : .5));
      g.gauge(this.surge ? X.pulls : X.rests, `${this.D.toFixed(0)} m`, this.T, this.T > .75 ? '#e5532d' : this.T > .5 ? '#f0a72c' : '#7ac74f'); if (this.T >= 1) return this.fail(X.snap); if (this.slack > 2.6) return this.fail(X.slip);
      if (this.D <= .5) { g.gauge(null); this.mode = 'idle'; g.sfx('coin'); g.hint(X.got[this.i], 7000); if (this.i === 2) { this.mode = 'end'; this.show = 2.6; } else this.i++; g.objective(); return; }
    }
    const y = -.2 + (this.bite > 0 ? -.13 : this.dip ? -.05 : .02) + Math.sin(t * 2.2) * .02; F.position.set(this.at.x, y, this.at.z); F.rotation.z = Math.sin(t * 1.7) * .15; const tip = this.rod.localToWorld(V(0, 2.7, 0)), q = this.line.geometry.attributes.position; for (let i = 0; i < 9; i++) { const k = i / 8; q.setXYZ(i, tip.x + (F.position.x - tip.x) * k, tip.y + (y - tip.y) * k - Math.sin(k * Math.PI) * (this.mode === 'reel' ? .08 : .5), tip.z + (F.position.z - tip.z) * k); } q.needsUpdate = true; this.rod.rotation.x = .85 - (this.mode === 'reel' ? this.T * .4 : 0);
  }
  done() { const n = this.lost < 2 ? 3 : this.lost < 5 ? 2 : 1; this.g.finish({ stars: n, title: X.end, text: X.over[n - 1], note: n < 3 ? X.tip : null, keep: { lost: Math.min(this.lost, this.g.best(this).lost ?? 99) } }); }
}
