// Scooters parked around the city, the runaway pages of a notebook, and the barrel organ's tune.
import * as THREE from './lib/three.module.min.js';

const rnd = s => { const x = Math.sin(s * 91.7 + 47.3) * 15731.743; return x - Math.floor(x); };

export class Scooters {
  // saved: the scooters that have been moved, by number
  constructor(w, model, first, saved) {
    this.w = w; this.at = [];
    const free = (x, z) => { const r = w.nearRoad(x, z, o => o.c < 9 || o.c === 20); return !w.inside(x, z) && !(r && r.d < 5) && w.land(x, z) > .3; };
    const put = (x, z, a) => { const p = { x, y: w.land(x, z), z }; w.collide(p, .5); if (free(p.x, p.z)) this.at.push({ x: p.x, z: p.z, a }); };
    for (const p of first) for (let k = 0, n = this.at.length; k < 24 && this.at.length < n + 2; k++) put(p.x + Math.cos(k * 2.4) * (2.6 + k * .25), p.z + Math.sin(k * 2.4) * (2.6 + k * .25), 1 + k * .1);
    // one stand of one to three in most blocks of 260 metres
    // the first 18 columns come first and the western ones after them, because saved scooters are known by their number
    for (const i of [...Array(18).keys(), ...Array.from({ length: 11 }, (_, k) => -1 - k)]) for (let j = 0; j < 19; j++) {
      const s = i * 31 + j * 7; for (let k = 0; k < 6; k++) { const x = -2300 + (i + rnd(s + k)) * 256, z = -2400 + (j + rnd(s + k + 50)) * 254, n = w.node(x, z); if (n < 0) continue; const nx = w.nx[n], nz = w.nz[n]; if (Math.hypot(nx - x, nz - z) > 120 || !free(nx, nz)) continue; const a = rnd(s) * 6.28, c = 1 + Math.floor(rnd(s + 9) * 3); for (let q = 0; q < c; q++) put(nx + Math.cos(a) * (1.4 + q * .75), nz - Math.sin(a) * (1.4 + q * .75), a + (rnd(s + q) - .5) * .2); break; }
    }
    this.first = this.at.map(s => ({ ...s })); this.put(saved);
    this.mesh = new THREE.InstancedMesh(model.geometry, model.material, this.at.length); this.mesh.castShadow = true; this.mesh.frustumCulled = false; w.group.add(this.mesh); this.o = new THREE.Object3D(); this.at.forEach((_, i) => this.set(i));
  }
  put(saved) { for (const k in saved) if (this.first[k]) Object.assign(this.at[k], { x: saved[k][0], z: saved[k][1], a: saved[k][2], y: saved[k][3], m: true }); }
  restore(saved) { this.first.forEach((s, i) => Object.assign(this.at[i], { ...s, y: undefined, m: false, gone: false })); this.put(saved); this.at.forEach((_, i) => this.set(i)); } // another saved game
  set(i) { const s = this.at[i], o = this.o; o.position.set(s.x, s.gone ? -99 : s.y ?? this.w.land(s.x, s.z), s.z); o.rotation.set(0, s.a, -.1, 'YXZ'); o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); this.mesh.instanceMatrix.needsUpdate = true; }
  near(x, z, r = 2) { let b = -1; this.at.forEach((s, i) => { const d = Math.hypot(s.x - x, s.z - z); if (!s.gone && d < r) { r = d; b = i; } }); return b; }
  take(i) { this.held = i; this.at[i].gone = true; this.set(i); }
  drop(x, z, a, y) { const s = this.at[this.held]; if (!s) return; Object.assign(s, { x, z, a, y, gone: false, m: true }); this.set(this.held); this.held = -1; }
  // one more, for a challenge; its number comes after all the others, and where it was left is not kept
  add(x, z, a) { const p = { x, y: this.w.land(x, z), z }; this.w.collide(p, .5); this.at.push({ x: p.x, z: p.z, a, home: [p.x, p.z, a], extra: true }); const old = this.mesh, m = new THREE.InstancedMesh(old.geometry, old.material, this.at.length); m.castShadow = true; m.frustumCulled = false; this.w.group.add(m); old.removeFromParent(); old.dispose(); this.mesh = m; this.at.forEach((_, i) => this.set(i)); return this.at.length - 1; }
  bring(i) { const s = this.at[i], [x, z, a] = s.home; Object.assign(s, { x, z, a, y: undefined, gone: false }); this.set(i); } // back to its place
  moved() { const o = {}; this.at.forEach((s, i) => { if (s.m && !s.gone && !s.extra) o[i] = [+s.x.toFixed(1), +s.z.toFixed(1), +s.a.toFixed(2), +s.y.toFixed(1)]; }); return o; }
}

export class Pages {
  constructor(w, [mx, mz], text, saved) {
    this.w = w; this.text = text; this.group = new THREE.Group(); w.group.add(this.group); this.count = 0;
    // far-apart open spots in the lanes around the market square
    const c = []; for (let n = 0; n < w.nx.length; n++) { const x = w.nx[n], z = w.nz[n], d = Math.hypot(x - mx, z - mz); if (d > 215 || w.adj[n].length < 4 || w.land(x, z) < 12) continue; if ([0, 1, 2, 3, 4, 5].some(k => w.inside(x + Math.cos(k * 1.05) * 1.6, z + Math.sin(k * 1.05) * 1.6)) || w.node(x, z) !== n) continue; c.push(n); }
    this.spots = []; let far = c.reduce((a, n) => Math.hypot(w.nx[n] - mx, w.nz[n] - mz) < Math.hypot(w.nx[a] - mx, w.nz[a] - mz) ? n : a, c[0]);
    while (this.spots.length < text.length && far !== undefined) { this.spots.push(far); let bd = 0; far = undefined; for (const n of c) { const d = Math.min(...this.spots.map(s => Math.hypot(w.nx[n] - w.nx[s], w.nz[n] - w.nz[s]))); if (d > bd) { bd = d; far = n; } } }
    const tex = h => { const v = Object.assign(document.createElement('canvas'), { width: 128, height: 180 }), g = v.getContext('2d'); g.fillStyle = '#fff8e2'; g.fillRect(0, 0, 128, 180); if (h) [['#c8451f', 0], ['#e07b1a', 7], ['#2f6b3c', 14]].forEach(([k, x]) => { g.fillStyle = k; g.fillRect(x, 0, 7, 180); }); g.fillStyle = '#3a4a78'; for (let i = 0; i < 10; i++) g.fillRect(30, 20 + i * 15, 50 + rnd(i + h) * 34, 4); const t = new THREE.CanvasTexture(v); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const mats = [0, 1].map(h => { const t = tex(h); return new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: .9, emissive: '#fff', emissiveMap: t, emissiveIntensity: .25 }); }), geo = new THREE.PlaneGeometry(.42, .59, 4, 6), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getY(i) * 5) * .05); geo.computeVertexNormals();
    this.list = text.map((x, i) => { const m = new THREE.Mesh(geo, mats[x.half]); m.castShadow = true; this.group.add(m); return { i, m }; }); this.reset(saved);
  }
  reset(saved) { this.list.forEach((p, i) => { const n = this.spots[i]; Object.assign(p, { n, x: this.w.nx[n], z: this.w.nz[n], hops: i % 2 ? 1 : 2, path: null, got: saved.includes(i) }); p.y = this.w.height(p.x, p.z); p.m.visible = !p.got; }); this.count = saved.length; }
  saved() { return this.list.filter(p => p.got).map(p => p.i); }
  left() { return this.list.filter(p => !p.got); }
  nearest(q) { let b = null, d = 1e9; for (const p of this.left()) { const e = Math.hypot(p.x - q.x, p.z - q.z); if (e < d) { d = e; b = p; } } return b; }
  show(on) { this.group.visible = !!on; }
  flee(p, q) { // along the lanes, away from the player, for about 25 metres
    const { nx, nz, adj } = this.w, path = []; let n = p.n, from = -1, l = 0;
    while (l < 25 && path.length < 60) { let b = -1, bs = -1e9; const a = adj[n]; for (let i = 0; i < a.length; i += 2) { const m = a[i]; if (m === from) continue; const s = Math.hypot(nx[m] - q.x, nz[m] - q.z) - Math.hypot(nx[n] - q.x, nz[n] - q.z); if (s / (Math.hypot(nx[m] - nx[n], nz[m] - nz[n]) + .1) > bs) { bs = s / (Math.hypot(nx[m] - nx[n], nz[m] - nz[n]) + .1); b = m; } } if (b < 0) break; l += Math.hypot(nx[b] - nx[n], nz[b] - nz[n]); from = n; n = b; path.push(b); }
    return l > 6 ? path : null;
  }
  tick(dt, t, q, onFoot) {
    const w = this.w;
    for (const p of this.list) {
      if (p.got) continue; const d = Math.hypot(p.x - q.x, p.z - q.z); if (d > 160) continue;
      if (!p.path && p.hops > 0 && d < 5) { p.path = this.flee(p, q); p.hops--; p.f = 0; p.k = 0; }
      if (p.path) { let m = 5 * dt; p.f = Math.min(1, p.f + dt * 1.5); while (m > 0 && p.k < p.path.length) { const n = p.path[p.k], dx = w.nx[n] - p.x, dz = w.nz[n] - p.z, l = Math.hypot(dx, dz); if (l <= m) { p.x = w.nx[n]; p.z = w.nz[n]; p.n = n; p.k++; m -= l; } else { p.x += dx / l * m; p.z += dz / l * m; m = 0; } } if (p.k >= p.path.length) p.path = null; }
      else p.f = Math.max(0, (p.f || 0) - dt);
      p.y = w.height(p.x, p.z, p.y + .5); const f = p.f || 0; p.m.position.set(p.x, p.y + .35 + Math.sin(t * 2 + p.i) * .06 + f * (.75 + Math.sin(t * 5 + p.i) * .25), p.z); p.m.rotation.set(-1.1 + f * Math.sin(t * 6) * .9 + Math.sin(t * 1.7 + p.i) * .15, t * (.5 + f * 4) + p.i, f * Math.cos(t * 5) * .8);
      if (onFoot && d < 1.35 && Math.abs(q.y - p.y) < 2.5) { p.got = true; p.m.visible = false; this.count++; return this.text[p.i]; }
    }
    return null;
  }
}

export class Organ { // a little waltz of our own, louder as you come closer
  constructor() { this.on = true; this.v = 0; if (navigator.audioSession) document.addEventListener('visibilitychange', () => { if (this.c) document.hidden ? this.c.suspend().catch(() => { }) : this.wake(); }); /* or Safari would go on playing behind other apps */ const m = 'E4 G4 C5 B4 A4 G4 A4 C5 F5 E5 - D5 D5 F5 B5 A5 G5 F5 E5 G5 E5 C5 - - A4 C5 F5 E5 D5 C5 B4 D5 G5 F5 E5 D5 C5 E5 G5 D5 F5 B4 C5 - G4 C5 - -', b = 'C3 F3 F3 C3 G3 G3 C3 C3 F3 G3 G3 C3 C3 G3 C3 C3'; this.mel = m.split(' '); this.bass = b.split(' '); }
  // On an iPhone the silent switch also mutes sounds made in code, unless the page says that it plays something to listen to. That stops the player's own music, so not while the sound is off.
  session() { const a = navigator.audioSession; if (a) try { a.type = this.on ? 'playback' : 'ambient'; } catch { } }
  // Called at every touch: a browser may refuse the first one, and a phone call or another app stops the sound again
  wake() { this.session(); try { this.c ??= new (window.AudioContext || window.webkitAudioContext)(); if (this.c.state !== 'running') this.c.resume().catch(() => { }); if (!this.g) { this.g = this.c.createGain(); this.g.gain.value = 0; const f = this.c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(this.g); this.g.connect(this.c.destination); this.f = f; this.i = 0; this.t = 0; } } catch { this.c = null; } }
  hz(n) { return 440 * 2 ** (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[n[0]] / 12 + (+n[1] - 4) - 9 / 12); }
  note(f, t, d, v, type) { const o = this.c.createOscillator(), g = this.c.createGain(); o.type = type; o.frequency.value = f * (1 + Math.sin(t * 9) * .003); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(this.f); o.start(t); o.stop(t + d + .02); }
  hiss(sec) { // the coffee machine
    if (!this.c || !this.on) return; const c = this.c, n = c.sampleRate * sec, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(i / c.sampleRate * 310));
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = b; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.07, t + .25); g.gain.setValueAtTime(.07, t + sec - .5); g.gain.linearRampToValueAtTime(0, t + sec); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t);
  }
  tick(dist) {
    if (!this.c || !this.g) return; const v = this.on && dist < 60 ? .16 * (1 - dist / 60) ** 2 : 0, now = this.c.currentTime; this.g.gain.setTargetAtTime(v, now, .25); if (!v) { this.t = 0; return; }
    if (this.t < now) this.t = now + .05; const q = .27;
    while (this.t < now + .4) { const i = this.i++ % this.mel.length, n = this.mel[i]; if (n !== '-') { this.note(this.hz(n), this.t, q * .95, .5, 'square'); this.note(this.hz(n) * 2, this.t, q * .9, .22, 'triangle'); } const b = this.hz(this.bass[Math.floor(i / 3) % this.bass.length]); if (i % 3 === 0) this.note(b, this.t, q, .8, 'triangle'); else { this.note(b * 2, this.t, q * .5, .3, 'triangle'); this.note(b * 2 * 1.26, this.t, q * .5, .25, 'triangle'); this.note(b * 3, this.t, q * .5, .25, 'triangle'); } this.t += q; }
  }
}

export class Horn { // two notes at once, like a car's; quieter and duller further away
  constructor(organ) { this.o = organ; this.last = 0; }
  sfx(kind) { // short sounds of the challenges: [pitch, start, length]
    const c = this.o.c; if (!c || !this.o.on) return; const n = { coin: [[988, 0, .09], [1319, .08, .3]], win: [[523, 0, .14], [659, .13, .14], [784, .26, .14], [1047, .39, .5]], end: [[523, 0, .16], [440, .16, .35]], bump: [[110, 0, .18], [82, .05, .25]], bad: [[311, 0, .2], [233, .18, .45]], click: [[2100, 0, .025], [1500, .07, .03]], tick: [[880, 0, .05]], smash: [[2300, 0, .06], [3100, .04, .09], [1700, .09, .12]], flap: [[150, 0, .05], [170, .07, .05], [150, .14, .05]], splash: [[620, 0, .07], [430, .05, .09], [300, .11, .14]] }[kind], t = c.currentTime + .01;
    for (const [f, s, l] of n) { const o = c.createOscillator(), g = c.createGain(); o.type = f < 200 ? 'square' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(.12, t + s + .008); g.gain.exponentialRampToValueAtTime(.001, t + s + l); o.connect(g); g.connect(c.destination); o.start(t + s); o.stop(t + s + l + .02); }
  }
  note(f, len, v = .5, type = 'triangle') { // one tone, v from 0 to 1
    const c = this.o.c; if (!c || !this.o.on) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + .005; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2 * v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + len + .02);
  }
  // d: metres away, pan: -1 left to 1 right, tone: 0..1, which car
  play(d, pan, tone) {
    const c = this.o.c; if (!c || !this.o.on || d > 90) return; const t = c.currentTime + .01; if (t - this.last < .22) return; this.last = t;
    const g = c.createGain(), f = c.createBiquadFilter(), v = .2 / (1 + d / 14), beeps = tone > .6 ? [[0, .13], [.2, .45]] : [[0, .35 + tone * .7]]; f.type = 'lowpass'; f.frequency.value = Math.max(700, 3400 - d * 40); g.gain.value = 0;
    for (const [s, l] of beeps) { g.gain.setValueAtTime(0, t + s); g.gain.linearRampToValueAtTime(v, t + s + .015); g.gain.setValueAtTime(v, t + s + l - .04); g.gain.linearRampToValueAtTime(0, t + s + l); }
    const end = t + beeps[beeps.length - 1][0] + beeps[beeps.length - 1][1] + .05; for (const h of [1, 1.26]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = (345 + tone * 90) * h; o.connect(f); o.start(t); o.stop(end); }
    f.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(c.destination); } else g.connect(c.destination);
  }
}
