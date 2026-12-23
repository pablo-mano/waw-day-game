// Postcards from Warsaw: five riddles, a camera, and marks for the picture. The finished postcards can be saved.
import { Challenge, V, far, stars } from './base.js';
import { PHOTOS as X } from './text.js';

// x, z, foot and top above the ground, half the width, the name its map blocks are hidden under
const SIGHTS = [
  [-601, 638, 0, 236, 40, 'palace'], [-1010, 970, 0, 306, 25, 'varso'], [-112, -1085, 0, 23.4, 3, ''], [-40, -1140, 0, 58, 28, 'castle'], [-196, -1364, 0, 5, 2, ''],
];
const WIDE = 62, TELE = 9; // the lens, in degrees
const SHAPE = 1120 / 730; let TOP = .09, HIGH = .67; // the viewfinder, as parts of the window's height, and its proportions; on a phone held upright it has to fit the width, and sits lower

export class Photos extends Challenge {
  constructor(g) { super(g, 'photos', X, [-395, 560], 'm024', '#d8c8b4'); }
  begin() { this.i = 0; this.got = []; this.helped = false; this.cards = []; this.lens(false); this.g.hint(X.how, 12000); }
  end() { this.lens(false); this.cards = null; }
  get sight() { const [x, z, a, b, w, own] = SIGHTS[this.i], y = this.g.world.land(x, z); return { x, z, y0: y + a, y1: y + b, w, own }; }
  quest() { const s = this.helped ? SIGHTS[this.i] : null, n = `${this.i + 1} / ${SIGHTS.length}`; return { say: [0, 1].map(l => `${n}: ${X.riddles[this.i][l]}`), more: this.helped ? X.sights[this.i] : X.keys, at: s && V(s[0], 0, s[1]) }; }
  dots() { return this.helped ? [this.sight] : []; }
  can() { return this.up ? { label: X.shoot, run: () => { this.snap = true; } } : null; }
  lens(on) { const { G, cam } = this.g; if (!on && !this.up) return; this.up = G.lens = on; this.view = WIDE; document.getElementById('lens').classList.toggle('on', on); if (on) this.fit(); else { cam.fov = 58; cam.updateProjectionMatrix(); } this.seen = -1; }
  key(code) {
    if (code === 'KeyC') { if (!this.up && this.g.G.ride) this.g.hint(X.off, 4000); else this.lens(!this.up); return true; }
    if (code === 'KeyF' && this.up) return true; // no riding off with the camera at the eye
    if (code === 'KeyH' && !this.helped) { this.helped = true; this.g.objective(); return true; } return false;
  }
  fit() { // a smaller viewfinder sees as much of the city as a big one, so the whole picture has to be wider
    const c = this.g.cam, a = c.aspect, R = Math.PI / 360; HIGH = Math.min(.67, a * .96 / SHAPE); TOP = a < 1 ? .3 : .09; const e = document.querySelector('#lens i'); e.style.top = TOP * 100 + '%'; e.style.height = HIGH * 100 + '%'; c.fov = Math.atan(Math.tan(this.view * R) * .67 / HIGH) / R; c.updateProjectionMatrix();
  }
  zoom(d) { if (this.up) { this.view = Math.max(TELE, Math.min(WIDE, this.view * Math.exp(d * .0012))); this.fit(); } }

  // how good the picture is: { stars, why }. why says what is wrong with it
  judge() {
    this.fit(); const { cam, world } = this.g, s = this.sight, from = cam.position; cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const P = y => { const v = V(s.x, y, s.z).project(cam); v.x *= cam.aspect / HIGH / SHAPE; v.y = (v.y - (1 - 2 * TOP - HIGH)) / HIGH; return v; }, lo = P(s.y0), hi = P(s.y1); if (V(s.x, s.y1, s.z).applyMatrix4(cam.matrixWorldInverse).z > 0 || Math.abs(hi.x) > 1.05 && Math.abs(lo.x) > 1.05 || lo.y > 1 || hi.y < -1) return { stars: 0, why: 'none' };
    const size = (hi.y - lo.y) / 2, x = (lo.x + hi.x) / 2, cut = Math.max(0, hi.y - 1) / (hi.y - lo.y), foot = Math.max(0, -1 - lo.y) / (hi.y - lo.y);
    let free = 0; for (let k = 1; k <= 6; k++) free += this.sees(from, V(s.x, s.y0 + (s.y1 - s.y0) * (k / 6 - .02), s.z), s) ? 1 / 6 : 0;
    if (size < .14) return { stars: 0, why: 'far' }; if (free < .3) return { stars: 0, why: 'hidden' }; if (cut > .02) return { stars: 0, why: 'cut' };
    const n = size > .5 && Math.abs(x) < .3 && free > .8 && foot < .12 ? 3 : size > .3 && Math.abs(x) < .6 && free > .6 && foot < .35 ? 2 : 1;
    return { stars: n, why: n === 3 ? 'good' : size <= (n === 1 ? .3 : .5) ? 'small' : Math.abs(x) >= (n === 1 ? .6 : .3) ? 'side' : free <= (n === 1 ? .6 : .8) ? 'partly' : 'foot' };
  }
  sees(a, b, s) { // no house and no slope on the line; the sight itself does not count
    const d = a.distanceTo(b), w = this.g.world, end = d - s.w - 1; for (let q = 1.2; q < end; q += q < 60 ? 1 : 2.2) { const k = q / d, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, z = a.z + (b.z - a.z) * k; if (y < w.land(x, z) - .5) return false; const o = w.inside(x, z); if (o && (!s.own || o.hide !== s.own) && y < o.y + o.h) return false; } return true;
  }
  tick(dt) {
    if (!this.up) return; const t = this.g.G.time; if (t - this.seen < .25 && this.seen >= 0) return; this.seen = t; const r = this.judge();
    document.getElementById('lS').textContent = r.stars ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) : ''; document.getElementById('lW').textContent = this.g.t(X.why[r.why]);
  }
  // after the frame is drawn, while the picture is still on the canvas
  drawn(canvas) {
    if (!this.snap) return; this.snap = false; const g = this.g, r = this.judge(); g.sfx('click'); if (!r.stars) { g.sfx('bad'); g.hint(X.why[r.why], 4000); return; }
    const card = this.card(canvas, X.sights[this.i]), n = Math.min(r.stars, this.helped ? 2 : 3), i = this.i, last = i === SIGHTS.length - 1; this.lens(false);
    g.result({ stars: n, title: X.sights[i], text: X.facts[i], note: this.helped && r.stars === 3 ? X.helped : n < 3 ? X.why[r.why] : null, picture: card, more: [[X.save, () => this.save(card, i)]], again: () => this.lens(true), then: () => { this.got[i] = n; if (last) return this.done(); this.i++; this.helped = false; g.objective(); g.sfx('coin'); } });
  }
  card(src, name) { // a white frame, the place and a greeting
    const c = Object.assign(document.createElement('canvas'), { width: 1200, height: 900 }), g = c.getContext('2d'), W = 1120, H = 730, h = src.height * HIGH, w = h * SHAPE;
    g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 1200, 900); g.drawImage(src, (src.width - w) / 2, src.height * TOP, w, h, 40, 40, W, H);
    g.fillStyle = '#d42027'; g.font = '700 italic 54px Barlow, sans-serif'; g.fillText(this.g.t(X.greet), 40, 840); g.textAlign = 'right'; g.fillStyle = '#2b2720'; g.font = '600 32px Barlow, sans-serif'; g.fillText(this.g.t(name), 1160, 826); g.font = '500 20px Barlow, sans-serif'; g.fillStyle = '#6a5f4c'; g.fillText('Waw-Day · © OpenStreetMap contributors', 1160, 860); return c;
  }
  save(card, i) { card.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `waw-day-${i + 1}.jpg`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }, 'image/jpeg', .92); }
  done() { const all = this.got.reduce((a, b) => a + b, 0), n = stars(all, 9, 13); this.g.finish({ stars: n, title: X.end, text: [0, 1].map(l => `${X.sum[l].replace('{n}', all)} ${X.over[n - 1][l]}`), note: n < 3 ? X.tip : null, keep: { sum: Math.max(all, this.g.best(this).sum || 0) } }); }
}
