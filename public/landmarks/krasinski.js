// Krasiński Palace: the front on the square, the garden front between its two pavilions, and the sculpture in both gables.
import { Kit, rect, grow, rnd } from './kit.js';
import { DARK, win, arch, pediment, statue } from './route.js';

const X = -760.6, Z = -1308.4, TURN = 55.9; // u runs along the palace, the square is at -v and the garden at +v
const WALL = '#e6decb', TRIM = '#f4efe2', BASE = '#d3c9b2', ROOF = '#7f9a8b', GLASS = '#2b3840';

// the pillars under the two balconies, as places on the map, so that one walks round them
export const PILLARS = [-1.5, -.5, .5, 1.5].flatMap(q => [-15.6, 15.7].map(v => { const a = TURN * Math.PI / 180, u = q * 3.96; return [X + u * Math.cos(a) - v * Math.sin(a), Z + u * Math.sin(a) + v * Math.cos(a)]; }));

const pilaster = (k, w, s, y0, y1, r, d) => { k.block('stone', BASE, w, s - r * 1.25, s + r * 1.25, y0, y0 + .5, d * 1.4); k.block('stone', TRIM, w, s - r, s + r, y0 + .5, y1 - 1, d); for (const [g, a, b] of [[1.1, 1, .7], [1.3, .7, .35], [1.5, .35, 0]]) k.block('stone', TRIM, w, s - r * g, s + r * g, y1 - a, y1 - b, d * (1 + g * .35)); };
const rail = (k, w, s0, s1, y, out = 0) => { const n = Math.max(1, Math.round((s1 - s0) / .42)), m = Math.max(1, Math.round((s1 - s0) / 4)); k.block('stone', TRIM, w, s0, s1, y, y + .18, out + .15, out - .2); k.block('stone', TRIM, w, s0, s1, y + .88, y + 1.06, out + .15, out - .2); for (let i = 0; i < n; i++) { const p = w.p(s0 + (i + .5) * (s1 - s0) / n, 0, out - .02); k.lathe('stone', TRIM, p[0], p[2], [[.07, y + .18], [.12, y + .4], [.05, y + .7], [.09, y + .88]], 5); } for (let i = 0; i <= m; i++) { const s = Math.max(s0 + .25, Math.min(s1 - .25, s0 + i * (s1 - s0) / m)); k.block('stone', TRIM, w, s - .25, s + .25, y, y + 1.12, out + .2, out - .25); } };
// a garland between two points of the wall
const swag = (k, w, s, y, r, out) => { for (let i = 0; i < 6; i++) { const f = t => w.p(s + (t / 3 - 1) * r, y - Math.sin(t / 6 * Math.PI) * r * .45, out); k.bar('stone', TRIM, f(i), f(i + 1), .07 + .05 * Math.sin((i + .5) / 6 * Math.PI), .07 + .05 * Math.sin((i + 1) / 6 * Math.PI), 5); } };
// the triumph of Corvinus: people in relief, tallest in the middle, with a horse and a chariot
function relief(k, w, y, half, h, out) {
  const M = w.L / 2; for (let i = -7; i <= 7; i++) { const s = i * half / 8.6, t = (h - .7) * (1 - Math.abs(s) / half) * (.86 + rnd(i * 3.7) * .14); if (t < .5) continue; const lean = (rnd(i * 5.1) - .5) * .5, r = Math.min(.24, t * .13), p = (a, b, o = 0) => w.p(M + s + a, y + b, out + o); if (i === -3 || i === 3) { k.bar('stone', TRIM, p(-.8, t * .45), p(.7, t * .5), .3, .32, 7); k.bar('stone', TRIM, p(.6, t * .55), p(1, t * .9), .2, .13, 6); k.bar('stone', TRIM, p(1, t * .92), p(1.35, t * .75), .13, .08, 6); for (const g of [-.7, -.4, .4, .75]) k.bar('stone', TRIM, p(g, t * .4), p(g + .15, 0), .1, .06, 5); continue; } k.bar('stone', TRIM, p(0, 0), p(lean * .5, t * .5), r * 1.2, r, 7); k.bar('stone', TRIM, p(lean * .5, t * .5), p(lean, t * .82), r * 1.05, r * 1.15, 7); k.ball('stone', TRIM, ...p(lean, t * .93), r * .7, r * .85, r * .7, 7); k.bar('stone', TRIM, p(lean, t * .78), p(lean + (i % 2 ? .55 : -.55), t * (.6 + rnd(i) * .35), .1), r * .4, r * .3, 5); }
}

export function krasinski(world) {
  const k = new Kit(X, 32.5, Z, TURN), EAVES = 15, out = 38.9;
  const low = win(1.3, 2.7, 1.45, { trim: TRIM }), main = win(6.4, 3.5, 1.55, { trim: TRIM, sill: TRIM, hood: TRIM }), up = win(11.7, 1.7, 1.45, { trim: TRIM }), opt = { mat: 'plaster', col: WALL, bay: 4, pad: .5, min: 3.4 };
  // the outline, clockwise from the north end of the front
  const ring = [[-out, -13.9], [-21.8, -13.9], [-21.8, -13.1], [-10.7, -13.1], [-10.7, -14.1], [10.7, -14.1], [10.7, -13.1], [21.8, -13.1], [21.8, -13.9], [out, -13.9], [out, -6.4], [34.4, -6.4], [34.4, 6.4], [out, 6.4], [out, 14.3], [23.5, 14.3], [23.5, 9.5], [10.3, 9.5], [10.3, 14.2], [-10.3, 14.2], [-10.3, 9.5], [-23.5, 9.5], [-23.5, 14.3], [-out, 14.3], [-out, 6.4], [-34.4, 6.4], [-34.4, -6.4], [-out, -6.4]];
  k.facade(ring, -3, EAVES - 1.4, [low, main, up], opt); k.walls('plaster', WALL, ring, EAVES - 1.4, EAVES);
  // joints of the ground floor, the bands and the main cornice
  k.cornice('stone', BASE, ring, [[.18, -3, .7]]); for (let y = 1.05; y < 4.7; y += .6) if (y > 4 || y < 1.3) k.cornice('stone', TRIM, ring, [[.05, y, y + .1]]); k.cornice('stone', TRIM, ring, [[.2, 4.7, 5], [.3, 5, 5.25], [.12, 13.3, 13.5], [.3, 14, 14.35], [.6, 14.35, 14.7], [.85, 14.7, EAVES]]);
  // roofs: long ones on both sides, and one across the middle between the two gables
  k.cap('metal', '#73877c', ring, EAVES); const hip = r => k.hip('metal', ROOF, r, EAVES + .05, 19, .42); hip(rect(-34.6, -12.4, -9, 9)); hip(rect(9, -12.4, 34.6, 9)); k.gable('metal', ROOF, [0, -13.4], [0, 13.4], 10.6, EAVES, 20, 'plaster', WALL, .1);
  for (const [u, v] of [[-26, -3], [-15, 3], [15, 3], [26, -3]]) { k.box('plaster', '#cfc3ab', u, 16, v, 1.7, 5, 1.1); k.box('stone', TRIM, u, 21, v, 2, .25, 1.4); }
  // the pavilions on the garden stand higher
  for (const e of [-1, 1]) { const r = rect(Math.min(e * 23.5, e * out), 6.6, Math.max(e * 23.5, e * out), 14.3); k.walls('plaster', WALL, r, EAVES, 16.6); k.cornice('stone', TRIM, r, [[.35, 16.4, 16.8]]); k.hip('metal', ROOF, grow(r, .3), 16.8, 18.8, .5); }
  const F = k.side([-10.7, -14.1], [10.7, -14.1]), G = k.side([10.3, 14.2], [-10.3, 14.2]);
  for (const w of [F, G]) {
    const L = w.L, M = L / 2, B = (L - 1.6) / 5; // the middle: five windows between tall pilasters, then the gable
    for (let i = 0; i <= 5; i++) pilaster(k, w, .8 + i * B, 5.25, 13.6, .5, .42); k.block('stone', TRIM, w, -.1, L + .1, 13.6, 14, .5); k.block('stone', TRIM, w, -.3, L + .3, 14, EAVES, .95);
    pediment(k, '#d8ceb6', TRIM, w, 0, L, EAVES, 5, 1, -1.2); relief(k, w, EAVES + .3, L / 2 - .6, 4.6, .78);
    for (const [s, y] of [[M, 20.4], [-.1, 15.5], [L + .1, 15.5]]) { const p = w.p(s, 0, .1); k.box('stone', TRIM, p[0], y - .3, p[2], .9, .7, .9); statue(k, TRIM, [p[0], y + .4, p[2]], 2.4, s); }
    for (let i = 0; i < 5; i++) { const s = .8 + (i + .5) * B; swag(k, w, s, 11.2, .85, .1); }
    // the ground floor opens in three arches under a balcony
    for (const q of [-1, 0, 1]) { arch(k, 'stone', TRIM, w, M + q * B, -.6, 4.45, 2.7, .22); arch(k, 'glass', DARK, w, M + q * B, -.6, 4.1, 2.05, .26); }
    for (const q of [-1.5, -.5, .5, 1.5]) { k.block('stone', TRIM, w, M + q * B - .4, M + q * B + .4, -1, 4.7, 1.9, 1.1); } k.block('stone', TRIM, w, M - 1.5 * B - .6, M + 1.5 * B + .6, 4.7, 5.25, 2.1); rail(k, w, M - 1.5 * B - .5, M + 1.5 * B + .5, 5.25, 1.8);
    k.panel('stone', TRIM, w, M - 1.25, M + 1.25, 5.3, 10.4, .1); arch(k, 'glass', GLASS, w, M, 5.4, 10.1, 1.8, .14); // the tall window behind it, and the arms held by two figures
    const c = w.p(M, 11.6, .5); k.ball('stone', TRIM, c[0], c[1], c[2], .8, 1, .25, 12); k.ball('stone', BASE, c[0], c[1], c[2] + w.n[1] * .18, .5, .65, .16, 10); for (const e of [-1, 1]) { k.bar('stone', TRIM, w.p(M + e * 1.75, 10.5, .4), w.p(M + e * 1.1, 11.7, .4), .22, .24, 7); k.ball('stone', TRIM, ...w.p(M + e * .98, 12.05, .45), .2, .24, .2, 8); k.bar('stone', TRIM, w.p(M + e * 1.2, 11.7, .3), w.p(M + e * 2, 12.5, .25), .2, .05, 5); }
  }
  // terraces with a railing between the pavilions and the middle of the garden front
  for (const e of [-1, 1]) { const a = e < 0 ? -10.3 : 23.5, b = e < 0 ? -23.5 : 10.3, w = k.side([a, 13], [b, 13]); k.block('stone', BASE, w, 0, w.L, 4.9, 5.4, .1, -3.5); for (let i = 0; i <= 3; i++) { const s = .5 + i * (w.L - 1) / 3; k.block('stone', WALL, w, s - .5, s + .5, -2, 4.9, 0, -1); } for (let i = 0; i < 3; i++) { const s = .5 + (i + .5) * (w.L - 1) / 3; for (const q of [-1, 1]) k.face('stone', WALL, [w.p(s + q * 1.6, 4.9), w.p(s + q * 1.6, 3.1), w.p(s + q * 1.3, 4), w.p(s + q * .6, 4.6), w.p(s, 4.75), w.p(s, 4.9)], w.N); } rail(k, w, 0, w.L, 5.4, -.1); }
  // corners of the pavilions, with pilasters of their own, and the balustrade along the front
  for (const e of [-1, 1]) { const f = e < 0 ? k.side([-out, -13.9], [-21.8, -13.9]) : k.side([21.8, -13.9], [out, -13.9]), g = e < 0 ? k.side([-23.5, 14.3], [-out, 14.3]) : k.side([out, 14.3], [23.5, 14.3]); for (const w of [f, g]) for (const s of [.6, w.L - .6]) pilaster(k, w, s, 5.25, 13.4, .42, .22); rail(k, f, .2, f.L - .2, EAVES, -.2); const m = e < 0 ? k.side([-21.8, -13.1], [-10.7, -13.1]) : k.side([10.7, -13.1], [21.8, -13.1]); rail(k, m, 0, m.L, EAVES, -.2); for (const s of [.8, f.L - .8]) { const p = f.p(s, 0, -.2); k.lathe('stone', TRIM, p[0], p[2], [[.2, 16.1], [.38, 16.6], [.38, 16.9], [.12, 17.2], [.16, 17.4], [0, 17.7]], 8); } }
  return k.build(world.group), k;
}
