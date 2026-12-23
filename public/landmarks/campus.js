// The main campus of the University of Warsaw behind its gate on Krakowskie Przedmieście: Kazimierz Palace, the Old Library, the Main School,
// Auditorium Maximum, the two palaces on the street and the buildings around the courtyards.
import { Kit, rect, grow, ccw } from './kit.js';
import { TILE, COPPER, DARK, win, arch, pillar, pediment as openPediment, statue } from './route.js';

const TURN = -24, A = TURN * Math.PI / 180, GLASS = '#2b3840', TRIM = '#efe9da', STONE = '#c9bfa8', SLATE = '#6f7774', CARVED = '#ddd3bd';
// name: [middle of its map block x, z, its height, the level of the ground floor]
const PLACES = {
  palac: [361.3, -352.1, 10.9, 27.4], biblioteka: [305.1, -326.7, 10.9, 32.9], glowna: [337.6, -233.1, 10.9, 34.6], prawo: [279.6, -359.1, 10.9, 32.9], orient: [311.5, -286.8, 10.9, 34], aula: [261.1, -400.2, 7.6, 32.8],
  pomuzealny: [247.2, -227.2, 10.9, 37.2], audytoryjny: [194.4, -349, 14.2, 36.6], uruski: [155.5, -299.1, 10.9, 37.5], tyszkiewicz: [119.8, -339.6, 10.9, 37.5], roch: [185.5, -238.5, 10.9, 37.8],
  polonistyka: [378.1, -283.8, 10.9, 29], neofilologia: [316.1, -187.2, 10.9, 36], iuridicum: [362.8, -214.2, 14.2, 33], prokuratorski: [321, -409.9, 10.9, 25.6], jezyki: [191.2, -303.9, 10.9, 37],
};
// for the list of replaced map blocks in index.js
export const campusBlocks = Object.fromEntries(Object.entries(PLACES).map(([n, [x, z, h]]) => ['uw-' + n, [x, z, h, 6]]));

// Several buildings in one mesh: every call draws around the building that was named last. u runs from the street towards the river, v to the south.
class Campus extends Kit {
  constructor(world, x, z) { super(x, 0, z, TURN); this.world = world; this.o = [0, 0, 0]; }
  go(name) { const [x, z, , y] = PLACES[name], b = this.world.buildings.find(o => o.hide === 'uw-' + name); this.o = [0, 0, 0]; const [u, v] = super.local(x, z); this.o = [u, y, v]; return b && ccw(tidy(this.ring(b))); }
  local(x, z) { const [u, v] = super.local(x, z); return [u - this.o[0], v - this.o[2]]; }
  face(mat, col, pts, to) { const [a, b, c] = this.o; super.face(mat, col, pts.map(p => [p[0] + a, p[1] + b, p[2] + c]), to); }
}
// drops the small steps in an outline, which come from pilasters, so that a front is one stretch of wall
function tidy(r, d = 1) {
  r = [...r]; for (; r.length > 4;) { let at = -1, low = d; r.forEach((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l; if (e < low) { low = e; at = i; } }); if (at < 0) break; r.splice(at, 1); } return r;
}
// the four sides of a rectangle, named after the way they face
const west = (k, u, v0, v1) => k.side([u, v1], [u, v0]), east = (k, u, v0, v1) => k.side([u, v0], [u, v1]), north = (k, v, u0, u1) => k.side([u0, v], [u1, v]), south = (k, v, u0, u1) => k.side([u1, v], [u0, v]);
// a hipped roof with a ridge along the longer side
function roof(k, mat, col, [u0, v0, u1, v1], y0, y1, over = .5, slope = 1) {
  u0 -= over; v0 -= over; u1 += over; v1 += over; const long = u1 - u0 > v1 - v0, h = Math.min(u1 - u0, v1 - v0) / 2, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, a = long ? [u0 + h * slope, vm] : [um, v0 + h * slope], b = long ? [u1 - h * slope, vm] : [um, v1 - h * slope];
  const P = (p, y) => [p[0], y, p[1]], c = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(p => P(p, y0)), r = P(a, y1), s = P(b, y1);
  if (long) { k.face(mat, col, [c[0], c[1], s, r], [0, 1, -1]); k.face(mat, col, [c[3], c[2], s, r], [0, 1, 1]); k.face(mat, col, [c[0], c[3], r], [-1, 1, 0]); k.face(mat, col, [c[1], c[2], s], [1, 1, 0]); }
  else { k.face(mat, col, [c[0], c[3], s, r], [-1, 1, 0]); k.face(mat, col, [c[1], c[2], s, r], [1, 1, 0]); k.face(mat, col, [c[0], c[1], r], [0, 1, -1]); k.face(mat, col, [c[3], c[2], s], [0, 1, 1]); }
}
const pilasters = (k, col, w, list, y0, y1, r, d, o = 0) => { for (const s of list) { k.block('stone', col, w, s - r * 1.25, s + r * 1.25, y0, y0 + r * 1.2, o + d * 1.5, o); k.block('stone', col, w, s - r, s + r, y0 + r * 1.2, y1 - r * 1.8, o + d, o); k.block('stone', col, w, s - r * 1.3, s + r * 1.3, y1 - r * 1.8, y1, o + d * 1.7, o); } };
// Ionic column: the scrolls of the capital are two short bars
function ionic(k, col, w, s, y0, y1, r, out) { pillar(k, col, w, s, y0, y1, r, out); for (const e of [-1, 1]) k.bar('stone', col, w.p(s + e * r * 1.15, y1 - r * .85, out - r * 1.2), w.p(s + e * r * 1.15, y1 - r * .85, out + r * 1.25), r * .45, r * .45, 8); }
// figures in low relief on a gable, standing on its lower edge
function relief(k, col, w, m, y, h, wide, out, n = 5) {
  for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, s = m + t * wide / 2, H = h * (1 - Math.abs(t) * .72); k.lathe('stone', col, ...((p) => [p[0], p[2]])(w.p(s, 0, out)), [[H * .17, y], [H * .13, y + H * .4], [H * .17, y + H * .66], [H * .05, y + H * .78]], 7); const p = w.p(s, y + H * .87, out); k.ball('stone', col, ...p, H * .09, H * .11, H * .09, 6); k.bar('stone', col, w.p(s, y + H * .64, out + .1), w.p(s + (t > 0 ? -1 : 1) * H * .3, y + H * .5, out + .15), H * .05, H * .04, 5); }
}
// a coat of arms between scrolls
function arms(k, col, w, m, y, h, out) {
  const [u, , v] = w.p(m, 0, out), D = w.d; k.ball('stone', col, u, y + h * .45, v, h * .3, h * .42, h * .3, 12); k.ball('stone', col, u, y + h * .95, v, h * .2, h * .13, h * .2, 8);
  for (const e of [-1, 1]) { k.bar('stone', col, w.p(m + e * h * .85, y + h * .08, out), w.p(m + e * h * .3, y + h * .62, out), h * .13, h * .1, 8); k.ball('stone', col, u + D[0] * e * h * .88, y + h * .14, v + D[1] * e * h * .88, h * .15, h * .15, h * .15, 8); }
}
const rail = (k, col, w, y, s0 = 0, s1 = w.L, out = 0) => { k.block('stone', col, w, s0, s1, y, y + .2, out + .2, out - .2); k.block('stone', col, w, s0, s1, y + .9, y + 1.1, out + .22, out - .22); for (let s = s0 + .3; s < s1; s += .5) { const p = w.p(s, 0, out); k.lathe('stone', col, p[0], p[2], [[.08, y + .2], [.14, y + .42], [.07, y + .9]], 5); } };
// the gable from route.js with the underside of its sloping mouldings, which shows from close below
function pediment(k, col, trim, w, s0, s1, y, h, out, back) { openPediment(k, col, trim, w, s0, s1, y, h, out, back); const m = (s0 + s1) / 2; for (const [a, g] of [[s0, -1], [s1, 1]]) k.face('stone', trim, [w.p(a + g * .5, y, out), w.p(m, y + h - .1, out), w.p(m, y + h - .1, out - .5), w.p(a + g * .5, y, out - .5)], [-g * w.d[0], -1, -g * w.d[1]]); }
const steps = (k, w, m, half, top, n = 4, out = 0) => { for (let i = 0; i < n; i++) k.block('stone', STONE, w, m - half - (n - i) * .3, m + half + (n - i) * .3, -4, top - (n - i) * .17, out + (n - i) * .36, out); };

// what the plainer buildings share: a plinth that takes up the slope, rows of windows, mouldings and a roof
function house(k, ring, H, o) {
  const { wall, trim = TRIM, rows, bay = 3.3, bands = [4.4], not } = o; k.walls('stone', o.base || STONE, grow(ring, .14), -8, .7); k.cornice('stone', o.base || STONE, ring, [[.14, .6, .75]]);
  k.facade(ring, .7, H, rows, { mat: 'plaster', col: wall, bay, pad: .8, min: 3, not }); k.cornice('stone', trim, ring, [...bands.map(y => [.13, y, y + .32]), [.3, H - .75, H - .35], [.65, H - .35, H]]); k.cap('metal', SLATE, grow(ring, .6), H);
}
const three = (trim, a = false) => [win(1.3, 2.1, 1.2, { trim, arch: a, thin: true }), win(5.5, 2.5, 1.25, { trim, hood: trim, sill: trim }), win(9.6, 1.6, 1.2, { trim, thin: true })];

function palac(k) {
  if (!k.go('palac')) return; const wall = '#ebe3cd', trim = '#f5f0e2', H = 12.6, rows = [win(1, 2.5, 1.35, { arch: true, trim, tw: .2 }), win(5.4, 3.1, 1.4, { trim, hood: trim, sill: trim }), win(10, 1.4, 1.3, { trim, thin: true })], o = { mat: 'plaster', col: wall, bay: 3.3, pad: .9, min: 3 };
  const body = [[-12.6, -32.8], [13.2, -32.8], [13.2, -21.5], [7.6, -21.5], [7.6, -6.4], [12, -6.4], [12, 6.4], [7.6, 6.4], [7.6, 21.5], [13.3, 21.5], [13.3, 32.7], [-12.6, 32.7]];
  house(k, body, H, { wall, trim, rows, not: w => w.n[0] < -.9 }); k.walls('stone', STONE, grow(body, .2), -9, .3);
  // the front: two end bays standing a little forward, giant pilasters above a rusticated ground floor
  const F = west(k, -12.6, -32.8, 32.7), at = v => 32.7 - v; k.wall(F, .7, H, rows, o); for (let y = .9; y < 4.2; y += .55) k.block('stone', '#d9cfb6', F, .1, F.L - .1, y, y + .07, .05);
  pilasters(k, trim, F, [.6, 3.9, 7.5, 10.9, F.L - 10.9, F.L - 7.5, F.L - 3.9, F.L - .6], 4.72, H - .8, .42, .2);
  // the portico: three arches, four Corinthian columns above them and Apollo with two Muses in the gable
  const P = west(k, -16.8, -6.5, 6.6), M = P.L / 2, cols = [-5.6, -1.87, 1.87, 5.6]; k.block('stone', trim, P, 0, P.L, 4.1, 4.75, .1, -4.2); k.cap('stone', STONE, rect(-16.8, -6.5, -12.6, 6.6), .12); steps(k, P, M, 6.2, .3, 3);
  for (const s of cols) { k.block('stone', '#e4dcc6', P, M + s - .62, M + s + .62, -4, 4.1, 0, -1.3); pillar(k, trim, P, M + s, 4.75, 12, .5, -.7); const b = P.p(M + s, 11.2, -.7); k.lathe('stone', trim, b[0], b[2], [[.44, 11], [.62, 11.3], [.55, 11.45], [.72, 11.75]], 8); }
  for (let i = 0; i < 3; i++) { const s0 = M + cols[i] + .62, s1 = M + cols[i + 1] - .62, m = (s0 + s1) / 2, R = (s1 - s0) / 2, N = 8; for (let j = 0; j < N; j++) { const f = q => { const a = Math.PI * (1 - q / N); return [m + Math.cos(a) * R, 2.75 + Math.sin(a) * R * .98]; }, [a, y] = f(j), [b, z] = f(j + 1); k.face('stone', '#e4dcc6', [P.p(a, y), P.p(b, z), P.p(b, 4.1), P.p(a, 4.1)], P.N); k.face('stone', trim, [P.p(a, y), P.p(b, z), P.p(b, z, -1.3), P.p(a, y, -1.3)], [0, -1, 0]); } arch(k, 'glass', DARK, F, at(0) + (cols[i] + cols[i + 1]) / 2, .3, 3.9, 1.9, .08); }
  rail(k, trim, P, 4.75, .8, P.L - .8, -.7); k.block('stone', trim, P, -.1, P.L + .1, 12, 12.5, -.1, -4.3); k.block('stone', wall, P, 0, P.L, 12.5, 13.2, -.2, -4.3); k.block('stone', trim, P, -.4, P.L + .4, 13.2, 13.7, .35, -4.4); pediment(k, wall, trim, P, -.1, P.L + .1, 13.7, 3.1, .3, -12); k.gable('tile', TILE, [-16.7, .05], [-3, .05], 6.6, 13.7, 16.9, null, null, .2); relief(k, CARVED, P, M, 14.1, 2, 7.6, .12, 7);
  // roofs, then the side towards the river: terraces on arcades between the three projecting parts
  roof(k, 'tile', TILE, [-12.6, -32.8, 7.6, 32.7], H, 17.4); for (const v of [-27.1, 27.1]) roof(k, 'tile', TILE, [0, v - 5.6, 13.2, v + 5.6], H, 15.6);
  const E = east(k, 12, -6.4, 6.4); pilasters(k, trim, E, [.7, 4.3, E.L - 4.3, E.L - .7], 4.72, H - .8, .4, .2); pediment(k, wall, trim, E, 0, E.L, H, 2.9, .5, -9); k.gable('tile', TILE, [12, 0], [0, 0], 6.4, H, 15.7, null, null, .3); arms(k, CARVED, E, E.L / 2, 13, 1.4, .3); for (const s of [.4, E.L - .4]) statue(k, trim, E.p(s, H + .3, 0), 2.4, s);
  for (const [a, b] of TERRACES) { const w = east(k, 12.2, a, b), n = 4, B = w.L / n; k.block('stone', trim, w, 0, w.L, 4.1, 4.6, .2, -4.7); rail(k, trim, w, 4.6); for (let i = 0; i <= n; i++) k.block('stone', '#ddd3bb', w, Math.max(0, i * B - .6), Math.min(w.L, i * B + .6), -9, 4.1, 0, -1.1); k.block('stone', STONE, w, 0, w.L, -9, -.6, -.02, -4.6);
    for (let i = 0; i < n; i++) { const m = (i + .5) * B, R = B / 2 - .6, N = 8; for (let j = 0; j < N; j++) { const f = q => { const c = Math.PI * (1 - q / N); return [m + Math.cos(c) * R, 2.5 + Math.sin(c) * R * .95]; }, [c, y] = f(j), [d, z] = f(j + 1); k.face('stone', '#ddd3bb', [w.p(c, y), w.p(d, z), w.p(d, 4.1), w.p(c, 4.1)], w.N); k.face('stone', trim, [w.p(c, y), w.p(d, z), w.p(d, z, -1.1), w.p(c, y, -1.1)], [0, -1, 0]); } } }
  for (const [u, v] of [[-4, -20], [-4, 20], [1, -11], [1, 11]]) k.box('brick', '#9a6a55', u, 14, v, 1.4, 4.4, .9);
}
const TERRACES = [[-21.5, -6.4], [6.4, 21.5]];

function biblioteka(k) {
  if (!k.go('biblioteka')) return; const wall = '#dfd2b4', trim = '#eee5cf', pale = '#d0c09c', V = 13.2, o = { mat: 'plaster', col: wall, bay: 4.3, pad: .8, min: 4 };
  // the head with the reading room, then the long house for the books
  const head = rect(-23.3, -V, -5.2, V), store = rect(-5.2, -12.9, 23.2, 12.8); k.walls('stone', '#b9ae98', grow(head, .3), -8, 2); k.walls('stone', '#b9ae98', grow(store, .2), -8, 2); k.cornice('stone', '#b9ae98', head, [[.4, 1.8, 2.1]]);
  k.facade(head, 2, 15.6, [win(2.8, 2.6, 1.7, { trim, tw: .2 }), win(7.4, 6.2, 2.5, { arch: true, trim, tw: .26 })], o); k.cornice('stone', trim, head, [[.25, 6.1, 6.6], [.35, 14.2, 14.6], [.8, 15, 15.6]]); k.walls('stone', trim, grow(head, -.2), 15.6, 16.8); k.cornice('stone', trim, grow(head, -.2), [[.2, 16.6, 16.9]]);
  k.facade(store, 2, 13.8, [win(2.6, 2.4, 1.2, { trim: pale, thin: true }), win(5.9, 2.5, 1.2, { trim: pale, thin: true }), win(9.4, 2.7, 1.2, { arch: true, trim: pale, thin: true })], { ...o, bay: 2.55, pad: .6, not: w => w.n[0] < -.9 || w.n[0] > .9, pier: [.5, .28, 2, 13], pierCol: trim }); k.cornice('stone', trim, store, [[.2, 5.2, 5.45], [.35, 13, 13.3], [.7, 13.3, 13.8]]);
  roof(k, 'metal', SLATE, [-23, -V + .3, -5.4, V - .3], 16.6, 21, 0); k.gable('metal', SLATE, [-5.2, 0], [23.2, 0], 12.8, 13.8, 19.4, null, null, .4); k.box('glass', '#7f949c', 9, 17.8, 0, 22, 1.5, 6.4); k.gable('glass', '#7f949c', [-2, 0], [20, 0], 3.2, 19.3, 20.7, 'metal', SLATE, .2);
  for (const u of [-19.5, -14.2, -9]) for (const e of [-1, 1]) { const w = e < 0 ? north(k, -V, -23.3, -5.2) : south(k, V, -23.3, -5.2); pilasters(k, trim, w, [e < 0 ? u + 23.3 - 2.5 : -5.2 - u + 2.5], 6.6, 14.2, .4, .25); }
  // the entrance: a great arch between pairs of columns, Sophocles and Demosthenes beside the door, three Muses on the attic
  const F = west(k, -26, -7, 7), M = F.L / 2; k.block('plaster', wall, F, 0, F.L, -4, 16, 0, -4); k.block('stone', '#b9ae98', F, -.2, F.L + .2, -4, 2, .3); k.block('stone', trim, F, -.2, F.L + .2, 6.1, 6.7, 1.3);
  for (const s of [-6, -4.4, 4.4, 6]) { k.block('stone', trim, F, M + s - .6, M + s + .6, -4, 6.1, .35); pillar(k, trim, F, M + s, 6.7, 14.2, .5, .72); }
  arch(k, 'stone', trim, F, M, .4, 5.9, 4, .36); arch(k, 'glass', DARK, F, M, .4, 5.4, 3, .42); steps(k, F, M, 3.4, .45, 4, .3); arch(k, 'stone', trim, F, M, 7, 13.9, 6.4, .06); arch(k, 'glass', GLASS, F, M, 7.3, 13.4, 5.4, .12); for (const s of [-1.35, 1.35]) k.block('stone', trim, F, M + s - .13, M + s + .13, 7.3, 12.6, .24); k.block('stone', trim, F, M - 2.7, M + 2.7, 10.4, 10.65, .22);
  for (const e of [-1, 1]) { arch(k, 'plaster', '#a99c82', F, M + e * 5.2, 1.6, 5.4, 1.5, .37); k.block('stone', trim, F, M + e * 5.2 - .9, M + e * 5.2 + .9, 1.2, 1.6, 1.1, .3); statue(k, CARVED, F.p(M + e * 5.2, 1.6, .7), 2.9, e > 0 ? 1 : 2.4); }
  k.block('stone', trim, F, -.2, F.L + .2, 14.2, 15, 1.3, -4); k.block('stone', trim, F, -.5, F.L + .5, 15, 15.7, 1.8, -4.2); k.block('plaster', wall, F, .2, F.L - .2, 15.7, 18.2, .7, -4); k.block('stone', trim, F, 0, F.L, 18.2, 18.6, 1, -4.2); k.panel('stone', pale, F, M - 5, M + 5, 16.2, 17.7, .74);
  k.box('stone', trim, ...F.p(M, 18.6, 0), 1.6, .9, 5, 0); statue(k, CARVED, F.p(M, 19.5, 0), 3.3, 3.1); for (const e of [-1, 1]) { statue(k, CARVED, F.p(M + e * 1.7, 19, 0), 2.6, 3.1 + e); const q = F.p(M + e * 6.2, 18.6, 0); k.lathe('stone', trim, q[0], q[2], [[.35, 18.6], [.6, 19.2], [.62, 19.8], [.2, 20.4], [.1, 21]], 10); }
  // the back towards the palace: Athena in the gable, five busts of the ancients on consoles
  const E = east(k, 23.2, -12.9, 12.8), m = E.L / 2; k.wall(E, 2, 13.8, [win(2.6, 2.4, 1.5, { trim }), win(8.7, 3.6, 1.6, { arch: true, trim })], { ...o, bay: 4.2 }); pilasters(k, trim, E, [.7, 5, E.L - 5, E.L - .7], 6, 13, .45, .28); pediment(k, wall, trim, E, .1, E.L - .1, 13.8, 5.4, .7, -.5); relief(k, CARVED, E, m, 14.4, 3.4, 9, .5, 5);
  for (let i = -2; i <= 2; i++) { const s = m + i * 4.2, p = E.p(s, 0, .4); k.block('stone', trim, E, s - .45, s + .45, 6.2, 6.6, .85); k.lathe('stone', CARVED, p[0], p[2], [[.2, 6.6], [.2, 6.85], [.42, 7.2], [.16, 7.5]], 10); k.ball('stone', CARVED, p[0], 7.75, p[2], .24, .3, .24, 8); }
}

function glowna(k) {
  if (!k.go('glowna')) return; const wall = '#e6dcc3', trim = '#f1ebdb', V = 10.6, ring = rect(-25.2, -V, 26.3, 11), H = 13.4;
  k.walls('stone', '#c4b99f', grow(ring, .25), -8, 4.6); k.cornice('stone', trim, ring, [[.4, 4.4, 4.9]]); k.facade(ring, 4.6, H, [win(5.8, 3.4, 1.4, { trim, hood: trim, sill: trim }), win(10.3, 1.5, 1.3, { trim, thin: true })], { mat: 'plaster', col: wall, bay: 3.45, pad: .9, min: 3, not: w => w.n[0] < -.9 });
  for (const w of [north(k, -V, -25.2, 26.3), south(k, 11, -25.2, 26.3)]) for (let i = 0; i < 14; i++) { const s = .9 + (i + .5) * (w.L - 1.8) / 14; k.panel('stone', trim, w, s - .8, s + .8, 1, 3.5, .28); k.panel('glass', GLASS, w, s - .6, s + .6, 1.2, 3.3, .32); }
  k.cornice('stone', trim, ring, [[.3, 12.3, 12.7], [.7, 12.8, H]]); k.gable('metal', SLATE, [-25.2, .2], [26.3, .2], 10.8, H, 18.4, 'plaster', wall, .5);
  // the front as a Greek temple: Ionic pilasters on a high plinth, Aristotle among his pupils in the gable
  const F = west(k, -25.2, -V, 11), M = F.L / 2; k.block('plaster', wall, F, 0, F.L, 4.9, H, 0, -1); for (const s of [.8, 4.8, 8.8, F.L - 8.8, F.L - 4.8, F.L - .8]) { pilasters(k, trim, F, [s], 4.9, 11.8, .55, .4); for (const e of [-1, 1]) k.bar('stone', trim, F.p(s + e * .62, 11.3, .3), F.p(s + e * .62, 11.3, .85), .24, .24, 8); }
  for (const s of [2.8, 6.8, F.L - 6.8, F.L - 2.8]) { k.panel('stone', trim, F, s - 1, s + 1, 5.7, 10.2, .06); k.panel('glass', GLASS, F, s - .72, s + .72, 5.9, 10, .1); k.block('stone', trim, F, s - 1.15, s + 1.15, 10.5, 10.75, .3); k.panel('glass', GLASS, F, s - .65, s + .65, 1.5, 3.4, .3); }
  k.panel('stone', trim, F, M - 1.5, M + 1.5, 4.9, 10.6, .06); k.panel('glass', DARK, F, M - 1.1, M + 1.1, 4.9, 10.2, .1); k.block('stone', trim, F, -.2, F.L + .2, 11.8, 12.5, .5); k.block('stone', wall, F, 0, F.L, 12.5, 13, .4); k.block('stone', trim, F, -.6, F.L + .6, 13, 13.6, 1.2, -.6); pediment(k, '#d7cbb0', trim, F, -.3, F.L + .3, 13.6, 4.7, 1.2, -1); relief(k, CARVED, F, M, 14.1, 3.1, 13, 1, 9);
  // the terrace in front of the door, with a flight of steps on each side
  const T = west(k, -29, -2.6, 2.4), m = T.L / 2; k.block('stone', '#c4b99f', T, 0, T.L, -8, 4.6, 0, -4); k.block('stone', trim, T, -.1, T.L + .1, 4.4, 4.75, .15, -4); rail(k, trim, T, 4.75); arch(k, 'stone', trim, T, m, .2, 3.7, 2.5, .05); arch(k, 'glass', DARK, T, m, .2, 3.4, 1.9, .1);
  for (const e of [-1, 1]) for (let i = 0; i < 14; i++) k.box('stone', STONE, -27.1, -8, -.1 + e * (2.5 + (i + .5) * .235), 3.7, 8 + 4.6 - (i + 1) * .3, .24);
}

// the two wings beside the library, with pairs of Corinthian pilasters and a carved gable in the middle; front is the side of the gable
function wing(k, name, front, carve) {
  if (!k.go(name)) return; const wall = '#e2d3b0', trim = '#f0e7d2', H = 12.6, U = 33.3, V = 6.6, ring = [[-U, -V - .4], [-19.8, -V - .4], [-19.8, -V], [19.8, -V], [19.8, -V - .4], [U, -V - .4], [U, V + .4], [19.8, V + .4], [19.8, V], [-19.8, V], [-19.8, V + .4], [-U, V + .4]];
  house(k, ring, H, { wall, trim, rows: [win(1.2, 2.3, 1.3, { arch: true, trim, thin: true }), win(5.5, 2.8, 1.3, { trim, hood: trim, sill: trim }), win(9.5, 1.6, 1.2, { trim, thin: true })] }); roof(k, 'metal', SLATE, [-U, -V, U, V], H, 15.8);
  for (const s of [-1, 1]) { const w = s < 0 ? north(k, -V - .4, -U, U) : south(k, V + .4, -U, U), M = w.L / 2; for (const c of [-31.8, -21.4, 21.4, 31.8]) pilasters(k, trim, w, [M + c - .55, M + c + .55], 4.72, H - .8, .33, .2); if (s !== front) continue;
    k.block('plaster', wall, w, M - 9.3, M + 9.3, -6, H, .1, -.4); for (const c of [-8.2, -4.5, 4.5, 8.2]) pilasters(k, trim, w, [M + c - .5, M + c + .5], 4.72, H - .8, .33, .25, .1); k.block('stone', trim, w, M - 9.3, M + 9.3, 4.4, 4.72, .3);
    for (const c of [-6.35, -2.3, 0, 2.3, 6.35]) { k.panel('stone', trim, w, M + c - .85, M + c + .85, 5.3, 8.6, .13); k.panel('glass', GLASS, w, M + c - .62, M + c + .62, 5.5, 8.4, .17); k.panel('glass', GLASS, w, M + c - .6, M + c + .6, 9.5, 11.1, .17); if (c) { arch(k, 'stone', trim, w, M + c, 1, 3.7, 1.7, .13); arch(k, 'glass', GLASS, w, M + c, 1.2, 3.5, 1.3, .17); } }
    arch(k, 'stone', trim, w, M, 0, 4, 2.5, .16); arch(k, 'glass', DARK, w, M, 0, 3.7, 1.9, .2); steps(k, w, M, 1.6, .1, 6, .1); k.block('stone', trim, w, M - 9.6, M + 9.6, H - .8, H, .8, -.4); pediment(k, wall, trim, w, M - 9.4, M + 9.4, H, 3.2, .8, -V); carve(w, M);
    const r = [w.p(M, 0, .7), w.p(M, 0, -V)]; k.gable('metal', SLATE, [r[0][0], r[0][2]], [r[1][0], r[1][2]], 9.4, H, 15.7, null, null, .2); }
}
const gospel = k => (w, M) => { // an open book in rays with a chalice, between the signs of the evangelists
  const p = w.p(M, 0, .5); for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; k.bar('stone', CARVED, w.p(M, 13.6, .5), w.p(M + Math.cos(a) * 1.7, 13.6 + Math.sin(a) * 1.3, .5), .1, .03, 4); } for (const e of [-1, 1]) k.block('stone', TRIM, w, M + Math.min(0, e * .8), M + Math.max(0, e * .8), 13.1, 14.1, .72, .4); k.lathe('stone', CARVED, p[0], p[2], [[.2, 14.1], [.06, 14.3], [.25, 14.6]], 8); for (const s of [-4.4, -2.3, 2.3, 4.4]) { const h = Math.abs(s) > 3 ? 1 : 1.6, g = s > 0 ? -1 : 1; k.bar('stone', CARVED, w.p(M + s, 12.7, .5), w.p(M + s + g * h * .25, 12.7 + h * .7, .55), h * .26, h * .18, 7); k.ball('stone', CARVED, ...w.p(M + s + g * h * .32, 12.7 + h * .86, .6), h * .17, h * .17, h * .17, 6); for (const t of [.15, .5]) k.bar('stone', CARVED, w.p(M + s, 12.7 + h * .5, .5), w.p(M + s - g * h * (.5 + t * .4), 12.7 + h * (1.05 - t), .5), h * .14, h * .03, 5); }
};
const knowledge = k => (w, M) => { relief(k, CARVED, w, M, 12.7, 2.6, 9.6, .52, 7); for (const e of [-1, 1]) { const p = w.p(M + e * .9, 14.3, .7); k.lathe('stone', CARVED, p[0], p[2], [[.3, 14.2], [.34, 14.3], [.3, 14.4]], 10); } };

function aula(k) {
  if (!k.go('aula')) return; const wall = '#ddd4c0', trim = '#ebe4d3', U = 33.7, V = 17, H = 15, ring = rect(-U, -V, U, V), tall = [win(1.6, 2.2, 1.5, { trim, thin: true }), win(5.6, 6, 1.6, { trim, fw: .07 })];
  k.walls('stone', STONE, grow(ring, .2), -8, .7); k.facade(ring, .7, H, tall, { mat: 'stone', col: wall, bay: 3.1, pad: 3, min: 5 }); k.cornice('stone', trim, ring, [[.2, 4.3, 4.8], [.3, 13.3, 13.7], [.8, 14.4, H]]); k.walls('stone', wall, grow(ring, -.3), H, 16.6); k.cap('metal', SLATE, grow(ring, -.3), 16.5); k.cornice('stone', trim, grow(ring, -.3), [[.2, 16.3, 16.7]]);
  roof(k, 'metal', SLATE, [-22, -11, 22, 11], 16.5, 19.4, 0);
  for (const w of [west(k, -U, -V, V), east(k, U, -V, V)]) pilasters(k, trim, w, Array.from({ length: 10 }, (_, i) => 3 + i * (w.L - 6) / 9), 4.8, 13.3, .45, .35);
  const N = north(k, -19, -17.8, 17.4); k.wall(N, -8, 13.6, tall, { mat: 'stone', col: wall, bay: 3.1, pad: 2.1 }); for (const [a, b] of [[-17.8, 0], [17.4, 0]]) k.walls('stone', wall, rect(a - .02, -19, a + .02, -V), -8, 13.6); k.cap('metal', SLATE, rect(-17.8, -19, 17.4, -V), 13.6); pilasters(k, trim, N, Array.from({ length: 11 }, (_, i) => 2.1 + i * (N.L - 4.2) / 10), 4.8, 12.6, .45, .3); k.block('stone', trim, N, -.2, N.L + .2, 12.6, 13.6, .6, -2);
  // the porch towards the courtyard: four Ionic columns
  const S = south(k, V, -U, U), M = S.L / 2; for (const e of [-1, 1]) k.block('stone', wall, S, M + e * 6.9 - 1.5, M + e * 6.9 + 1.5, -6, 13.3, 1.1); k.block('stone', DARK, S, M - 5.4, M + 5.4, 0, 12.4, .03); steps(k, S, M, 6.6, .15, 7, .9); k.block('stone', STONE, S, M - 6, M + 6, -6, .15, 1.6);
  for (const s of [-4.4, -1.47, 1.47, 4.4]) ionic(k, trim, S, M + s, .15, 12.4, .55, .8); for (const s of [-2.95, 0, 2.95]) { k.panel('bronze', '#5a4630', S, M + s - .95, M + s + .95, .15, 3.6, .07); k.panel('glass', GLASS, S, M + s - .95, M + s + .95, 4.2, 11.6, .07); } k.block('stone', trim, S, M - 8.6, M + 8.6, 12.4, 13.4, 1.7); k.block('stone', wall, S, M - 8.4, M + 8.4, 13.4, 15.6, 1.4); k.block('stone', trim, S, M - 8.7, M + 8.7, 15.6, 16.1, 1.9);
}

// the former museum of fine arts and its twin, on either side of the way in from the gate; court is the side of the way
function twin(k, name, blind) {
  if (!k.go(name)) return; const wall = '#d9d8d2', trim = '#ecebe5', H = 14.4, U = 7.2, V = 34, ring = [[-U - .5, -V], [U + .5, -V], [U + .5, -16.2], [U, -16.2], [U, 16.2], [U + .5, 16.2], [U + .5, V], [-U - .5, V], [-U - .5, 16.2], [-U, 16.2], [-U, -16.2], [-U - .5, -16.2]];
  const rows = [win(1.2, 2.4, 1.4, { arch: true, trim, thin: true }), win(5.7, 3.4, 1.4, { trim, hood: trim, sill: trim }), win(10.7, 1.7, 1.3, { trim, thin: true })], flat = [rows[0]]; house(k, ring, H, { wall, trim, bay: 3.4, rows, base: '#b3b0a8', not: w => blind && w.n[0] < -.9 && w.L > 30 });
  if (blind) { const w = west(k, -U, -16.2, 16.2); k.wall(w, .7, H, flat, { mat: 'plaster', col: wall, bay: 3.4, pad: .8 }); for (let i = 0; i < 9; i++) { const s = .8 + (i + .5) * (w.L - 1.6) / 9; k.block('stone', trim, w, s - .95, s + .95, 5.5, 5.7, .15); k.panel('plaster', '#c9c8c2', w, s - .8, s + .8, 5.7, 9.4, .03); k.block('stone', trim, w, s - 1, s + 1, 9.6, 9.8, .22); } } // the hall's western windows are bricked up
  for (const x of [-1, 1]) for (const y of [-25.1, 25.1]) { const w = x < 0 ? west(k, -U - .5, y - 8.9, y + 8.9) : east(k, U + .5, y - 8.9, y + 8.9); pilasters(k, trim, w, [.6, w.L - .6], 4.72, H - .8, .45, .16); for (let q = .95; q < 4.2; q += .55) for (const [a, b] of [[0, 1.6], [w.L - 1.6, w.L]]) k.block('stone', trim, w, a, b, q, q + .4, .1); }
  roof(k, 'metal', SLATE, [-U, -V, U, V], H, 17.8); for (const x of [-1, 1]) { const w = x < 0 ? west(k, -U, -V, V) : east(k, U, -V, V), M = w.L / 2; arch(k, 'stone', trim, w, M, -.1, 4.2, 2.7, .12); arch(k, 'glass', DARK, w, M, -.1, 3.8, 1.9, .16); steps(k, w, M, 1.6, 0, 3, .1); }
}

function uruski(k) {
  const ring = k.go('uruski'); if (!ring) return; const wall = '#e3d2b6', trim = '#f3ead8', H = 11.2, T = 14.8, rows = [win(1.1, 2.7, 1.4, { arch: true, trim, tw: .22 }), win(5.7, 3.5, 1.5, { trim, tw: .22, hood: trim, sill: trim })], top = win(11.2, 2, 1.3, { arch: true, trim });
  house(k, ring, H, { wall, trim, rows, bands: [4.6] }); for (const [a, b] of [[15.1, 26.9], [-19.8, -7.2]]) { // the two corner towers on the street
    const r = rect(-24.1, a, -10.5, b); k.facade(r, -4, T, [...rows, top], { mat: 'plaster', col: wall, bay: 3.8, pad: 1.1, min: 3 }); k.cornice('stone', trim, r, [[.13, 4.6, 4.92], [.3, 13.6, 14.1], [.75, 14.2, T]]); roof(k, 'metal', SLATE, [-24.1, a, -10.5, b], T, 16.4, .7); r.forEach((p, i) => { const w = k.side(p, r[(i + 1) % 4]); if (w.n[0] < .9) pilasters(k, trim, w, [.55, w.L - .55].concat(w.n[0] < -.9 ? [w.L / 3 + .1, w.L * 2 / 3 - .1] : []), 4.92, 13.6, .4, .22); });
  }
  const F = west(k, -23.3, -7.2, 15.1), M = F.L / 2; for (let y = .9; y < 4.4; y += .55) k.block('stone', '#d3c2a4', F, 0, F.L, y, y + .07, .04); arch(k, 'stone', trim, F, M, -.3, 4.3, 3.3, .12); arch(k, 'glass', DARK, F, M, -.3, 3.9, 2.5, .18); k.block('stone', trim, F, M - 4.6, M + 4.6, 4.7, 5, 1.3); rail(k, trim, F, 5, M - 4.5, M + 4.5, 1.05); for (const s of [-3.6, -1.9, 1.9, 3.6]) k.block('stone', trim, F, M + s - .22, M + s + .22, 3.6, 4.7, 1);
  k.block('stone', trim, F, 0, F.L, H, 12.1, .2, -.4); k.block('plaster', wall, F, M - 3.6, M + 3.6, H, 13.1, .35, -.8); k.block('stone', trim, F, M - 3.9, M + 3.9, 13.1, 13.5, .6, -1); arms(k, CARVED, F, M, 13.4, 2.9, 0); // the arms of the Uruski family, "Sas"
  k.lathe('stone', wall, -5.8, 4.7, [[4.7, -4], [4.7, H + .6]], 20); k.lathe('bronze', COPPER, -5.8, 4.7, [[5.1, H + .6], [4.4, H + 1.9], [2.6, H + 3], [.2, H + 3.5]], 20);
}

function tyszkiewicz(k) {
  const ring = k.go('tyszkiewicz'); if (!ring) return; const wall = '#e9e0cb', trim = '#f6f1e4', H = 13.6; house(k, ring, H, { wall, trim, bay: 3.1, rows: [win(1.1, 2.4, 1.3, { trim, arch: true, thin: true }), win(5.5, 3, 1.35, { trim, hood: trim, sill: trim }), win(9.9, 1.8, 1.25, { trim, thin: true })] });
  const F = west(k, -7.3, -27, 31.4), M = F.L / 2; for (let i = 0; i < 19; i++) { const s = .8 + (i + .5) * (F.L - 1.6) / 19; if (Math.abs(s - M) > 6) k.block('stone', CARVED, F, s - .6, s + .6, 9.05, 9.35, .1); }
  // four Atlantes by the door carry the balcony; the attic has a coat of arms
  k.block('plaster', wall, F, M - 6.2, M + 6.2, -3, H, .4); for (const s of [-4.3, 0, 4.3]) { k.panel('stone', trim, F, M + s - .95, M + s + .95, 5.2, 8.8, .43); k.panel('glass', GLASS, F, M + s - .7, M + s + .7, 5.2, 8.6, .47); k.block('stone', trim, F, M + s - 1.1, M + s + 1.1, 9, 9.25, .8); k.panel('glass', GLASS, F, M + s - .65, M + s + .65, 9.9, 11.7, .46); } arch(k, 'stone', trim, F, M, -.2, 4.1, 2.9, .44); arch(k, 'glass', DARK, F, M, -.2, 3.8, 2.3, .5); for (const s of [-4.7, 4.7]) { arch(k, 'stone', trim, F, M + s, .8, 3.8, 1.6, .44); arch(k, 'glass', GLASS, F, M + s, 1, 3.6, 1.2, .5); }
  for (const s of [-3.1, -2, 2, 3.1]) { const c = '#cfc5b0', p = (a, y, b) => F.p(M + s + a, y, 1.15 + b), q = p(0, 0, 0); k.box('stone', trim, q[0], -2, q[2], .9, 3.3, .9, 0); k.lathe('stone', c, q[0], q[2], [[.36, 1.3], [.26, 2], [.24, 2.5], [.38, 3.2], [.3, 3.55]], 10); k.ball('stone', c, ...p(0, 3.8, .12), .2, .25, .2, 8); for (const e of [-1, 1]) { k.bar('stone', c, p(e * .34, 3.35, 0), p(e * .55, 3.95, .1), .12, .1); k.bar('stone', c, p(e * .55, 3.95, .1), p(e * .25, 4.4, .1), .1, .08); } }
  k.block('stone', trim, F, M - 5.6, M + 5.6, 4.4, 4.85, 1.8); rail(k, trim, F, 4.85, M - 5.4, M + 5.4, 1.5); k.block('stone', trim, F, M - 6.4, M + 6.4, H - .4, H, 1); k.block('plaster', wall, F, M - 6.2, M + 6.2, H, 15.4, .3, -1); k.block('stone', trim, F, M - 6.5, M + 6.5, 15.4, 15.8, .6, -1.2); arms(k, CARVED, F, M, 15.6, 2.4, -.2); for (const e of [-1, 1]) for (const s of [9, 17, 25]) { const p = F.p(M + e * s, 0, -.1); k.box('stone', trim, p[0], H, p[2], .8, .7, .8); k.lathe('stone', trim, p[0], p[2], [[.2, H + .7], [.42, H + 1.2], [.15, H + 1.8], [.06, H + 2.1]], 8); }
  roof(k, 'metal', SLATE, [-7.2, -26.8, 7.2, 27], H, 16.6, .4); // the side towards the Visitationist church, with trophies of arms on its attic
  const N = north(k, -27.2, -7.2, 17.7), m = 12.6; k.block('plaster', wall, N, m - 5.1, m + 5.1, -4, H, .4, -.6); pilasters(k, trim, N, [m - 4.5, m - 1.6, m + 1.6, m + 4.5], 4.72, 12.8, .45, .3, .4); for (const s of [-3, 0, 3]) { arch(k, 'glass', GLASS, N, m + s, 1, 3.8, 1.5, .44); k.panel('glass', GLASS, N, m + s - .72, m + s + .72, 5.5, 8.7, .44); k.panel('glass', GLASS, N, m + s - .65, m + s + .65, 9.9, 11.7, .44); } k.block('stone', trim, N, m - 5.4, m + 5.4, 12.8, 13.6, 1.1); k.block('stone', wall, N, m - 5.1, m + 5.1, H, 15.5, .4, -1.2); k.block('stone', trim, N, m - 5.3, m + 5.3, 15.5, 15.9, .7, -1.4); for (const s of [-3.8, 0, 3.8]) { const p = N.p(m + s, 0, -.3); k.lathe('stone', CARVED, p[0], p[2], [[.5, 15.9], [.35, 16.5], [.5, 17], [.2, 17.3]], 8); k.ball('stone', CARVED, p[0], 17.5, p[2], .25, .3, .25, 8); for (const e of [-1, 0, 1]) k.bar('stone', CARVED, N.p(m + s - e * .3, 16, -.3), N.p(m + s + e * 1.1, 18, -.3), .05, .04, 4); }
}

function roch(k) { // the hospital of St Roch, round a small court
  const ring = k.go('roch'); if (!ring) return; const b = k.world.buildings.find(o => o.hide === 'uw-roch'), hole = b.o?.[0] && ccw(tidy(k.ring({ r: b.o[0] }))), wall = '#e4cfa4', trim = '#f2e8d2', H = 12.4, rows = three(trim);
  k.walls('stone', STONE, grow(ring, .14), -5, .7); k.facade(ring, .7, H, rows, { mat: 'plaster', col: wall, bay: 3.3, pad: .9, min: 3 }); k.cornice('stone', trim, ring, [[.13, 4.4, 4.72], [.3, H - .75, H - .35], [.65, H - .35, H]]); const out = grow(ring, .6), top = grow(ring, -4.6); ring.forEach((p, i) => { const j = (i + 1) % ring.length; k.face('tile', TILE, [[out[i][0], H, out[i][1]], [out[j][0], H, out[j][1]], [top[j][0], 15.6, top[j][1]], [top[i][0], 15.6, top[i][1]]], [out[j][1] - out[i][1], 3, out[i][0] - out[j][0]]); }); k.cap('metal', SLATE, top, 15.6, 1, hole ? [hole] : []);
  if (hole) hole.forEach((p, i) => k.wall(k.side(hole[(i + 1) % hole.length], p), -3, 15.6, rows, { mat: 'plaster', col: wall, bay: 3.6, min: 3 })); const W = k.side([-30.3, 19], [-27, -19.4]), M = W.L / 2; arch(k, 'stone', trim, W, M, -.4, 4.2, 3.4, .12); arch(k, 'glass', DARK, W, M, -.4, 3.8, 2.6, .17);
  k.block('plaster', wall, W, M - 5.2, M + 5.2, H, 13.6, .2, -1); pediment(k, wall, trim, W, M - 5.2, M + 5.2, 13.6, 2.6, .5, -1.2); for (const s of [.8, M - 4.6, M + 4.6, W.L - .8]) pilasters(k, trim, W, [s], 4.72, H - .8, .42, .16);
}

function rest(k, names) {
  const plain = (name, wall, col, mat, H = 12.4, from = 1) => { if (!names.includes(name)) return; const r = k.go(name); if (!r) return; const us = r.map(p => p[0]).sort((a, b) => a - b), vs = r.map(p => p[1]).sort((a, b) => a - b), box = [us[from], vs[1], us.at(-2), vs.at(-2)]; house(k, r, H, { wall, rows: three(TRIM), bands: name === 'prokuratorski' ? [] : [4.4], not: w => from > 1 && w.n[0] < -.9 && w.L < 14 }); roof(k, mat, col, box, H, H + Math.min(box[2] - box[0], box[3] - box[1]) * .24); return true; };
  // a middle part with a gable on the western side of a building that runs north to south
  const middle = (u, n, wall, columns, H = 12.4) => { const w = west(k, u, -5.9, 5.9), M = w.L / 2, c = Array.from({ length: n }, (_, i) => .7 + i * (w.L - 1.4) / (n - 1)); k.block('plaster', wall, w, 0, w.L, -6, H, columns ? -.8 : 0, -2); if (columns) k.block('stone', STONE, w, 0, w.L, -6, .3, .1, -.8);
    if (columns) for (const s of c) pillar(k, TRIM, w, s, .3, 11.3, .5, -.35); else pilasters(k, TRIM, w, c, 4.72, 11.4, .4, .2); const o = columns ? -.76 : .04; for (let i = 0; i + 1 < n; i++) { const s = (c[i] + c[i + 1]) / 2; (i * 2 === n - 2 ? arch(k, 'glass', DARK, w, s, 0, 3.7, 1.8, o) : arch(k, 'glass', GLASS, w, s, 1.2, 3.6, 1.3, o)); k.panel('glass', GLASS, w, s - .65, s + .65, 5.5, 8.2, o); k.panel('glass', GLASS, w, s - .6, s + .6, 9.5, 11, o); }
    k.block('stone', TRIM, w, -.2, w.L + .2, 11.4, H, .5, -2); pediment(k, wall, TRIM, w, -.1, w.L + .1, H, 2.5, .5, -7); k.gable('metal', SLATE, [u, 0], [u + 7, 0], 5.9, H, 14.9, null, null, .2); steps(k, w, M, 1.7, .3, 3, .1); };
  if (plain('polonistyka', '#e5d9bf', SLATE, 'metal', 12.4, 2)) middle(-9.9, 4, '#e5d9bf'); if (plain('prokuratorski', '#e7dcc4', TILE, 'tile', 12.4, 2)) middle(-10, 4, '#e7dcc4', true);
  plain('neofilologia', '#dccba9', TILE, 'tile'); plain('iuridicum', '#d6cdba', SLATE, 'metal', 14.2); plain('jezyki', '#dfd0b2', SLATE, 'metal');
}

export function* campus(world) {
  // four meshes, so that the parts out of sight are not drawn
  const out = { tris: 0 }, part = (x, z, ...make) => { const k = new Campus(world, x, z); for (const f of make) f(k); k.o = [0, 0, 0]; k.build(world.group); out.tris += k.tris || 0; };
  part(361, -352, palac, k => rest(k, ['polonistyka', 'prokuratorski'])); yield; part(295, -324, biblioteka, k => wing(k, 'prawo', 1, gospel(k)), k => wing(k, 'orient', -1, knowledge(k)));
  yield; part(240, -390, aula, k => twin(k, 'audytoryjny', false)); yield; part(140, -300, uruski, tyszkiewicz, k => rest(k, ['jezyki'])); yield; part(300, -220, glowna, roch, k => twin(k, 'pomuzealny', true), k => rest(k, ['neofilologia', 'iuridicum'])); return out;
}
// the terraces of Kazimierz Palace and the porch of Auditorium Maximum are not in the map data, but have to be walked round
export function campusSolids(world) {
  const c = Math.cos(A), s = Math.sin(A), solid = (name, u0, v0, u1, v1) => { const [x, z] = PLACES[name], r = rect(u0, v0, u1, v1).flatMap(([u, v]) => [Math.round((x + u * c - v * s) * 10), Math.round((z + u * s + v * c) * 10)]); return { r, h: 10, y: world.land(r[0] / 10, r[1] / 10), g: -1, hide: -1 }; };
  return [...TERRACES.map(([a, b]) => solid('palac', 7.6, a, 12.2, b)), solid('aula', -8.4, 16, 8.4, 20)];
}
