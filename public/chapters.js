// Chapters 5 to 10 of the story: the gears behind three clocks, the spring that ticks at night, the sundial, the movement on the workbench, the hands on the map, and the thirteenth hour.
import * as THREE from './lib/three.module.min.js';
import { loadPerson, Person } from './actors.js';
import { Kit, V, far } from './challenges/base.js';
import { thirteen } from './dials.js';
import { DIAL, wallPoint } from './landmarks/clocks.js';
import { X0, Z0, W, D } from './world.js';
import * as S from './story.js';

const $ = id => document.getElementById(id), PI = Math.PI, cap = (v, a, b) => Math.max(a, Math.min(b, v));
const HEARD = 270, RATE = .75, CLOSE = .42; // how far the spring can be heard; hours a second on the sundial, and how many hours off still count
const TURNS = 6, STRIKES = 13, EVERY = 2.05; // winding the clock, and its strikes
const TEETH = [13, 20, 8, 16, 10], RIGHT = [20, 10, 16], ENDS = [14, 12], Q = 4.2; // the gears to choose from, the ones that fit, those of the spring and the hands; pixels for a tooth
const CENTRE = [-601, 638], TIME = 12 + 23 / 60, PACE = 89; // the middle of the dial in chapter 9, what the clock shows, metres a minute on foot
const ZEGAR = ['The clock', 'Zegar'];

export class Later {
  // g: world, scene, G, place, cam, store, T, t, hint, tell, gauge, note(f, length, volume), sfx, paper, talk, fade, jump, next, ending, show, play, step(), skill(), me(), openSpot, clocks
  constructor(g) {
    this.g = g; const { world: w, place } = g, [x, z] = g.openSpot([-706, 478], 2), y = w.height(x, z); this.spring = V(x, y, z);
    const k = new Kit(), wood = '#7a5533', iron = '#2b2f30'; for (let i = 0; i < 4; i++) k.box(1.9, .04, .1, wood, 0, .45, -.18 + i * .13); for (let i = 0; i < 3; i++) k.box(1.9, .1, .035, wood, 0, .6 + i * .14, -.27 - i * .025); for (const e of [-.75, .75]) k.box(.06, .45, .45, iron, e, .22, 0).box(.05, .5, .05, iron, e, .68, -.28); this.bench = k.mesh(); this.bench.position.copy(this.spring); this.bench.rotation.y = 1.1; w.group.add(this.bench); const t = new Kit(); t.box(.26, .12, .18, '#a83a2c', 0, .06, 0).box(.27, .03, .19, '#d9b45a', 0, .13, 0); this.tin = t.mesh(); this.tin.position.set(.45, 0, .02); this.bench.add(this.tin); place.solid.push([this.spring, .7]);
    // the market: the little door in the block under the mermaid, and a table for the clock
    place.cache = V(-196, 0, -1364); const T = this.at = V(-191.6, 0, -1358.6); T.y = w.height(T.x, T.z); this.turn = .55; const q = new Kit(); q.tube(.42, .42, .04, '#7a5533', 0, .78, 0).tube(.04, .05, .76, iron, 0, .4, 0).tube(.26, .3, .04, iron, 0, .02, 0); this.table = q.mesh(); this.table.position.copy(T); w.group.add(this.table); this.clock = thirteen(); this.clock.scale.setScalar(1.55); this.clock.position.set(0, .8, 0); this.clock.rotation.y = this.turn; this.table.add(this.clock); this.table.visible = false; this.solid = [T, .75];
    place.family = this.local(.2, 1.5); place.familyAt = T; this.state = '';
  }
  local(u, v, y = 0) { const s = Math.sin(this.turn), c = Math.cos(this.turn); return V(this.at.x + u * c + v * s, this.at.y + y, this.at.z - u * s + v * c); } // u to the right and v towards somebody who looks at the clock
  get id() { return this.g.step().id; }
  get busy() { return !!this.state; }
  get alone() { return this.state === 'sun' || this.state === 'sunny'; } // nobody else in the picture
  get here() { return !!this.felek && (this.id === 'explore' || this.id === 'meet' && this.walk >= 1); } // both grandparents have come

  // ---------- 5: the three dials ----------
  get gears() { return this.g.store.get('dials', []); }
  dial(id) { // the story of a clock has been read; true when there was a gear behind it
    if (this.id !== 'dials' || !S.DIALS.includes(id) || this.gears.includes(id)) return; const n = [...this.gears, id]; this.g.store.set('dials', n); this.g.sfx('coin'); this.g.tell(S.GEARS.who, S.GEARS[id], 8); this.g.objective(); if (n.length === S.DIALS.length) setTimeout(() => { this.g.next(); this.g.ending(5); }, 2600);
  }

  // ---------- 6: the ticking ----------
  listen(dt) {
    const { G, gauge } = this.g, d = far(G.pos, this.spring), k = cap(1 - d / HEARD, 0, 1) ** 1.25; gauge(S.T.hum, '', Math.max(.02, k), k > .75 ? '#e5532d' : k > .4 ? '#f0a72c' : '#7fb9d1'); this.beat = (this.beat || 0) - dt; if (this.beat > 0 || k < .03) return; this.odd = !this.odd; this.beat = .5; this.g.note(this.odd ? 1650 : 1240, .045, .12 + k * .85, 'square');
  }
  get found() { return this.id === 'hum' && far(this.g.G.pos, this.spring) < 2.6; }
  take() { this.tin.visible = false; this.g.gauge(null); this.g.sfx('coin'); this.g.paper(S.SPRING, () => { this.g.next(); this.g.ending(6); }); }

  // ---------- 7: the sundial ----------
  sun() {
    const { G, world } = this.g, d = DIAL.lew, p = wallPoint(world, d, d.s + .3, 5.2), q = wallPoint(world, d); this.state = 'sun'; this.h = 9.5; G.gaze = { eye: V(p.x, p.y + 2.6, p.z), look: V(q.x, q.y + d.up - .2, q.z) }; G.face = Math.atan2(-p.n[0], -p.n[1]); G.yaw = G.face; G.v = 0; this.g.hint('sunD', 9000);
  }
  // ---------- 10: winding, and the strikes ----------
  wind() {
    const { G, me } = this.g; this.state = 'wind'; this.n = 0; this.ph = 0; this.mine = false; const p = this.local(.95, .3); G.pos.set(p.x, G.pos.y, p.z); G.face = Math.atan2(this.at.x - p.x, this.at.z - p.z); G.yaw = this.turn + PI; G.v = 0; G.gaze = { eye: this.local(.05, 2.35, 1.85), look: this.local(.05, 0, 1.1) }; me().root.visible = true; this.g.hint('windD', 9000);
  }
  get label() { return this.state === 'sun' ? S.T.sunGo : this.state === 'wind' ? S.T.windGo : null; } // what the key does
  press() {
    const { G, hint, sfx, T } = this.g, good = this.g.skill() === 'hands';
    if (this.state === 'sun') {
      const e = this.h - 13; if (Math.abs(e) > CLOSE) { sfx('bad'); const m = Math.floor(this.h * 60); hint(S.T.sunNo.map(s => s.replace('{t}', `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`)), 5000); if (!good) this.h = 9.5; return; }
      this.state = 'sunny'; this.h = 13; G.test = 13; sfx('win'); hint('sunYes', 5000); setTimeout(() => { this.state = ''; G.gaze = null; G.test = null; G.hour = 13; this.g.next(); this.g.ending(7); }, 2600);
    } else if (this.state === 'wind') {
      if (Math.sin(this.ph) > .45 && !this.mine) { this.mine = true; this.n++; this.key = 1; sfx('click'); if (this.n >= TURNS) this.ring(); } else { sfx('bad'); hint('windNo', 3000); if (!good && !this.mine) this.n = Math.max(0, this.n - 1); }
    }
  }
  ring() { const { G } = this.g; this.state = 'ring'; this.t0 = 0; this.struck = 0; this.from = this.g.hour(); this.g.gauge(null); this.g.show('hint', false); this.g.show('key', false); G.can = null; }
  strike(n) { for (const [f, l, v] of [[196, 3.4, 1], [392, 2.6, .6], [494, 2, .4], [588, 1.5, .35], [1046, .8, .2]]) this.g.note(f, l, v, 'sine'); this.g.tell(ZEGAR, S.STRUCK[n - 1], 2); }

  // ---------- the family ----------
  async people() { // they are loaded only when the story comes to them
    if (this.asked) return; this.asked = true; try { const [a, b] = await Promise.all(['m004', 'f017'].map(loadPerson)); this.felek = new Person(a); this.marysia = new Person(b); for (const p of [this.felek, this.marysia]) { p.root.visible = false; this.g.world.group.add(p.root); } } catch (e) { this.asked = false; console.error(e); }
  }
  meet(dt, p) {
    const id = this.id, here = ['meet', 'explore'].includes(id), { place } = this.g; if (['cache', 'meet', 'explore'].includes(id) && far(p, this.at) < 500) this.people(); const on = here && !!this.felek; this.table.visible = here; const i = place.solid.indexOf(this.solid); if (here && i < 0) place.solid.push(this.solid); if (!here && i >= 0) place.solid.splice(i, 1); if (!this.felek) return;
    const near = far(p, this.at) < 130; if (!on || !near) { this.felek.root.visible = this.marysia.root.visible = false; return; } this.walk = id === 'explore' ? 1 : this.walk ?? 0; if (id === 'meet' && this.walk < 1) this.walk = Math.min(1, this.walk + dt / 8);
    [[this.felek, -.15, -.95, 0], [this.marysia, -.95, .25, .16]].forEach(([q, u, v, lag], n) => { // they come round the fountain
      const end = this.local(u, v), k = cap((this.walk - lag * .5) / (1 - lag * .5), 0, 1), c = [-196, -1364], r1 = Math.hypot(end.x - c[0], end.z - c[1]), a1 = Math.atan2(end.x - c[0], end.z - c[1]), a = a1 + (1 - k) * 2.2, r = r1 + Math.sin(k * PI) * .3 + (n ? .4 : 0) * (1 - k), x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r, go = k < 1 && this.walk > 0; q.root.visible = true; q.root.position.set(x, this.g.world.height(x, z), z);
      const look = go ? a - PI / 2 : Math.atan2((this.state ? this.at.x : p.x) - x, (this.state ? this.at.z : p.z) - z); q.root.rotation.y += Math.atan2(Math.sin(look - q.root.rotation.y), Math.cos(look - q.root.rotation.y)) * Math.min(1, dt * 5); const says = this.g.speaker(); q.tick(dt, go ? 1.9 * (1 - k * .3) : 0, says && says === (n ? MA : FE)[0] ? 'talk' : ''); });
  }

  // ---------- the panels: the movement and the map ----------
  panel(kind) { const { G, show, T } = this.g; G.mode = 'puzzle'; this.kind = kind; document.exitPointerLock?.(); $('qT').textContent = T(kind === 'gears' ? 'gearT' : 'mapT'); $('qD').textContent = T(kind === 'gears' ? 'gearD' : 'mapD'); this.say(kind === 'gears' ? T('gearPick') : ''); const c = $('qC'); c.width = 1280; c.height = kind === 'gears' ? 560 : 860; this.on = [null, null, null]; this.hand = null; this.spin = 0; this.good = false; this.buttons(); this.paint(); show('puzzle'); }
  say(s, ok) { $('qM').textContent = s; $('qM').className = ok ? 'ok' : ''; }
  close() { this.kind = ''; this.g.show('puzzle', false); this.g.play(); }
  buttons() {
    const { T, t, lang } = this.g, row = (id, list) => $(id).replaceChildren(...list.map(([text, f, cls, off]) => { const b = document.createElement('button'); b.textContent = text; b.className = cls || ''; b.disabled = !!off; b.onclick = f; return b; }));
    if (this.kind === 'gears') { row('qA', TEETH.map((n, i) => [T('gearTeeth').replace('{n}', n), () => { this.hand = i; this.buttons(); this.paint(); }, this.hand === i ? 'sel' : '', this.on.includes(i) || this.good])); row('qB', this.on.map((g, i) => [T('gearPin').replace('{n}', i + 1), () => this.put(i), g !== null ? 'sel' : '', this.good || (this.hand === null && g === null)])); }
    else { row('qA', S.SPOTS9.map((s, i) => ['ABCDEF'[i] + '  ' + s.n[lang()], () => this.guess(i), '', this.good])); row('qB', []); }
    $('qX').textContent = T('close'); $('qX').onclick = () => { if (!this.good) this.close(); };
  }
  put(i) {
    const { T, sfx } = this.g; if (this.on[i] !== null) { this.on[i] = null; this.buttons(); return this.paint(); } this.on[i] = this.hand; this.hand = null; sfx('click'); this.say(T('gearPick'));
    if (this.on.every(g => g !== null)) { const r = [ENDS[0], ...this.on.map(g => TEETH[g]), ENDS[1]], w = [ENDS[0], ...RIGHT, ENDS[1]]; let bad = -1, why = 0; for (let j = 0; j < 4 && bad < 0; j++) { const e = r[j] + r[j + 1] - w[j] - w[j + 1]; if (e) { bad = j; why = e; } }
      if (bad < 0) { this.good = true; this.say(T('gearOk'), true); sfx('win'); setTimeout(() => { this.close(); this.g.next(); this.g.ending(8); }, 3400); } else { sfx('bad'); this.say(T(why > 0 ? 'gearJam' : 'gearGap')); this.paint(); const keep = this.g.skill() === 'hands'; setTimeout(() => { if (this.kind !== 'gears') return; if (keep) { const k = this.on.findIndex((g, j) => TEETH[g] !== RIGHT[j]); this.on[k] = null; } else this.on = [null, null, null]; this.buttons(); this.paint(); }, 1500); } }
    this.buttons(); this.paint();
  }
  guess(i) {
    const { T, sfx } = this.g, [x, z] = S.SPOTS9[i].at, dx = x - CENTRE[0], dz = z - CENTRE[1], min = Math.round(Math.hypot(dx, dz) / PACE), a = Math.atan2(dx, -dz) * 180 / PI, side = Math.abs(((a - TIME % 12 * 30 + 540) % 360) - 180) < 6, long = Math.abs(min - 23) < 3;
    if (side && long) { this.good = true; this.pick = i; this.say(T('mapYes'), true); sfx('win'); this.buttons(); this.paint(); setTimeout(() => { this.kind = ''; this.g.show('puzzle', false); this.g.play(); this.g.next(); this.g.out(); }, 2600); return; } sfx('bad'); this.say(side ? T('mapFar').replace('{n}', min) : T(long ? 'mapOff' : 'mapNo'));
  }
  gear(c, x, y, n, a, col, name) {
    const r = n * Q * 2; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < n; i++) for (const [f, q] of [[-.25, -7], [-.14, 8], [.14, 8], [.25, -7]]) { const b = (i + f) / n * PI * 2; c.lineTo(Math.cos(b) * (r + q), Math.sin(b) * (r + q)); } c.closePath(); c.fillStyle = col; c.strokeStyle = '#3a2a14'; c.lineWidth = 3; c.fill(); c.stroke(); const m = n > 9 ? 5 : 3; c.fillStyle = '#efe6cf'; for (let i = 0; i < m; i++) { const b = i / m * PI * 2; c.beginPath(); c.arc(Math.cos(b) * r * .56, Math.sin(b) * r * .56, r * .17, 0, 7); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fillStyle = '#5a3a1c'; c.fill(); c.restore(); if (name) { c.font = '700 26px Barlow, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#2b2720'; c.fillText(name, x, y + r + 42); }
  }
  paint() {
    const c = $('qC').getContext('2d'), w = c.canvas.width, h = c.canvas.height; if (this.g.G.vr) c.canvas.dataset.n = +(c.canvas.dataset.n || 0) + 1; // so that the board in a headset is painted again
    if (this.kind === 'gears') {
      c.fillStyle = '#efe6cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8c9a2'; c.lineWidth = 2; for (let x = 0; x < w; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      const all = [ENDS[0], ...RIGHT, ENDS[1]], dir = [-.42, .75, -.55, .3], at = [[165, 330]]; for (let i = 0; i < 4; i++) { const d = (all[i] + all[i + 1]) * Q * 2; at.push([at[i][0] + Math.cos(dir[i]) * d, at[i][1] + Math.sin(dir[i]) * d]); } let turn = this.spin, sign = 1; const n = [ENDS[0], ...this.on.map(g => g === null ? 0 : TEETH[g]), ENDS[1]], A = [turn]; for (let i = 1; i < 5; i++) { sign = -sign; const m = all[i], p = all[i - 1], phi = dir[i - 1]; A.push(phi + PI + PI / m - (A[i - 1] - phi) * p / m); }
      at.forEach(([x, y], i) => { if (i && i < 4) { c.beginPath(); c.arc(x, y, 15, 0, 7); c.fillStyle = '#5a3a1c'; c.fill(); c.font = '700 30px Barlow, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#8a5a2c'; if (!n[i]) c.fillText(String(i), x, y - 26); } if (n[i]) this.gear(c, x, y, n[i], A[i], i && i < 4 ? '#d0a044' : '#b9793a'); });
      { const [x, y] = at[0]; c.strokeStyle = '#4b5558'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 90; i++) { const a = i * .24 + this.spin, r = 16 + i * .9; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); } { const [x, y] = at[4], a = A[4]; c.strokeStyle = '#16181a'; c.lineCap = 'round'; for (const [l, q, b] of [[150, 11, a], [100, 17, a / 12 + 1]]) { c.lineWidth = q; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); c.stroke(); } } return;
    }
    const k = .27, X = x => (x - CENTRE[0] - 60) * k + w / 2, Y = z => (z - CENTRE[1]) * k + h * .74, m = this.g.world.map; c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, w, h); c.drawImage(m, X(X0), Y(Z0), W * k, D * k); c.fillStyle = '#fbf6e655'; c.fillRect(0, 0, w, h);
    const cx = X(CENTRE[0]), cy = Y(CENTRE[1]), R = 176; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = '#fbf6e6d9'; c.fill(); c.lineWidth = 12; c.strokeStyle = '#4a2a17'; c.stroke(); c.fillStyle = '#2b2720'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { const a = i * PI / 30, q = i % 5 ? 10 : 22; c.lineWidth = i % 5 ? 2 : 5; c.strokeStyle = '#2b2720'; c.beginPath(); c.moveTo(cx + Math.sin(a) * (R - 10), cy - Math.cos(a) * (R - 10)); c.lineTo(cx + Math.sin(a) * (R - 10 - q), cy - Math.cos(a) * (R - 10 - q)); c.stroke(); } c.font = '700 30px Barlow, sans-serif'; for (let i = 1; i < 13; i++) { const a = i * PI / 6; c.fillText(String(i), cx + Math.sin(a) * (R - 52), cy - Math.cos(a) * (R - 52)); }
    c.lineCap = 'round'; c.strokeStyle = '#16181a'; for (const [a, l, q] of [[TIME % 12 / 12 * 2 * PI, 88, 15], [TIME % 1 * 2 * PI, 138, 8]]) { c.lineWidth = q; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * l, cy - Math.cos(a) * l); c.stroke(); } c.beginPath(); c.arc(cx, cy, 13, 0, 7); c.fillStyle = '#d42027'; c.fill();
    S.SPOTS9.forEach((s, i) => { const x = X(s.at[0]), y = Y(s.at[1]), on = this.good && i === this.pick; if (on) { c.setLineDash([4, 16]); c.strokeStyle = '#d42027'; c.lineWidth = 9; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); c.setLineDash([]); } c.beginPath(); c.arc(x, y, on ? 32 : 25, 0, 7); c.fillStyle = on ? '#d42027' : '#0f3f86'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.font = '700 30px Barlow, sans-serif'; c.fillStyle = '#fff'; c.fillText('ABCDEF'[i], x, y + 2); });
    const L = 10 * PACE * k, x0 = w - 60 - L, y0 = h - 44; c.fillStyle = '#fbf6e6e6'; c.fillRect(x0 - 24, y0 - 52, L + 48, 78); c.fillStyle = c.strokeStyle = '#2b2720'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y0 - 8); c.lineTo(x0, y0 + 8); c.moveTo(x0, y0); c.lineTo(x0 + L, y0); c.moveTo(x0 + L, y0 - 8); c.lineTo(x0 + L, y0 + 8); c.stroke(); c.font = '600 28px Barlow, sans-serif'; c.fillText(this.g.t(S.T.walk10), x0 + L / 2, y0 - 26); c.font = '700 34px Barlow, sans-serif'; c.fillText('N ↑', 60, 50); c.textBaseline = 'alphabetic';
  }

  // the small key that opens the little door
  open() { this.g.sfx('click'); this.g.paper(S.CACHE, () => { this.g.next(); this.g.ending(9); }); }
  stop() { if (!this.state) return; this.state = ''; const { G } = this.g; G.gaze = null; G.test = null; this.g.gauge(null); } // whatever was going on, the player is somewhere else now

  tick(dt, p) { // every frame. p: what the game looks at
    const { G, gauge } = this.g, id = this.id; this.tin.visible = id === 'hum'; this.bench.visible = far(p, this.spring) < 400;
    if (this.kind === 'gears' && this.good) { this.spin += dt * 1.6; this.paint(); }
    if (id === 'hum' && G.mode === 'play' && !G.in && !G.up && !this.g.below()) { this.heard = true; this.listen(dt); } else if (this.heard && !this.state) { this.heard = false; if (id !== 'hum' || G.in || G.up || this.g.below()) gauge(null); }
    this.meet(dt, p); if (this.key > 0) this.key = Math.max(0, this.key - dt * 2); this.clock.keys[1].rotation.z = .3 - (this.key || 0) * PI; this.clock.keys[0].rotation.z = -.3 + (this.her || 0) * PI; if (this.her > 0) this.her = Math.max(0, this.her - dt * 2);
    if (this.state === 'sun' && G.mode === 'play') { this.h += dt * RATE; if (this.h > 20) this.h = 9.5; G.test = this.h; }
    if (this.state === 'wind' && G.mode === 'play') { const was = Math.sin(this.ph); this.ph += dt * 2.5; const s = Math.sin(this.ph); this.clock.bob.rotation.z = s * .62; if (s < -.7 && was >= -.7) { this.mine = false; this.her = 1; this.g.sfx('tick'); } gauge(S.T.windT, `${this.n} / ${TURNS}`, (s + 1) / 2, s > .45 && !this.mine ? '#7fb96a' : '#8a94a0'); }
    if (this.state === 'ring') {
      this.t0 += dt; const T = (STRIKES + 1) * EVERY, e = THREE.MathUtils.smootherstep(this.t0 / T, 0, 1); G.test = (this.from + e * 24) % 24; this.clock.bob.rotation.z = Math.sin(this.t0 * 5) * .5; this.clock.hands.set(this.t0 / T * 13); const n = Math.floor(this.t0 / EVERY); if (n > this.struck && this.struck < STRIKES) this.strike(++this.struck);
      const a = e * 2.4, r = 2.4 + e * 6; G.gaze.eye.copy(this.local(Math.sin(a) * r, Math.cos(a) * r, 1.85 + e * 2.2)); G.gaze.look.copy(this.local(0, 0, 1.1 + e * 1.6)); if (this.t0 > T) { this.state = ''; G.gaze = null; G.test = null; G.hour = this.from; this.g.next(); this.g.ending(10); }
    } else if (id === 'explore') { this.clock.bob.rotation.z = Math.sin(G.time * 5) * .5; this.clock.hands.set(this.g.hour() / 24 * 13 * 2); }
  }
}
const FE = ['Grandpa Felek', 'Dziadek Felek'], MA = ['Grandma Marysia', 'Babcia Marysia'];
