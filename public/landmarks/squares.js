// Teatr Wielki, the Tomb of the Unknown Soldier, the Presidential Palace, Hotel Bristol, the university gate, Ostrogski Castle and Hala Mirowska.
import { Kit, rect, circle, grow, rnd } from './kit.js';
import { TILE, COPPER, DARK, win, arch, pillar, pediment, statue } from './route.js';

const GLASS = '#2b3840', tidy = (r, d = .8) => { // drops small steps in an outline, so that a front is one stretch of wall
  r = [...r]; for (; r.length > 4;) { let at = -1, low = d; r.forEach((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l; if (e < low) { low = e; at = i; } }); if (at < 0) break; r.splice(at, 1); } return r;
}, mid = r => r.reduce((p, q) => [p[0] + q[0] / r.length, p[1] + q[1] / r.length], [0, 0]);
// a horse, with a rider if there is a colour for one; s = 1 is life size, and it looks along a
function horse(k, col, u, y, v, s, a, rider) {
  const c = Math.cos(a), n = Math.sin(a), P = (f, h, w) => [u + (f * c - w * n) * s, y + h * s, v + (f * n + w * c) * s], bar = (p, q, r, e) => k.bar('bronze', col, P(...p), P(...q), r * s, e * s);
  bar([-.75, 1.25, 0], [.1, 1.2, 0], .36, .34); bar([.1, 1.2, 0], [.7, 1.32, 0], .34, .36); bar([-.95, 1.2, 0], [-.75, 1.25, 0], .16, .36); bar([.7, 1.32, 0], [.9, 1.25, 0], .36, .15); bar([.6, 1.4, 0], [1.1, 2.1, 0], .27, .16); bar([1, 2.1, 0], [1.5, 1.8, 0], .16, .09); bar([-.95, 1.35, 0], [-1.25, .6, 0], .1, .04);
  for (const [f, w, g, h] of [[-.7, .2, -.85, 0], [-.7, -.2, -.5, 0], [.65, .2, .6, 0], [.65, -.2, 1.1, .55]]) { const m = [(f + g) / 2 + .12, .62 + h / 2, w]; bar([f, 1.1, w], m, .14, .08); bar(m, [g, h, w], .08, .06); }
  if (rider) { bar([-.05, 1.5, 0], [0, 2.3, 0], .2, .25); const h = P(.03, 2.6, 0); k.ball('bronze', col, h[0], h[1], h[2], .14 * s, .18 * s, .14 * s, 8); for (const w of [-1, 1]) { bar([0, 1.6, w * .15], [.35, 1.25, w * .4], .13, .1); bar([.35, 1.25, w * .4], [.2, .75, w * .4], .1, .07); } bar([0, 2.2, .25], [.55, 2.05, .4], .08, .06); bar([.55, 2.05, .4], [1.25, 2.2, .45], .03, .015); bar([0, 2.2, -.25], [.4, 1.8, -.1], .08, .06); }
}
const pilasters = (k, col, w, list, y0, y1, r, d) => { for (const s of list) { k.block('stone', col, w, s - r, s + r, y0, y1, d); k.block('stone', col, w, s - r * 1.3, s + r * 1.3, y1 - r * 1.6, y1, d * 1.5); } };

export function* teatr(world, blocks) {
  const k = new Kit(-300, 38.5, -664, 144.28), wall = '#d9cfb8', trim = '#e8e0cd', base = '#c4b89d', M = 1.35, plain = { mat: 'plaster', col: wall, bay: 4.4, pad: .6, min: 3.2 };
  const low = [win(1.2, 2.6, 1.3), win(5.4, 3.4, 1.6, { trim, tw: .2 }), win(10.6, 2, 1.4, { trim })], tall = [...low, win(15, 2.4, 1.4)], front = o => { const [u, v] = mid(k.ring(o)); return v > 45 && Math.abs(u - M) < 24; };
  for (const o of blocks) { // the wings, the stage and the south side
    if (front(o)) continue; const r = k.ring(o), m = o.m || 0, H = o.h, [u, v] = mid(r);
    if (m || H <= 6 || v < -78) { k.prism('stone', trim, r, m || -1, H); if (m) k.cap('stone', trim, r, m, -1); continue; }
    if (r.length > 20 && H === 30) { k.walls('plaster', wall, r, 24, 29); k.cornice('stone', trim, r, [[.4, 28.3, 29]]); k.hip('metal', '#6d7c74', r, 29, 33, .12); continue; }
    k.facade(r, -2, H - .8, H < 14 ? low.slice(0, 2) : H < 20 ? low : tall, plain); k.walls('plaster', wall, r, H - .8, H); k.cornice('stone', trim, r, [[.15, 4.4, 4.8], [.3, H - 1.4, H - .9], [.6, H - .9, H - .4]]); k.cap('metal', '#767c79', r, H);
  }
  yield; for (const [a, b] of [[-20.2, -82.5], [85.6, 22.8]]) { // arcades along the wings on the square
    const w = k.side([a, 52.8], [b, 52.8]), n = Math.round(w.L / 4.5), B = w.L / n; k.block('stone', trim, w, 0, w.L, 6.3, 8.2, .3, -3.2); for (let i = 0; i <= n; i++) { const s = Math.max(.5, Math.min(w.L - .5, i * B)); k.block('stone', trim, w, s - .45, s + .45, -2, 6.3, 0, -.9); pillar(k, trim, w, s, 9, 14, .3, -4.4 + .7); } k.block('stone', trim, w, 0, w.L, 14, 15.6, -3, -4.4);
  }
  yield;
  // the portico: arches below, columns above, then the upper house with its gable
  const G = k.side([22.6, 69.2], [-19.9, 69.2]), L = G.L, C = L / 2; k.block('stone', base, G, 0, L, -2, 8.4, 0, -24); k.block('stone', trim, G, -.3, L + .3, 8.4, 9, .4, -24); for (let i = 0; i < 9; i++) { const s = (i + .5) * L / 9; arch(k, 'stone', trim, G, s, -.2, 6.6, 3.3, .06); arch(k, 'glass', DARK, G, s, -.2, 6.2, 2.5, .12); }
  k.block('plaster', wall, G, 0, L, 9, 19, -5.5, -24); for (let i = 0; i < 9; i++) { const s = (i + .5) * L / 9; k.panel('stone', trim, G, s - 1.1, s + 1.1, 9.6, 14.4, -5.44); k.panel('glass', GLASS, G, s - .85, s + .85, 9.8, 14.1, -5.38); k.panel('glass', GLASS, G, s - .7, s + .7, 15, 16.4, -5.4); }
  for (let i = 0; i < 10; i++) pillar(k, trim, G, 1.1 + i * (L - 2.2) / 9, 9, 17, .56, -1.1); k.block('stone', trim, G, -.1, L + .1, 17, 17.7, -.3, -6); k.block('stone', wall, G, 0, L, 17.7, 18.4, -.5, -6); k.block('stone', trim, G, -.5, L + .5, 18.4, 19, .3, -24);
  const U = k.side([16, 60.5], [-13.4, 60.5]), W = U.L; k.block('plaster', wall, U, 0, W, 19, 26.6, 0, -27); pilasters(k, trim, U, [.8, 4.8, 8.8, W - 8.8, W - 4.8, W - .8], 19, 25.6, .5, .3); for (const s of [2.8, 6.8, 11, W / 2, W - 11, W - 6.8, W - 2.8]) arch(k, 'glass', GLASS, U, s, 20.4, 24.2, 1.7, .05);
  k.block('stone', trim, U, -.4, W + .4, 25.6, 26.6, .6, -27.3); pediment(k, wall, trim, U, 0, W, 26.6, 5, .8, -1.5); k.gable('metal', '#6d7c74', [M, 60], [M, 33.5], W / 2, 26.6, 31.6, 'plaster', wall, .3);
  yield;
  // the driveway and Apollo in his chariot
  k.block('stone', trim, k.side([9, 75.2], [-6.3, 75.2]), 0, 15.3, 7.6, 9, 0, -6.2); for (const u of [-5.5, -1, 3.7, 8.2]) { k.box('stone', trim, u, -2, 74.5, 1.3, 9.6, 1.3); }
  k.box('stone', trim, M, 19, 65, 9.5, 2.6, 6.4); const br = '#5f7a68'; [-3, -1, 1, 3].forEach(q => horse(k, br, M + q * 1.05, 21.6, 66.4, 1.35, Math.PI / 2 + q * .05)); k.box('bronze', br, M, 22, 63.2, 2.4, 1.6, 1.5); k.lathe('bronze', br, M - 1.35, 63.2, [[.1, 21.7], [.75, 22.4], [.1, 23.1]], 10); statue(k, br, [M, 23, 63.2], 3.6, Math.PI / 2); k.bar('bronze', br, [M + .6, 25.4, 63.6], [M + 1, 27.4, 64.6], .1, .08);
  return k.build(world.group), k;
}

export function grob(world, find) {
  const o = find('grob', -252.1, -384, 4.7), k = new Kit(-252.2, world.land(-252.2, -384), -384, 76), c = '#cfc3a8', t = '#ddd3bb', H = 7.4, l = 6.9, d = 4.3; // u runs along the three arches
  k.box('stone', '#a79d8b', 0, -.6, 0, l * 2 + 2.4, .75, d * 2 + 2.4);
  for (const v of [-d + .8, d - .8]) { // two rows of columns and the arches over them
    const w = v < 0 ? k.side([-l, -d + .1], [l, -d + .1]) : k.side([l, d - .1], [-l, d - .1]);
    for (let i = 0; i < 4; i++) { const u = -l + .9 + i * (l * 2 - 1.8) / 3; k.box('stone', c, u, .1, v, 1.15, 4.6, 1.2); for (const e of [-.42, .42]) k.lathe('stone', t, u + e, v + Math.sign(v) * .62, [[.34, .1], [.34, .5], [.26, .7], [.24, 4.1], [.34, 4.4], [.36, 4.7]], 10); k.box('stone', t, u, 4.6, v, 1.7, .5, 1.9); }
    for (let i = 0; i < 3; i++) { // the wall above each arch, seen from both sides
      const B = (l * 2 - 1.8) / 3, s0 = .9 + i * B + .55, s1 = s0 + B - 1.1, m = (s0 + s1) / 2, R = (s1 - s0) / 2, N = 8; for (const [out, sg] of [[0, 1], [-1.3, -1]]) for (let j = 0; j < N; j++) { const f = q => { const a = Math.PI * (1 - q / N); return [m + Math.cos(a) * R, 5 + Math.sin(a) * Math.min(R, 1.9)]; }, [a, y] = f(j), [b, z] = f(j + 1); k.face('stone', c, [w.p(a, y, out), w.p(b, z, out), w.p(b, H, out), w.p(a, H, out)], w.N.map(q => q * sg)); if (sg > 0) k.face('stone', t, [w.p(a, y, 0), w.p(b, z, 0), w.p(b, z, -1.3), w.p(a, y, -1.3)], [0, -1, 0]); }
    }
    for (let i = 0; i < 4; i++) { const s = .9 + i * (l * 2 - 1.8) / 3; k.block('stone', c, w, Math.max(0, s - .56), Math.min(w.L, s + .56), 5, H, 0, -1.3); }
  }
  for (const e of [-1, 1]) { const w = e < 0 ? k.side([-l, d], [-l, -d]) : k.side([l, -d], [l, d]); k.block('stone', c, w, 0, w.L, 5.6, H, 0, -.8); }
  const top = rect(-l, -d, l, d); k.cornice('stone', t, top, [[.2, H - .5, H - .2], [.5, H - .2, H + .15]]); k.cap('stone', '#a79d8b', top, H + .1); k.cap('stone', c, top, 6.6, -1);
  k.along(top, 1.15, (u, v, corner) => corner ? k.box('stone', t, u, H + .1, v, .8, 1.3, .8) : k.lathe('stone', t, u, v, [[.12, H + .1], [.2, H + .4], [.1, H + .9], [.14, H + 1.1]], 6)); k.cornice('stone', t, grow(top, -.2), [[.35, H + 1.1, H + 1.3]]);
  k.box('stone', '#4a4745', 0, .15, 0, 3.4, .35, 2); k.box('stone', '#3a3836', 0, .5, 0, 2.8, .12, 1.5); for (const u of [-3.6, 3.6]) k.box('stone', '#5a5551', u, .15, 0, .9, 1.7, .5); // the slab
  for (const v of [-2.6]) { k.lathe('bronze', '#4a3f30', 0, v, [[.5, .15], [.3, .3], [.35, .7], [.55, .9]], 12); k.lathe('lit', '#ff9a3c', 0, v, [[.22, .85], [.26, 1.1], [.1, 1.5], [0, 1.8]], 8); }
  return k.build(world.group), k;
}

export function prezydencki(world, find) {
  // u points out of the court, towards the street
  const Y = 35.9, k = new Kit(99.3, Y, -622.6, 152.2), wall = '#e9e4d6', trim = '#f6f3ea', main = tidy(k.ring(find('prezydencki', 107.5, -628, 9.9))), north = tidy(k.ring(find('prezydencki', 42.8, -630, 6.6))), south = tidy(k.ring(find('prezydencki', 71.3, -574, 6.6))), o = { mat: 'plaster', col: wall, bay: 3.9, pad: .8, min: 3 };
  k.facade(main, -4, 14, [win(1, 2.8, 1.4, { arch: true, trim }), win(5.6, 3.4, 1.5, { trim, hood: trim }), win(10.6, 1.8, 1.4, { trim })], o); k.cornice('stone', trim, main, [[.15, 4.5, 4.9], [.4, 12.9, 13.4], [.75, 13.4, 14]]); k.hip('metal', '#7f8a83', grow(main, .3), 14, 17, .7);
  for (const r of [north, south]) { k.facade(r, -4, 8.4, [win(.9, 2.7, 1.5, { arch: true, trim }), win(5.2, 2, 1.3, { trim })], o); k.cornice('stone', trim, r, [[.12, 4.3, 4.6], [.45, 7.9, 8.4]]); k.cap('tile', TILE, grow(r, .4), 8.42); }
  { // smaller parts at the back and the side
    for (const b of world.buildings) if (b.hide === 'prezydencki' && b.h > 14) { const r = k.ring(b); k.facade(r, -4, 13.4, [win(1, 2.6, 1.3), win(5.4, 2.8, 1.3, { trim }), win(10, 1.8, 1.2)], o); k.cornice('stone', trim, r, [[.4, 12.9, 13.4]]); k.cap('metal', '#7f8a83', r, 13.4); }
  }
  // the middle of the front: four pairs of columns, a balcony, an attic with statues
  const F = k.side([.4, -24], [.4, 24]), M = F.L / 2; k.block('plaster', wall, F, M - 9.5, M + 9.5, -4, 14, .9, -.5); k.block('stone', trim, F, M - 9.7, M + 9.7, 4.4, 4.95, 2.5); for (const s of [-9, -5.4, -1.8, 1.8, 5.4, 9]) { k.block('stone', trim, F, M + s - .5, M + s + .5, -4, 4.4, 2.3); pillar(k, trim, F, M + s, 4.95, 12.9, .46, 1.75); }
  for (const s of [-7.2, -3.6, 0, 3.6, 7.2]) { arch(k, 'glass', DARK, F, M + s, -.3, 3.8, 1.9, .95); k.panel('stone', trim, F, M + s - .95, M + s + .95, 5.5, 9.6, .94); k.panel('glass', GLASS, F, M + s - .72, M + s + .72, 5.6, 9.3, .98); k.panel('glass', GLASS, F, M + s - .7, M + s + .7, 10.6, 12.2, .98); }
  k.block('stone', trim, F, M - 9.9, M + 9.9, 12.9, 14, 2.5); k.block('plaster', wall, F, M - 9.4, M + 9.4, 14, 16.6, 1.8, -4); k.block('stone', trim, F, M - 9.7, M + 9.7, 16.6, 17.1, 2.2, -4.2); for (const s of [-9, -5.4, 5.4, 9]) statue(k, trim, F.p(M + s, 17.1, 1.2), 2.3, s); k.block('stone', trim, F, M - 2.6, M + 2.6, 17.1, 18.5, 1.9, .4); k.ball('stone', trim, ...F.p(M, 18.9, 1.2), .9, .9, .5, 10);
  { const p = F.p(M, 0, -2); k.bar('metal', '#c9ccc9', [p[0], 17, p[2]], [p[0], 25, p[2]], .08, .05); for (const [y, c] of [[23.6, '#e9e9e6'], [22.6, '#c23b3f']]) for (const s of [-1, 1]) k.face('plaster', c, [[p[0], y, p[2]], [p[0], y, p[2] + 3.2], [p[0], y + 1, p[2] + 3.2], [p[0], y + 1, p[2]]], [s, 0, 0]); }
  // the wings' ends on the street, the fence, four lions and Prince Józef Poniatowski
  const g = (x, z) => { const [u, v] = k.local(x, z); return [u, world.land(x, z) - Y, v]; }, fence = (a, b) => { const A = g(...a), B = g(...b), w = k.side([A[0], A[2]], [B[0], B[2]]), n = Math.round(w.L / .22), y = Math.min(A[1], B[1]); k.block('stone', trim, w, 0, w.L, y - .5, y + .5, .2, -.2); for (let i = 0; i <= n; i++) k.bar('metal', '#23282a', w.p(i / n * w.L, y + .5), w.p(i / n * w.L, y + 2.7), .025, .02, 4); k.block('metal', '#23282a', w, 0, w.L, y + 2.3, y + 2.36, .03, -.03); };
  FENCE.forEach(([a, b]) => fence(a, b));
  for (const [x, z] of [[9.1, -592.2], [5.6, -598.6], [20.4, -570.8], [23.7, -564.3]]) { const [u, y, v] = g(x, z), c = '#b9b0a0'; k.box('stone', trim, u, y - .5, v, 2.4, 2, 1.3); k.bar('stone', c, [u - .8, y + 2, v], [u + .5, y + 2.15, v], .38, .42, 8); k.ball('stone', c, u + .75, y + 2.65, v, .42, .48, .42, 10); k.ball('stone', c, u + 1.1, y + 2.55, v, .22, .2, .2, 8); for (const e of [-1, 1]) { k.bar('stone', c, [u + .4, y + 2, v + e * .3], [u + 1.1, y + 1.6, v + e * .3], .16, .13); k.bar('stone', c, [u - .8, y + 1.9, v + e * .34], [u - .2, y + 1.62, v + e * .42], .22, .14); } }
  { const [u, y, v] = g(...PRINCE), s = '#8c8580'; k.box('stone', s, u, y - .5, v, 6, 1, 4); k.box('stone', '#77706b', u, y + .5, v, 4.4, 3.6, 2.2); k.box('stone', s, u, y + 4.1, v, 4.8, .35, 2.6); horse(k, '#4f6a5c', u, y + 4.45, v, 1.7, 0, true); }
  return k.build(world.group), k;
}
const PRINCE = [25.5, -585.6], FENCE = [[[9.4, -590.3], [19.1, -572.1]], [[3.1, -602.1], [4.5, -599.4]], [[23.8, -563], [25.4, -559.7]]];
const strip = (world, [x0, z0], [x1, z1], w, h) => { const l = Math.hypot(x1 - x0, z1 - z0), a = (z1 - z0) / l * w, b = -(x1 - x0) / l * w; return { r: [x0 - a, z0 - b, x1 - a, z1 - b, x1 + a, z1 + b, x0 + a, z0 + b].map(v => Math.round(v * 10)), h, y: Math.min(world.land(x0, z0), world.land(x1, z1)), g: -1, hide: -1 }; };
// what has to be walked round in front of the palace and at the university gate
export const squareBlocks = world => [...FENCE.map(([a, b]) => strip(world, a, b, .25, 2.6)), strip(world, [PRINCE[0] - 2, PRINCE[1] + 1], [PRINCE[0] + 2, PRINCE[1] - 1], 1.9, 7), ...PIERS.map(([s0, s1]) => strip(world, gate(s0), gate(s1), .8, 7))];

const GATE = [149.7, -255.6], GD = [.4, .9165], PIERS = [[-8.9, -7.95], [-5.7, -2.15], [2.15, 5.7], [7.95, 8.9]], gate = s => [GATE[0] + GD[0] * s, GATE[1] + GD[1] * s];
export function brama(world) { // v faces the street
  const k = new Kit(GATE[0], world.land(...GATE), GATE[1], Math.atan2(GD[1], GD[0]) * 180 / Math.PI), c = '#ddd3bc', t = '#ece5d4', iron = '#22282a'; // the wide opening is for cars, the two narrow ones for people
  for (const [a, b] of PIERS) { const m = (a + b) / 2, w = b - a; if (w < 2) { k.box('stone', c, m, -.6, 0, w, 4.4, 1.2); k.box('stone', t, m, 3.8, 0, w + .4, .35, 1.6); k.lathe('stone', t, m, 0, [[.25, 4.15], [.45, 4.6], [.45, 5], [.15, 5.4]], 10); continue; }
    k.box('stone', c, m, -.6, 0, w, 7, 1.5); k.box('stone', '#b8ad96', m, -.6, 0, w + .3, 1.5, 1.8); k.box('stone', t, m, 6.4, 0, w + .7, .35, 2.2); k.box('stone', t, m, 6.75, 0, w + .3, .4, 1.8);
    for (const v of [-1, 1]) { for (const e of [-1, 1]) k.lathe('stone', t, m + e * (w / 2 - .4), v * .95, [[.36, .9], [.28, 1.2], [.26, 5.6], [.38, 6], [.4, 6.4]], 10); arch(k, 'plaster', '#a99c82', v > 0 ? k.side([m + 1, .75], [m - 1, .75]) : k.side([m - 1, -.75], [m + 1, -.75]), 1, 1.6, 4.9, 1.3, .03); statue(k, t, [m, 1.7, v * .95], 2.3, v); }
    statue(k, t, [m, 7.15, 0], 2.6, m); }
  for (const v of [-1, 1]) { const w = v > 0 ? k.side([2.4, .5], [-2.4, .5]) : k.side([-2.4, -.5], [2.4, -.5]), N = 12, f = (i, r) => { const a = Math.PI * i / N; return w.p(2.4 - Math.cos(a) * r, 5.6 + Math.sin(a) * r * .75); }; for (let i = 0; i < N; i++) { k.face('stone', t, [f(i, 2.15), f(i + 1, 2.15), f(i + 1, 2.9), f(i, 2.9)], w.N); if (v > 0) for (const [r, up] of [[2.15, -1], [2.9, 1]]) { const a = f(i, r), b = f(i + 1, r); k.face('stone', t, [a, b, [b[0], b[1], -.5], [a[0], a[1], -.5]], [(a[0] + b[0]) * up * .3, up, 0]); } } }
  k.box('stone', t, 0, 7.6, 0, 1.6, .8, 1.2); k.ball('bronze', '#5e7f6c', 0, 9, 0, .75, .75, .75, 12); for (const e of [-1, 1]) k.bar('bronze', '#c9a64c', [0, 10, 0], [e * 1.1, 10.7, 0], .28, .06); k.ball('bronze', '#c9a64c', 0, 10.3, 0, .28, .5, .25, 8); // the globe and the eagle
  for (const e of [-1, 1]) { for (let i = 0; i < 9; i++) k.bar('metal', iron, [e * 2.1, .1, -.1 - i * .23], [e * 2.1, 3.4 - i * .06, -.1 - i * .23], .03, .02, 4); for (const y of [.3, 1.6, 2.7]) k.bar('metal', iron, [e * 2.1, y, 0], [e * 2.1, y, -2], .035, .035, 4); k.box('stone', t, e * 6.8, 3.4, 0, 2.4, .4, 1); }
  return k.build(world.group), k;
}

export function bristol(world, find) {
  const o = find('bristol', 76, -545.6, 27.4), k = new Kit(74, o.y, -544, 0), wall = '#e2d6bc', trim = '#f0e8d6', ring = k.ring(o), H = 23.5, hole = o.o?.[0] && k.ring({ r: o.o[0] });
  const rows = [win(.8, 3.6, 2, { arch: true, trim, tw: .2 }), win(6.4, 2.6, 1.3, { arch: true, trim, sill: trim }), win(10.8, 2.5, 1.25, { trim, hood: trim, sill: trim }), win(15, 2.4, 1.25, { trim, sill: trim }), win(19.2, 2.2, 1.2, { arch: true, trim, sill: trim })], opt = { mat: 'plaster', col: wall, bay: 3.4, pad: .5, min: 2.4 };
  k.facade(ring, -4, H, rows, opt); k.cornice('stone', trim, ring, [[.3, 5, 5.5], [.16, 9.8, 10.1], [.2, 18.2, 18.5], [.5, 22.4, 22.9], [.9, 22.9, H]]); const top = grow(ring, -2.6); // a mansard roof round the edge
  ring.forEach((a, i) => { const j = (i + 1) % ring.length, b = ring[j]; k.face('tile', '#77483c', [[a[0], H, a[1]], [b[0], H, b[1]], [top[j][0], 27.6, top[j][1]], [top[i][0], 27.6, top[i][1]]], [b[1] - a[1], .5, a[0] - b[0]]); const w = k.side(a, b); for (let s = 2.4; s < w.L - 2; s += 3.4) { k.block('stone', trim, w, s - .75, s + .75, H, 26.2, -.5, -2.4); k.panel('glass', GLASS, w, s - .45, s + .45, 23.9, 25.7, -.45); } }); k.cap('metal', '#7a7f7c', top, 27.6, 1, hole ? [hole] : []);
  if (hole) hole.forEach((a, i) => k.wall(k.side(hole[(i + 1) % hole.length], a), 0, 27.6, rows, opt));
  // iron balconies, the rounded corner towards the Old Town side street, and its lantern
  ring.forEach((a, i) => { const w = k.side(a, ring[(i + 1) % ring.length]); if (w.L < 5) return; for (let s = 2.2; s < w.L - 2; s += 6.8) { k.block('stone', trim, w, s - 1.2, s + 1.2, 10.2, 10.45, .95); k.block('metal', '#2a3032', w, s - 1.15, s + 1.15, 11.3, 11.38, .92, .85); for (let q = -1.1; q <= 1.11; q += .22) k.bar('metal', '#2a3032', w.p(s + q, 10.45, .88), w.p(s + q, 11.3, .88), .02, .02, 4); } });
  { const u = -14.8, v = 33.4, c = circle(4, 14, u, v); k.walls('plaster', wall, c, H, 27.8); k.cornice('stone', trim, c, [[.45, 27.2, 27.8]]); for (let i = 0; i < 14; i++) { const w = k.side(c[i], c[(i + 1) % 14]); arch(k, 'glass', GLASS, w, w.L / 2, 24.2, 26.8, .9, .03); } k.lathe('bronze', COPPER, u, v, [[4.4, 27.8], [4.2, 29], [3.3, 30.6], [1.8, 31.8], [.9, 32.2]], 18); k.lathe('bronze', COPPER, u, v, [[.9, 32.2], [.85, 33.8], [1.1, 34], [.3, 35.2], [.05, 37.5]], 10); }
  return k.build(world.group), k;
}

export function ostrogski(world, find) {
  const o = find('ostrogski', 543.4, 113.5, 10.9), k = new Kit(543.4, o.y, 113.4, -18.6), wall = '#e6dcc4', trim = '#f1eadb', ring = k.ring(o), H = 15.2;
  k.walls('brick', '#96604c', grow(ring, .25), -9, 3); k.cornice('stone', '#b9ae98', ring, [[.45, 3, 3.4]]); k.facade(ring, 3.4, H, [win(4.6, 3.2, 1.5, { trim, hood: trim, sill: trim }), win(9.8, 2.6, 1.4, { trim, sill: trim })], { mat: 'plaster', col: wall, bay: 3.3, pad: .9, min: 3 });
  k.cornice('stone', trim, ring, [[.14, 8.8, 9.1], [.4, 14.2, 14.6], [.8, 14.6, H]]); for (const [u, v] of ring) if (Math.abs(u) > 5) k.box('stone', trim, u * .985, 3.4, v * .99, .9, 10.8, .9); k.hip('tile', TILE, rect(-7.4, -12.6, 7.4, 12.6), H, 21.4, .28);
  for (const e of [-1, 1]) { const w = e < 0 ? k.side([-6.9, 5], [-6.9, -5]) : k.side([6.9, -5], [6.9, 5]); k.block('plaster', wall, w, .4, w.L - .4, 3.4, H, .5, -1); k.block('stone', trim, w, 0, w.L, 14.4, H, 1.1, -1); pilasters(k, trim, w, [1, 3.7, w.L - 3.7, w.L - 1], 3.6, 14.2, .35, .75); for (const s of [2.35, w.L / 2, w.L - 2.35]) { arch(k, 'stone', trim, w, s, 4.3, 8.4, 1.7, .54); arch(k, 'glass', GLASS, w, s, 4.5, 8.1, 1.25, .58); k.panel('glass', GLASS, w, s - .6, s + .6, 10, 12.6, .55); } pediment(k, wall, trim, w, .2, w.L - .2, H, 3, 1, -5); }
  return k.build(world.group), k;
}

export function mirowska(world, find) {
  const o = find('mirowska', -1057.5, -184.5, 10.9), k = new Kit(-1057.5, o.y, -184.5, -14.1), brick = '#a55d47', pale = '#d2bf9d', dark = '#80463a', roof = '#6f7471', L = 47.4, W = 21.6, n = 9.6;
  // the hall: aisles, then the tall nave with a row of windows
  const low = rect(-L + 1, -W, L - 1, W); k.facade(low, -2, 7.6, [win(1.3, 4.6, 2.6, { arch: true, trim: pale, frame: '#3b4644' })], { mat: 'brick', col: brick, bay: 5.2, pad: 1, min: 8, pier: [.9, .45, -2, 7.2], pierCol: dark }); k.cornice('stone', pale, low, [[.2, .7, .95], [.35, 7, 7.3], [.6, 7.3, 7.6]]);
  for (const e of [-1, 1]) k.face('metal', roof, [[-L + 1, 7.6, e * W], [L - 1, 7.6, e * W], [L - 1, 10, e * n], [-L + 1, 10, e * n]], [0, 1, 0]);
  k.facade(rect(-L + 1, -n, L - 1, n), 7.6, 14, [win(10.8, 2.2, 3.2, { frame: '#3b4644' })], { mat: 'brick', col: brick, bay: 5.2, pad: 1, min: 25 }); k.gable('metal', roof, [-L + 1, 0], [L - 1, 0], n, 14, 18.6, 'brick', brick, .5); k.box('glass', '#53646a', 0, 17.6, 0, L * 1.7, 1.8, 3.4); k.gable('metal', roof, [-L * .86, 0], [L * .86, 0], 1.8, 19.4, 20.4, 'metal', roof, .2);
  for (const e of [-1, 1]) { // the two fronts, with a great arched window between two turrets
    const F = e < 0 ? k.side([-L, W], [-L, -W]) : k.side([L, -W], [L, W]), M = F.L / 2; k.block('brick', brick, F, 0, F.L, -2, 8.6, 0, -1.4); k.block('brick', brick, F, M - n - .4, M + n + .4, 8.6, 14.6, 0, -1.4); k.face('brick', brick, [F.p(M - n, 14.6, 0), F.p(M + n, 14.6, 0), F.p(M, 20.6, 0)], F.N); k.face('brick', brick, [F.p(M - n, 14.6, -1.4), F.p(M + n, 14.6, -1.4), F.p(M, 20.6, -1.4)], F.N.map(q => -q));
    for (const q of [-1, 1]) for (const [y0, y1, d] of [[0, .8, .35]]) k.face('stone', pale, [F.p(M + q * (n + .4), 14.6 + y0, d), F.p(M, 20.6 + y0, d), F.p(M, 20.6 + y1, d), F.p(M + q * (n + .4), 14.6 + y1, d)], F.N), k.face('stone', pale, [F.p(M + q * (n + .4), 14.6 + y1, d), F.p(M, 20.6 + y1, d), F.p(M, 20.6 + y1, -1.6), F.p(M + q * (n + .4), 14.6 + y1, -1.6)], [F.d[0] * q, 1.5, F.d[1] * q]);
    arch(k, 'stone', pale, F, M, 6.4, 15.6, 11.6, .05); arch(k, 'glass', GLASS, F, M, 6.7, 15.1, 10.6, .1); for (const s of [-3.6, -1.8, 0, 1.8, 3.6]) k.block('stone', dark, F, M + s - .12, M + s + .12, 6.7, 15 - s * s * .18, .2); k.block('stone', dark, F, M - 5.2, M + 5.2, 9.8, 10, .2);
    for (const s of [-3.7, 0, 3.7]) { arch(k, 'stone', pale, F, M + s, -.4, 5, 3, .06); arch(k, 'glass', DARK, F, M + s, -.4, 4.6, 2.3, .12); } for (const s of [4.2, 8.2, F.L - 8.2, F.L - 4.2]) { arch(k, 'stone', pale, F, s, .8, 6.2, 2.9, .05); arch(k, 'glass', GLASS, F, s, 1.1, 5.9, 2.3, .1); }
    k.block('stone', pale, F, 0, F.L, 5.6, 5.85, .12); k.block('stone', pale, F, -.2, F.L + .2, 8.1, 8.6, .4, -1.6); { arch(k, 'stone', pale, F, M, 16.4, 19, 2.6, .06); arch(k, 'plaster', '#f0ece0', F, M, 16.65, 18.75, 2.1, .1); k.block('metal', '#222', F, M - .05, M + .05, 17.7, 18.5, .14); k.block('metal', '#222', F, M, M + .55, 17.66, 17.76, .14); }
    for (const q of [-1, 1]) { const c = F.p(M + q * (n + 1.3), 0, -.7); k.box('brick', brick, c[0], -2, c[2], 3, 18.6, 3); k.box('stone', pale, c[0], 13.2, c[2], 3.3, .35, 3.3); k.box('stone', pale, c[0], 16.6, c[2], 3.6, .5, 3.6); k.lathe('metal', roof, c[0], c[2], [[2.4, 17.1], [.08, 21.2]], 4, Math.PI / 4, false); for (const y of [9.6, 14.1]) arch(k, 'glass', DARK, F, M + q * (n + 1.3), y, y + 2, .9, .84); const e2 = F.p(q < 0 ? 1.2 : F.L - 1.2, 0, -.7); k.box('brick', dark, e2[0], -2, e2[2], 2.6, 12, 2.6); k.box('stone', pale, e2[0], 10, e2[2], 3, .4, 3); k.lathe('metal', roof, e2[0], e2[2], [[2, 10.4], [.06, 13]], 4, Math.PI / 4, false); }
  }
  return k.build(world.group), k;
}
