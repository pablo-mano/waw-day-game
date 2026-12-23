// The race up the Royal Route: Bartek the courier knows every kerb, but he talks too much.
import { makeScooter, Person } from '../actors.js';
import { Challenge, V, drop, far } from './base.js';
import { RACE as X } from './text.js';

const GOAL = [-112, -1072], HEAD = 4, PACE = 6.9; // the finish, seconds of head start for the player, metres a second

export class Race extends Challenge {
  constructor(g) { super(g, 'race', X, [372, 590], 'm002', '#9fc3d8', 3); this.solo = true; this.spare = g.scooters.add(this.spot[0] + Math.sin(this.yaw + .9) * 3.4, this.spot[1] + Math.cos(this.yaw + .9) * 3.4, this.yaw); const s = g.openSpot(GOAL, 2); this.goal = V(s[0], 0, s[1]); }
  begin() {
    const g = this.g, w = g.world; this.t = 0; this.d = 0; this.said = 0; this.quiet = 12; this.path = w.route(...this.spot, this.goal.x, this.goal.z); this.at = [0]; for (let i = 1; i < this.path.length; i++) this.at.push(this.at[i - 1] + Math.hypot(this.path[i][0] - this.path[i - 1][0], this.path[i][1] - this.path[i - 1][1])); this.len = this.at.at(-1);
    this.man = this.giver.q; this.scoot = makeScooter(); g.world.group.add(this.scoot); this.i = 1; this.p = this.giver.p.clone(); this.a = this.giver.q.root.rotation.y; if (g.scooters.near(...this.spot, 14) < 0) g.scooters.bring(this.spare); g.hint(X.how, 9000); this.giver.solid[1] = 0;
  }
  end() { drop(this.scoot); this.scoot = null; const q = this.giver.q.root; q.position.copy(this.giver.p); q.rotation.set(0, this.giver.yaw, 0); this.giver.solid[1] = .55; }
  idle(dt, p) { if (!this.scoot) super.idle(dt, p); }
  quest() { const m = Math.max(0, Math.round((this.len - this.d) / 10) * 10); return { say: X.say, more: [0, 1].map(l => m ? `${X.rival[l]} ${m} m` : X.there[l]), at: this.goal }; }
  dots() { return [this.p]; }
  mine(p) { let b = 0, bd = 1e9; this.path.forEach(([x, z], i) => { const d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; b = i; } }); return Math.min(this.at[b], this.len); } // how far along the player is
  tick(dt, p) {
    const g = this.g, w = g.world; this.t += dt; const lead = this.d - (this.me = this.t % .5 < dt ? this.mine(p) : this.me ?? 0), near = far(this.p, p);
    if (this.t > HEAD && this.d < this.len) {
      this.d = Math.min(this.len, this.d + PACE * (lead > 70 ? .86 : lead < -130 ? 1.6 : lead < -90 ? 1.1 : 1) /* far behind he rides at the higher speed, too */ * Math.min(1, (this.t - HEAD) / 2) * dt); while (this.i < this.at.length - 1 && this.at[this.i] < this.d) this.i++;
      const [ax, az] = this.path[this.i - 1], [bx, bz] = this.path[this.i], k = (this.d - this.at[this.i - 1]) / (this.at[this.i] - this.at[this.i - 1] || 1); this.p.x = ax + (bx - ax) * k; this.p.z = az + (bz - az) * k; this.p.y = w.height(this.p.x, this.p.z, this.p.y + .5);
      const to = Math.atan2(bx - ax, bz - az), d = Math.atan2(Math.sin(to - this.a), Math.cos(to - this.a)); this.a += d * Math.min(1, dt * 5); this.lean = (this.lean || 0) + (-d * .3 - (this.lean || 0)) * Math.min(1, dt * 5); if (this.d >= this.len) { g.sfx('end'); g.hint(X.first, 5000); }
    }
    const r = this.man.root, on = near < 260; r.visible = this.scoot.visible = on; r.position.set(this.p.x, this.p.y + .17, this.p.z); this.scoot.position.copy(this.p); for (const o of [r, this.scoot]) o.rotation.set(0, this.a, this.lean || 0, 'YXZ'); if (on) this.man.tick(dt, 0, 'ride');
    this.quiet -= dt; if (near < 14 && this.quiet <= 0 && this.t > HEAD + 4 && this.d < this.len) { this.quiet = 16; g.hint(X.chat[this.said++ % X.chat.length], 5500); }
    const left = Math.max(0, HEAD - this.t); g.gauge(left ? X.head : X.lead, left ? `${Math.ceil(left)}` : `${lead > 0 ? '−' : '+'}${Math.abs(Math.round(lead))} m`, left ? left / HEAD : .5 - lead / 240, lead > 0 ? '#e5532d' : '#7ac74f'); if (this.t % .5 < dt) g.objective();
    if (far(this.goal, p) < 6) { const gap = (this.len - this.d) / PACE, n = this.d >= this.len ? 1 : gap >= 12 ? 3 : 2, best = Math.min(Math.round(this.t), g.best(this).time ?? 1e9); g.finish({ stars: n, title: n > 1 ? X.won : X.lost, text: [0, 1].map(l => `${X.time[l]} ${Math.floor(this.t / 60)}:${String(Math.floor(this.t % 60)).padStart(2, '0')}. ${X.over[n - 1][l]}`), note: n < 3 ? X.tip : null, keep: { time: best } }); }
  }
}
