// The Nożyk Synagogue on Twarda, from 1902: a wide front building with a gable, a nave with aisles behind it, and the stone-clad wing of the Jewish community.
// The frame runs along the building: u from the front to the east, v to the south.
import { Kit, rect, picture } from './kit.js';
import { arch } from './route.js';

const AT = [-965, 160.8], TURN = -4.8, WALL = '#bfae86', TRIM = '#b19d72', CARVED = '#8f7c52', LEDGE = '#86754d', PLINTH = '#93876f', LINE = '#85775a', ZINC = '#8b959b', GLASS = ['#1d262b', '#26323a', '#303d45', '#54534a'], BAR = '#23282a', DOOR = '#4b3222', IRON = '#1c1e20', WING = '#a3967f';
const HALF = 11.65, NAVE = 8.75, PORCH = 11.15, END = 29.2; // half-widths of the front building, of the nave and as far as the porches reach; where the nave ends
const EAVES = 11.65, RIDGE = 14.8;
// steps and the lamp, which one walks round: [u0, v0, u1, v1, height]
const STEPS = [[-1.9, -2.1, 0, 2.1, .9], [2.2, 11.6, 7.2, 13.4, 1.1], [-8.2, -.2, -7.8, .2, 4]];

export function nozykBlocks(world) {
  if (!world.buildings.some(o => o.hide === 'nozyk')) return [];
  const c = Math.cos(TURN * Math.PI / 180), s = Math.sin(TURN * Math.PI / 180), y = world.land(...AT);
  return STEPS.map(([a, b, d, e, h]) => ({ r: rect(a, b, d, e).flatMap(([u, v]) => [Math.round((AT[0] + u * c - v * s) * 10), Math.round((AT[1] + u * s + v * c) * 10)]), h, y, g: -1, hide: -1 }));
}

// ---- parts; w is a stretch of wall from Kit.side
// one storey of a wall. holes: [middle, sill, top, width, { arch, blind, door }]; joints between the courses are drawn every `step` metres
function storey(k, w, y0, y1, holes = [], step = .46, line = .05) {
  let x = 0; holes = [...holes].sort((a, b) => a[0] - b[0]);
  for (const [s, sill, top, wide, o = {}] of holes) {
    const a = s - wide * .6, b = s + wide * .6, A = w.p(a, 0), B = w.p(b, 0), h = top - sill, deep = o.blind ? .12 : .3; k.panel('plaster', WALL, w, x, a, y0, y1); x = b;
    k.wall(k.side([A[0], A[2]], [B[0], B[2]]), y0, y1, [{ y: sill, h, w: wide, arch: o.arch, deep, reveal: TRIM, frame: o.blind || o.door ? null : BAR, fw: .035, cross: .36 }], { mat: 'plaster', col: WALL, bay: b - a, min: 0, glass: o.door ? [IRON] : GLASS });
    if (o.blind) (o.arch ? arch : (K, m, c, W, S, p, q, r, d) => K.panel(m, c, W, S - r / 2, S + r / 2, p, q, d))(k, 'plaster', TRIM, w, s, sill, top, wide, -deep + .02);
    else if (!o.door && h > 1.6) k.panel('plaster', BAR, w, s - wide / 2, s + wide / 2, sill + h * .68, sill + h * .68 + .07, -deep + .05);
  }
  k.panel('plaster', WALL, w, x, w.L, y0, y1);
  for (let y = y0 + step; y < y1 - .1; y += step) { let q = 0; for (const [s, sill, top, wide] of [...holes, [w.L, 1, 0, 0]]) { const free = y < sill - .15 || y > top + .3, e = free ? null : s - wide / 2 - .28; if (e === null && wide) continue; const to = wide ? e : w.L; if (to > q + .45) k.panel('plaster', LINE, w, q, to, y - line / 2, y + line / 2, .025); q = s + wide / 2 + .28; } }
}
// a carved band around an arch, with a corbel at each foot
function band(k, w, s, spring, r0, r1, out, n = 14, corbels = true) {
  const P = (i, r, o) => { const a = Math.PI * i / n; return w.p(s + Math.cos(a) * r, spring + Math.sin(a) * r, o); };
  for (let i = 0; i < n; i++) {
    const m = Math.PI * (i + .5) / n, up = [w.d[0] * Math.cos(m), Math.sin(m), w.d[1] * Math.cos(m)];
    k.face('plaster', i % 2 ? CARVED : TRIM, [P(i, r0, out), P(i + 1, r0, out), P(i + 1, r1, out), P(i, r1, out)], w.N); k.face('plaster', TRIM, [P(i, r1, 0), P(i + 1, r1, 0), P(i + 1, r1, out), P(i, r1, out)], up); k.face('plaster', TRIM, [P(i, r0, 0), P(i + 1, r0, 0), P(i + 1, r0, out), P(i, r0, out)], up.map(q => -q));
  }
  if (corbels) for (const q of [-1, 1]) { const c = s + q * (r0 + r1) / 2, h = (r1 - r0) / 2; k.block('plaster', TRIM, w, c - h - .05, c + h + .05, spring - .14, spring, out + .07); k.block('plaster', CARVED, w, c - h, c + h, spring - .5, spring - .14, out + .02); k.block('plaster', CARVED, w, c - h * .55, c + h * .55, spring - .68, spring - .5, out - .03); }
}
function ledge(k, w, y, s0 = 0, s1 = w.L, out = 0) { // the carved cornice between the storeys
  k.block('plaster', LEDGE, w, s0, s1, y, y + .28, out + .14); k.block('plaster', TRIM, w, s0 - .1, s1 + .1, y + .28, y + .45, out + .3);
  for (let s = s0 + .15; s < s1 - .1; s += .42) k.block('plaster', TRIM, w, s, s + .2, y + .06, y + .26, out + .2, out + .14);
}
function eaves(k, w, y, s0 = 0, s1 = w.L) { k.block('plaster', CARVED, w, s0, s1, y - .55, y - .3, .1); for (let s = s0 + .12; s < s1 - .1; s += .36) k.block('plaster', TRIM, w, s, s + .16, y - .32, y - .12, .28); k.block('plaster', TRIM, w, s0 - .3, s1 + .3, y - .14, y, .42); }
const plinth = (k, w, h = .95) => { k.block('stone', PLINTH, w, -.12, w.L + .12, -3, h, .12); };
const rosette = (k, w, s, y) => { k.block('plaster', TRIM, w, s - .5, s + .5, y - .2, y + .2, .05); round(k, CARVED, w, s, y, 0, .16, .08, 10); for (const q of [-.33, .33]) k.panel('plaster', CARVED, w, s + q - .1, s + q + .1, y - .1, y + .1, .08); };
function round(k, col, w, s, y, r0, r1, out, n = 28) { // a flat ring, or a disc if r0 is 0
  const P = (i, r) => w.p(s + Math.cos(i / n * Math.PI * 2) * r, y + Math.sin(i / n * Math.PI * 2) * r, out);
  if (!r0) return k.face('plaster', col, Array.from({ length: n }, (_, i) => P(i, r1)), w.N); for (let i = 0; i < n; i++) k.face('plaster', col, [P(i, r0), P(i, r1), P(i + 1, r1), P(i + 1, r0)], w.N);
}
function star(k, col, w, s, y, r, t, out) { // the Star of David
  for (const q of [1, -1]) { const V = [0, 1, 2].map(i => { const a = q * Math.PI / 2 + i * Math.PI * 2 / 3; return [Math.cos(a), Math.sin(a)]; }); V.forEach((a, i) => { const b = V[(i + 1) % 3], f = r - t * 2; k.face('plaster', col, [[a, r], [b, r], [b, f], [a, f]].map(([p, l]) => w.p(s + p[0] * l, y + p[1] * l, out)), w.N); }); }
}
function urn(k, u, y, v) { k.box('metal', ZINC, u, y, v, .8, .22, .8); k.lathe('metal', ZINC, u, v, [[.2, y + .22], [.18, y + .4], [.42, y + .62], [.46, y + .85], [.3, y + 1.02], [.2, y + 1.08], [.05, y + 1.2]], 14); }
// the two upper storeys as on the wings of the front and on both ends: a pair of windows, three small arches above
function wing(k, w, m) {
  storey(k, w, 5.5, 9.2, [[m - .78, 6.55, 8.55, .8], [m + .78, 6.55, 8.55, .8]], .5, .035); k.block('plaster', TRIM, w, m - 1.55, m + 1.55, 6.4, 6.55, .16);
  for (const q of [-.78, .78]) { rosette(k, w, m + q, 6.08); k.block('plaster', TRIM, w, m + q - .62, m + q + .62, 8.68, 8.82, .1); for (const e of [-.55, .55]) k.block('plaster', TRIM, w, m + q + e - .07, m + q + e + .07, 6.55, 8.68, .07); }
  storey(k, w, 9.2, EAVES, [[m - .95, 9.5, 10.6, .55, { arch: true }], [m, 9.5, 10.6, .55, { arch: true }], [m + .95, 9.5, 10.6, .55, { arch: true }]], .5, .035); k.block('plaster', CARVED, w, m - 1.6, m + 1.6, 9.15, 9.36, .06); k.block('plaster', TRIM, w, m - 1.6, m + 1.6, 9.36, 9.48, .16);
  for (const q of [-.95, 0, .95]) band(k, w, m + q, 10.32, .32, .46, .09, 8, false);
  for (const q of [-1.42, -.475, .475, 1.42]) { const p = w.p(m + q, 0, .06); k.lathe('plaster', TRIM, p[0], p[2], [[.09, 9.48], [.07, 9.55], [.07, 10.1], [.13, 10.3]], 8); k.block('plaster', TRIM, w, m + q - .14, m + q + .14, 10.26, 10.36, .18); }
}

export function nozyk(world, find) {
  const o = find('nozyk', ...PLACE), k = new Kit(AT[0], o.y, AT[1], TURN);
  front(k); for (const q of [-1, 1]) { end(k, q); aisle(k, q); porch(k, q); } roofs(k); community(k); lamp(k, -8, 0);
  return k.build(world.group), k;
}
export const PLACE = [-949.25, 160.45, 18];

function front(k) {
  const w = k.side([0, 5], [0, -5]), M = 5; plinth(k, w);
  storey(k, w, 0, 5.05, [[M, .9, 4.3, 1.8, { arch: true, door: true }], [M - 2.78, 1.75, 4.1, 1.15, { arch: true }], [M + 2.78, 1.75, 4.1, 1.15, { arch: true }]]);
  for (const q of [-2.78, 2.78]) { band(k, w, M + q, 3.52, .68, 1, .1); k.block('plaster', TRIM, w, M + q - .75, M + q + .75, 1.58, 1.75, .16); }
  // the portal: oak doors with a round light above, two carved bands, lions' heads at the feet
  band(k, w, M, 3.4, .94, 1.12, .1, 20, false); band(k, w, M, 3.4, 1.12, 1.55, .16, 22, false); for (const q of [-1, 1]) { k.block('plaster', TRIM, w, M + q * 1.03 - .1, M + q * 1.03 + .1, .9, 3.4, .1); const p = w.p(M + q * 1.4, 0, .2); k.block('plaster', TRIM, w, M + q * 1.4 - .28, M + q * 1.4 + .28, 3.24, 3.42, .34); k.block('plaster', CARVED, w, M + q * 1.4 - .24, M + q * 1.4 + .24, 2.5, 3.24, .14); k.ball('plaster', TRIM, p[0], 2.95, p[2], .2, .26, .2, 10); k.ball('plaster', CARVED, p[0] - .14, 2.86, p[2], .12, .1, .12, 8); }
  k.panel('bronze', DOOR, w, M - .9, M + .9, .9, 3.2, -.24); k.block('bronze', DOOR, w, M - .9, M + .9, 3.2, 3.34, -.12, -.28); k.panel('bronze', '#2a1b12', w, M - .02, M + .02, .9, 3.2, -.225); for (const q of [-.66, -.24, .24, .66]) for (const [a, b] of [[1.1, 1.8], [1.95, 3.05]]) k.panel('bronze', '#5f4330', w, M + q - .16, M + q + .16, a, b, -.225);
  round(k, DOOR, w, M, 3.74, .36, .43, -.24, 20);
  for (let i = 0; i < 6; i++) { const u = -1.9 + i * .3; k.box('stone', '#a59d90', u / 2, -1, 0, -u, 1 + .15 * (i + 1), 4.2); }
  // the ledge carries a small balcony with the tablets of the Ten Commandments
  ledge(k, w, 5.05); for (const q of [-1, 1]) { const s = M + q * 1.72, p = w.p(s, 0, .28), R = [[.05, 4.35], [.2, 4.6], [.3, 4.85], [.34, 5.1], [.34, 5.5], [.27, 5.6], [.27, 6.2], [.36, 6.3], [.36, 6.42], [.1, 6.75], [0, 6.8]]; k.lathe('plaster', TRIM, p[0], p[2], R, 8, Math.PI / 8, false); }
  k.block('plaster', TRIM, w, M - 1.5, M + 1.5, 5.5, 5.58, .42); k.block('plaster', TRIM, w, M - 1.5, M + 1.5, 5.95, 6.06, .42, .28); for (let s = M - 1.4; s < M + 1.45; s += .2) k.block('plaster', CARVED, w, s - .05, s + .05, 5.58, 5.95, .39, .31);
  k.block('plaster', TRIM, w, M - .52, M + .52, 5.5, 6.62, .46); band(k, w, M, 6.62, .36, .54, .5, 12, false); arch(k, 'plaster', '#eceae2', w, M, 5.62, 7, .78, .48);
  const at = w.p(M, 6.31, .5); k.sign(picture(256, 448, tablets), at[0], at[1], at[2], .76, 1.36, w.n);
  // the hall floor: four tall windows between half columns
  const four = [-2.75, -.8, .8, 2.75]; storey(k, w, 5.5, 9.2, four.map(q => [M + q, 6.6, 8.55, 1.05]), 9); k.block('plaster', TRIM, w, 1.1, 3.1, 6.42, 6.6, .16); k.block('plaster', TRIM, w, 6.9, 8.9, 6.42, 6.6, .16);
  for (const q of four) { for (const e of [-.67, .67]) k.block('plaster', TRIM, w, M + q + e - .08, M + q + e + .08, 6.6, 8.78, .08); k.block('plaster', TRIM, w, M + q - .75, M + q + .75, 8.68, 8.82, .12); } for (const q of [-2.75, 2.75]) rosette(k, w, M + q, 6.05);
  for (const q of [-1.95, -1.6, 1.6, 1.95]) { const p = w.p(M + q, 0, .12); k.lathe('plaster', TRIM, p[0], p[2], [[.17, 6.6], [.12, 6.75], [.11, 9], [.2, 9.25]], 10); }
  // under the gable: the star in a round frame, and a small window on each side
  k.block('plaster', CARVED, w, 1.05, 8.95, 9.2, 9.42, .06); k.block('plaster', LEDGE, w, 1.05, 2.4, 9.42, 9.55, .2); k.block('plaster', LEDGE, w, 7.6, 8.95, 9.42, 9.55, .2); for (const q of [-1.78, 1.78]) k.block('plaster', LEDGE, w, M + q - .4, M + q + .4, 9.36, 9.55, .28);
  storey(k, w, 9.2, 12.8, [[M - 2.78, 9.55, 10.35, 1, { arch: true }], [M + 2.78, 9.55, 10.35, 1, { arch: true }]], 9); for (const q of [-2.78, 2.78]) band(k, w, M + q, 9.85, .62, .92, .12, 14, false);
  { const c = 10.85, r = 1.68; band(k, w, M, c, 1.44, r, .16, 26, false); for (const q of [-1, 1]) k.block('plaster', CARVED, w, M + q * 1.56 - .12, M + q * 1.56 + .12, 9.55, c, .16); for (const [a, b, col, out] of [[0, 1.4, '#b5a274', .03], [1.26, 1.4, TRIM, .09], [0, .9, WALL, .06], [.72, .9, CARVED, .1], [.6, .66, TRIM, .1]]) round(k, col, w, M, c, a, b, out); star(k, CARVED, w, M, c, .56, .07, .12); }
  // the gable with its climbing row of small arches
  const G = 15.35, top = s => G - Math.abs(s - M) * (G - 12.8) / 4; k.face('plaster', WALL, [w.p(1, 12.8), w.p(9, 12.8), w.p(M, G)], w.N); k.face('plaster', WALL, [w.p(0, 12.7, -.7), w.p(10, 12.7, -.7), w.p(M, G + .1, -.7)], w.N.map(q => -q));
  for (let i = -6; i <= 6; i++) { const s = M + i * .56, t = top(s) - .42; arch(k, 'plaster', LINE, w, s, t - .6, t, .32, .03); if (i < 6) { const c = s + .28, y = top(c) - .95; k.block('plaster', TRIM, w, c - .12, c + .12, y - .02, y + .12, .24); k.block('plaster', CARVED, w, c - .08, c + .08, y - .24, y - .02, .16); k.block('plaster', WALL, w, c - .1, c + .1, y + .12, y + .5, .1); } }
  for (const q of [-1, 1]) { const P = (s, y, d) => w.p(M + q * s, y, d), sl = [w.d[0] * q, 1.6, w.d[1] * q]; for (const [d, a, b, col] of [[.18, -.32, -.06, WALL], [.34, -.06, .1, TRIM]]) { k.face('plaster', col, [P(0, G + a, d), P(4.05, 12.77 + a, d), P(4.05, 12.77 + b, d), P(0, G + b, d)], w.N); k.face('plaster', col, [P(0, G + a, d), P(4.05, 12.77 + a, d), P(4.05, 12.77 + a, 0), P(0, G + a, 0)], sl.map(e => -e)); } k.face('metal', ZINC, [P(0, G + .1, .36), P(4.05, 12.87, .36), P(4.05, 12.87, -.7), P(0, G + .1, -.7)], sl); }
  // corner piers with urns
  for (const s of [.5, 9.5]) { k.block('plaster', WALL, w, s - .5, s + .5, 5.5, 12.75, .2, -.7); for (let y = 6; y < 12.6; y += .5) k.panel('plaster', LINE, w, s - .5, s + .5, y - .018, y + .018, .225); k.block('plaster', WALL, w, s - .5, s + .5, .95, 5.05, .12); k.block('plaster', TRIM, w, s - .62, s + .62, 12.6, 12.85, .34, -.8); k.block('metal', ZINC, w, s - .66, s + .66, 12.85, 12.9, .38, -.84); const p = w.p(s, 0, -.2); urn(k, p[0], 12.9, p[2]); }
  k.box('metal', ZINC, -.05, G - .1, 0, .7, .3, .7); k.lathe('metal', ZINC, -.05, 0, [[.32, G + .2], [.14, G + .55], [.09, G + .95], [.17, G + 1.05]], 12); k.ball('metal', ZINC, -.05, G + 1.35, 0, .34, .34, .34, 14); k.bar('metal', IRON, [-.05, G + 1.6, 0], [-.05, G + 2.2, 0], .03, .02, 5);
  // the two wings, set back a little, and the returns between them and the middle
  for (const q of [-1, 1]) {
    const x = q > 0 ? k.side([.6, HALF], [.6, 5]) : k.side([.6, -5], [.6, -HALF]), m = x.L / 2 + (q > 0 ? .7 : -.7), corner = q > 0 ? [0, .95] : [x.L - .95, x.L]; plinth(k, x);
    storey(k, x, 0, 5.05, [[m, 1.75, 4.15, 1.25, { arch: true }]]); band(k, x, m, 3.52, .74, 1.08, .1); k.block('plaster', TRIM, x, m - .8, m + .8, 1.58, 1.75, .16); ledge(k, x, 5.05); wing(k, x, m); eaves(k, x, EAVES);
    k.block('plaster', WALL, x, ...corner, 5.5, EAVES - .55, .1); k.block('plaster', WALL, x, ...corner, .95, 5.05, .1);
    k.walls('plaster', WALL, rect(.3, q * 4.35 - .6, 5, q * 4.35 + .6), 0, 12.7);
    // lamps on brackets beside the middle windows
    const s = 5 + q * 4.35, p = w.p(s, 0, .6), b = w.p(s, 0, .1); k.bar('metal', IRON, [b[0], 4.25, b[2]], [p[0], 4.5, p[2]], .03); k.lathe('metal', IRON, p[0], p[2], [[.05, 4], [.15, 4.1], [.17, 4.3], [.04, 4.5]], 8);
  }
}
function tablets(g, W, H) {
  g.fillStyle = '#f1efe8'; g.beginPath(); g.moveTo(8, H - 6); g.lineTo(8, W / 2); g.arc(W / 2, W / 2, W / 2 - 8, Math.PI, 0); g.lineTo(W - 8, H - 6); g.fill();
  g.strokeStyle = g.fillStyle = '#26282b'; g.lineWidth = 4; for (const q of [1, -1]) { g.beginPath(); for (let i = 0; i < 3; i++) { const a = -q * Math.PI / 2 + i * Math.PI * 2 / 3; g.lineTo(W / 2 + Math.cos(a) * 34, 66 + Math.sin(a) * 34); } g.closePath(); g.stroke(); }
  g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 118); g.lineTo(W / 2, H - 14); g.stroke(); g.font = '600 27px "Times New Roman", "Noto Serif Hebrew", serif'; g.textAlign = 'center'; g.direction = 'rtl';
  // the first two words of each commandment, from the right
  ['אנכי ה׳', 'לא יהיה', 'לא תשא', 'זכור את', 'כבד את'].forEach((t, i) => g.fillText(t, W * .73, 158 + i * 62)); ['לא תרצח', 'לא תנאף', 'לא תגנב', 'לא תענה', 'לא תחמד'].forEach((t, i) => g.fillText(t, W * .27, 158 + i * 62));
}
// the north and the south end of the front building, and its back
function end(k, q) {
  const w = q > 0 ? k.side([8.75, HALF], [.6, HALF]) : k.side([.6, -HALF], [8.75, -HALF]), m = w.L / 2; plinth(k, w, 1.05);
  if (q < 0) { storey(k, w, 0, 5.05, [[m - 1.4, 1.75, 4.15, 1.3, { arch: true }], [m + 1.4, 1.75, 4.15, 1.3, { arch: true }]]); for (const e of [-1.4, 1.4]) { band(k, w, m + e, 3.5, .76, 1.1, .1); k.block('plaster', TRIM, w, m + e - .85, m + e + .85, 1.58, 1.75, .16); } }
  else { // the side door, up a double flight of steps
    storey(k, w, 0, 5.05, [[m, 1.1, 4.3, 1.5, { arch: true, door: true }]]); band(k, w, m, 3.55, .8, 1.15, .1, 18); k.panel('bronze', '#33241b', w, m - .75, m + .75, 1.1, 3.3, -.22); k.block('bronze', '#33241b', w, m - .75, m + .75, 3.3, 3.42, -.12, -.28); k.panel('bronze', IRON, w, m - .02, m + .02, 1.1, 3.3, -.205); round(k, '#33241b', w, m, 3.72, .3, .36, -.22, 16);
    k.block('stone', '#a59d90', w, m - 1.1, m + 1.1, -1, 1.1, 1.7); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const a = m + e * (1.1 + i * .24), b = m + e * (1.1 + (i + 1) * .24); k.block('stone', '#a59d90', w, Math.min(a, b), Math.max(a, b), -1, 1.1 - .17 * (i + 1), 1.7); }
    const rail = (a, ya, b, yb) => { const A = w.p(a, 0, 1.62), B = w.p(b, 0, 1.62), n = Math.max(2, Math.round(Math.abs(b - a) / .16)); for (const h of [.12, .95]) k.bar('metal', IRON, [A[0], ya + h, A[2]], [B[0], yb + h, B[2]], h > .5 ? .035 : .02, undefined, 5); for (let i = 0; i <= n; i++) { const t = i / n, u = A[0] + (B[0] - A[0]) * t, v = A[2] + (B[2] - A[2]) * t, y = ya + (yb - ya) * t; k.bar('metal', IRON, [u, y, v], [u, y + .95, v], .014, undefined, 4); } };
    rail(m - 1.1, 1.1, m + 1.1, 1.1); for (const e of [-1, 1]) rail(m + e * 1.1, 1.1, m + e * 2.5, .1);
    for (const e of [-1, 1]) { const b = w.p(m + e * 1.8, 0, .05), p = w.p(m + e * 1.8, 0, .55); k.bar('metal', IRON, [b[0], 4, b[2]], [p[0], 4.25, p[2]], .03); k.lathe('metal', IRON, p[0], p[2], [[.05, 3.75], [.15, 3.85], [.17, 4.05], [.04, 4.25]], 8); }
  }
  ledge(k, w, 5.05); wing(k, w, m); eaves(k, w, EAVES); for (const [a, b] of [[0, .9], [w.L - .9, w.L]]) { k.block('plaster', WALL, w, a, b, 1.05, 5.05, .1); k.block('plaster', WALL, w, a, b, 5.5, EAVES - .55, .1); }
  // the gable: seven blind arches, a moulded edge, and a half-round cap on each corner
  const top = s => RIDGE - Math.abs(s - m) * (RIDGE - EAVES) / m; k.face('plaster', WALL, [w.p(0, EAVES), w.p(w.L, EAVES), w.p(m, RIDGE)], w.N);
  for (let i = -3; i <= 3; i++) { const s = m + i * .55, t = top(s) - .75; arch(k, 'plaster', LINE, w, s, EAVES + .25, t, .3, .03); }
  for (const e of [-1, 1]) {
    const P = (s, y, d) => w.p(m + e * s, y, d), sl = [w.d[0] * e, 1.4, w.d[1] * e]; for (const [d, a, b, col] of [[.2, -.3, -.06, CARVED], [.36, -.06, .1, TRIM]]) { k.face('plaster', col, [P(0, RIDGE + a, d), P(m, EAVES + a + .02, d), P(m, EAVES + b, d), P(0, RIDGE + b, d)], w.N); k.face('plaster', col, [P(0, RIDGE + a, d), P(m, EAVES + a + .02, d), P(m, EAVES + a + .02, 0), P(0, RIDGE + a, 0)], sl.map(x => -x)); }
    const c = m + e * (m - .45), N = 10, A = (i, d) => { const f = i / N * Math.PI; return w.p(c + Math.cos(f) * .5, EAVES + Math.sin(f) * .5, d); }; for (const d of [.36, -.6]) k.face('plaster', TRIM, Array.from({ length: N + 1 }, (_, i) => A(i, d)), d > 0 ? w.N : w.N.map(x => -x)); for (let i = 0; i < N; i++) k.face('metal', ZINC, [A(i, .4), A(i + 1, .4), A(i + 1, -.62), A(i, -.62)], [w.d[0] * Math.cos((i + .5) / N * Math.PI), Math.sin((i + .5) / N * Math.PI), w.d[1] * Math.cos((i + .5) / N * Math.PI)]);
  }
  const b = q > 0 ? k.side([8.75, NAVE - .5], [8.75, HALF]) : k.side([8.75, -HALF], [8.75, -NAVE + .5]); plinth(k, b, 1.05); storey(k, b, 0, 5.05); storey(k, b, 5.05, EAVES, [], .5, .035); ledge(k, b, 5.05); eaves(k, b, EAVES);
}
// one side of the nave: three bays of three arches on two storeys, the middle one below is blind
function aisle(k, q) {
  const w = q > 0 ? k.side([END, NAVE], [8.75, NAVE]) : k.side([8.75, -NAVE], [END, -NAVE]), at = u => q > 0 ? END - u : u - 8.75, B = 6.35, low = [], up = [], E = 9.95; plinth(k, w, 1.05);
  for (let i = 0; i < 3; i++) { const c = at(9.6 + B * (i + .5)); for (const e of [-1.65, 0, 1.65]) { const s = c + e; if (i || Math.abs(s - at(8.75)) > 3.6) low.push([s, 1.85, 4, 1.02, { arch: true, blind: !e }]); up.push([s, 6, 8.75, 1.02, { arch: true }]); } }
  storey(k, w, 0, 5.05, low); storey(k, w, 5.05, E, up, .5, .035); ledge(k, w, 5.05); eaves(k, w, E);
  for (const [s, , , , o] of low) { band(k, w, s, 3.49, .6, .8, .1, 12); k.block('plaster', TRIM, w, s - .6, s + .6, 1.68, 1.85, .14); k.block('plaster', TRIM, w, s - .45, s + .45, 1.22, 1.58, .05); } for (const [s] of up) band(k, w, s, 8.24, .6, .8, .12, 12);
  for (let i = 0; i < 4; i++) { const s = at(9.6 + B * i + (i === 3 ? -.05 : i ? 0 : -.1)); if (i) { k.block('stone', PLINTH, w, s - .62, s + .62, -3, 1.05, .5); k.block('plaster', WALL, w, s - .55, s + .55, 1.05, 5.05, .4); for (let y = 1.52; y < 5; y += .46) k.panel('plaster', LINE, w, s - .55, s + .55, y - .025, y + .025, .425); ledge(k, w, 5.05, s - .55, s + .55, .4); } k.block('plaster', WALL, w, s - .5, s + .5, 5.5, 8.7, .3); // a buttress with a sloping zinc cap and a carved drop
    k.face('metal', ZINC, [w.p(s - .56, 8.7, .42), w.p(s + .56, 8.7, .42), w.p(s + .56, 9.3, 0), w.p(s - .56, 9.3, 0)], [w.N[0], 1, w.N[2]]); for (const e of [-.5, .5]) k.face('plaster', WALL, [w.p(s + e, 8.7, .3), w.p(s + e, 8.7, 0), w.p(s + e, 9.2, 0)], [w.d[0] * e, 0, w.d[1] * e]); k.block('plaster', CARVED, w, s - .16, s + .16, 8.05, 8.6, .4); k.block('plaster', CARVED, w, s - .09, s + .09, 7.8, 8.05, .36); }
  for (const [s] of low) k.panel('metal', IRON, w, s - .42, s + .42, .2, .75, .14); // cellar windows
  for (const u of [9.05, END - .12]) { const p = w.p(at(u), 0, .16); k.bar('metal', '#6d7880', [p[0], 0, p[2]], [p[0], E - .2, p[2]], .06, undefined, 7); }
}
// the small porch in the corner between the front building and the nave
function porch(k, q) {
  const u0 = 8.75, u1 = 12, v0 = NAVE, v1 = PORCH, r = q > 0 ? rect(u0, v0, u1, v1) : rect(u0, -v1, u1, -v0), H = 4.35;
  for (const w of [q > 0 ? k.side([u1, v1], [u0, v1]) : k.side([u0, -v1], [u1, -v1]), q > 0 ? k.side([u1, v0], [u1, v1]) : k.side([u1, -v1], [u1, -v0])]) {
    const m = w.L / 2, door = w.L < 3; plinth(k, w, 1); storey(k, w, 0, H, door ? [[m, .3, 3.2, 1.1, { arch: true, door: true }]] : [[m, 1.75, 3.2, .7, { arch: true }]]); band(k, w, m, door ? 2.65 : 2.85, door ? .6 : .42, door ? .82 : .6, .1, 12); if (door) { k.panel('bronze', '#33241b', w, m - .55, m + .55, .3, 2.6, -.24); k.block('stone', '#a59d90', w, m - .8, m + .8, -1, .3, .55); }
    k.block('plaster', TRIM, w, -.25, w.L + .25, H - .16, H, .34); k.block('plaster', CARVED, w, 0, w.L, H - .36, H - .16, .12);
  }
  const e = .36, R = [[u0, q * v0], [u1 + e, q * v0], [u1 + e, q * (v1 + e)], [u0, q * (v1 + e)]], T = [u0, 5.35, q * v0]; k.face('metal', ZINC, [[R[1][0], H, R[1][1]], [R[2][0], H, R[2][1]], T], [1, 2, 0]); k.face('metal', ZINC, [[R[2][0], H, R[2][1]], [R[3][0], H, R[3][1]], T], [0, 2, q]);
}
function roofs(k) {
  const seam = (a, b, c, d, n, to) => { k.face('metal', ZINC, [a, b, c, d], to); for (let i = 1; i < n; i++) { const t = i / n, L = (p, q) => [0, 1, 2].map(j => p[j] + (q[j] - p[j]) * t), p = L(a, b), q = L(d, c); p[1] += .03; q[1] += .03; k.bar('metal', '#7b868d', p, q, .035, undefined, 4); } };
  // the front building, its ridge from end to end, and the cross roof behind the gable
  const u = 4.7, hang = .35, y = EAVES - .02; for (const e of [-1, 1]) seam([u + e * (4.1 + hang), y, -HALF - .3], [u + e * (4.1 + hang), y, HALF + .3], [u, RIDGE + .12, HALF + .3], [u, RIDGE + .12, -HALF - .3], 28, [e, 1, 0]);
  for (const e of [-1, 1]) k.face('metal', ZINC, [[.6, 12.72, e * 4.95], [u, 12.72, e * 4.95], [u, 15.3, 0], [.6, 15.3, 0]], [0, 1, e]); for (const e of [-1, 1]) k.face('metal', ZINC, [[u, 12.72, e * 4.95], [8.6, EAVES, e * 4.95], [u, 15.3, 0]], [1, 1, e * .3]); k.face('metal', ZINC, [[8.6, EAVES, -4.95], [8.6, EAVES, 4.95], [u, 15.3, 0]], [1, 1, 0]);
  // the nave stands a little above its aisles
  const N = 5.6, H = 11.5; for (const q of [-1, 1]) { const w = q > 0 ? k.side([END, N], [8.6, N]) : k.side([8.6, -N], [END, -N]); k.panel('plaster', WALL, w, 0, w.L, 9.9, H); eaves(k, w, H); seam([8.7, 9.95, q * (NAVE + .45)], [END, 9.95, q * (NAVE + .45)], [END, 10.75, q * N], [8.7, 10.75, q * N], 26, [0, 1, q * .2]); seam([8.6, H, q * (N + .45)], [END, H, q * (N + .45)], [END, 12.9, 0], [8.6, 12.9, 0], 26, [0, 1, q * .2]); }
}
// the community's wing behind the east wall, faced with stone slabs, its roof falling to the east
function community(k) {
  const hi = 14, lo = 11.4, U = [END, 39.4], f = u => hi - (u - 33) / 6.4 * (hi - lo);
  k.prism('stone', WING, rect(END, -9.8, 33, 5.05), -3, hi); k.cap('metal', ZINC, rect(END, -9.8, 33, 5.05), hi + .02);
  for (const [v, d] of [[9.3, 1], [-9.8, -1]]) k.face('stone', WING, [[33, -3, v], [39.4, -3, v], [39.4, lo, v], [33, hi, v]], [0, 0, d]); k.face('stone', WING, [[33, -3, 5.05], [33, -3, 9.3], [33, hi, 9.3], [33, hi, 5.05]], [-1, 0, 0]); k.face('metal', ZINC, [[33, hi, -9.8], [33, hi, 9.3], [39.6, f(39.6), 9.3], [39.6, f(39.6), -9.8]], [.4, 1, 0]);
  const e = k.side([39.4, -9.8], [39.4, 9.3]); k.wall(e, -3, lo, [0, 1, 2].map(i => ({ y: 1 + i * 3.4, h: 1.7, w: 1.3, deep: .25, frame: '#3a3d3f' })), { mat: 'stone', col: WING, bay: 3.1, pad: .6 });
  // the closed end of the nave south of the wing
  k.walls('plaster', WALL, rect(END - .4, 5, END, NAVE), 0, 9.9); k.face('plaster', WALL, [[END, 9.9, NAVE], [END, 9.9, 5], [END, 11.5, 5], [END, 10, NAVE]], [1, 0, 0]);
  const s = k.side([39.4, 9.3], [33, 9.3]); k.block('stone', '#cfc6b6', s, 4.3, 5.9, 2.6, 3.3, .06); k.panel('bronze', '#3a3531', s, 4.5, 5.7, -.4, 2.2, .04); k.block('stone', '#a59d90', s, 4.2, 6, 2.2, 2.4, .5);
}
function lamp(k, u, v) { // the lamp with three globes in front of the entrance
  k.lathe('metal', IRON, u, v, [[.16, -1], [.16, .4], [.07, .5], [.06, 3.7]], 10); for (const q of [-1, 0, 1]) { const y = q ? 3.55 : 4; if (q) { k.bar('metal', IRON, [u, 3.1, v], [u, 3, v + q * .4], .035); k.bar('metal', IRON, [u, 3, v + q * .4], [u, y - .2, v + q * .62], .035); } k.ball('lit', '#f4f1ea', u, y, v + q * .62, .26, .26, .26, 14); }
}
