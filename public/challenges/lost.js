// Mr Ignacy's lost things: riddles about metro stations, and a lost property box at every entrance.
import { Challenge, Kit, V, drop, far, shuffle } from './base.js';
import { LOST as X } from './text.js';

export class Lost extends Challenge { // the only challenge in which the metro runs
  constructor(g) { super(g, 'lost', X, [-452, 262], 'm024', '#aebccf', 2.6); }
  begin() {
    const g = this.g, w = g.world; this.todo = shuffle(Object.keys(X.riddles)).slice(0, 4); this.i = 0; this.miss = 0; this.told = false; this.tried = new Set();
    this.boxes = Object.values(g.metro.at).map(s => { const a = s.yaw, b = [2.7, -2.7, 3.4, -3.4].map(k => [s.p.x + Math.cos(a) * k, s.p.z - Math.sin(a) * k]).find(([x, z]) => !w.inside(x, z) && !w.inside(x + .6, z + .6) && !w.inside(x - .6, z - .6)) || [s.p.x + Math.sin(a) * 1.6, s.p.z + Math.cos(a) * 1.6]; const m = new Kit().box(.8, .9, .55, '#d42027', 0, .55, 0).box(.86, .1, .61, '#8d1318', 0, 1.04, 0).box(.5, .06, .02, '#16181c', 0, .82, .285).box(.56, .2, .02, '#fbf6e6', 0, .5, .285).box(.1, .1, .45, '#2b2f33', -.3, .05, 0).box(.1, .1, .45, '#2b2f33', .3, .05, 0).mesh(.45); m.position.set(b[0], w.height(...b), b[1]); m.rotation.y = a; w.group.add(m); return { id: s.id, name: s.name, p: V(b[0], 0, b[1]), m }; });
    g.hint(X.how, 13000);
  }
  end() { this.boxes?.forEach(b => drop(b.m)); this.boxes = null; }
  get goal() { return this.i > 3 ? null : this.todo[this.i]; }
  quest() { if (!this.goal) return { say: X.back, more: X.where, at: this.giver.p }; return { say: [0, 1].map(l => `${this.i + 1} / 4: ${X.riddles[this.goal][l]}`), more: this.told ? [0, 1].map(() => this.g.metro.at[this.goal].name) : X.keys, at: this.told ? this.boxes.find(b => b.id === this.goal).p : null }; }
  dots() { return this.goal ? this.boxes.filter(b => !this.tried.has(b.id)).map(b => b.p) : [this.giver.p]; }
  key(code) { if (code !== 'KeyH' || !this.goal || this.told) return false; this.told = true; this.miss += 2; this.g.objective(); return true; }
  can(p) {
    if (!this.goal) return far(this.giver.p, p) < 3 ? { label: X.give, run: () => this.done() } : null;
    const b = this.boxes.find(b => far(b.p, p) < 1.9); return b && !this.tried.has(b.id) ? { label: X.open, run: () => this.open(b) } : null;
  }
  open(b) {
    const g = this.g; if (b.id !== this.goal) { this.miss++; this.tried.add(b.id); g.sfx('bad'); g.hint([0, 1].map(l => `${b.name}: ${X.wrong[this.miss % X.wrong.length][l]}`), 5000); return; }
    g.sfx('coin'); g.hint(X.found[this.i], 7000); this.i++; this.told = false; this.tried.clear(); g.objective();
  }
  done() { const n = this.miss < 1 ? 3 : this.miss < 4 ? 2 : 1; this.g.finish({ stars: n, title: X.end, text: X.over[n - 1], note: n < 3 ? X.tip : null, keep: { miss: Math.min(this.miss, this.g.best(this).miss ?? 99) } }); }
}
