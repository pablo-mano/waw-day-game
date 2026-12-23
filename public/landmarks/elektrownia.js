// Elektrownia Powiśle: the boiler house with its glass lift, blue cabin and chimneys, the turbine hall across its end, and the offices,
// flats and switch houses around them. After the architects' plan and sections (APA Wojciechowski) and photographs.
import { Kit, rect, grow, ccw, rnd, picture } from './kit.js';
import './polin.js'; // has the material for clear glass, MAT.pane

// u runs from the square on Dobra along the boiler house to the river, v to the south-east; u = 0 is the front of the lift
const X = 823.95, Z = -327.7, TURN = -38.1, A = TURN * Math.PI / 180;
const BRICK = '#8a4836', WARM = '#985641', STEEL = '#2a2827', ROOF = '#4b4e52', BLUE = '#2b8fd2', PANE = ['#2a3d4c', '#334a5b', '#26353f', '#3d5666', '#2f4350'];
// the map blocks: [middle x, z, height, how far the other parts of the same building can be]
export const elektrowniaBlocks = {
  'ep-hall': [874.6, -364, 17.5, 5], 'ep-link': [839.4, -366.1, 4.3, 5], 'ep-atrium': [890, -334.6, 14.2, 5], 'ep-b4': [895.5, -311.1, 14.2, 5], 'ep-b5': [894, -242.4, 15.8, 6],
  'ep-b1': [823.6, -294.1, 19, 12], 'ep-flats': [810.1, -358.1, 20.8, 5], 'ep-keson': [907, -392.4, 14.2, 5], 'ep-switch': [944.8, -333.1, 14.2, 5], 'ep-white': [943.6, -303.9, 7.6, 5],
};
const HEIGHTS = { 'ep-b4': 22.6, 'ep-b5': 22.6, 'ep-flats': 22.6, 'ep-white': 11, 'ep-keson': 7.5 }, ARCADE = 2.4;
// one can walk under the edge of the two larger office houses, so what stops people there is the glass behind the pillars
export function elektrowniaSolids(world) {
  for (const o of world.buildings) {
    if (HEIGHTS[o.hide]) o.h = HEIGHTS[o.hide];
    if (o.hide === 'ep-b4' || o.hide === 'ep-b5') { const r = []; for (let i = 0; i < o.r.length; i += 2) r.push([o.r[i] / 10, o.r[i + 1] / 10]); o.r = grow(r, -ARCADE).flatMap(p => p.map(q => Math.round(q * 10))); }
  }
}

// ---- parts
// a flat steel strip lying on a wall from one point to another
function strip(k, w, s0, y0, s1, y1, wide = .22, out = .08, col = STEEL) { const l = Math.hypot(s1 - s0, y1 - y0), a = -(y1 - y0) / l * wide / 2, b = (s1 - s0) / l * wide / 2; k.face('metal', col, [w.p(s0 - a, y0 - b, out), w.p(s1 - a, y1 - b, out), w.p(s1 + a, y1 + b, out), w.p(s0 + a, y0 + b, out)], w.N); }
function bars(k, w, s0, s1, y0, y1, n, m, out, t = .05, col = STEEL) { for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; k.panel('metal', col, w, s - t, s + t, y0, y1, out); } for (let j = 0; j <= m; j++) { const y = y0 + (y1 - y0) * j / m; k.panel('metal', col, w, s0, s1, y - t, y + t, out); } }
const pane = (i, j = 0) => PANE[Math.floor(rnd(i * 7.7 + j * 3.1) * PANE.length)];
// a glass wall in a steel grid
function glazed(k, w, s0, s1, y0, y1, n, m, out = 0, t = .06) { for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) k.panel('glass', pane(i + s0, j + y0), w, s0 + (s1 - s0) * i / n, s0 + (s1 - s0) * (i + 1) / n, y0 + (y1 - y0) * j / m, y0 + (y1 - y0) * (j + 1) / m, out); bars(k, w, s0, s1, y0, y1, n, m, out + .05, t); }
// a sheet-metal roof surface between two edges, with its standing seams
function sheet(k, a0, a1, b0, b1, to, col = ROOF, step = 1.6) {
  k.face('metal', col, [a0, a1, b1, b0], to); const L = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]), n = Math.round(L / step), m = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t), up = p => [p[0], p[1] + .03, p[2]];
  for (let i = 1; i < n; i++) { const t = i / n, d = .05 / L; k.face('metal', '#393c40', [up(m(a0, a1, t - d)), up(m(a0, a1, t + d)), up(m(b0, b1, t + d)), up(m(b0, b1, t - d))], to); }
}

// the outline of the boiler house seen from the square: [distance from the middle, height]
const PROFILE = [[17.45, 13.2], [8.7, 15.6], [6.6, 17.7], [6.6, 19.1], [4.3, 19.9], [4.3, 21.6], [0, 23]];
const FRONT = 3.2, BACK = 67.5, SIDE = 17.45;
const topAt = v => { v = Math.abs(v); for (let i = 0; i + 1 < PROFILE.length; i++) { const [a, y] = PROFILE[i], [b, z] = PROFILE[i + 1]; if (a > b && v <= a && v >= b) return y + (z - y) * (a - v) / (a - b); } return 0; };
// a gable of that outline with openings [from, to, bottom, top, panes across, panes up]; s0 is where the middle lies along the wall
function gable(k, w, mid, holes) {
  const xs = [...new Set([...PROFILE.flatMap(([v]) => [v, -v]), ...holes.flatMap(h => [h[0], h[1]])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], b = xs[i + 1]; if (b - a < .01) continue; const e = 1e-4, ta = topAt(a + e), tb = topAt(b - e), P = (v, y) => w.p(mid + v, y); let y = -1.5;
    for (const h of holes.filter(h => h[0] < b - .01 && h[1] > a + .01).sort((p, q) => p[2] - q[2])) { if (h[2] > y) k.face('brick', BRICK, [P(a, y), P(b, y), P(b, h[2]), P(a, h[2])], w.N); y = h[3]; }
    k.face('brick', BRICK, [P(a, y), P(b, y), P(b, tb), P(a, ta)], w.N);
  }
  for (const [a, b, y0, y1, n, m] of holes) {
    const s = mid + a, t = mid + b, p = w.p, d = -.35; glazed(k, w, s, t, y0, y1, n, m, d, .045);
    k.face('metal', STEEL, [p(s, y1), p(t, y1), p(t, y1, d), p(s, y1, d)], [0, -1, 0]); k.face('metal', STEEL, [p(s, y0), p(t, y0), p(t, y0, d), p(s, y0, d)], [0, 1, 0]);
    k.face('metal', STEEL, [p(s, y0), p(s, y1), p(s, y1, d), p(s, y0, d)], [w.d[0], 0, w.d[1]]); k.face('metal', STEEL, [p(t, y0), p(t, y1), p(t, y1, d), p(t, y0, d)], [-w.d[0], 0, -w.d[1]]);
  }
}

function boilerHouse(k) {
  const front = k.side([FRONT, SIDE], [FRONT, -SIDE]), f = (v, y, V, Y, wide) => strip(k, front, SIDE - v, y, SIDE - V, Y, wide); // along the front, v is measured from the middle
  // the wall runs from +v to -v, so the openings are mirrored
  gable(k, front, SIDE, [[8.4, 12.7, 6.5, 12.1, 6, 8], [2.65, 7.65, 7.9, 12.5, 3, 2], [-8, -3, 6.4, 12.5, 3, 3], [-13, -8.7, 6.5, 12.1, 6, 8], [2.6, 7.6, 0, 3.4, 4, 1], [-8, -3, 0, 3.6, 4, 1], [1.7, 2.3, 4.2, 12.1, 2, 11], [-2.3, -1.7, 4.2, 12.1, 2, 11]]);
  for (const s of [-1, 1]) {
    for (const [v, y] of [[17.3, 13], [13.3, 13.9], [8.2, 13.2], [2.45, 21.8]]) f(s * v, 0, s * v, y, .26);
    f(s * 17.3, 12.9, s * 8.2, 12.9); f(s * 17.3, 6.2, s * 13.3, 6.2); f(s * 8.2, 13.3, s * 1.6, 16.9); f(s * 17.3, 12.5, s * 13.3, 7.6, .16); f(s * 17.1, 6, s * 13.3, .8, .16); f(s * 8.2, 3.9, s * 2.45, 3.9);
    // the zigzag of the roof truss
    let v = 17.2, low = true; while (v > 9) { const n = v - 1.45, y = q => low === q ? 12.95 : 0; f(s * v, y(true) || topAt(v) - .2, s * n, y(false) || topAt(n) - .2, .14); low = !low; v = n; }
    for (const [a, b, c, d] of [[8.2, 13.4, 6.6, 17.4], [6.6, 14.3, 4.3, 19.6], [6.6, 17.3, 3.3, 16.1], [4.3, 15.6, 2.4, 19.6]]) f(s * a, b, s * c, d, .15);
    f(s * 6.6, 14.2, s * 6.6, 19); f(s * 4.3, 15.4, s * 4.3, 21.5); f(s * 6.6, 19, s * 2.45, 19.3, .15);
    // the edge of the roof
    for (let i = 0; i + 1 < PROFILE.length; i++) { const [a, y] = PROFILE[i], [b, z] = PROFILE[i + 1]; f(s * a, y, s * b, z, .42); }
  }
  gable(k, k.side([BACK, -SIDE], [BACK, SIDE]), SIDE, []);
  // the long sides
  for (const s of [-1, 1]) {
    const w = s < 0 ? k.side([FRONT, -SIDE], [66.4, -SIDE]) : k.side([66.4, SIDE], [FRONT, SIDE]), n = 12, B = w.L / n;
    k.wall(w, -1.5, 13.2, [{ y: 0, h: 3.5, w: 3.9, deep: .35, skip: i => i % 2 }, { y: 7.2, h: 3.9, w: 4.1, deep: .3 }], { mat: 'brick', col: BRICK, bay: B, glass: PANE });
    for (let i = 0; i <= n; i++) { const c = i * B; k.block('metal', STEEL, w, Math.max(0, c - .13), Math.min(w.L, c + .13), 0, 13.2, .1); if (i === n) break; bars(k, w, c + B / 2 - 2.05, c + B / 2 + 2.05, 7.2, 11.1, 6, 6, -.24, .035); if (i % 2 === 0) bars(k, w, c + B / 2 - 1.95, c + B / 2 + 1.95, 0, 3.5, 4, 1, -.28); strip(k, w, c, 11.4, c + B / 2, 13, .13); strip(k, w, c + B / 2, 13, c + B, 11.4, .13); }
    for (const y of [4.6, 6.4, 11.4, 13.05]) strip(k, w, 0, y, w.L, y);
    // the roof, step by step up to the lantern
    const P = (u, i, o = 0) => [u, PROFILE[i][1] - o * .25, s * (PROFILE[i][0] + o)], u0 = FRONT - .35, u1 = 66.4;
    sheet(k, P(u0, 0, .45), P(u1, 0, .45), P(u0, 1), P(u1, 1), [0, 1, s * .1]); k.face('metal', STEEL, [[u0, 12.6, s * 17.9], [u1, 12.6, s * 17.9], [u1, 13.1, s * 17.9], [u0, 13.1, s * 17.9]], [0, 0, s]);
    sheet(k, P(u0, 3, .4), P(BACK, 3, .4), P(u0, 4), P(BACK, 4), [0, 1, s * .1]); sheet(k, P(u0, 5, .5), P(BACK, 5, .5), P(u0, 6), P(BACK, 6), [0, 1, s * .1]);
    const N = 30, at = i => u0 + (BACK - u0) * i / N; // the glass slope and the two rows of windows above it
    for (let i = 0; i < N; i++) {
      const a = at(i), b = at(i + 1), on = i % 6 < 4; k.face(on ? 'glass' : 'metal', on ? pane(i, 2) : ROOF, [P(a, 1), P(b, 1), P(b, 2), P(a, 2)], [0, 1, s]);
      k.bar('metal', STEEL, P(a, 1), P(a, 2), .06, .06, 4);
      k.face('glass', pane(i, 3), [P(a, 2), P(b, 2), P(b, 3), P(a, 3)], [0, 0, s]); k.box('metal', STEEL, a, 17.7, s * 6.62, .12, 1.4, .12);
      const Q = (u, y) => [u, y, s * 4.3], wall = i % 5 === 4; k.face(wall ? 'brick' : 'glass', wall ? BRICK : pane(i, 4), [Q(a, 19.8), Q(b, 19.8), Q(b, 21.7), Q(a, 21.7)], [0, 0, s]); k.box('metal', STEEL, a, 20, s * 4.32, .12, 1.6, .12);
    }
    for (const u of [26, 47]) k.face('glass', '#4a6a80', [[u, 13.95, s * 15], [u + 6.5, 13.95, s * 15], [u + 6.5, 15.03, s * 11], [u, 15.03, s * 11]], [0, 1, 0]);
    // chimneys: the front one of each pair ends in a funnel
    const GREY = '#b9bab8', c = s * 14.6; k.lathe('metal', GREY, 16.2, c, [[1.7, 13.6], [1.7, 14.7], [1.18, 14.8], [1.18, 27.6], [1.32, 27.7], [1.32, 28], [1.2, 28.05], [1.75, 31.2], [1.75, 31.5], [1.55, 31.5], [1.1, 28.6]], 20); k.lathe('metal', '#3a3a3a', 16.2, c, [[1.1, 28.6], [0, 28.6]], 20);
    k.lathe('metal', GREY, 37, c, [[1.4, 13.6], [1.4, 14.6], [.95, 14.7], [.95, 22], [1.02, 22], [1.02, 23.2], [.95, 23.2], [.95, 28.6], [.8, 28.6], [.8, 28]], 18); k.lathe('metal', '#3a3a3a', 37, c, [[.8, 28], [0, 28]], 18);
  }
  // the glass lift in front of the gable
  const H = 23.4; for (const w of [k.side([0, 1.5], [0, -1.5]), k.side([0, -1.5], [FRONT, -1.5]), k.side([FRONT, 1.5], [0, 1.5])]) glazed(k, w, 0, w.L, 0, H, 1, 8, 0, .07);
  for (const v of [-1.5, 1.5]) k.box('metal', STEEL, 0, 0, v, .2, H, .2);
  // the blue cabin on top
  const [a, b, h, e, r] = [-1.5, 10.2, 2.45, 27.2, 28.5], box = rect(a, -h, b, h);
  for (const [u, v] of [[a + .4, -h + .3], [a + .4, h - .3]]) k.bar('metal', STEEL, [u, H, v], [.1, 20.8, Math.sign(v) * 1.5], .1); k.box('metal', STEEL, (a + b) / 2, H - .35, 0, b - a - .3, .35, h * 2 - .3);
  k.walls('metal', BLUE, box, H, e); k.cap('metal', STEEL, box, H, -1); k.gable('metal', '#2478b4', [a, 0], [b, 0], h, e, r, 'metal', BLUE, .15);
  ccw(box).forEach((p, i, l) => { const w = k.side(p, l[(i + 1) % 4]), n = Math.round(w.L / .42); for (let j = 0; j <= n; j++) k.panel('metal', '#1f77b3', w, Math.max(0, w.L * j / n - .06), Math.min(w.L, w.L * j / n + .06), H, e, .02); const c = w.L > 8 ? (w.n[1] < 0 ? 3 : w.L - 3) : w.L / 2; k.panel('glass', '#1d2a33', w, c - .7, c + .7, 25.2, 26.9, .05); bars(k, w, c - .7, c + .7, 25.2, 26.9, 4, 4, .08, .035); });
  // the director's lookout above the left door
  const U = 1.6, L = [-8.5, -2.65], out = rect(U, L[0], FRONT, L[1]); k.prism('metal', '#1f63b4', out, 4.4, 7.2); k.cap('metal', STEEL, out, 4.4, -1); k.face('metal', BLUE, [[U - .25, 7.15, L[0] - .2], [U - .25, 7.15, L[1] + .2], [FRONT, 7.85, L[1] + .2], [FRONT, 7.85, L[0] - .2]], [0, 1, 0]);
  const lw = k.side([U, L[1]], [U, L[0]]); for (const s of [.9, 3.5]) { k.panel('lit', '#8a7a5a', lw, s, s + 1.5, 5.3, 6.7, .02); bars(k, lw, s, s + 1.5, 5.3, 6.7, 5, 4, .04, .03, '#173f72'); } for (const y of [4.45, 5.1, 7.1]) strip(k, lw, 0, y, lw.L, y, .12, .04, '#174f92');
  for (const v of [L[0] + .4, (L[0] + L[1]) / 2, L[1] - .4]) k.bar('metal', STEEL, [U + .2, 4.4, v], [FRONT, 3.5, v], .07);
  const name = picture(1024, 96, (g, w, h) => { g.fillStyle = '#f2efe6'; g.font = '600 74px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ELEKTROWNIA POWIŚLE', w / 2, h / 2 + 4); });
  k.box('metal', STEEL, FRONT - .5, 3.75, 5.5, 1, .62, 5.2); k.sign(name, FRONT - 1.02, 4.06, 5.5, 4.8, .45, [-1, 0], .25);
}

function turbineHall(k) {
  const U0 = 66.25, U1 = 88.05, S = 64.9, M = (U0 + U1) / 2, E = 12.5, R = 17.6, north = u => -38.2 + (u - U1) * .1606, CREAM = '#cfc2a6';
  const o = { mat: 'brick', col: WARM, bay: 5.6, min: 4, glass: ['#22303a', '#2b3b46', '#1d2830'], pad: .6 }, rows = [{ y: .7, h: 7, w: 2.9, arch: 1, deep: .5, trim: '#7d4232', frame: STEEL, sill: '#743e2f' }, { y: 9.1, h: 1.6, w: 2.3, deep: .35, sill: CREAM }];
  for (const [a, b] of [[[U0, S], [U0, SIDE]], [[U0, -SIDE], [U0, north(U0)]], [[U1, -38.2], [U1, -3.7]], [[U1, 18.6], [U1, S]], [[U1, S], [U0, S]]]) {
    const w = k.side(a, b), n = Math.max(1, Math.round((w.L - 1.2) / 5.6)), B = (w.L - 1.2) / n; k.wall(w, -1.5, E, rows, o);
    for (let i = 0; i < n; i++) {
      const c = .6 + (i + .5) * B; k.panel('brick', WARM, w, c - .28, c + .28, 9.1, 10.7, 0); for (const s of [-.72, .72]) bars(k, w, c + s - .42, c + s + .42, 9.1, 10.7, 2, 3, -.28, .03); // two small windows with a brick pier between them
      k.block('brick', CREAM, w, c - .22, c + .22, 7.6, 8.3, .14); for (const s of [-1.35, 1.1]) for (const y of [9, 10.6]) k.block('brick', CREAM, w, c + s, c + s + .28, y, y + .3, .05);
      for (let y = 1.6; y < 6; y += .75) k.panel('metal', STEEL, w, c - 1.45, c + 1.45, y - .025, y + .025, -.42); for (const s of [-.95, -.48, .48, .95]) k.panel('metal', STEEL, w, c + s - .025, c + s + .025, .7, 7.2, -.42);
      if (i) k.block('metal', '#4b4e52', w, c - B / 2 - .07, c - B / 2 + .07, 0, E - .8, .16);
    }
    k.block('brick', WARM, w, 0, w.L, 11.55, 11.75, .12); for (let s = .2; s < w.L - .3; s += .62) k.block('brick', '#8c4d39', w, s, s + .3, 11.75, 12.1, .18); k.block('brick', WARM, w, 0, w.L, 12.1, E, .28); k.block('brick', '#743e2f', w, 0, w.L, -.5, .5, .12);
  }
  // roof with the strip of windows along its ridge
  for (const [u, d] of [[U0, -1], [U1, 1]]) { const y = E + .05; sheet(k, [u + d * .5, y - .2, north(u) - .1], [u + d * .5, y - .2, S + .3], [M, R, north(M) - .1], [M, R, S + .3], [d * .3, 1, 0]); }
  k.face('brick', WARM, [[U0, E, S], [U1, E, S], [M, R, S]], [0, 0, 1]);
  const v0 = -23, v1 = 60, l = 2.9; for (const d of [-1, 1]) {
    const w = d < 0 ? k.side([M + d * l, v1], [M + d * l, v0]) : k.side([M + d * l, v0], [M + d * l, v1]); k.panel('metal', ROOF, w, 0, w.L, 15.8, 17.4, 0); glazed(k, w, 0, w.L, 17.4, 19.3, 34, 1, .02); bars(k, w, 0, w.L, 17.4, 19.3, 102, 2, .05, .025);
    sheet(k, [M + d * (l + .5), 19.2, v0 - .4], [M + d * (l + .5), 19.2, v1 + .4], [M, 20.7, v0 - .4], [M, 20.7, v1 + .4], [d * .3, 1, 0]);
  }
  for (const [v, d] of [[v0, -1], [v1, 1]]) k.face('metal', ROOF, [[M - l, 15.6, v], [M + l, 15.6, v], [M + l, 19.3, v], [M, 20.7, v], [M - l, 19.3, v]], [0, 0, d]);
  // round-topped dormers and flat skylights
  const dormer = (u, v, d) => { const N = 8, w = 1.5, y = 12.6, t = 14.3, P = (i, x) => { const f = Math.PI * i / N; return [x, t + Math.sin(f) * w, v + Math.cos(f) * w]; }, x0 = u + d * .15, x1 = u - d * 6.5; for (let i = 0; i < N; i++) { const f = Math.PI * (i + .5) / N; k.face('metal', ROOF, [P(i, x0), P(i + 1, x0), P(i + 1, x1), P(i, x1)], [0, Math.sin(f), Math.cos(f)]); k.face('glass', '#2b3b46', [[x0 - d * .3, t, v], P(i, x0 - d * .3), P(i + 1, x0 - d * .3)], [d, 0, 0]); } for (const s of [-1, 1]) k.face('metal', ROOF, [[x0, y, v + s * w], [x1, y, v + s * w], [x1, t, v + s * w], [x0, t, v + s * w]], [0, 0, s]); k.face('glass', '#2b3b46', [[x0 - d * .3, y, v - w], [x0 - d * .3, y, v + w], [x0 - d * .3, t, v + w], [x0 - d * .3, t, v - w]], [d, 0, 0]); k.box('metal', STEEL, x0 - d * .25, y, v, .1, 3.1, .1); k.box('metal', STEEL, x0 - d * .25, t - .05, v, .1, .1, w * 2); };
  for (const v of [30, 47]) dormer(U0, v, -1); for (const v of [-24, 30, 47]) dormer(U1, v, 1);
  for (const v of [-33, -14, 24, 38.5, 55]) for (const d of [-1, 1]) { const y = u => R - (R - E) * Math.abs(u - M) / 10.9 + .12, a = M + d * 5, b = M + d * 8; if (d < 0 && Math.abs(v) < 20) continue; k.face('glass', '#4a6a80', [[a, y(a), v], [a, y(a), v + 3.4], [b, y(b), v + 3.4], [b, y(b), v]], [d * .3, 1, 0]); }
  // the glass front on Leszczyńska: brick piers and a thick dark frame, open like a house cut through
  const w = k.side([U0, north(U0)], [U1, north(U1)]), y = s => E + (R - E) * (1 - Math.abs(s / w.L - .5) * 2), P = 2.5, n = 8;
  for (const [a, b] of [[0, P], [w.L - P, w.L]]) k.face('brick', WARM, [w.p(a, -1.5), w.p(b, -1.5), w.p(b, y(b)), w.p(a, y(a))], w.N);
  for (let i = 0; i < n; i++) { const a = P + (w.L - P * 2) * i / n, b = P + (w.L - P * 2) * (i + 1) / n; for (let j = 0; j < 6; j++) { const q = (s, t) => w.p(s, (y(s) - .9) * t, -.5); k.face('glass', pane(i, j), [q(a, j / 6), q(b, j / 6), q(b, (j + 1) / 6), q(a, (j + 1) / 6)], w.N); strip(k, w, a, (y(a) - .9) * j / 6, b, (y(b) - .9) * j / 6, .07, -.44); } strip(k, w, a, 0, a, y(a) - .9, .07, -.44); }
  for (const s of [P, w.L - P]) k.face('brick', WARM, [w.p(s, 0), w.p(s, y(s)), w.p(s, y(s), -.5), w.p(s, 0, -.5)], s === P ? [w.d[0], 0, w.d[1]] : [-w.d[0], 0, -w.d[1]]);
  for (const [a, b] of [[-.35, w.L / 2], [w.L / 2, w.L + .35]]) { const q = (s, d, e) => w.p(s, y(s) + d, e); k.face('metal', '#33363a', [q(a, -1, .25), q(b, -1, .25), q(b, .25, .25), q(a, .25, .25)], w.N); k.face('metal', '#33363a', [q(a, -1, .25), q(b, -1, .25), q(b, -1, -.5), q(a, -1, -.5)], [0, -1, 0]); k.face('metal', ROOF, [q(a, .25, .25), q(b, .25, .25), q(b, .25, -.5), q(a, .25, -.5)], [0, 1, 0]); }
  // the staircase block towards the river
  const stairs = [[U1, -3.7], [91.4, -3.7], [91.5, 0], [94.3, 0], [94.3, 18.5], [U1, 18.6]]; k.facade(stairs, -1.5, 14, [{ y: .8, h: 3.4, w: 1.8, frame: STEEL, deep: .4 }, { y: 5.6, h: 2.6, w: 1.6, frame: STEEL, deep: .35 }, { y: 9.6, h: 2.2, w: 1.6, frame: STEEL, deep: .35 }], { mat: 'brick', col: WARM, bay: 4, min: 3.6, glass: ['#22303a', '#2b3b46'], not: (w, a, b) => a[0] === U1 && b[0] === U1 }); k.cornice('brick', '#8c4d39', stairs, [[.25, 13.3, 14]]); k.cap('metal', ROOF, stairs, 14);
}

// a glass roof on a steel grid over the lanes between the old and the new houses
function canopy(k, ring, y) {
  ring = ccw(ring); k.cap('glass', '#3a5364', ring, y); ring.forEach((a, i) => { const w = k.side(a, ring[(i + 1) % ring.length]); if (w.L < .5) return; glazed(k, w, 0, w.L, 0, y, Math.max(1, Math.round(w.L / 2.4)), 2, 0); k.block('metal', STEEL, w, 0, w.L, y - .3, y + .12, .12); });
}
function lines(k, a, b, a1, b1, n, y) { const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t]; for (let i = 0; i <= n; i++) k.bar('metal', STEEL, m(a, a1, i / n), m(b, b1, i / n), .09, .09, 4); }

const GREEN = '#5d6741';
// an office house: a black steel frame with glass between, set on pillars, and one more storey standing back on the roof
function offices(k, ring, wood = 0) {
  ring = ccw(ring); const G = 4.4, F = 3.65, T = G + F * 4, core = grow(ring, -ARCADE);
  k.facade(core, -1.5, G, [{ y: 0, h: 3.7, w: 3.1, deep: .08 }], { mat: 'metal', col: STEEL, bay: 3.4, glass: PANE }); k.cap('metal', '#35302c', ring, G, -1);
  ring.forEach((a, i) => {
    const w = k.side(a, ring[(i + 1) % ring.length]), n = Math.max(1, Math.round(w.L / 6.6)), B = w.L / n;
    for (let j = 0; j < n; j++) for (let f = 0; f < 4; f++) {
      const s = j * B, y = G + F * f, q = rnd(j * 3.7 + f * 11.3 + w.L), deep = q > .87 && B > 4, N = Math.max(2, Math.round(B / 1.35)); if (deep) { k.panel('glass', '#141a1e', w, s, s + B, y, y + F, -.9); k.panel('pane', '#8fa3ab', w, s, s + B, y + .28, y + 1.3, -.1);
        for (const [t, d] of [[s, 1], [s + B, -1]]) k.face('metal', STEEL, [w.p(t, y, -.22), w.p(t, y, -.9), w.p(t, y + F, -.9), w.p(t, y + F, -.22)], [w.d[0] * d, 0, w.d[1] * d]); continue; }
      for (let c = 0; c < N; c++) { const p = s + B * c / N, r = rnd(c * 5.1 + j * 2.3 + f * 7.9 + w.L); k.panel(r < wood ? 'plaster' : 'glass', r < wood ? '#6d4c33' : pane(c + j * 9, f), w, p, p + B / N, y, y + F, -.22); k.block('metal', STEEL, w, p - .04, p + .04, y, y + F, -.08, -.22); }
    }
    for (let f = 0; f <= 4; f++) k.block('metal', '#2f2c2a', w, 0, w.L, G + F * f - (f ? .28 : .1), G + F * f + .28, .12, -.9);
    for (let j = 0; j <= n; j++) { const c = Math.max(.25, Math.min(w.L - .25, j * B)); k.block('metal', '#2f2c2a', w, c - .22, c + .22, G, T, .16, -.22); if (j < n) { const p = w.p(c, 0, -.35); k.box('metal', STEEL, p[0], -1.5, p[2], .62, G + 1.5, .62, Math.atan2(w.d[1], w.d[0])); } }
  });
  k.cap('plaster', GREEN, ring, T + .2); const top = grow(ring, -2.6), H = T + 3.5; k.curtain(() => top, T, H, { floor: 3.5, bay: 1.7, glass: PANE, slab: .25, slabCol: STEEL }); k.cornice('metal', STEEL, top, [[.4, H - .1, H + .25]]); k.cap('plaster', GREEN, top, H + .2);
  const plant = grow(top, -4.2); k.prism('metal', '#33363a', plant, H, H + 2);
}

// the brick flats on Leszczyńska and Dobra
function flats(k, ring) {
  const G = 4.6, F = 3.6, T = G + F * 4, base = ccw(ring);
  k.facade(base, -1.5, G, [{ y: 0, h: 3.7, w: 3.3, deep: .3 }], { mat: 'metal', col: STEEL, bay: 3.9, glass: PANE }); k.cap('plaster', GREEN, base, G); k.cornice('metal', '#2f2c2a', base, [[.15, G - .45, G + .2]]);
  // the storeys above: one wing along each street; the wing on Leszczyńska has a gap with a storey across it
  const lesz = u => -41.4 + (u - 60.8) * .1775, W = 15.5, gap = [-6.4, 1.4], part = (a, b) => [[a, lesz(a)], [b, lesz(b)], [b, lesz(b) + W], [a, lesz(a) + W]], whole = [[-31.6, -57.8], [60.8, -41.4], [60.8, -25.9], [-20.6, lesz(-20.6) + W], [-22, -17.2], [-37.1, -17.1]];
  const south = [[-31.6, -57.8], [gap[0], lesz(gap[0])], [gap[0], lesz(gap[0]) + W], [-20.6, lesz(-20.6) + W], [-22, -17.2], [-37.1, -17.1]];
  const front = (r, y0, floors) => {
    r = ccw(r); r.forEach((a, i) => {
      const w = k.side(a, r[(i + 1) % r.length]), n = Math.max(1, Math.round(w.L / 3.3)), B = w.L / n, open = w.n[0] < -.5 || w.n[1] > .5; // balconies look to Dobra and into the yard
      k.wall(w, y0, y0 + F * floors, Array.from({ length: floors }, (_, f) => ({ y: y0 + F * f + .45, h: 2.65, w: 1.55, deep: .28, skip: q => (q * 5 + f * 3) % 7 === 0 })), { mat: 'brick', col: WARM, bay: B, glass: PANE });
      for (let f = 0; f <= floors; f++) k.block('metal', '#2f2c2a', w, 0, w.L, y0 + F * f - .2, y0 + F * f + .2, .14);
      for (let j = 0; j <= n; j += 2) k.block('metal', '#2f2c2a', w, Math.max(0, j * B - .14), Math.min(w.L, j * B + .14), y0, y0 + F * floors, .16);
      for (let f = 0; f < floors; f++) for (let j = 0; j < n; j++) {
        const s = j * B, y = y0 + F * f; if (!open && rnd(j * 4.1 + f * 9.7) > .72) k.panel('plaster', '#7d5839', w, s + .14, s + B / 2 - .8, y + .2, y + F - .2, .03);
        if (!open || w.L < 8 || Math.floor(j / 2) % 2) continue; k.block('metal', '#3a3634', w, s, s + B, y - .15, y + .08, 1.6); k.panel('plaster', '#85603f', w, s + .14, s + B - .14, y + .2, y + F - .2, -.02 + (j % 2) * .05); k.panel('glass', pane(j, f), w, s + .5, s + B - .5, y + .2, y + 2.6, .07); // a balcony with a wooden back wall
        for (const d of [1, -1]) k.face('pane', '#8fa3ab', [w.p(s, y + .1, 1.6), w.p(s + B, y + .1, 1.6), w.p(s + B, y + 1.1, 1.6), w.p(s, y + 1.1, 1.6)], w.N.map(q => q * d)); k.block('metal', STEEL, w, s, s + B, y + 1.1, y + 1.16, 1.63, 1.57);
        if (j % 2 === 0) for (const c of [s, s + B * 2]) { const p = w.p(Math.min(c, w.L), 0, 1.6); k.box('metal', '#2f2c2a', p[0], y - .15, p[2], .18, F, .18); }
      }
    });
  };
  front(south, G, 3); front(part(gap[1], 60.8), G, 3); front(whole, G + F * 3, 1); k.cap('plaster', '#7d5839', part(gap[0], gap[1]), G + F * 3, -1); k.cap('plaster', GREEN, whole, T);
  const top = grow(whole, -1.9), H = T + 3.2; k.facade(top, T, H, [{ y: T + .3, h: 2.4, w: 2, deep: .2 }], { mat: 'brick', col: WARM, bay: 3.3, glass: PANE }); k.cornice('metal', '#2f2c2a', top, [[.35, H - .15, H + .25]]); k.cap('plaster', GREEN, top, H + .1);
  for (let i = 0; i < 9; i++) { const u = -14 + i * 8; k.box('metal', '#a9adab', u, H, lesz(u) + 8, 2.4, 1.5, 1.6); }
}

// the white switch house of the thirties: closed walls, and on the yard side a row of bays that curve out over the doors
function white(k, ring) {
  const W = '#dcdad2', H = 11, u = 75.8, v0 = 76.3, v1 = 103.8; k.facade(ring, -1.5, H, [], { mat: 'plaster', col: W, bay: 5 }); k.cap('metal', ROOF, ring, H - .3); k.cornice('plaster', W, ring, [[.12, H - .5, H]]);
  const piers = [76.7, 81.2, 85.6, 91.7, 97.8, 103.4], w = k.side([u, v1], [u, v0]), OUT = 1.5, Y = i => i < 6 ? [OUT * Math.sin(i / 6 * Math.PI / 2), 4 + 1.9 * (1 - Math.cos(i / 6 * Math.PI / 2))] : [OUT, H - .6];
  for (let i = 0; i + 1 < piers.length; i++) {
    const a = v1 - piers[i + 1] + .35, b = v1 - piers[i] - .35, m = (a + b) / 2;
    for (let q = 0; q < 6; q++) { const [o, y] = Y(q), [p, z] = Y(q + 1); k.face('plaster', W, [w.p(a, y, o), w.p(b, y, o), w.p(b, z, p), w.p(a, z, p)], [w.N[0], q < 3 ? -1 : 0, w.N[2]]); for (const [s, d] of [[a, -1], [b, 1]]) k.face('plaster', W, [w.p(s, y), w.p(s, y, o), w.p(s, z, p), w.p(s, z)], [w.d[0] * d, 0, w.d[1] * d]); }
    k.face('metal', ROOF, [w.p(a, H - .6), w.p(b, H - .6), w.p(b, H - .6, OUT), w.p(a, H - .6, OUT)], [0, 1, 0]); glazed(k, w, a + .3, b - .3, 7.4, 9.4, 4, 3, OUT + .03, .035);
    k.panel('metal', '#24262a', w, m - 1.1, m + 1.1, 0, 3.4, .06); bars(k, w, m - 1.1, m + 1.1, 0, 3.4, 2, 1, .1, .05, '#3a3d42');
  }
  k.lathe('plaster', W, 74.7, 106.3, [[2.35, -1.5], [2.35, H + 1.2], [2.1, H + 1.2], [2.1, H]], 24); k.lathe('glass', '#2b3b46', 74.7, 106.3, [[2.4, 1.4], [2.4, 2.2]], 24);
  const street = k.side([84.7, 76.3], [84.8, 107.7]); for (let i = 0; i < 7; i++) { const s = 2.2 + i * 4.4; for (const y of [2, 6.6]) glazed(k, street, s - .6, s + .6, y, y + 2, 3, 4, .04, .03); }
}

export function* elektrownia(world) {
  const one = n => world.buildings.find(b => b.hide === 'ep-' + n), y = world.land(X, Z), k = new Kit(X, y, Z, TURN), has = n => { const b = one(n); return b && k.ring(b); }; let r;
  if (one('hall')) { boilerHouse(k); turbineHall(k); }
  yield; if (r = has('link')) { canopy(k, r, 5.2); lines(k, [4.5, -22.9], [4.5, -17.45], [66.2, -24.6], [66.2, -17.45], 24, 5.3); }
  if (r = has('atrium')) { canopy(k, r, 8); lines(k, [36.9, 17.5], [36.4, 29.3], [66.2, 17.5], [66.2, 29.3], 12, 8.1); lines(k, [60.4, 29.4], [66.2, 29.4], [60.4, 64], [66.5, 64], 14, 8.1); }
  yield; if (world.buildings.some(b => b.hide === 'ep-b4')) offices(k, grow(has('b4'), ARCADE)); if (has('b5')) offices(k, grow(has('b5'), ARCADE));
  const b1 = world.buildings.filter(b => b.hide === 'ep-b1').sort((a, b) => (b.m === 4) - (a.m === 4))[0]; if (b1) offices(k, k.ring(b1), .22);
  yield; if (r = has('flats')) flats(k, r);
  if (r = has('keson')) { k.facade(r, -1.5, 7.5, [{ y: .6, h: 4.8, w: 2.2, arch: 1, deep: .4, trim: '#7d4232', frame: STEEL }], { mat: 'brick', col: BRICK, bay: 4.4, min: 4, glass: ['#22303a', '#2b3b46'] }); k.cornice('brick', '#743e2f', r, [[.15, 6.5, 6.8], [.3, 6.8, 7.5]]); k.cap('metal', ROOF, r, 7.4); }
  // the switch house along the embankment: pale stone with narrow windows in pairs
  yield; if (r = has('switch')) { const S = '#c3a98c'; k.facade(r, -1.5, 14, [{ y: .9, h: 2.1, w: 1.15, deep: .4 }, { y: 4.7, h: 2.7, w: 1.15, deep: .4, frame: STEEL, thin: 1, sill: S }, { y: 9.2, h: 2.7, w: 1.15, deep: .4, frame: STEEL, thin: 1, sill: S }], { mat: 'stone', col: S, bay: 2.7, min: 2.4, glass: ['#22303a', '#2b3b46'] }); k.cornice('stone', '#b59b80', r, [[.12, 3.6, 3.9], [.35, 13.3, 14.2]]); k.cap('metal', ROOF, r, 14.1); }
  if (r = has('white')) white(k, r);
  k.build(world.group); return k;
}
