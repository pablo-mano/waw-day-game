// The sounds of the city, all made in code: steps, birds, wind, the river, cars, trams, the scooter, the metro, doors and paper.
import { NIGHT } from './light.js';
const near = (d, r) => 1 / (1 + (d / r) ** 2), cap = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
const CARS = 3, HEAR = 60; // how many cars are heard at once, and from how far
const LOUD = 1.6; // all sounds in this file together

export class Sounds {
  // organ: holds the audio context and whether sound is on; world: the city
  constructor(organ, world) { this.o = organ; this.w = world; this.at = 0; this.bird = 1; this.coo = 5; this.bell = 25; this.key = 1; this.air = { trees: 0, river: 1e9, road: 1e9 }; document.addEventListener('visibilitychange', () => { if (document.hidden) this.hush(); }); }
  get live() { return !!this.c && this.o.on; }

  // ---------- the parts sounds are made of ----------
  build() {
    const c = this.c = this.o.c; this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(c.destination);
    const n = c.sampleRate * 4, soft = Math.round(c.sampleRate * .05), b = this.noise = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), raw = Float32Array.from({ length: n + soft }, () => Math.random() * 2 - 1);
    for (let i = 0; i < n; i++) { const k = i < soft ? i / soft : 1; d[i] = raw[i] * Math.sqrt(k) + (k < 1 ? raw[n + i] * Math.sqrt(1 - k) : 0); } // the end runs into the start without a click
    this.city = this.rush('lowpass', 210, .5); this.wind = this.rush('bandpass', 900, .5); this.rain = this.rush('highpass', 2400, .4); this.drip = this.rush('bandpass', 1100, .7); this.river = this.rush('bandpass', 480, .6);
    this.cars = Array.from({ length: CARS }, () => ({ tyre: this.rush('bandpass', 700, .6), motor: this.hum('sawtooth', 50, 190), f: null, v: 0 }));
    this.tram = { roll: this.rush('lowpass', 260, .8), motor: this.hum('triangle', 160, 900) };
    this.kick = { motor: this.hum('triangle', 180, 1500), roll: this.rush('bandpass', 1100, .7) };
    this.boat = { motor: this.hum('sawtooth', 62, 420), water: this.rush('bandpass', 620, .5) };
    this.cabin = { motor: this.hum('sawtooth', 48, 170), roll: this.rush('lowpass', 330, .5) };
    this.train = { roll: this.rush('lowpass', 420, .7), motor: this.hum('triangle', 120, 1400) };
  }
  end(node) { const p = this.c.createStereoPanner ? this.c.createStereoPanner() : null; if (p) { node.connect(p); p.connect(this.out); } else node.connect(this.out); return p; }
  // two sounds that never stop, only get louder and quieter: a rush of noise and a hum
  rush(type, freq, q) { const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); const p = this.end(g); s.start(0, Math.random() * 3); return { g, p, hz: f.frequency }; }
  hum(type, freq, cut) { const c = this.c, s = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); s.type = type; s.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = 0; s.connect(f); f.connect(g); const p = this.end(g); s.start(); return { g, p, hz: s.frequency }; }
  set(s, v, hz, pan) { const t = this.c.currentTime; s.g.gain.setTargetAtTime(v, t, .12); if (hz) s.hz.setTargetAtTime(hz, t, .1); if (pan !== undefined && s.p) s.p.pan.setTargetAtTime(pan, t, .1); }
  // two short ones: a puff of noise and a tone that slides from one pitch to another
  puff(type, freq, q, v, len, { pan = 0, wait = 0, rise = .004 } = {}) { const c = this.c, t = c.currentTime + .005 + wait, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; this.shape(g, t, v, len, rise); s.connect(f); f.connect(g); const p = this.end(g); if (p) p.pan.value = pan; s.start(t, Math.random() * 3); s.stop(t + len + .03); }
  tone(type, a, b, v, len, { pan = 0, wait = 0, rise = .004 } = {}) { const c = this.c, t = c.currentTime + .005 + wait, s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.setValueAtTime(a, t); if (b !== a) s.frequency.exponentialRampToValueAtTime(b, t + len); this.shape(g, t, v, len, rise); s.connect(g); const p = this.end(g); if (p) p.pan.value = pan; s.start(t); s.stop(t + len + .03); }
  shape(g, t, v, len, rise) { g.gain.value = 0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + len); }
  hush() { if (this.c) this.out.gain.setTargetAtTime(0, this.c.currentTime, .03); }

  // ---------- things that happen once ----------
  play(kind) {
    if (!this.live) return; const P = (...a) => this.puff(...a), T = (...a) => this.tone(...a);
    ({
      door() { P('bandpass', 1900, 2, .16, .05); T('triangle', 190, 90, .22, .16, { wait: .05 }); for (let i = 0; i < 5; i++) T('sawtooth', 210 + i * 26, 230 + i * 30, .012, .07, { wait: .14 + i * .06 }); P('lowpass', 420, .7, .4, .16, { wait: .52 }); },
      lift() { T('sine', 1175, 1175, .12, .7); T('sine', 880, 880, .12, 1, { wait: .28 }); P('bandpass', 700, .6, .1, .8, { wait: .5, rise: .3 }); },
      paper() { for (let i = 0; i < 5; i++) P('highpass', 2600 + Math.random() * 1800, .5, .05 + Math.random() * .05, .05 + Math.random() * .06, { wait: i * .055, rise: .015 }); },
      page() { P('highpass', 2800, .5, .14, .12, { rise: .02 }); P('highpass', 3600, .5, .1, .09, { wait: .1 }); T('triangle', 784, 784, .1, .16, { wait: .08 }); T('triangle', 1175, 1175, .1, .4, { wait: .2 }); },
      tap() { P('bandpass', 2400, 1.5, .1, .025); },
      phone() { T('sine', 660, 660, .06, .08); T('sine', 990, 990, .06, .14, { wait: .07 }); },
      sms() { T('sine', 1175, 1175, .07, .1); T('sine', 1568, 1568, .07, .22, { wait: .09 }); },
      ding() { for (const [f, w] of [[880, 0], [1109, .13], [1319, .26]]) T('triangle', f, f, .1, .5, { wait: w }); },
      unlock() { T('square', 1320, 1320, .025, .07); T('square', 1760, 1760, .025, .12, { wait: .1 }); },
      stand() { P('bandpass', 2100, 3, .14, .04); T('triangle', 320, 180, .1, .08, { wait: .03 }); },
      flip() { P('bandpass', 1500, 2, .3, .035); T('triangle', 240, 130, .16, .06); },
      trip() { T('sawtooth', 120, 60, .12, .22); P('lowpass', 900, .7, .3, .12); },
      neon() { for (const w of [0, .12, .2, .42]) { P('highpass', 4200, .7, .06, .04, { wait: w }); T('sawtooth', 100, 100, .035, .09, { wait: w }); } T('sawtooth', 100, 100, .03, 1.1, { wait: .5, rise: .1 }); },
      land() { T('sine', 120, 55, .3, .12); P('lowpass', 700, .7, .22, .08); },
    })[kind]?.();
  }
  // on: 'grass', 'stone' or 'floor'; k: 0 for walking, 1 for running
  step(on, k) {
    if (!this.live) return; const v = (.75 + Math.random() * .5) * (1 + k * .7), pan = (this.foot = -(this.foot || 1)) * .08;
    if (on === 'grass') { this.puff('bandpass', 2300 + Math.random() * 900, .5, .05 * v, .11, { pan, rise: .025 }); this.puff('lowpass', 260, .7, .1 * v, .07, { pan }); return; }
    const hard = on === 'floor'; this.puff('bandpass', (hard ? 1150 : 1700) + Math.random() * 500, 1.1, (hard ? .13 : .1) * v, hard ? .05 : .04, { pan }); this.puff('lowpass', 240, .7, .13 * v, .06, { pan }); if (!hard) this.puff('highpass', 3200, .5, .018 * v, .05, { pan, wait: .025 });
  }
  ticking(t) { // the workshop: a few clocks that never quite agree
    this.beats ??= [.5, .43, .61, .74, 1].map((every, i) => ({ every, f: 1500 + i * 420, v: .05 - i * .006, pan: i * .4 - .8, at: 0 })); for (const b of this.beats) if (t >= b.at) { b.at = t + b.every; b.odd = !b.odd; this.puff('bandpass', b.f * (b.odd ? 1 : .8), 6, b.v, .03, { pan: b.pan }); }
  }
  sparrow(v) { const pan = Math.random() * 1.6 - .8, f = 3300 + Math.random() * 1300, n = 2 + Math.floor(Math.random() * 5); let w = 0; for (let i = 0; i < n; i++) { const up = Math.random() < .4; this.tone('sine', f * (up ? .86 : 1.14), f * (up ? 1.12 : .84), v * (.6 + Math.random() * .4), .055 + Math.random() * .04, { pan, wait: w, rise: .012 }); w += .1 + Math.random() * .09; } }
  pigeon(v) { const pan = Math.random() * 1.4 - .7, f = 300 + Math.random() * 40; [[0, .2, 1, 1.12], [.27, .5, 1.16, .92], [.85, .3, .98, .9]].forEach(([w, l, a, b]) => { this.tone('triangle', f * a, f * b, v, l, { pan, wait: w, rise: l * .35 }); this.puff('bandpass', f * 1.5, 4, v * .5, l, { pan, wait: w, rise: l * .35 }); }); }
  toll(v, pan) { for (let i = 0; i < 4; i++) for (const [k, a, l] of [[.5, .5, 4.5], [1, 1, 3.4], [1.19, .55, 2.4], [1.5, .3, 1.8], [2, .5, 1.5], [2.67, .2, .8]]) this.tone('sine', 233 * k, 233 * k, v * a, l, { pan, wait: i * 2.3, rise: .008 }); }

  // ---------- every frame ----------
  // s.place: 'city', 'bar', 'office', 'metro' or '' for silence; s.x, s.y, s.z, s.yaw: the ear; s.high: metres above the street
  // s.kick: speed on the scooter; s.car: speed in the ordered car; s.boat: the boat's speed through the water and whether its motor pulls, else null; s.talk: somebody is speaking; s.rain: how much it rains outside; s.old: metres to the Old Town's bell, s.bell: where it is
  tick(dt, s) {
    if (!this.c) { if (!this.o.c) return; this.build(); } if ((this.at += dt) < .05) return; dt = this.at; this.at = 0;
    const c = this.c, on = this.o.on && s.place && !document.hidden; this.out.gain.setTargetAtTime(on ? LOUD * (s.talk ? .55 : 1) : 0, c.currentTime, on ? .25 : .06); if (!on) return;
    const out = s.place === 'city', deep = s.place === 'metro' || s.place === 'station', wall = out ? s.car === null ? 1 : .35 : s.place === 'metro' ? 0 : s.below ? s.below.street : .22; // how much of the street comes through
    if (!deep && !((this.look = (this.look || 0) - dt) > 0)) { this.look = .5; this.air = this.w.surroundings(s.x, s.z); }
    const a = this.air, t = c.currentTime, up = near(s.high, 45), gust = .65 + .35 * Math.sin(t * .37) * Math.sin(t * .23 + 1);
    this.set(this.city, (.035 + .075 * near(a.road, 45)) * wall * (.4 + .6 * up), out ? 320 : 200); this.set(this.wind, (.006 + .028 * a.trees + .02 * (1 - up)) * gust * wall, 700 + 500 * gust); this.set(this.river, .055 * near(a.river, 40) * wall * (.8 + .2 * Math.sin(t * .9)), 480);
    { const r = deep ? 0 : s.rain || 0; this.set(this.rain, r * .034 * (.35 + .65 * wall) * (.85 + .15 * Math.sin(t * .6)), out ? 2400 : 1300); this.set(this.drip, r * .05 * (.4 + .6 * wall)); }
    this.traffic(s, wall); this.vehicles(s); this.metro(dt, s); if (s.below) this.station(s.below); if (s.place === 'bar' && s.lit) this.ticking(t);
    if (out && s.car === null) {
      if ((this.bird -= dt * (.12 + a.trees) * (1 - .85 * (s.rain || 0))) < 0) { this.bird = .8 + Math.random() * 2.6; if (NIGHT.value < .8) this.sparrow((.012 + .02 * a.trees) * up); }
      if (s.old < 330 && NIGHT.value < .8 && (this.coo -= dt) < 0) { this.coo = 5 + Math.random() * 9; this.pigeon(.035); }
    }
    if ((this.bell -= dt) < 0 && s.old < 650 && !deep) { this.bell = 95 + Math.random() * 50; this.toll(.075 * near(s.old, 230) * wall, this.pan(s, s.bell)); }
    if (s.place === 'office' && (this.key -= dt) < 0) { this.key = Math.random() < .12 ? 1 + Math.random() * 2.5 : .09 + Math.random() * .13; this.puff('bandpass', 2300 + Math.random() * 900, 2, .07, .022, { pan: .3 }); }
  }
  pan(s, q) { const dx = q.x - s.x, dz = q.z - s.z, d = Math.hypot(dx, dz); return d < 1 ? 0 : (dz * Math.sin(s.yaw) - dx * Math.cos(s.yaw)) / d * .8 * Math.min(1, d / 5); }
  traffic(s, wall) {
    const T = s.traffic, far = f => Math.hypot(f.x - s.x, f.z - s.z, (f.y || 0) - s.y), out = s.place !== 'metro' && T;
    const list = out ? [...T.cars, ...(s.ride?.state && s.car === null ? [s.ride] : [])].filter(f => f.x !== undefined).map(f => ({ f, d: far(f) })).filter(q => q.d < HEAR).sort((p, q) => p.d - q.d).slice(0, CARS) : [];
    for (const v of this.cars) { // a voice stays with its car, and fades out before it takes another
      let q = list.find(q => q.f === v.f); if (!q) { if (v.v > 0) { v.v = 0; v.f = null; v.free = this.c.currentTime + .4; this.set(v.tyre, 0); this.set(v.motor, 0); continue; } if (this.c.currentTime < v.free) continue; q = list.find(q => !this.cars.some(o => o.f === q.f)); if (!q) continue; v.f = q.f; v.v = 1; }
      const k = near(q.d, 9) * wall, sp = q.f.v || 0, p = this.pan(s, q.f), n = q.f.tone ?? .5; this.set(v.tyre, k * .2 * cap(sp / 11), 420 + sp * 45, p); this.set(v.motor, k * (.09 + .07 * cap(sp / 8)), 34 + n * 12 + (sp % 5.5) * 6 + sp * 2.4, p);
    }
    let tram = null; if (out) for (const f of [...T.trams, ...(s.tram ? [s.tram] : [])]) { if (f.x === undefined) continue; const m = f.behind(13), e = m ? { x: m[0], y: m[1], z: m[2] } : f, d = Math.min(far(f), far(e)); if (!tram || d < tram.d) tram = { f, d, e }; }
    if (!tram || tram.d > 110) { this.set(this.tram.roll, 0); this.set(this.tram.motor, 0); return; }
    const f = tram.f, k = near(tram.d, 13) * wall, p = this.pan(s, tram.e), sp = f.v; this.set(this.tram.roll, k * .55 * cap(sp / 8), 170 + sp * 16, p); this.set(this.tram.motor, k * .06 * cap(sp / 4), 120 + sp * 34, p);
    if (Math.floor(f.d / 9) !== f.joint) { f.joint = Math.floor(f.d / 9); if (k > .03 && sp > 2) for (const w of [0, .11]) this.puff('bandpass', 620, 1.4, k * .3, .06, { pan: p, wait: w }); }
    const b = f.behind(4), dx = s.x - f.x, dz = s.z - f.z, h = b ? Math.atan2(f.x - b[0], f.z - b[2]) : 0, ahead = dx * Math.sin(h) + dz * Math.cos(h); // rings at whoever stands on its track
    if (b && s.walk && ahead > 0 && ahead < 32 && Math.abs(dx * Math.cos(h) - dz * Math.sin(h)) < 2 && this.c.currentTime > (f.rang || 0)) { f.rang = this.c.currentTime + (sp > 1 ? 2.6 : 8); // less often once it has stopped
      for (const w of [0, .16, .32]) for (const [m, v] of [[1, 1], [2.76, .4], [5.4, .15]]) this.tone('sine', 1040 * m, 1040 * m, .13 * v * near(tram.d, 30), .5, { pan: p, wait: w }); }
  }
  vehicles(s) {
    const k = s.kick, e = s.car; this.set(this.kick.motor, k === null ? 0 : .012 + .035 * cap(k / 8), 150 + (k || 0) * 46); this.set(this.kick.roll, k === null ? 0 : .06 * cap(k / 8) ** 1.5, 700 + (k || 0) * 90);
    const b = s.boat; this.set(this.boat.motor, b ? .012 + .05 * b.gas : 0, 46 + (b ? b.gas * 38 + b.v * 5 : 0)); this.set(this.boat.water, b ? .02 + .12 * cap(b.v / 6) : 0, 420 + (b ? b.v * 60 : 0));
    this.set(this.cabin.motor, e === null ? 0 : .035 + .03 * cap(e / 12), 38 + ((e || 0) % 6) * 6 + (e || 0) * 1.6); this.set(this.cabin.roll, e === null ? 0 : .15 * cap(e / 14), 200 + (e || 0) * 14);
  }
  station(b) { // b.v: speed of the closest train, b.d: metres to it, b.open: its doors; b.stairs: metres to an escalator that runs
    const k = near(b.d, 16); this.set(this.train.roll, k * .5 * cap(b.v / 14) + .012 + .05 * near(b.stairs, 5), 170 + b.v * 14); this.set(this.train.motor, k * .05 * cap(b.v / 8) + .006 * near(b.stairs, 4), 105 + b.v * 17);
    if (b.open !== this.opened) { if (this.opened !== undefined && b.d < 60) { this.puff('bandpass', 1500, .7, .16 * k, .5, { rise: .12 }); if (b.open) for (const [f, w] of [[784, .1], [622, .4]]) this.tone('sine', f, f, .12 * k, .7, { wait: w }); else for (const w of [0, .22, .44]) this.tone('sine', 988, 988, .1 * k, .13, { wait: w }); } this.opened = b.open; }
  }
  metro(dt, s) { // everything comes from how far the train has gone, so it does not matter who drives it
    const m = s.place === 'metro' ? s.train : null; if (!m) { this.set(this.train.roll, 0); this.set(this.train.motor, 0); this.went = null; return; }
    const v = this.went ? cap((m.off - this.went.off) / dt / 2.6) : 0; this.went = { off: m.off, moved: v > .02 || this.went?.moved }; this.set(this.train.roll, .04 + .32 * v, 180 + v * 330); this.set(this.train.motor, v * .035, 110 + v * 300);
    const j = Math.floor(m.off / .62); if (j !== this.joint) { this.joint = j; if (v > .2) for (const w of [0, .09]) this.puff('bandpass', 480, 1.3, .24 * v, .06, { wait: w }); }
    if (this.went.moved && v < .02) { this.went.moved = false; this.puff('bandpass', 1500, .7, .12, .5, { rise: .12 }); this.tone('sine', 784, 784, .1, .5, { wait: .12 }); this.tone('sine', 622, 622, .1, .8, { wait: .42 }); } // the doors
  }
}
