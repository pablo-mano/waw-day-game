// The Zachęta gallery on Małachowski Square and the National Philharmonic between Moniuszki, Jasna and Sienkiewicza streets.
import { Kit, rect, grow, picture } from './kit.js';
import { win, arch, pillar, pediment, statue } from './route.js';

const IRON = '#23211f', WOOD = '#33221a', PANE = '#33424b';
// spaced capitals, w by h metres
const letters = (k, text, col, p, w, h, n) => k.sign(picture(2048, Math.round(2048 * h / w), (c, W, H) => { c.fillStyle = col; c.font = `600 ${Math.round(H * .92)}px Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; [...text].forEach((q, i) => c.fillText(q, (i + .5) * W / text.length, H * .54)); }), ...p, w, h, n);
const dentils = (k, col, w, s0, s1, y, out, step = .62) => { for (let s = s0 + step / 2; s < s1; s += step) k.block('stone', col, w, s - .15, s + .15, y, y + .28, out + .24, out); };
const capital = (k, col, w, s, y, r, out) => { const p = w.p(s, y, out); k.lathe('stone', col, p[0], p[2], [[r, y], [r * 1.15, y + r * .5], [r * 1.1, y + r * 1.1], [r * 1.55, y + r * 1.9]], 12); k.box('stone', col, p[0], y + r * 1.9, p[2], r * 3, r * .35, r * 3, Math.atan2(w.d[1], w.d[0])); };

const ZA = [-241, -199, 250.6], ZP = [-7.6, 9.5], ZF = 22.9; // where the model stands; the two ends of its portico; the line of its front
export function zacheta(world, find) {
  // u runs north along the front, v faces the square
  const o = find('zacheta', -241.1, -199.1, 10.9), k = new Kit(ZA[0], o.y, ZA[1], ZA[2]), wall = '#dedad1', trim = '#eae7df', base = '#a9a294', zinc = '#5f6765', grey = '#938c80', S = 14.6;
  const ring = [[22, ZF], [24, 20.5], [27.7, 20.5], [27.8, 6.4], [26.7, 6.2], [24.4, -20.4], [20.9, -22.4], [-26.4, -23.9], [-22.4, 13.7], [-21.8, 20.6], [-19.8, ZF]];
  // cellar windows, a rusticated storey with round-topped windows, and the halls above; on two sides the halls have blank panels instead of windows
  const side = (w, blank) => {
    const many = w.L > 3.4, n = Math.max(1, Math.round((w.L - .6) / 4.05)), B = (w.L - .6) / n, opt = { bay: 4.05, pad: .3, min: 3.4 }, at = i => .3 + i * B;
    k.wall(w, -3, 2.7, [win(.7, 1.15, 1.2, { frame: IRON, fw: .03 })], { ...opt, mat: 'stone', col: base }); k.wall(w, 2.7, 7.4, [win(3.5, 2.75, 1.55, { arch: true, trim, frame: trim })], { ...opt, mat: 'stone', col: wall }); k.wall(w, 7.4, S, blank ? [] : [win(9.1, 2.75, 1.6, { arch: true, trim, frame: trim, sill: trim })], { ...opt, mat: 'plaster', col: wall }); if (!many) return;
    for (let i = 0; i < n; i++) { const s = at(i + .5); k.block('stone', trim, w, s - .22, s + .22, 6.3, 7.3, .24); if (blank) { k.block('stone', trim, w, s - 1.3, s + 1.3, 9, 12, .1); k.panel('plaster', wall, w, s - 1.1, s + 1.1, 9.2, 11.8, .11); } else { k.block('stone', trim, w, s - 1.2, s + 1.2, 8.75, 8.95, .32); for (const e of [-.85, .85]) k.block('stone', trim, w, s + e - .12, s + e + .12, 8, 8.75, .22); k.block('stone', trim, w, s - .16, s + .16, 11.85, 12.5, .2); } }
    for (let i = 1; i < n; i++) { const p = w.p(at(i), 0, .16); k.box('stone', trim, p[0], 7.7, p[2], .8, .3, .5, Math.atan2(w.d[1], w.d[0])); k.lathe('stone', trim, p[0], p[2], [[.36, 8], [.3, 8.2], [.27, 12.3]], 12); k.block('stone', trim, w, at(i) - .42, at(i) + .42, 12.3, 12.7, .5); }
    for (const s of [.55, w.L - .55]) { k.block('stone', wall, w, s - .55, s + .55, 2.9, 12, .16); k.block('stone', trim, w, s - .6, s + .6, 12, 12.7, .3); } dentils(k, trim, w, 0, w.L, 13.15, .18);
  };
  ring.forEach((a, i) => { if (i === ring.length - 1) return; const w = k.side(ring[i + 1], a); side(w, w.L > 10 && w.n[0] < .8); });
  for (const [a, b] of [[22, ZP[1]], [ZP[0], -19.8]]) side(k.side([a, ZF], [b, ZF]), false);
  const open = [...ring, [-7.1, ZF], [-7.1, 20.5], [9, 20.5], [9, ZF]]; k.cornice('stone', trim, open, [[.25, 2.5, 2.9], [.3, 7.35, 7.7], [.18, 12.7, 13.45], [.55, 13.45, 13.7], [.8, 13.7, 14]]); k.cap('metal', zinc, ring, 14.3);
  { const top = grow(open, -.15); k.cornice('stone', grey, top, [[.12, 14, 14.3], [.16, S + .7, S + .95]]); k.walls('stone', grey, top, 14, S + .95); k.walls('stone', grey, [...grow(top, -.3)].reverse(), 14, S + .95); k.along(top, 4.05, (u, v) => { k.box('stone', grey, u, S + .9, v, .55, .35, .55); k.ball('stone', grey, u, S + 1.5, v, .25, .28, .25, 8); }, 5); }
  for (const [u, v] of [[21.2, 22], [-19.1, 22]]) { k.box('stone', grey, u, 14, v, 1.9, 1.9, 1.7); k.box('stone', grey, u, 15.9, v, 2.2, .25, 2); k.lathe('stone', grey, u, v, [[.85, 16.15], [.8, 16.7], [.45, 17.3], [0, 17.6]], 10); }
  // glass roofs over the exhibition halls
  for (const [u0, v0, u1, v1, h] of [[-18.5, -19.5, 21, -8, 3], [-17.5, 4.5, 22, 14, 3], [-7, -6, 10, 3, 4.4]]) { const r = rect(u0, v0, u1, v1); k.walls('plaster', wall, r, 14.2, S + .9); k.hip('glass', '#5c7078', r, S + .9, S + h, .55); for (let u = u0 + 1.6; u < u1; u += 1.6) for (const [v, e] of [[v0, 1], [v1, -1]]) { const c = (u0 + u1) / 2, q = c + (u - c) * .55, m = (v0 + v1) / 2 - e * (v1 - v0) * .275; k.bar('metal', '#8e9694', [u, S + .95, v], [q, S + h + .03, m], .05, .05, 4); } }

  // the portico: three doors behind two marble columns, between two broad piers
  const G = k.side([ZP[1], 24.1], [ZP[0], 24.1]), L = G.L, C = L / 2, P = 3, back = -2.9, T = 14.4, F = 1.3;
  for (const s of [0, L - P]) { k.block('stone', base, G, s - .12, s + P + .12, -3, 2.7, .12, -4); k.block('stone', wall, G, s, s + P, 2.7, 13.1, 0, -4); k.block('stone', trim, G, s - .1, s + P + .1, 13.1, 13.4, .1, -4); k.block('stone', trim, G, s - .2, s + P + .2, 13.4, T, .3, -4); for (let i = 0; i < 6; i++) k.ball('stone', trim, ...G.p(s + .25 + i * .5, 13.85, .3), .24, .42, .2, 6); }
  k.block('stone', wall, G, P, L - P, -3, T, back, -4); k.block('stone', trim, G, P, L - P, 7.4, 7.7, back + .2, back);
  for (let i = 0; i < 6; i++) k.block('stone', '#aaa598', G, P, L - P, i ? i * F / 6 : -2, (i + 1) * F / 6, .5 - i * .34, back);
  const bay = (L - P * 2) / 3; for (const e of [-1, 0, 1]) { const s = C + e * bay;
    arch(k, 'stone', trim, G, s, F, 6.7, 2.7, back + .05); arch(k, 'plaster', WOOD, G, s, F, 6.45, 2.25, back + .1); arch(k, 'glass', PANE, G, s, 5.3, 6.3, 1.9, back + .13); for (const q of [-.55, .55]) { k.block('bronze', '#4a3226', G, s + q - .45, s + q + .45, F + .3, 3, back + .16, back + .1); k.block('bronze', '#4a3226', G, s + q - .45, s + q + .45, 3.2, 5, back + .16, back + .1); } k.block('stone', trim, G, s - .2, s + .2, 6.6, 7.4, back + .28, back);
    arch(k, 'stone', trim, G, s, 9, 12, 2, back + .05); arch(k, 'glass', PANE, G, s, 9.1, 11.85, 1.6, back + .1); k.block('stone', trim, G, s - .04, s + .04, 9.1, 11.8, back + .14, back); k.block('stone', trim, G, s - .8, s + .8, 10.7, 10.8, back + .14, back); k.block('stone', trim, G, s - 1.15, s + 1.15, 8.75, 8.95, back + .3, back); k.block('stone', '#b39a72', G, s - .7, s + .7, 8.05, 8.6, back + .08, back);
    for (const q of [-.75, 0, .75]) k.ball('stone', trim, ...G.p(s + q, 12.7 - Math.abs(q) * .5, back + .12), .5, .55, .25, 8); // reliefs over the windows
  }
  for (const e of [-.5, .5]) { const s = C + e * bay, p = G.p(s, 0, -1); for (let i = 0; i < 4; i++) k.block('stone', '#b8a47c', G, s - 1 + (i % 2) * .06, s + 1 - (i % 2) * .06, i ? i * .72 : -2, (i + 1) * .72, -(i % 2) * .06, -2); k.lathe('stone', '#8b867d', p[0], p[2], [[.88, 2.88], [.92, 3.1], [.74, 3.35], [.7, 3.6], [.71, 7], [.61, 13]], 18); capital(k, '#7b756b', G, s, 13, .62, -1); }
  k.block('stone', trim, G, 0, L, T, 14.9, .1, -4); k.block('plaster', wall, G, 0, L, 14.9, 16.6, 0, -4); k.block('stone', trim, G, -.2, L + .2, 16.6, 16.85, .25, -4); dentils(k, trim, G, 0, L, 16.85, .2); k.block('stone', trim, G, -.1, L + .1, 16.85, 17.2, .2, -4); k.block('stone', trim, G, -.6, L + .6, 17.2, 17.6, .95, -4);
  for (const s of [-.2, L + .2]) { const w = s < 0 ? k.side([ZP[1], 14], [ZP[1], 24.1]) : k.side([ZP[0], 24.1], [ZP[0], 14]); k.block('plaster', wall, w, 0, w.L, 14, 17.6, 0, -.4); }
  letters(k, 'ARTIBVS', '#c8942c', G.p(C, 15.75, .06), 10.4, .95, G.n);
  pediment(k, wall, trim, G, 0, L, 17.6, 4.1, .95, -10); k.gable('metal', zinc, [(ZP[0] + ZP[1]) / 2, 24.4], [(ZP[0] + ZP[1]) / 2, 14], L / 2 + .3, 17.75, 21.95, 'plaster', wall, .3);
  k.face('stone', wall, [G.p(-.5, 17.65, .5), G.p(-.5, 18, .5), G.p(C, 22.1, .5), G.p(L + .5, 18, .5), G.p(L + .5, 17.65, .5)], G.N); // closes the slit under the slopes of the gable
  for (const s of [-.5, L + .5]) k.face('stone', trim, [G.p(s, 17.6, .95), G.p(C, 21.6, .95), G.p(C, 21.6, .4), G.p(s, 17.6, .4)], [0, -1, 0]);
  { // art with raised arms and wings, and the figures that sit around it
    const bar = (a, b, r, q = r) => k.bar('stone', trim, G.p(C + a[0], 17.6 + a[1], .72), G.p(C + b[0], 17.6 + b[1], .8), r, q, 8), head = (s, y, r = .22) => k.ball('stone', trim, ...G.p(C + s, 17.6 + y, .85), r, r * 1.2, r, 8);
    bar([0, .2], [0, 1.5], .75, .42); bar([0, 1.5], [0, 2.3], .42, .45); head(0, 2.85, .26); for (const e of [-1, 1]) { bar([e * .35, 2.25], [e * 1.05, 2.45], .16, .13); bar([e * 1.05, 2.45], [e * 1.45, 3], .13, .08); k.ball('stone', trim, ...G.p(C + e * 1.5, 19.2, .62), .95, .5, .14, 8);
      bar([e * 1.5, .15], [e * 1.9, 1.05], .42, .28); head(e * 1.95, 1.4); bar([e * 1.5, .3], [e * .8, .3], .24, .15); bar([e * 3, .15], [e * 3.2, 1], .4, .26); head(e * 3.25, 1.32); bar([e * 3, .3], [e * 4.6, .2], .26, .12); bar([e * 4.6, .2], [e * 5.8, .12], .16, .06); }
  }
  for (const e of LAMPS) { // two bronze candelabra on pedestals beside the stairs
    const [u, v] = e; k.box('stone', '#b8a98a', u, -2, v, 1.7, 4.3, 1.5); k.box('stone', trim, u, 2.3, v, 2, .25, 1.8); k.lathe('bronze', IRON, u, v, [[.6, 2.55], [.45, 2.8], [.5, 3.2], [.2, 3.7], [.3, 4.2], [.12, 4.6], [.1, 5.6]], 10);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, x = u + Math.cos(a) * .6, z = v + Math.sin(a) * .6; k.bar('bronze', IRON, [u, 5, v], [x, 5.3, z], .06, .05); k.ball('lit', '#f3ede0', x, 5.55, z, .2, .2, .2, 8); } k.ball('lit', '#f3ede0', u, 5.85, v, .24, .24, .24, 8);
  }
  return k.build(world.group), k;
}
const LAMPS = [[8, 25.4], [-6.1, 25.4]];

const FA = [-254, 336, -21.9]; // where the Philharmonic stands
export function filharmonia(world, find) {
  // u runs along Sienkiewicza Street, v faces it
  const o = find('filharmonia', -255.35, 343.75, 16.5), k = new Kit(FA[0], o.y, FA[1], FA[2]), wall = '#d8d0bd', trim = '#e3dccb', granite = '#8f8b84', wood = '#5a2f22', B = 5, H = 16.6;
  const ring = [[-25.5, 35.4], [18, 35.5], [15.7, -22.5], [-26.2, -22.4]], S = k.side(ring[1], ring[0]), sides = [k.side(ring[2], ring[1]), k.side(ring[3], ring[2]), k.side(ring[0], ring[3])];
  const doors = win(.8, 3.2, 1.95, { arch: true, deep: .6, frame: IRON, fw: .04 }), bays = (w, s0, s1, y0, y1, rows, opt) => { const p = w.p(s0, 0), q = w.p(s1, 0); k.wall(k.side([p[0], p[2]], [q[0], q[2]]), y0, y1, rows, { mat: 'stone', col: wall, bay: 3.75, ...opt }); };
  const lines = (w, s0, s1) => { for (let y = 1.25; y < 4.6; y += .5) k.block('stone', '#bdb5a2', w, s0, s1, y, y + .05, .015); }; // the joints of the ground floor
  for (const w of sides) { // blank corners, and between them half-columns with three rows of windows
    const c = 8.6, a = c, b = w.L - c, n = Math.round((b - a) / 3.75), D = (b - a) / n; bays(w, a, b, -3, B, [doors]); k.block('stone', granite, w, 0, w.L, -3, .7, .06);
    bays(w, a, b, B, H, [win(5.8, 1.3, 1.4, { frame: wood, trim }), win(8, 3.3, 1.5, { frame: wood, trim, sill: trim }), win(12.2, 1.6, 1.4, { frame: wood, trim })]);
    for (const [s0, s1] of [[0, a], [b, w.L]]) { k.block('stone', wall, w, s0, s1, .7, B, .25, -1); lines(k.side(...[s0, s1].map(s => { const p = w.p(s, 0, .25); return [p[0], p[2]]; })), 0, s1 - s0); k.block('stone', wall, w, s0, s1, B, 14, .25, -1); }
    for (let i = 0; i <= n; i++) { const s = Math.max(a + .5, Math.min(b - .5, a + i * D)), p = w.p(s, 0, .12); k.box('stone', trim, p[0], 5.4, p[2], 1.2, .3, .9, Math.atan2(w.d[1], w.d[0])); k.lathe('stone', trim, p[0], p[2], [[.52, 5.7], [.46, 6], [.4, 13.3]], 14); ionic(k, trim, w, s, 13.3, .42, .12); }
  }
  // the front: seven arches with stairs, and a loggia with eight Ionic columns above them
  const a = 8.5, b = S.L - 9.1, N = 7, D = (b - a) / N, back = -2.9, at = i => a + i * D;
  for (const [s0, s1] of [[0, a], [b, S.L]]) { k.block('stone', wall, S, s0, s1, .7, 14, 0, -3); lines(S, s0, s1); k.block('stone', granite, S, s0, s1, -3, .7, .06); }
  bays(S, a, b, -3, B, [doors], { bay: D }); k.cap('stone', '#b0a895', [S.p(a, 0), S.p(b, 0), S.p(b, 0, back), S.p(a, 0, back)].map(p => [p[0], p[2]]), 5.4); k.block('stone', wall, S, a, b, B, 14, back, back - .5);
  for (let i = 0; i < N; i++) { const s = at(i + .5); for (let j = 0; j < 3; j++) k.block('stone', granite, S, s - 1.5 + j * .1, s + 1.5 - j * .1, j ? j * .27 : -2, (j + 1) * .27, 1 - j * .34);
    k.block('stone', trim, S, s - .95, s + .95, 5.4, 8.7, back + .1, back); k.panel('glass', PANE, S, s - .7, s + .7, 5.5, 8.4, back + .14); for (const q of [-.7, 0, .7]) k.block('plaster', wood, S, s + q - .07, s + q + .07, 5.4, 8.4, back + .2, back + .1); for (const y of [7.4, 8.33]) k.block('plaster', wood, S, s - .7, s + .7, y, y + .12, back + .2, back + .1);
    k.block('metal', IRON, S, s - 1.25, s + 1.25, 6.38, 6.44, -.42, -.48); for (let q = -1.2; q <= 1.21; q += .2) k.bar('metal', IRON, S.p(s + q, 5.4, -.45), S.p(s + q, 6.4, -.45), .02, .02, 4); // railings
    if (i) { k.block('stone', trim, S, at(i) - .55, at(i) + .55, 1.1, 2.4, .08); k.panel('plaster', ['#9fc3bd', '#d9b36a', '#c98f9b', '#7fa7b8'][i % 4], S, at(i) - .45, at(i) + .45, 1.2, 2.3, .1); k.block('stone', trim, S, at(i) - .4, at(i) + .4, 5.4, 13.6, back + .2, back); } } // posters below, pilasters behind the columns
  for (let i = 0; i <= N; i++) { const s = Math.max(a + .72, Math.min(b - .72, at(i))), p = S.p(s, 0, -.75); k.box('stone', trim, p[0], 5.4, p[2], 1.5, .3, 1.5, 0); k.lathe('stone', trim, p[0], p[2], [[.72, 5.7], [.74, 5.9], [.6, 6.1], [.58, 6.3], [.58, 9], [.5, 13.2]], 18); ionic(k, trim, S, s, 13.2, .54, -.75); }
  for (const i of [2, 4]) statue(k, '#dcd8ce', S.p(at(i + .5), 5.4, -.55), 2.4, i); // Chopin and Moniuszko
  k.block('stone', wall, S, a, b, 14, H, 0, -3.4); k.cornice('stone', trim, ring, [[.3, B - .1, B + .15], [.5, B + .15, 5.4], [.3, 14, 14.3], [.42, 15.5, 15.75], [.9, 16.05, 16.35], [1.15, 16.35, H]]); for (const w of [S, ...sides]) { k.block('stone', wall, w, 0, w.L, 14, 16.1, .25, -.5); dentils(k, trim, w, 0, w.L, 15.77, .25, .5); }
  letters(k, 'FILHARMONIA NARODOWA', '#4d463a', S.p((a + b) / 2, 14.9, .3), 22.5, .9, S.n); { const E = sides[0]; for (const [w, s, out] of [[S, 4, .04], [E, E.L - 4, .29]]) letters(k, 'SALA KONCERTOWA', '#1e6b4c', w.p(s, 4.1, out), 6.4, .55, w.n); }
  // a balustrade between solid corners, and the metal-clad attic behind it
  for (const w of [S, ...sides]) { const c = w === S ? a : 8.6, e = w === S ? b : w.L - c, n = Math.round((e - c) / 3.75), d = (e - c) / n; for (const [s0, s1] of [[0, c], [e, w.L]]) { k.block('stone', wall, w, s0, s1, H, 17.75, .1, -.7); k.block('stone', trim, w, s0, s1, 17.75, 18, .22, -.8); } k.block('stone', trim, w, c, e, H, 16.85, .1, -.5); k.block('stone', trim, w, c, e, 17.6, 17.8, .1, -.5); for (let i = 0; i < n; i++) { if (i) k.block('stone', wall, w, c + i * d - .35, c + i * d + .35, H, 17.95, .14, -.55); for (let s = c + i * d + .55; s < c + (i + 1) * d - .4; s += .36) k.block('stone', trim, w, s - .08, s + .08, 16.85, 17.6, -.1, -.28); } }
  k.cap('metal', '#767c79', ring, H); for (const r of [rect(-22.5, -18, -14.5, 32), rect(5, -18, 12.5, 32), rect(-14.5, -18, 5, 24)]) { k.prism('metal', '#c4b48f', r, H, 19.6); k.cornice('metal', '#a59674', r, [[.15, 19.4, 19.65]]); }
  return k.build(world.group), k;
}
// the capital of an Ionic column: two rolls under a slab
function ionic(k, col, w, s, y, r, out) { const f = r * 1.15; for (const e of [-1, 1]) { const q = s + e * r * 1.2; k.bar('stone', col, w.p(q, y + r * .55, out - f), w.p(q, y + r * .55, out + f), r * .5, r * .5, 10); for (const o of [-f, f]) k.ball('stone', col, ...w.p(q, y + r * .55, out + o), r * .48, r * .48, r * .1, 8); } k.block('stone', col, w, s - r * 1.3, s + r * 1.3, y + r * .5, y + r * 1.05, out + f * .9, out - f * .9); k.block('stone', col, w, s - r * 1.6, s + r * 1.6, y + r * 1.05, 14, out + f * 1.05, out - f * 1.05); }

// what has to be walked round although the map leaves it open: the stairs of Zachęta, its lamps, and the arches of the Philharmonic
export function artsBlocks(world) {
  const block = ([x, z, deg], [u0, v0, u1, v1], h) => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return { r: rect(u0, v0, u1, v1).flatMap(([u, v]) => [Math.round((x + u * c - v * s) * 10), Math.round((z + u * s + v * c) * 10)]), h, y: world.land(x, z), g: -1, hide: -1 }; };
  return [block(ZA, [-4.7, 21, 6.6, 24.6], 14), ...LAMPS.map(([u, v]) => block(ZA, [u - .9, v - .8, u + .9, v + .8], 6)), block(FA, [-16.4, 32, 9.5, 35.4], 5)];
}
