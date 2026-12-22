// The trip from Radom: five pensioners have strolled off, and the coach leaves in eleven minutes. They follow, but they do not run.
import { Person } from '../actors.js';
import { Challenge, Kit, V, clock, far } from './base.js';
import { TOUR as X } from './text.js';

const WHERE = [['f005', -186, -1350, '#e2cdbb'], ['m002', -285, -1190, '#d8c49a'], ['f001', -262, -1290, '#cdb7a6'], ['m024', -110, -1330, '#c8c0b0'], ['m002', -120, -1210, '#a9b6c4']]; // the mermaid, the town wall, Piwna, Brzozowa, by the cathedral
const TIME = 660, GAP = 1.35, FASTEST = 3, LOSE = 24; // seconds, metres between two people, how fast they walk, and from how far away they lose sight of the player

export class Tour extends Challenge {
  constructor(g) { super(g, 'tour', X, [-150, -1040], 'f001', '#e6c9a0', 2.4); this.solo = true; const u = new Kit().tube(.014, .014, 1.1, '#4a3a2c', 0, 1.75, 0).tube(.02, .55, .3, '#f07a1c', 0, 2.35, 0).mesh(.6); u.position.set(.42, 0, .1); this.giver.q.root.add(u); }
  begin() {
    const g = this.g; this.t = TIME; this.trail = []; this.row = []; this.warn = 0; this.asked = false;
    this.folk = WHERE.map(([m, x, z, tint], i) => { const s = g.openSpot([x, z], 1.4), q = new Person(g.src[m]), p = V(s[0], g.world.height(...s), s[1]); q.root.position.copy(p); q.root.traverse(o => { if (o.isMesh) o.material = [o.material].flat().map(k => { if (k.userData.part !== 'body') return k; const c = k.clone(); c.color.set(tint); (this.dyes ??= []).push(c); return c; }); }); q.root.scale.setScalar([.93, .97, .9, 1, .95][i]); g.world.group.add(q.root); return { i, q, p, v: 0, a: i * 1.3, on: false, name: X.names[i] }; }); g.hint(X.how, 12000);
  }
  end() { this.folk?.forEach(f => { f.q.root.removeFromParent(); f.q.root.traverse(o => { if (o.isSkinnedMesh) o.skeleton.dispose(); }); }); this.dyes?.forEach(d => d.dispose()); this.folk = this.dyes = null; }
  quest() { const n = this.row.length, l5 = this.folk.filter(f => !f.on); return { say: l5.length ? X.say : X.back, more: [0, 1].map(l => l5.length ? `${n} / 5. ${X.gone[l]} ${l5.map(f => f.name[l]).join(', ')}` : X.where[l]), at: l5.length ? l5.reduce((a, b) => far(b.p, this.g.G.pos) < far(a.p, this.g.G.pos) ? b : a).p : this.giver.p }; }
  dots() { return [...this.folk.filter(f => !f.on).map(f => f.p), this.giver.p]; }
  can(p) {
    if (this.g.G.ride) return null; const f = this.folk.find(f => !f.on && far(f.p, p) < 2.6); if (f) return { label: [0, 1].map(l => `${X.call[l]}: ${f.name[l]}`), run: () => this.take(f) };
    return this.row.length && far(this.giver.p, p) < 3.2 ? { label: this.row.length < 5 ? X.part : X.give, run: () => this.done() } : null;
  }
  take(f) { const g = this.g; f.on = true; this.row.push(f); g.sfx('coin'); g.hint(f.met ? X.again : X.met[f.i], 6500); f.met = true; if (this.row.length === 5) g.hint(X.all, 6000); g.objective(); }
  walk(f, x, z, dt, v) { const w = this.g.world, dx = x - f.p.x, dz = z - f.p.z, l = Math.hypot(dx, dz), s = Math.min(v, l / dt); f.v = l > .12 ? s : 0; if (f.v) { f.p.x += dx / l * s * dt; f.p.z += dz / l * s * dt; f.a = Math.atan2(dx, dz); } f.p.y = w.height(f.p.x, f.p.z, f.p.y + .5); }
  tick(dt, p) {
    const g = this.g; this.t -= dt; const T = this.trail, last = T[T.length - 1]; if (!last || far(last, p) > .3) { T.push({ x: p.x, z: p.z }); if (T.length > 260) T.shift(); }
    this.row.forEach((f, k) => { // each walks where the player walked, one behind the other
      let need = GAP * (k + 1), at = T[0], q = p; for (let j = T.length - 1; j >= 0; j--) { const d = far(T[j], q); if (d >= need) { const u = need / d; at = { x: q.x + (T[j].x - q.x) * u, z: q.z + (T[j].z - q.z) * u }; break; } need -= d; q = T[j]; }
      // not in a straight line but along the trail: first to its nearest point, then on from there
      let b = -1, bd = 1e9; for (let j = 0; j < T.length; j++) { const d = far(T[j], f.p); if (d <= bd) { bd = d; b = j; } } const aim = far(at, f.p) < 1.6 ? at : T[Math.min(T.length - 1, b + (bd < 1.2 ? 3 : 0))], gap = far(at, f.p); this.walk(f, aim.x, aim.z, dt, gap > .25 || G(f) ? Math.min(FASTEST, 1.1 + gap * .8) : 0);
      if (far(f.p, p) > LOSE) { f.on = false; f.v = 0; } });
    const gone = this.row.filter(f => !f.on); if (gone.length) { this.row = this.row.filter(f => f.on); g.sfx('bad'); g.hint([0, 1].map(l => `${X.lost[l]} ${gone.map(f => f.name[l]).join(', ')}`), 5000); g.objective(); }
    for (const f of this.folk) { const r = f.q.root, d = far(f.p, p); r.visible = d < 120; if (!r.visible) continue; if (!f.on && d < 7) f.a = Math.atan2(p.x - f.p.x, p.z - f.p.z); r.position.copy(f.p); const a = f.a - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 6); f.q.tick(dt, f.v, !f.on && d < 7 ? 'talk' : ''); }
    const far2 = this.row.length ? Math.max(...this.row.map(f => far(f.p, p))) : 0; if (far2 > 15 && g.G.time > this.warn) { this.warn = g.G.time + 6; g.hint(X.slow, 3000); }
    g.gauge(X.coach, clock(this.t), this.t / TIME, this.t > 90 ? '#7ac74f' : '#e5532d'); if (this.t <= 0) this.done(true);
  }
  done(late) { const k = late ? this.row.filter(f => far(f.p, this.giver.p) < 25).length : this.row.length, n = k === 5 ? 3 : k >= 3 ? 2 : k ? 1 : 0; this.g.finish({ stars: n, title: late ? X.late : X.end, text: [0, 1].map(l => `${X.sum[l].replace('{n}', k)} ${X.over[n][l]}`), note: n < 3 ? X.tip : null, keep: {} }); }
}
const G = f => f.v > 0; // keeps those who are walking from stopping and starting all the time
