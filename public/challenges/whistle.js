// What Mr Walenty lost in the Saxon Garden: a search by ear. The nearer and the straighter ahead a thing is, the louder it whistles.
import { Challenge, far, places, stars, V } from './base.js';
import { WHISTLE as X } from './text.js';

const FAR = 130, GRAB = 2.6; // metres: where the whistling starts, and from where a thing can be picked up

export class Whistle extends Challenge {
  constructor(g) { super(g, 'whistle', X, [-465, -365], 'm024', '#cfd2c4', 3); this.solo = true; }
  begin() { const g = this.g; this.t = 0; this.i = 0; this.miss = 0; this.beep = 0; this.at = places(g.world, this.spot, 28, 105, 3, 55, 1.2).map(([x, z]) => V(x, 0, z)); g.hint(X.how, 12000); }
  quest() { return { say: X.say, more: [0, 1].map(l => `${this.i + 1} / 3: ${X.things[this.i][l]}`) }; }
  can() { return this.g.G.ride ? null : { label: X.look, run: () => this.search() }; }
  search() {
    const g = this.g, d = far(this.at[this.i], g.G.pos); if (d > GRAB) { this.miss++; this.t += 5; g.sfx('bad'); g.hint(X.junk[this.miss % X.junk.length], 3500); return; }
    g.sfx('coin'); g.hint(X.found[this.i], 7000); if (++this.i < 3) return g.objective(); this.i = 2; const n = stars(-this.t, -270, -165);
    g.finish({ stars: n, title: X.end, text: X.over[n - 1], note: n < 3 ? X.tip : null, keep: { time: Math.min(Math.round(this.t), g.best(this).time ?? 1e9) } });
  }
  loud(p) { const q = this.at[this.i], d = far(q, p), a = Math.atan2(q.x - p.x, q.z - p.z) - this.g.G.face; return Math.max(0, 1 - d / FAR) ** 1.4 * (d < 5 ? 1 : .8 + .2 * Math.cos(a)); }
  tick(dt, p) {
    this.t += dt; const g = this.g, k = this.loud(p); this.beep -= dt; if (this.beep <= 0 && k > .03) { this.beep = 1.5 - k * 1.35; g.note(1200 + k * 1500, .07, .25 + k * .5); }
    g.gauge(X.gauge, k > .93 ? g.t(X.here) : `${Math.round(k * 100)}%`, k, k > .8 ? '#e5532d' : k > .5 ? '#f0a72c' : '#7fb9d1');
  }
}
