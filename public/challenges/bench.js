// The bench that forgot its tunes: it plays a phrase, the player plays it back on the keys 1 to 6.
import * as THREE from '../lib/three.module.min.js';
import { Challenge, Kit, V, far, stars } from './base.js';
import { BENCH as X } from './text.js';

const HZ = [261.6, 293.7, 329.6, 349.2, 392, 440], COL = ['#e5532d', '#f0a72c', '#ffd34d', '#7ac74f', '#4aa8d8', '#a77bd8']; // do re mi fa sol la
// three tunes that everybody in Poland knows, in phrases
const TUNES = [[[5, 3, 3], [4, 2, 2], [1, 3, 5]], [[1, 2, 3, 1], [3, 4, 5], [1, 2, 3, 1, 3, 4, 5]], [[5, 3, 5, 3], [5, 6, 5, 4, 3, 4], [5, 3, 5, 3, 5, 6, 5, 4, 3, 4]]];

export class Bench extends Challenge {
  constructor(g) {
    super(g, 'bench', X, [89, -323], 'f001', '#c9b4c6', 2.6); this.solo = true; const a = this.yaw, x = this.spot[0] + Math.cos(a) * 1.9, z = this.spot[1] - Math.sin(a) * 1.9;
    const m = new Kit().box(1.9, .12, .55, '#23252a', 0, .5, 0).box(.16, .5, .5, '#1a1b1f', -.78, .25, 0).box(.16, .5, .5, '#1a1b1f', .78, .25, 0).tube(.05, .05, .02, '#c9a24a', .7, .57, 0).box(.7, .012, .09, '#d8d2c0', -.2, .566, .12).mesh(.25); m.position.set(x, g.world.height(x, z), z); m.rotation.y = a; g.world.group.add(m); this.bench = V(x, 0, z); g.place.solid.push([this.bench, .8]);
    this.notes = [0, 1, 2, 3].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, map: this.tex ??= g.canvasTex(64, 64, c => { c.fillStyle = '#fff'; c.font = '56px serif'; c.textAlign = 'center'; c.fillText('♪', 32, 52); }) })); s.visible = false; s.position.set(x, 0, z); g.world.group.add(s); return s; }); this.fly = [];
  }
  begin() { Object.assign(this, { tune: 0, part: 0, slips: 0, got: 0, mode: 'rest', wait: 1.2, i: 0, lit: -1, fade: 0, away: false }); this.g.hint(X.how, 11000); this.pads(); }
  end() { this.g.pads(null); this.notes.forEach(n => n.visible = false); this.fly.length = 0; }
  get phrase() { return TUNES[this.tune][this.part]; }
  quest() { return { say: this.mode === 'play' ? X.yours : X.listen, more: [0, 1].map(l => `${X.tunes[this.tune][l]} · ${X.part[l]} ${this.part + 1} / 3`), at: this.away ? this.bench : null }; }
  pads() { this.g.pads(X.notes.map((n, i) => ({ key: i + 1, name: n, col: COL[i], on: this.lit === i })), this.mode === 'play' ? this.phrase.map((_, i) => i < this.got) : []); }
  sound(i, len = .42) { this.g.note(HZ[i], len, .8, 'triangle'); this.lit = i; this.fade = len * .8; const s = this.notes[this.k = ((this.k ?? 0) + 1) % 4]; s.material.color.set(COL[i]); s.visible = true; this.fly[this.k] = 0; this.pads(); }
  key(code) {
    if (code === 'KeyF') return true; const m = /^(?:Digit|Numpad)([1-6])$/.exec(code); if (!m) { if (code !== 'KeyR' || this.mode !== 'play') return false; this.replay(); return true; }
    if (this.mode !== 'play' || this.away) return true; const i = m[1] - 1; this.sound(i); if (i + 1 !== this.phrase[this.got]) { this.slips++; this.g.sfx('bad'); this.g.hint(X.slip, 3000); this.replay(1.3); return true; }
    if (++this.got < this.phrase.length) { this.pads(); return true; } this.mode = 'rest'; this.wait = 1.1; this.i = 0; this.got = 0;
    if (++this.part > 2) { this.part = 0; this.wait = 2.2; if (++this.tune > 2) { this.tune = 2; this.part = 2; this.mode = 'over'; this.wait = 1.2; } else { this.g.sfx('coin'); this.g.hint(X.next[this.tune - 1], 6000); } } this.g.objective(); this.pads(); return true;
  }
  replay(w = .4) { this.mode = 'rest'; this.wait = w; this.i = 0; this.got = 0; this.g.objective(); }
  tick(dt, p) {
    const out = far(this.bench, p) > 7; if (out !== this.away) { this.away = out; this.g.objective(); if (!out && this.mode === 'play') this.replay(); if (out) this.g.hint(X.away, 4000); }
    this.fly.forEach((t, i) => { if (t === undefined) return; t = this.fly[i] = t + dt; const s = this.notes[i]; s.visible = t < 1.6; s.position.set(this.bench.x + Math.sin(t * 3 + i) * .2, this.giver.p.y + .9 + t * .9, this.bench.z + Math.cos(t * 2 + i) * .2); s.scale.setScalar(.32); s.material.opacity = 1 - t / 1.6; });
    if (this.fade > 0 && (this.fade -= dt) <= 0) { this.lit = -1; this.pads(); } if (this.away || this.mode === 'play' || (this.wait -= dt) > 0) return; if (this.mode === 'over') return this.done();
    if (this.i < this.phrase.length) { this.sound(this.phrase[this.i++] - 1); this.wait = .52; } else { this.mode = 'play'; this.got = 0; this.g.objective(); this.pads(); }
  }
  done() { const n = stars(-this.slips, -4, -1); this.g.finish({ stars: n, title: X.end, text: X.over[n - 1], note: n < 3 ? X.tip : null, keep: { slips: Math.min(this.slips, this.g.best(this).slips ?? 99) } }); }
}
