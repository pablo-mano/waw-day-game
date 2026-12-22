// Who ate the last doughnut: five suspects, one thief. The thief lies, everybody else tells the truth.
import { Challenge, Kit, Someone, V, far, openWay, places } from './base.js';
import { DONUT as X } from './text.js';

// who did it, and for each suspect whom their words leave as possible; exactly one thief fits each case
export const CASES = [
  { thief: 2, says: [[2, 3, 4], [0, 1, 2, 4], [0, 4], [1, 2], [1, 2, 3, 4]] },
  { thief: 4, says: [[1, 4], [1, 3, 4], [0, 2, 3, 4], [0, 1, 2, 4], [3]] },
  { thief: 0, says: [[1, 2], [0, 2, 3], [0, 1, 2, 4], [0, 4], [0, 1, 2, 3]] },
  { thief: 1, says: [[1, 2, 3], [2], [0, 1], [0, 1, 3, 4], [1, 3]] },
];
const WHO = [['m002', '#a9c0a4'], ['f005', '#d8b7b0'], ['m024', '#e0c98a'], ['m024', '#a7a3b5'], ['f001', '#dcb9d2']];

export class Donut extends Challenge {
  constructor(g) { super(g, 'donut', X, [225, 440], 'f005', '#efe0d0', 2.2); this.solo = true;
    const a = this.yaw, x = this.spot[0] + Math.cos(a) * 1.35 + Math.sin(a) * .2, z = this.spot[1] - Math.sin(a) * 1.35 + Math.cos(a) * .2, m = new Kit().tube(.42, .42, .04, '#f3ece0', 0, .76, 0).tube(.035, .035, .74, '#3a3431', 0, .38, 0).tube(.24, .27, .03, '#3a3431', 0, .02, 0).tube(.17, .11, .025, '#ffffff', 0, .795, 0).tube(.05, .05, .004, '#d98aa0', .03, .81, .02).box(.3, .16, .22, '#e9a7b8', -.12, .86, -.24).mesh(.5); // the empty plate and the box
    m.position.set(x, g.world.height(x, z), z); g.world.group.add(m); g.place.solid.push([V(x, 0, z), .55]);
  }
  begin() {
    const g = this.g; this.n = g.best(this).next || 0; this.case = CASES[this.n % CASES.length]; this.heard = new Set(); this.out = new Set(); this.at ??= places(g.world, this.spot, 11, 75, 5, 20, 1.3);
    this.folk = this.at.map((s, i) => ({ i, who: new Someone(g, WHO[i][0], s, openWay(g.world, s), WHO[i][1]) })); g.hint(X.how, 12000);
  }
  end() { this.folk?.forEach(f => f.who.remove()); this.folk = null; }
  words(i) { return X.cases[this.n % CASES.length][i]; }
  get ready() { return this.heard.size === 5; }
  quest() { return { say: this.ready ? X.point : X.say, more: this.ready ? X.keys : [0, 1].map(l => `${X.count[l]} ${this.heard.size} / 5. ${X.keys[l]}`) }; }
  dots() { return this.folk.filter(f => this.ready ? !this.out.has(f.i) : !this.heard.has(f.i)).map(f => f.who.p); }
  key(code) { if (code !== 'KeyL') return false; this.list(); return true; }
  list() { this.g.paper([X.book, [0, 1].map(l => X.rule[l] + '\n\n' + (this.heard.size ? [...this.heard].sort().map(i => `${X.names[i][l]}: ${this.words(i)[l]}${this.out.has(i) ? ` (${X.clean[l]})` : ''}`).join('\n\n') : X.empty[l]))], () => { }); }
  can(p) {
    const f = this.folk.find(f => far(f.who.p, p) < 2.8); if (!f || this.out.has(f.i)) return null; const g = this.g, name = X.names[f.i];
    if (!this.heard.has(f.i)) return { label: [0, 1].map(l => `${X.ask[l]}: ${name[l]}`), run: () => g.talk([[name, X.alibi[f.i]], [name, this.words(f.i)]], f.who, () => { this.heard.add(f.i); g.objective(); if (this.ready) { g.sfx('coin'); g.hint(X.all, 9000); } }) };
    return this.ready ? { label: [0, 1].map(l => `${X.accuse[l]}: ${name[l]}`), run: () => this.accuse(f) } : null;
  }
  accuse(f) {
    const g = this.g, name = X.names[f.i]; if (f.i !== this.case.thief) { this.out.add(f.i); g.sfx('bad'); if (this.out.size < 3) { g.talk([[name, X.no[f.i]]], f.who, () => { }); g.objective(); return; } return this.over(1, true); }
    g.talk([[name, X.yes[f.i]]], f.who, () => { if (g.active() === this) this.over(Math.max(1, 3 - this.out.size)); });
  }
  over(n, cold) { this.g.finish({ stars: cold ? 0 : n, title: cold ? X.cold : X.end, text: cold ? X.overCold : X.over[n - 1], note: cold || n < 3 ? X.tip : X.more, keep: { next: (this.n + 1) % CASES.length } }); }
  tick(dt, p) { for (const f of this.folk) f.who.tick(dt, p); }
}
