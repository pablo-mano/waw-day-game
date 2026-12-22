// Grandma's shopping: she dictates the list over the phone once, changes her mind, and Grandpa talks over her. Then ten stands, five right things.
import { Challenge, V, far, openWay, places, shuffle, stand } from './base.js';
import { SOUP as X } from './text.js';

const PRICE = [[18, 21], [6, 8], [24, 9], [4, 5], [3, 4]], COL = ['#8c2f39', '#2d6a63', '#7a4a8c', '#c07a1f', '#2d5fa3'];

export class Soup extends Challenge {
  constructor(g) { super(g, 'soup', X, [-1132, -84], 'f005', '#e3d2c0', 3); this.solo = true; }
  begin() {
    const g = this.g; this.calls = 0; this.want = X.items.map(() => Math.random() < .5 ? 0 : 1); this.has = X.items.map(() => -1); const kinds = shuffle([0, 1, 1, 2, 2]);
    this.lines = [[X.gran, X.hello], ...X.items.map((it, i) => { const a = it[this.want[i]], b = it[1 - this.want[i]], k = kinds[i]; return [X.gran, [0, 1].map(l => X.say3[k][l].replace('{a}', a[l]).replace('{A}', cap(a[l])).replace('{B}', cap(b[l])).replace('{b}', b[l]))]; }), [X.gran, X.bye]];
    const at = this.at ??= places(g.world, this.spot, 9, 80, 10, 13, 2.3), all = shuffle(X.items.flatMap((it, i) => [[i, 0], [i, 1]]));
    this.stands = at.map((s, k) => { const [i, v] = all[k], yaw = openWay(g.world, s), name = X.items[i][v]; return { i, v, p: V(s[0], g.world.height(...s), s[1]), name, yaw, make: stand(g, s, yaw, { col: COL[i], sign: [cap(name[1]), `${PRICE[i][v]}`], who: ['f001', 'm002', 'f005', 'm024'][k % 4], tint: ['#d8c8b8', '#ffdcae', '#c9b7a8'][k % 3] }) }; });
    g.talk(this.lines, this.giver, () => { if (g.active() === this) g.hint(X.how, 12000); });
  }
  end() { this.stands?.forEach(s => s.make.remove()); this.stands = null; }
  get full() { return this.has.every(v => v >= 0); }
  quest() { const n = this.has.filter(v => v >= 0).length, b = this.has.flatMap((v, i) => v < 0 ? [] : [X.items[i][v]]); return { say: this.full ? X.back : X.say, more: [0, 1].map(l => n ? `${n} / 5: ${b.map(x => x[l]).join(', ')}` : X.keys[l]), at: this.full ? this.giver.p : null }; }
  dots() { return [...(this.stands || []).filter(s => this.has[s.i] !== s.v).map(s => s.p), this.giver.p]; }
  key(code) { if (code !== 'KeyH') return false; this.calls++; this.g.talk([[X.gran, X.recall], ...this.lines.slice(1)], this.giver, () => { }); return true; }
  can(p) {
    if (this.full && far(this.giver.p, p) < 3) return { label: X.show, run: () => this.done() };
    const s = this.stands.find(s => far(s.p, p) < 3); return s && this.has[s.i] !== s.v ? { label: [0, 1].map(l => `${X.buy[l]}: ${s.name[l]}`), run: () => { const swap = this.has[s.i] >= 0; this.has[s.i] = s.v; this.g.sfx('coin'); this.g.hint(swap ? X.swap : X.got, 3500); this.g.objective(); } } : null;
  }
  done() {
    const ok = this.has.filter((v, i) => v === this.want[i]).length, n = ok === 5 && !this.calls ? 3 : ok >= 4 && this.calls < 2 ? 2 : 1, bad = this.has.flatMap((v, i) => v === this.want[i] ? [] : [X.items[i][this.want[i]]]);
    this.g.finish({ stars: n, title: X.end, text: [0, 1].map(l => `${X.sum[l].replace('{n}', ok)} ${X.over[n - 1][l]}`), note: bad.length ? [0, 1].map(l => `${X.missed[l]} ${bad.map(b => b[l]).join(', ')}.`) : n < 3 ? X.tip : null, keep: {} });
  }
  tick(dt, p) { for (const s of this.stands) s.make.tick(dt, p); }
}
const cap = s => s[0].toUpperCase() + s.slice(1);
