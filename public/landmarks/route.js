// The Royal Route and the cathedral: St Anne's with its bell tower, St John's, Holy Cross and the Staszic Palace.
import { Kit, rect, circle, grow } from './kit.js';

export const TILE = '#8b4a38', COPPER = '#64897a', DARK = '#15120f', win = (y, h, w, m = {}) => ({ y, h, w, deep: .32, frame: '#e4dfd2', fw: .05, ...m });
// ---- parts that the churches share; w is a stretch of wall from Kit.side
// a pointed opening, drawn as a flat face `out` in front of the wall
export function lancet(k, mat, col, w, s, y0, y1, wide, out) {
  const r = wide / 2, spring = y1 - wide * .85, N = 5, pts = [w.p(s - r, y0, out), w.p(s + r, y0, out)];
  for (let i = 0; i <= N; i++) { const t = i / N; pts.push(w.p(s + r * (1 - t * t), spring + (y1 - spring) * Math.sin(t * Math.PI / 2), out)); }
  for (let i = N - 1; i >= 0; i--) { const t = i / N; pts.push(w.p(s - r * (1 - t * t), spring + (y1 - spring) * Math.sin(t * Math.PI / 2), out)); }
  k.face(mat, col, pts, w.N);
}
export function arch(k, mat, col, w, s, y0, y1, wide, out) { // the same with a round top
  const r = wide / 2, pts = [w.p(s - r, y0, out), w.p(s + r, y0, out)]; for (let i = 0; i <= 10; i++) { const f = i / 10 * Math.PI; pts.push(w.p(s + Math.cos(f) * r, y1 - r + Math.sin(f) * r, out)); } k.face(mat, col, pts, w.N);
}
export function pillar(k, col, w, s, y0, y1, r, out) { // a tall column in front of a wall, with base and capital
  const p = w.p(s, 0, out); k.box('stone', col, p[0], y0, p[2], r * 2.9, r * .9, r * 2.9); k.lathe('stone', col, p[0], p[2], [[r * 1.25, y0 + r * .9], [r * 1.25, y0 + r * 1.3], [r, y0 + r * 1.5], [r * .98, y0 + (y1 - y0) * .4], [r * .84, y1 - r * 2], [r * 1.05, y1 - r * 1.4], [r * 1.4, y1 - r * .4]], 14); k.box('stone', col, p[0], y1 - r * .4, p[2], r * 2.9, r * .4, r * 2.9);
}
export function pediment(k, col, trim, w, s0, s1, y, h, out, back = -.6) {
  const m = (s0 + s1) / 2, D = [w.d[0], 0, w.d[1]]; k.face('stone', col, [w.p(s0, y, out - .35), w.p(s1, y, out - .35), w.p(m, y + h, out - .35)], w.N); k.face('stone', col, [w.p(s0, y, back), w.p(s1, y, back), w.p(m, y + h, back)], w.N.map(q => -q));
  for (const [a, sg] of [[s0, -1], [s1, 1]]) { const lo = [a + sg * .5, y], hi = [m, y + h]; for (const [f0, f1, t0, t1] of [[out, back, .5, .5]]) { k.face('stone', trim, [w.p(lo[0], lo[1] + t0, f0), w.p(hi[0], hi[1] + t1, f0), w.p(hi[0], hi[1] + t1, f1), w.p(lo[0], lo[1] + t0, f1)], [D[0] * sg, 1.5, D[2] * sg]); k.face('stone', trim, [w.p(lo[0], lo[1], f0), w.p(hi[0], hi[1] - .1, f0), w.p(hi[0], hi[1] + t1, f0), w.p(lo[0], lo[1] + t0, f0)], w.N); } }
}
export function statue(k, col, [u, y, v], h, a = 0) { // a robed figure
  const r = h * .16; k.lathe('stone', col, u, v, [[r * 1.25, y], [r * 1.05, y + h * .3], [r * .8, y + h * .55], [r * 1.12, y + h * .74], [r * .4, y + h * .84]], 10); k.ball('stone', col, u, y + h * .91, v, h * .075, h * .09, h * .075, 8);
  k.bar('stone', col, [u, y + h * .74, v], [u + Math.cos(a) * h * .22, y + h * .58, v + Math.sin(a) * h * .22], h * .05, h * .04, 6);
}
export function helmet(k, u, v, y, r, h, n = 8, a = Math.PI / 8) { // a baroque copper cap with a lantern and a cross
  const q = (x, t) => [r * x, y + h * t]; k.lathe('bronze', COPPER, u, v, [q(1.2, 0), q(1.2, .03), q(1.02, .06), q(1.04, .14), q(.88, .24), q(.5, .32), q(.42, .34)], n, a, false); k.lathe('bronze', '#40594f', u, v, [q(.32, .34), q(.32, .5)], n, a, false);
  k.lathe('bronze', COPPER, u, v, [q(.52, .5), q(.5, .53), q(.42, .6), q(.16, .68), q(.07, .74), q(.03, .9)], n, a, false); k.ball('bronze', '#c9a64c', u, y + h * .78, v, r * .13, r * .13, r * .13, 8); k.box('bronze', '#c9a64c', u, y + h * .88, v, r * .05, h * .12, r * .05); k.box('bronze', '#c9a64c', u, y + h * .94, v, r * .05, h * .015, r * .4);
}

export function anna(world, find) {
  const o = find('anna', -41.5, -968.5, 10.9), Y = 32.2, k = new Kit(-41.8, Y, -969.3, -14), wall = '#dccfb2', trim = '#ece4d2', brick = '#9a5d48', ring = k.ring(o), V = -.3;
  // chapels, sacristy and monastery round the nave
  k.facade(ring, -7, 9.6, [win(1.1, 1.6, 1.1), win(5.4, 2.4, 1.3, { trim, tw: .16 })], { mat: 'plaster', col: wall, bay: 4.6, pad: .6, min: 3 }); k.cornice('stone', trim, ring, [[.3, 9.1, 9.6]]); k.hip('tile', TILE, ring, 9.6, 12.4, .8);
  // the nave and the Gothic choir with its buttresses
  const nave = rect(-29, V - 8, 18, V + 8), choir = [[18, V - 7.6], [26.6, V - 6], [31, -2.1], [31.2, 1.1], [26.6, V + 6], [18, V + 7.6]];
  k.facade(nave, 9, 17, [win(11, 4.4, 1.9, { arch: true, trim, tw: .2 })], { mat: 'plaster', col: wall, bay: 6, pad: 1.5, min: 20 }); k.cornice('stone', trim, nave, [[.25, 16.2, 16.6], [.5, 16.6, 17]]); k.gable('tile', TILE, [-29, V], [18.4, V], 8, 17, 23.6, 'plaster', wall);
  k.walls('brick', brick, choir, -7, 16.6); k.cornice('stone', trim, choir, [[.35, 16.1, 16.6]]); k.hip('tile', TILE, grow(choir, .4), 16.6, 23.4, .02);
  choir.forEach((p, i) => { const w = k.side(p, choir[(i + 1) % 6]); if (p[0] < 19 && choir[(i + 1) % 6][0] < 19) return; lancet(k, 'stone', trim, w, w.L / 2, 4, 14.6, 2.1, .04); lancet(k, 'glass', '#2b3840', w, w.L / 2, 4.4, 14.3, 1.5, .08); });
  for (const [u, v] of choir.slice(1, 5)) { const l = Math.hypot(u - 18, v - V), a = Math.atan2(v - V, u - 18), q = (l + 1) / l; k.box('brick', brick, 18 + (u - 18) * q, -7, V + (v - V) * q, 2.4, 19.5, 1.1, a); }
  // the classical front: two storeys of columns and a gable
  const F = k.side([-31.7, V + 10.7], [-31.7, V - 10.7]), M = F.L / 2; k.block('plaster', wall, F, 0, F.L, -4, 14.2, 0, -2.9); k.block('plaster', wall, F, 2.9, F.L - 2.9, 14.2, 24, -.2, -2.9);
  k.block('stone', '#b9ae98', F, -.2, F.L + .2, -4, 1.6, .5); k.block('stone', trim, F, -.2, F.L + .2, 12, 12.6, .9); k.block('stone', wall, F, 0, F.L, 12.6, 13.6, .7); k.block('stone', trim, F, -.3, F.L + .3, 13.6, 14.2, 1.3);
  for (const s of [1.3, 3.3, 7, 9, F.L - 9, F.L - 7, F.L - 3.3, F.L - 1.3]) { k.block('stone', '#b9ae98', F, s - .95, s + .95, -4, 2.2, 1.5); pillar(k, trim, F, s, 2.2, 12, .6, .7); if (s > 3.2 && s < F.L - 3.2) { k.block('stone', trim, F, s - .5, s + .5, 15.2, 22, .25); k.block('stone', trim, F, s - .7, s + .7, 21.2, 22, .4); } }
  for (const s of [5.15, F.L - 5.15]) for (const y of [3.2, 7.8]) { arch(k, 'plaster', '#a99c82', F, s, y, y + 3.6, 1.7, .05); statue(k, trim, F.p(s, y + .1, .45), 2.6, s); }
  arch(k, 'stone', trim, F, M, -.4, 7.4, 3.7, .12); arch(k, 'glass', DARK, F, M, -.4, 6.6, 2.6, .2); arch(k, 'stone', trim, F, M, 8.2, 11.6, 2.6, .1); arch(k, 'glass', '#2b3840', F, M, 8.4, 11.3, 2, .16); arch(k, 'stone', trim, F, M, 15.4, 21, 3.6, -.05); arch(k, 'glass', '#2b3840', F, M, 15.8, 20.6, 2.8, .02);
  for (const s of [5.1, F.L - 5.1]) { k.panel('stone', '#c9bc9f', F, s - .9, s + .9, 16, 20.4, -.1); }
  k.block('stone', trim, F, 2.6, F.L - 2.6, 22, 22.6, .5, -2.9); k.block('stone', wall, F, 2.9, F.L - 2.9, 22.6, 23.4, .3); k.block('stone', trim, F, 2.3, F.L - 2.3, 23.4, 24, .9, -2.9); pediment(k, wall, trim, F, 2.5, F.L - 2.5, 24, 4, .9, -2.9);
  { const p = F.p(M, 0, -.6); k.box('bronze', '#c9a64c', p[0], 28, p[2], .16, 2.6, .16); k.box('bronze', '#c9a64c', p[0], 29.6, p[2], .16, .16, 1.3); } for (const s of [1.3, F.L - 1.3]) { const p = F.p(s, 14.2, 0); k.box('stone', trim, p[0], 14.2, p[2], 1.4, 1, 1.4); k.lathe('stone', trim, p[0], p[2], [[.3, 15.2], [.62, 15.9], [.66, 16.5], [.2, 17.1], [.1, 17.7]], 10); }
  return k.build(world.group), k;
}

// the bell tower beside St Anne's, with the viewing terrace
export function belfry(world, find) {
  const o = find('belfry', -75.8, -998.6, 25), k = new Kit(-75.8, o.y, -998.7, -12), wall = '#d8c49c', trim = '#e9dec4', R = d => rect(-5.2 - d, -5.4 - d, 5.2 + d, 5.4 + d);
  k.walls('stone', '#c3b08a', R(.25), -3, 7.4); k.walls('plaster', wall, R(0), 7.4, 24); k.cap('stone', '#a89c86', R(.6), 24.6);
  k.cornice('stone', trim, R(0), [[.45, 7.4, 7.9], [.35, 15.4, 15.8], [.6, 15.8, 16.2], [.45, 23.4, 23.9], [.85, 23.9, 24.6]]);
  const r = R(0); r.forEach((a, i) => {
    const w = k.side(a, r[(i + 1) % 4]), m = w.L / 2; arch(k, 'stone', trim, w, m, -.5, 5.9, 3.4, .32); arch(k, 'glass', '#1c1a18', w, m, -.5, 5.4, 2.5, .38);
    for (const [y0, y1, top, wide] of [[8.2, 15.4, 14.4, 2.5], [16.4, 23.4, 22.4, 3]]) { arch(k, 'stone', trim, w, m, y0 + .5, top, wide + .8, .08); arch(k, 'glass', y0 > 16 ? '#191715' : '#2b3840', w, m, y0 + .7, top - .4, wide, .14); for (const s of [.7, 2.3, w.L - 2.3, w.L - .7]) { k.block('stone', trim, w, s - .42, s + .42, y0, y1, .26); k.block('stone', trim, w, s - .55, s + .55, y1 - .7, y1, .4); } }
    for (let s = -.6; s < w.L + .7; s += .55) { const p = w.p(s, 0, .55); k.lathe('stone', trim, p[0], p[2], [[.09, 24.6], [.16, 24.9], [.07, 25.4], [.1, 25.6]], 5); } k.block('stone', trim, w, -.8, w.L + .8, 25.6, 25.85, .75, .35);
  });
  for (const [u, v] of R(.55)) { k.box('stone', trim, u, 24.6, v, .8, 1.4, .8); k.ball('stone', trim, u, 26.3, v, .32, .36, .32, 8); }
  const c = circle(3, 12); k.facade(c, 24.6, 29.6, [win(25, 3.2, 1, { arch: true, frame: null })], { mat: 'plaster', col: wall, bay: 1.5, min: .5 }); k.cornice('stone', trim, c, [[.35, 29.2, 29.7]]); k.lathe('bronze', COPPER, 0, 0, [[3.3, 29.7], [3.1, 30.6], [2.5, 31.8], [1.5, 32.7], [.4, 33.2]], 20); k.lathe('bronze', COPPER, 0, 0, [[.4, 33.2], [.35, 34], [.1, 34.4], [.05, 36.4]], 8); k.ball('bronze', '#c9a64c', 0, 34.7, 0, .28, .28, .28, 8);
  return k.build(world.group), k;
}

export function katedra(world, find) {
  const o = find('katedra', -93.8, -1266.2, 24), Y = 31.6, k = new Kit(-93.8, Y, -1266.1, -41), brick = '#a4604a', dark = '#7f4636', stone = '#d3c6aa', V = 1.1, ring = k.ring(o);
  // chapels, then the nave and the choir above them
  k.facade(ring, -7, 7.2, [win(2.2, 2.6, 1.1, { arch: true, frame: '#3a3a38' })], { mat: 'brick', col: brick, bay: 5, pad: 1, min: 4.5 }); k.cornice('stone', stone, ring, [[.18, 6.9, 7.2]]); k.cap('tile', TILE, ring, 7.2);
  const nave = rect(-31, V - 13.2, 6, V + 13.9), choir = [[6, -5.2], [25.6, -5.2], [30, -.6], [30.2, 5], [25.6, 10.8], [6, 10.8]];
  k.walls('brick', brick, nave, -7, 13.4); k.cornice('stone', stone, nave, [[.25, 13, 13.4]]); k.gable('tile', TILE, [-31.6, V + .3], [6, V + .3], 13.5, 13.4, 22, 'brick', brick);
  k.walls('brick', brick, choir, -7, 13.4); k.cornice('stone', stone, choir, [[.25, 13, 13.4]]); k.gable('tile', TILE, [6, 2.8], [25, 2.8], 8, 13.4, 20.4); for (const [a, b] of [[1, 2], [2, 3], [3, 4]]) k.face('tile', TILE, [[choir[a][0], 13.4, choir[a][1]], [choir[b][0], 13.4, choir[b][1]], [25, 20.4, 2.8]], [1, 1, 0]);
  for (const r of [nave, choir]) r.forEach((a, i) => { const w = k.side(a, r[(i + 1) % r.length]); if (w.n[0] < -.9 || w.L > 26 && w.L < 28) return; const n = Math.max(1, Math.round(w.L / 6.6)); for (let j = 0; j < n; j++) { const s = (j + .5) / n * w.L; lancet(k, 'stone', stone, w, s, 7.7, 12.6, 2.3, .04); lancet(k, 'glass', '#2c3a42', w, s, 7.9, 12.3, 1.7, .08); for (const q of [-.28, .28]) k.panel('stone', stone, w, s + q - .05, s + q + .05, 7.9, 11.4, .11); } for (let j = 0; j <= n; j++) { const s = Math.min(w.L - .5, Math.max(.5, j / n * w.L)); for (const [y, d] of [[3.5, 2], [7.6, 1.5], [11.4, .8]]) k.block('brick', dark, w, s - .5, s + .5, y > 3.5 ? y - 4.1 : -7, y, d); } });
  { const u = 5; k.lathe('bronze', COPPER, u, V, [[1.1, 20.2], [1.1, 22.4], [.8, 22.6], [.75, 25], [1.15, 25.1], [.9, 26], [.3, 27.6], [.05, 31.5]], 8, Math.PI / 8, false); k.ball('bronze', '#c9a64c', u, 29.6, V, .2, .2, .2, 6); }
  // the front on Świętojańska: a stepped gable of brick pillars, as in the map data
  const F = k.side([-33, V + 14], [-33, V - 14]), M = F.L / 2; k.block('brick', brick, F, 0, F.L, -4, 12, 0, -1.8); const gap = [22.2, 20.5, 18.8, 17.1, 15.4, 13.7], post = [22.5, 20.8, 19.1, 17.4, 15.7, 14];
  for (const e of [-1, 1]) for (let i = 0; i < 6; i++) {
    const s = M + e * i * 2.2, p = M + e * (1.1 + i * 2.2), lo = Math.max(0, s - 1.1), hi = Math.min(F.L, s + 1.1); if (i || e > 0) { k.block('brick', brick, F, lo, hi, 12, gap[i], 0, -1.1); k.block('stone', stone, F, lo, hi, gap[i], gap[i] + .16, .1, -1.2); if (gap[i] > 15) { lancet(k, 'plaster', '#c9b695', F, s, 12.8, gap[i] - .7, 1.15, .04); lancet(k, 'brick', dark, F, s, 13, gap[i] - .95, .8, .08); } }
    k.block('brick', dark, F, p - .32, p + .32, 11, post[i], .45, -1.1); const c = F.p(p, 0, -.3); k.lathe('stone', stone, c[0], c[2], [[.55, post[i]], [.5, post[i] + .2], [.06, post[i] + 1.5]], 4, Math.PI / 4 + .001);
  }
  { const c = F.p(M, 0, -.5); k.box('bronze', '#c9a64c', c[0], 22.4, c[2], .12, 2, .12); k.box('bronze', '#c9a64c', c[0], 23.7, c[2], .12, .12, 1); }
  k.block('stone', stone, F, 0, F.L, 11.7, 12, .3); for (const s of [.7, 8.3, F.L - 8.3, F.L - .7]) for (const [y0, y, d] of [[-4, 3.5, 1.5], [3.5, 7, 1], [7, 10.6, .55]]) k.block('brick', dark, F, s - .9, s + .9, y0, y, d);
  // one tall arch over the middle door, two windows and doors beside it
  lancet(k, 'stone', stone, F, M, -.4, 11.4, 6.4, .05); lancet(k, 'brick', dark, F, M, -.4, 11, 5.6, .09); lancet(k, 'stone', stone, F, M, -.4, 6, 4, .13); lancet(k, 'bronze', '#4a3b2a', F, M, -.4, 5.4, 3, .17); lancet(k, 'glass', '#2c3a42', F, M, 6.6, 10.4, 2.6, .13);
  for (const s of [4.5, F.L - 4.5]) { lancet(k, 'stone', stone, F, s, 5, 10.8, 2.4, .05); lancet(k, 'glass', '#2c3a42', F, s, 5.3, 10.4, 1.7, .1); lancet(k, 'stone', stone, F, s, -.4, 3.9, 2.3, .05); lancet(k, 'bronze', '#4a3b2a', F, s, -.4, 3.5, 1.6, .1); }
  return k.build(world.group), k;
}

export function krzyz(world, find) {
  const o = find('krzyz', 121.8, -137.6, 10.9), Y = o.y, k = new Kit(121.5, Y, -134.7, -17), wall = '#d5cab4', trim = '#e8e1d1', roof = '#6d7c74', V = 1, ring = k.ring(o);
  k.facade(ring, -4, 10.4, [win(1.4, 2, 1.2), win(5.6, 2.8, 1.5, { trim, tw: .16 })], { mat: 'plaster', col: wall, bay: 5, pad: 1, min: 4 }); k.cornice('stone', trim, ring, [[.35, 9.8, 10.4]]); k.cap('metal', roof, ring, 10.4);
  // the nave and the transept
  const nave = rect(-31.5, V - 8.5, 26, V + 8.5), cross = rect(-13.8, -17, 3.8, 18.1), up = [win(12.2, 4.6, 2.2, { arch: true, trim, tw: .22 })]; for (const r of [nave, cross]) { k.facade(r, 10, 19, up, { mat: 'plaster', col: wall, bay: 6.4, pad: 1.2, min: 8 }); k.cornice('stone', trim, r, [[.3, 18, 18.5], [.65, 18.5, 19]]); }
  k.gable('metal', roof, [-31.5, V], [26, V], 8.5, 19, 24.5, 'plaster', wall); k.gable('metal', roof, [-5, -17], [-5, 18.1], 8.8, 19, 24.3, 'plaster', wall);
  // the front between the two towers
  const F = k.side([31.4, V - 11.4], [31.4, V + 11.4]), M = F.L / 2; k.block('plaster', wall, F, 0, F.L, -4, 26, 0, -4); k.block('stone', '#b7ab95', F, 0, F.L, -4, 3, .35);
  for (const [y0, y1] of [[3, 14], [15.8, 24.6]]) { for (const s of [5.2, 7, F.L - 7, F.L - 5.2]) { k.block('stone', trim, F, s - .55, s + .55, y0, y1, .5); k.block('stone', trim, F, s - .75, s + .75, y1 - 1.1, y1, .7); } k.block('stone', trim, F, 3.2, F.L - 3.2, y1, y1 + .6, .8); k.block('stone', wall, F, 3.2, F.L - 3.2, y1 + .6, y1 + 1.2, .6); k.block('stone', trim, F, 2.9, F.L - 2.9, y1 + 1.2, y1 + 1.8, 1.2); }
  arch(k, 'stone', trim, F, M, 2.4, 9, 4.2, .15); arch(k, 'glass', DARK, F, M, 2.4, 8.2, 3, .22); arch(k, 'stone', trim, F, M, 16.6, 23.4, 4.2, .12); arch(k, 'glass', '#2b3840', F, M, 17, 22.9, 3.2, .18); arch(k, 'stone', trim, F, M, 9.8, 13, 2.4, .1); arch(k, 'glass', '#2b3840', F, M, 10, 12.7, 1.8, .15);
  pediment(k, wall, trim, F, 4, F.L - 4, 26.4, 4.2, 1, -3.6); statue(k, trim, F.p(M, 30.4, -.8), 3, 0); for (const s of [4.6, F.L - 4.6]) statue(k, trim, F.p(s, 26.4, -.3), 2.6, s);
  for (const c of [-15, 17]) { // the towers
    const T = d => rect(27.2 - 4.4 - d, c - 4.4 - d, 27.2 + 4.4 + d, c + 4.4 + d), t = T(0); k.walls('stone', '#b7ab95', T(.3), -4, 3); k.walls('plaster', wall, t, 3, 39);
    k.cornice('stone', trim, t, [[.4, 14, 14.6], [.8, 15.2, 15.8], [.4, 24.6, 25.2], [.8, 25.8, 26.4], [.5, 37.4, 38], [.95, 38.2, 39]]); k.cap('metal', roof, T(.9), 39);
    t.forEach((a, i) => { const w = k.side(a, t[(i + 1) % 4]), m = w.L / 2; for (const [y0, y1] of [[3, 14], [15.8, 24.6], [26.4, 37.4]]) for (const s of [.75, w.L - .75]) { k.block('stone', trim, w, s - .55, s + .55, y0, y1, .28); k.block('stone', trim, w, s - .7, s + .7, y1 - .9, y1, .42); } for (const [y0, y1, W, g] of [[4.6, 9.4, 1.9, '#2b3840'], [10.6, 12.8, 1.4, '#2b3840'], [17.2, 22.6, 2.1, '#2b3840'], [27.4, 35.2, 2.8, '#1b1917']]) { arch(k, 'stone', trim, w, m, y0 - .3, y1 + .4, W + .8, .06); arch(k, 'glass', g, w, m, y0, y1, W, .12); } });
    helmet(k, 27.2, c, 39, 4.6, 17);
  }
  { // Christ with the cross, at the head of the steps
    const p = F.p(M, 0, 1.3); k.box('stone', '#8d8478', p[0], -4, p[2], 1.8, 6.4, 1.8); statue(k, '#4c5149', [p[0], 2.4, p[2]], 2.7, 0); k.bar('stone', '#4c5149', [p[0] - .5, 3.2, p[2] - 1.3], [p[0] + .1, 5.7, p[2] + .8], .13, .13, 4); k.bar('stone', '#4c5149', [p[0] - .2, 5.5, p[2] - .4], [p[0] + .2, 4.4, p[2] + .9], .13, .13, 4);
    for (const e of [-1, 1]) for (let i = 0; i < 8; i++) k.box('stone', '#a79d8b', p[0] - .1, -4, p[2] + e * (1.4 + i * .5), 1.8, 4 + 2.4 - i * .3, .5);
  }
  return k.build(world.group), k;
}

export function staszic(world, find) {
  const o = find('staszic', 230.2, -12.3, 14.2) , k = new Kit(223.9, o.y, -12.6, -10), wall = '#dccfae', trim = '#ebe3cf', ring = k.ring(o), hole = o.o?.[0] && k.ring({ r: o.o[0] }), H = 15;
  const rows = [win(.9, 2.7, 1.5, { arch: true, trim, tw: .2 }), win(5.7, 2.9, 1.4, { trim, hood: trim, sill: trim }), win(10.6, 2.1, 1.35, { trim, sill: trim })], opt = { mat: 'plaster', col: wall, bay: 3.7, pad: .7, min: 3 };
  k.facade(ring, -4, H, rows, opt); k.cornice('stone', trim, ring, [[.16, 4.5, 4.9], [.35, 14, 14.4], [.75, 14.4, H]]);
  if (hole) for (let i = 0; i < hole.length; i++) k.wall(k.side(hole[(i + 1) % hole.length], hole[i]), -4, H, rows, opt); k.cap('metal', '#7a7f7c', ring, H, 1, hole ? [hole] : []);
  // the front towards Copernicus: a colonnade between two pavilions, an attic and the dome behind it
  const F = k.side([-25.9, -37.4], [13.8, -44.8]), M = F.L / 2, A = 8.3; k.block('stone', '#cbbd9b', F, M - A, M + A, -4, 4.9, 2.4, -1); k.block('plaster', wall, F, M - A, M + A, 4.9, H, 1, -1);
  for (const s of [-6.3, -2.1, 2.1, 6.3]) { arch(k, 'stone', trim, F, M + s, -.4, 4.1, 2.6, 2.44); arch(k, 'glass', DARK, F, M + s, -.4, 3.8, 2, 2.48); } k.block('stone', trim, F, M - A - .2, M + A + .2, 4.5, 4.95, 2.7);
  for (const e of [-1, 1]) k.block('plaster', wall, F, M + e * 6.7 - 1.7, M + e * 6.7 + 1.7, 4.9, 13.6, 2.2); for (const s of [-7.9, -5.5, -3.2, -1.1, 1.1, 3.2, 5.5, 7.9]) pillar(k, trim, F, M + s, 4.95, 13.4, .46, Math.abs(s) > 5 ? 2.45 : 1.9);
  for (const s of [-6.7, -2.15, 0, 2.15, 6.7]) { const d = Math.abs(s) > 5 ? 2.24 : 1.04; k.panel('stone', trim, F, M + s - .85, M + s + .85, 5.7, 9.2, d); k.panel('glass', '#2b3840', F, M + s - .62, M + s + .62, 5.9, 9, d + .05); k.panel('glass', '#2b3840', F, M + s - .6, M + s + .6, 10.4, 12.4, d + .05); }
  k.block('stone', trim, F, M - A - .3, M + A + .3, 13.4, 14, 2.9); k.block('stone', wall, F, M - A - .1, M + A + .1, 14, 14.8, 2.7); k.block('stone', trim, F, M - A - .6, M + A + .6, 14.8, 15.4, 3.3); k.block('plaster', wall, F, M - A, M + A, 15.4, 18, 2.2, -5); k.block('stone', trim, F, M - A - .2, M + A + .2, 18, 18.4, 2.5, -5.3); k.panel('stone', '#c6b896', F, M - 5.6, M + 5.6, 16.1, 17.4, 2.25);
  for (const s of [3.3, 8, F.L - 8, F.L - 3.3]) k.block('stone', trim, F, s - .35, s + .35, 4.9, 14, .2);
  { const p = F.p(M, 0, -8), c = circle(5.6, 24, p[0], p[2]); k.facade(c, H, 20.4, [win(16.6, 2.6, 1.1, { arch: true, frame: null })], { ...opt, bay: 1.4, pad: 0, min: .5 }); k.cornice('stone', trim, c, [[.3, 19.8, 20.1], [.6, 20.1, 20.5]]); k.lathe('bronze', COPPER, p[0], p[2], [[5.9, 20.5], [5.7, 21.4], [5, 23], [3.7, 24.5], [1.9, 25.5], [1.1, 25.7]], 28); k.lathe('stone', trim, p[0], p[2], [[1.1, 25.6], [1, 27]], 10); k.lathe('bronze', COPPER, p[0], p[2], [[1.35, 27], [1, 27.8], [.1, 28.4], [.05, 30]], 10); }
  return k.build(world.group), k;
}

// Copernicus by Thorvaldsen: seated, with an armillary sphere in his hand
export function kopernik(world, [x, z]) {
  const k = new Kit(x, world.land(x, z), z, -20), gr = '#8f8a83', b = '#4a5a50'; [[2.5, -.6, .3], [2.1, .3, .6], [1.6, .6, .95]].forEach(([d, a, c]) => k.prism('stone', gr, rect(-d, -d, d, d), a, c)); k.prism('stone', '#7f7a74', rect(-1.15, -1.15, 1.15, 1.15), .95, 3.4); k.prism('stone', gr, rect(-1.35, -1.35, 1.35, 1.35), 3.4, 3.7);
  k.box('bronze', b, 0, 3.7, .35, 1.3, 1.25, 1); k.lathe('bronze', b, 0, .2, [[.7, 4.8], [.62, 5.4], [.72, 6.1], [.3, 6.4]], 12); k.box('bronze', b, 0, 4.7, -.5, 1.15, .45, 1.2); k.lathe('bronze', b, 0, -.85, [[.72, 3.7], [.6, 4.4], [.5, 5]], 10); k.ball('bronze', b, 0, 6.75, .15, .27, .34, .3, 10);
  k.bar('bronze', b, [-.62, 6, .15], [-.95, 5.3, -.6], .17, .13); k.bar('bronze', b, [.62, 6, .15], [.9, 5.6, -.7], .17, .13); k.bar('bronze', b, [.9, 5.6, -.7], [.6, 6.2, -1], .13, .1); for (const n of [0, 1, 2]) for (let i = 0; i < 16; i++) { const q = j => { const f = j / 16 * Math.PI * 2, c = Math.cos(f) * .42, s = Math.sin(f) * .42; return n === 0 ? [-.95 + c, 5.5 + s, -.8] : n === 1 ? [-.95, 5.5 + s, -.8 + c] : [-.95 + c, 5.5, -.8 + s]; }; k.bar('bronze', '#6d7a5e', q(i), q(i + 1), .025, .025, 4); }
  return k.build(world.group), k;
}
