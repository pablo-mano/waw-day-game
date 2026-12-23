// POLIN Museum with the passage that cuts through it, and the Monument to the Ghetto Heroes in front of it.
import * as THREE from '../lib/three.module.min.js';
import { Kit, MAT, rect, rnd, picture } from './kit.js';

const X = -1491, Z = -1320, TURN = -30.4; // u points at the monument, v along the front
const H = 20.6, E = 34.6, W = -30.9, N = -31.3, S = 33.8; // the glass box
const DOOR = 28.5, C = Math.cos(TURN * Math.PI / 180), T = Math.sin(TURN * Math.PI / 180);
MAT.pane = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .08, metalness: .2, transparent: true, opacity: .3, depthWrite: false });

const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// the way in: a tall opening with wavy sides that lean together; v of its left and right side at height y
const TOP = 16.4, close = y => y < 11 ? 1 : Math.sqrt(Math.max(0, 1 - ((y - 11) / (TOP - 11)) ** 2)), axis = y => 15 + 1.3 * Math.sin(y * .3);
const doorL = y => axis(y) - (6.2 - 1.9 * ease(y / 11) + .5 * Math.sin(y * .55)) * close(y), doorR = y => axis(y) + (5.8 - 2.3 * ease(y / 13) + .6 * Math.sin(y * .45 + 2)) * close(y);
const WIN = [-5, 23, 17]; // the great window to the park: from v, to v, its top

// What is walked round: the box with the porch cut out of its front, and the plinth of the monument.
export function polinBlocks(world) {
  const o = world.buildings.find(b => b.hide === 'polin'); if (!o) return;
  o.r = [[E, N], [E, 9.6], [DOOR, 10.4], [DOOR, 19.6], [E, 20.4], [E, S], [W, S], [W, -31.4], [-31.1, -39.8], [-12.4, N]].flatMap(([u, v]) => [Math.round((X + u * C - v * T) * 10), Math.round((Z + u * T + v * C) * 10)]); o.h = H;
}

// a curved sheet through f(i, j), shaded smoothly; `to` points at the side it is seen from
function sheet(k, mat, col, f, n, m, to) {
  const g = (i, j) => { const a = f(Math.max(0, i - 1), j), b = f(Math.min(n, i + 1), j), c = f(i, Math.max(0, j - 1)), d = f(i, Math.min(m, j + 1)), p = b.map((q, x) => q - a[x]), q = d.map((r, x) => r - c[x]); let e = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; const l = Math.hypot(...e) || 1, s = e[0] * to[0] + e[1] * to[1] + e[2] * to[2] < 0 ? -1 : 1; return e.map(r => r / l * s); };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const at = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], s = k.sets[mat], before = s ? s.p.length : 0; k.face(mat, col, at.map(p => f(...p)), to); const q = k.sets[mat]; if (q && q.p.length > before) at.forEach((p, x) => g(...p).forEach((r, y) => q.n[before + x * 3 + y] = r)); }
}

// The skin: tall glass panels that stand at an angle, with strips of copper between them.
// holes: [{ y0, y1, l(y), r(y) }], measured along the wall. letters collects the panels that carry print
const GREEN = ['#8fa69a', '#9ab0a3', '#a5b9ac', '#87a094', '#9db3a9'], CUPRUM = ['#7d5a43', '#8a644a', '#6f5140'];
function skin(k, w, y0, y1, holes, letters) {
  const n = Math.round(w.L / 1.25), B = w.L / n, row = 3.45;
  for (let i = 0; i < n; i++) {
    const s0 = i * B, s1 = s0 + B, side = rnd(Math.floor(i / 5) * 3.7 + w.L) > .5, o0 = side ? .1 : .42, o1 = side ? .42 : .1, near = holes.filter(q => { for (let y = q.y0; y <= q.y1; y += .5) if (q.l(y) < s1 && q.r(y) > s0) return true; return false; });
    const out = s => o0 + (o1 - o0) * (s - s0) / B, cu = CUPRUM[Math.floor(rnd(i * 5.1) * 3)];
    if (!near.length) k.panel('metal', '#39433f', w, s0, s1, y0, y1, -.05); // behind the joints
    let y = y0; const cuts = []; for (let e = y0 + row * (.35 + (i * 2 % 3) / 3); y < y1; e += row) { cuts.push([y, Math.min(e, y1)]); y = e; }
    cuts.forEach(([a, b], j) => {
      const r = rnd(i * 3.3 + j * 17.9 + w.L), col = r > .93 ? '#4d6059' : GREEN[Math.floor(r * 5.3) % 5];
      if (!near.some(q => q.y0 < b && q.y1 > a)) {
        const P = (s, y) => w.p(s, y, out(s)), q = [P(s0, a + .04), P(s1 - .07, a + .04), P(s1 - .07, b), P(s0, b)]; k.face('glass', col, q, w.N); if (r <= .93 && b - a > 2) letters.push([q, w.N, r]);
        k.face('metal', cu, [w.p(s1 - .07, a, -.02), w.p(s1 - .07, a, .46), w.p(s1 - .07, b, .46), w.p(s1 - .07, b, -.02)], [-w.d[0], 0, -w.d[1]]); k.face('metal', cu, [w.p(s1, a, -.02), w.p(s1, a, .46), w.p(s1, b, .46), w.p(s1, b, -.02)], [w.d[0], 0, w.d[1]]); k.panel('metal', cu, w, s1 - .07, s1, a, b, .46);
        return;
      }
      const m = Math.max(1, Math.ceil((b - a) / .35)); // beside an opening the glass is cut along its edge
      for (let c = 0; c < m; c++) {
        const p = a + (b - a) * c / m, t = a + (b - a) * (c + 1) / m, h = near.find(q => (p + t) / 2 > q.y0 && (p + t) / 2 < q.y1), bits = h ? [[() => s0, h.l], [h.r, () => s1]] : [[() => s0, () => s1]];
        for (const [f, g] of bits) { const e = v => Math.max(s0, Math.min(s1, v)), q = [e(f(p)), e(g(p)), e(g(t)), e(f(t))]; if (q[1] - q[0] < .01 && q[2] - q[3] < .01) continue; k.face('glass', col, [w.p(q[0], p, out(q[0])), w.p(Math.max(q[0], q[1]), p, out(q[1])), w.p(Math.max(q[3], q[2]), t, out(q[2])), w.p(q[3], t, out(q[3]))], w.N); if (q[1] > s1 - .01 && q[2] > s1 - .01) { k.panel('metal', cu, w, s1 - .07, s1, p, t, .46); for (const e of [0, .07]) k.face('metal', cu, [w.p(s1 - e, p, -.02), w.p(s1 - e, p, .46), w.p(s1 - e, t, .46), w.p(s1 - e, t, -.02)], e ? [-w.d[0], 0, -w.d[1]] : [w.d[0], 0, w.d[1]]); } }
      }
    });
  }
}
// "Polin" in Latin and Hebrew letters, scattered over the glass
function print(k, list) {
  const tex = picture(512, 1024, (g, w, h) => { g.fillStyle = '#f4f7ee'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 150; i++) { const s = 34 + rnd(i * 3.1) * 60, half = i % 2; g.font = `600 ${s}px Barlow, sans-serif`; g.globalAlpha = .35 + rnd(i * 5.3) * .5; g.fillText([...(rnd(i * 1.7) > .5 ? 'POLIN' : 'פולין')][Math.floor(rnd(i * 9.1) * 5)], half * 256 + 30 + rnd(i * 2.3) * 196, 30 + rnd(i * 7.7) * (h - 60)); } });
  const p = [], n = [], u = [], x = []; for (const [q, N3, r] of list) { const v = p.length / 3, a = Math.floor(r * 20) % 2 / 2; q.forEach((c, i) => { p.push(c[0] + N3[0] * .02, c[1], c[2] + N3[2] * .02); n.push(...N3); u.push(a + (i === 1 || i === 2 ? 0 : .5), i > 1 ? 1 : 0); }); x.push(v, v + 1, v + 2, v, v + 2, v + 3); }
  const g = new THREE.BufferGeometry(); g.setIndex(x); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: .5, roughness: .7, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); k.extra.push(m); return m;
}

export function* polin(world) {
  const o = world.buildings.find(b => b.hide === 'polin'), k = new Kit(X, o.y, Z, TURN), letters = [], sand = '#cdb795', conc = '#b9b3a6', land = (u, v) => world.land(X + u * C - v * T, Z + u * T + v * C) - o.y;
  const floor = land(DOOR, 15) + .06;
  const east = k.side([E, N], [E, S]), south = k.side([E, S], [W, S]), west = k.side([W, S], [W, N]), north = k.side([W, N], [E, N]);
  // openings: the way in, a three-cornered window at the end of the front, and the great window to the park
  const corner = { y0: 0, y1: 5.6, l: y => S - N - 11 * (1 - y / 5.6), r: () => S - N + 1 }, turn = { y0: 0, y1: 5.6, l: () => -1, r: y => 8 * (1 - y / 5.6) };
  skin(k, east, .5, H, [{ y0: 0, y1: TOP, l: y => doorL(y) - N, r: y => doorR(y) - N }, corner], letters); skin(k, south, .5, H, [turn], letters); skin(k, north, .5, H, [], letters);
  skin(k, west, .5, H, [{ y0: 0, y1: WIN[2], l: () => S - WIN[1], r: () => S - WIN[0] }], letters);
  for (const [w, gaps] of [[east, [[doorL(0) - N, doorR(0) - N]]], [south, []], [north, []], [west, [[S - WIN[1], S - WIN[0]]]]]) { let s = 0; for (const [a, b] of [...gaps, [w.L, w.L]]) { k.block('stone', '#6f6d67', w, s, a, -3, .5, .1); s = b; } }
  k.face('glass', '#2c3a3a', [east.p(corner.l(.5), .5, -.1), east.p(east.L, .5, -.1), east.p(east.L, 5.6, -.1)], east.N); k.face('glass', '#2c3a3a', [south.p(0, .5, -.1), south.p(turn.r(.5), .5, -.1), south.p(0, 5.6, -.1)], south.N);
  yield;
  // the roof, with its plant rooms behind the edge
  const box = rect(W, N, E, S); k.cornice('metal', '#6f7f77', box, [[.46, H, H + .18]]); k.cap('metal', '#7d807b', box, H + .1); for (const [u, v, a, b, h] of [[-14, -16, 22, 14, 2.4], [16, -18, 14, 10, 2], [8, 27, 20, 7, 1.8]]) k.box('metal', '#8b918c', u, H, v, a, h, b); k.box('glass', '#54676a', 1, H + .1, 10, 34, .7, 5);
  yield;
  // the passage: two walls like the sides of a gorge, from the door to the great window
  const LEN = 30, ROWS = 14, U = i => mix(E + .47, W - .4, i / LEN), wave = (i, y, q) => Math.sin(Math.PI * i / LEN) * (2.6 * Math.sin(y * .24 + i * .33 + q) + 1.2 * Math.sin(i * .5 + q * 2)), top = i => mix(TOP, WIN[2], i / LEN);
  const left = (i, y) => mix(doorL(y), WIN[0], ease(i / LEN)) + wave(i, y, 0), right = (i, y) => mix(doorR(y), WIN[1], ease(i / LEN)) + wave(i, y, 1.4), at = f => (i, j) => { const y = mix(floor - .6, top(i), 1 - (1 - j / ROWS) ** 1.5); return [U(i), y, f(i, Math.max(0, Math.min(TOP, y)))]; };
  sheet(k, 'indoor', sand, at(left), LEN, ROWS, [0, 0, 1]); sheet(k, 'indoor', sand, at(right), LEN, ROWS, [0, 0, -1]);
  for (let i = 0; i < LEN; i++) { const q = y => [[U(i), y(i), left(i, TOP)], [U(i + 1), y(i + 1), left(i + 1, TOP)], [U(i + 1), y(i + 1), right(i + 1, TOP)], [U(i), y(i), right(i, TOP)]]; k.face(i % 6 === 3 ? 'lamp' : 'indoor', i % 6 === 3 ? '#fff4dc' : '#d9cbb0', q(top), [0, -1, 0]); for (let j = 0; j < 4; j++) k.face('tiles', '#a89c88', [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const v = mix(left(a, 0) - .4, right(a, 0) + .4, b / 4); return [U(a), land(U(a), v) + .06, v]; }), [0, 1, 0]); }
  k.box('indoor', '#d8ccb6', 2, floor + 6.2, 10, 3.2, .5, 34); for (const e of [-1.55, 1.55]) k.box('pane', '#a9bdb8', 2 + e, floor + 6.7, 10, .05, 1.1, 34); // the bridge inside
  yield;
  // glass doors a few steps in, and the glass of the great window
  const gi = (E + .47 - DOOR) / (E - W + .87) * LEN, at2 = (f, y) => mix(f(Math.floor(gi), y), f(Math.ceil(gi), y), gi % 1);
  for (let y = floor; y < TOP - .2; y += .8) { const b = Math.min(TOP, y + .8); k.face('pane', '#9db5b2', [[DOOR, y, at2(left, Math.max(0, y))], [DOOR, y, at2(right, Math.max(0, y))], [DOOR, b, at2(right, b)], [DOOR, b, at2(left, b)]], [1, 0, 0]); }
  for (const v of [10.6, 12.4, 14.2, 16, 17.8, 19.4]) k.box('metal', '#3c4141', DOOR, floor, v, .1, 3, .1); k.box('metal', '#3c4141', DOOR, floor + 3, 15, .14, .16, 10); for (const v of [13.9, 14.5]) k.box('metal', '#c8c9c4', DOOR + .12, floor + .8, v, .06, 1, .06);
  k.face('pane', '#a8bdbb', [[W + .1, floor, WIN[0]], [W + .1, floor, WIN[1]], [W + .1, WIN[2], WIN[1]], [W + .1, WIN[2], WIN[0]]], [-1, 0, 0]);
  for (let v = WIN[0]; v <= WIN[1] + .1; v += 3.5) k.box('metal', '#8f9a97', W + .25, floor, v, .3, WIN[2] - floor, .07); for (let y = 3.4; y < WIN[2]; y += 3.4) k.box('metal', '#8f9a97', W + .12, y, (WIN[0] + WIN[1]) / 2, .05, .05, WIN[1] - WIN[0]);
  // the low parts on the north side, by the ramp
  k.prism('stone', conc, [[W, N], [-31.1, -39.8], [-12.4, N]], -3, 1.3); k.box('metal', '#6f7f77', -2.2, -3, N - 1.8, 9.4, 7.4, 3.6);
  yield; const m = print(k, letters); k.build(world.group); world.props.push([m, 240, X, Z]); return k;
}

// Dark stone blocks on a plinth. Fighters in bronze face the museum, a relief of people driven out faces the street.
export function getto(world) {
  const o = world.buildings.find(b => b.hide === 'getto'), [x, z] = [X + 86 * C - 1 * T, Z + 86 * T + 1 * C], k = new Kit(x, o.y, z, TURN + 3), stone = '#5d5e5f', pale = '#77756f', br = '#6a6450', ring = k.ring(o);
  const u0 = Math.min(...ring.map(p => p[0])), u1 = Math.max(...ring.map(p => p[0])), v0 = Math.min(...ring.map(p => p[1])), v1 = Math.max(...ring.map(p => p[1])), M = (v0 + v1) / 2, w0 = M - 5.2, w1 = M + 5.2, P = 1.6;
  // the plinth, with steps up from the square between two low walls
  k.prism('stone', pale, rect(u0 + 4.2, v0, u1, v1), -1.5, P); k.cornice('stone', '#8a8780', rect(u0 + 4.2, v0, u1, v1), [[.15, P - .22, P]]);
  for (let i = 0; i < 9; i++) k.box('stone', i % 2 ? '#8a8780' : '#827f78', u0 + 4.4 - i * .42 + .6, -1.5, M, 1.7, 1.5 + P * (9 - i) / 10, 13); for (const e of [-1, 1]) { k.box('stone', pale, u0 + 2.3, -1.5, M + e * 7.4, 4.4, 1.5 + P, 1.8); menorah(k, br, u0 + 2.2, P, M + e * 7.4); }
  // the wall: courses that step in a little on the way up
  const c = u1 - 5.2, HW = 11 - P, n = 9; for (let i = 0; i < n; i++) { const t = i / n, d = 3.4 - t * .9, h = HW / n; k.box('stone', ['#5d5e5f', '#646566', '#575859'][i % 3], c, P + i * h, M, d, h - .03, (w1 - w0) - t * 1.3); } k.box('stone', stone, c, P + HW - .05, M, 2.9, .35, 9.4);
  const face = c - 1.72, back = c + 1.72; // the niche and the fighters
  k.box('stone', '#2f3031', face + .04, P + 1.9, M, .5, 5.7, 4.4); for (const e of [-1, 1]) k.box('stone', '#5b5b5a', face - .1, P + 1.7, M + e * 2.35, .7, 6, .3); k.box('stone', '#5b5b5a', face - .25, P + 1.5, M, 1.1, .4, 5.2);
  for (const [v, y, h, d, a] of [[0, 2.5, 4.1, .55, 2.6], [-1.25, 2.2, 3.2, .4, 2.2], [1.25, 2.2, 3.1, .4, 4], [-.75, 4.6, 2.3, .15, 3.6], [.85, 4.7, 2.2, .15, 2.6], [1.6, 1.9, 1.9, .7, 3], [-1.55, 1.9, 1.7, .7, 3.4]]) figure(k, br, face - d, P + y, M + v, h, a);
  k.bar('bronze', br, [face - .75, P + 4.2, M + .5], [face - 1, P + 5.6, M + 1.3], .06, .05); for (let i = 0; i < 5; i++) k.bar('bronze', '#5a4a38', [face - .15, P + 5.6, M - 1.6 + i * .8], [face - .3, P + 7.3 - (i % 2) * .5, M - 1.3 + i * .75], .16, .02);
  k.box('bronze', '#565447', back, P + 2.1, M, .3, 2.6, 7.4); for (let i = 0; i < 11; i++) figure(k, br, back + .16, P + 2.2, M - 3.2 + i * .64, 1.75 + rnd(i * 3.1) * .45, Math.PI / 2 + rnd(i) * .5, .8);
  return k.build(world.group), k;
}
// a body that leans into its stride, one arm raised or forward
function figure(k, col, u, y, v, h, a, flat = 1) {
  const c = Math.cos(a) * flat, s = Math.sin(a), q = h / 1.85, P = (f, t, w) => [u + (c * f - s * w * .6) * q, y + t * q, v + (s * f + c * w) * q], bar = (p, r, m, n) => k.bar('bronze', col, P(...p), P(...r), m * q, n * q, 7);
  bar([0, .95, 0], [.08, 1.45, 0], .17, .23); bar([.08, 1.45, 0], [.12, 1.62, 0], .1, .07); const e = P(.13, 1.72, 0); k.ball('bronze', col, ...e, .11 * q, .14 * q, .11 * q, 8);
  bar([0, .98, .09], [.22, .5, .12], .11, .08); bar([.22, .5, .12], [.12, 0, .12], .08, .06); bar([0, .98, -.09], [-.12, .5, -.12], .11, .08); bar([-.12, .5, -.12], [-.35, .04, -.12], .08, .06);
  bar([.08, 1.42, .24], [.3, 1.2, .34], .075, .06); bar([.3, 1.2, .34], [.5, 1.4, .24], .06, .045); bar([.08, 1.42, -.24], [-.05, 1.12, -.36], .075, .06); bar([-.05, 1.12, -.36], [.14, .92, -.3], .06, .045);
}
function menorah(k, col, u, y, v) { // held by two lions
  k.box('bronze', col, u, y, v, .9, .25, 1.3); k.lathe('bronze', col, u, v, [[.3, y + .25], [.12, y + .6], [.09, y + 3.1]], 10);
  for (let r = 1; r <= 3; r++) for (const e of [-1, 1]) { const R = r * .36, N = 7, p = i => { const a = Math.PI / 2 * i / N; return [u, y + 2.55 - Math.cos(a) * R, v + e * Math.sin(a) * R]; }; for (let i = 0; i < N; i++) k.bar('bronze', col, p(i), p(i + 1), .055, .055, 5); k.bar('bronze', col, p(N), [u, y + 3.1, v + e * R], .055, .055, 5); }
  for (let i = -3; i <= 3; i++) k.lathe('bronze', col, u, v + i * .36, [[.05, y + 3.05], [.12, y + 3.18], [.12, y + 3.26]], 7);
  for (const e of [-1, 1]) { k.bar('bronze', col, [u, y + .35, v + e * .75], [u, y + 1.15, v + e * .42], .22, .2, 7); k.ball('bronze', col, u, y + 1.4, v + e * .4, .22, .25, .22, 8); k.bar('bronze', col, [u, y + 1.1, v + e * .42], [u, y + 1.5, v + e * .1], .07, .06, 5); }
}
