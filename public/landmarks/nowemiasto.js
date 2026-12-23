// The New Town market square: St Casimir's, the church of the Sisters of the Blessed Sacrament, with their convent, the well and the houses round the square.
// Outlines are from the map. Published: Greek cross joined to an octagon, octagonal dome with a lantern, windows on three floors, pairs of pilasters
// on tall pedestals with a low arcade between them; the well is cast iron, with a girl and a unicorn, the old arms of the New Town. The church, the front of the convent
// and the well follow photographs on Wikimedia Commons; heights, the back of the convent and the houses are made by eye.
import { Kit, rect, circle, grow, rnd, area } from './kit.js';
import { DARK, win, arch, pediment as gablet } from './route.js';

const X = -421.9, Z = -1747, TURN = -21.4; // u points away from the square, so the front of the church is at -u
const WELL = [-461.5, -1691.5], SQUARE = [-458, -1705];
const WHITE = '#ece8dc', TRIM = '#f6f3ea', BASE = '#c9c2b2', COPPER = '#6f9a88', RIB = '#5b8373', STONE = '#a39a88', FRAME = '#8f7c5c', TILE = ['#a4553a', '#ab5a3c', '#97503a', '#b06242'];
// houses with a front on the square, by the middle of their block and its height
const HOUSES = [[-502.2, -1717.8], [-489.5, -1726.3], [-476.9, -1735.5], [-466.5, -1751.1], [-459.9, -1772], [-458.9, -1785.2], [-529.2, -1703.2], [-523.6, -1691.4, 8], [-519.5, -1678.6], [-516.2, -1660.3], [-483.4, -1654], [-466.7, -1659.5], [-449.6, -1666.4], [-436.9, -1671.4], [-429.6, -1674.4], [-405.7, -1671.9, 14.2]];

// seen from the foot of the wall, the slanting cornice needs an underside too
const pediment = (k, col, trim, w, s0, s1, y, h, out, back) => { gablet(k, col, trim, w, s0, s1, y, h, out, back); const m = (s0 + s1) / 2; for (const s of [s0 - .5, s1 + .5]) k.face('stone', trim, [w.p(s, y, out), w.p(m, y + h - .1, out), w.p(m, y + h - .1, back), w.p(s, y, back)], [0, -1, 0]); };
const centre = o => { let x = 0, z = 0; for (let i = 0; i < o.r.length; i += 2) { x += o.r[i]; z += o.r[i + 1]; } return [x / o.r.length / 5, z / o.r.length / 5]; };
// before the city is built: marks the houses, and adds the well as something to walk round
export function nowemiastoBlocks(world) {
  const at = world.buildings.map(centre);
  for (const [x, z, h = 10.9] of HOUSES) { const i = at.findIndex(([a, b], i) => Math.hypot(a - x, b - z) < 2.5 && Math.abs(world.buildings[i].h - h) < .6); if (i < 0) console.warn('no house at', x, z); else world.buildings[i].hide = 'nowemiasto'; }
  return [{ r: circle(1.5, 8, ...WELL).flat().map(v => Math.round(v * 10)), h: 2.4, y: world.land(...WELL), g: -1, hide: -1 }];
}

export function kazimierz(world) {
  const k = new Kit(X, 27.2, Z, TURN), LOW = -7, EAVES = 10.6;
  const up = win(6.3, 2.1, 1.35, { trim: TRIM, sill: TRIM, arch: true }), opt = { mat: 'plaster', col: WHITE, bay: 3.1, pad: 1.3, min: 6 };
  // four arms of the cross, each with a gable to the outside
  const arms = [[rect(-12.5, -4.4, -5, 5.4), [-12.5, 5.4], [-12.5, -4.4]], [rect(5, -4.9, 11.7, 5.8), [11.7, -4.9], [11.7, 5.8]], [rect(-4.8, -11.2, 4.6, -5), [-4.8, -11.2], [4.6, -11.2]], [rect(-4.7, 6, 4.6, 12.1), [4.6, 12.1], [-4.7, 12.1]]];
  arms.forEach(([r, a, b], i) => {
    const w = k.side(a, b), L = w.L, M = L / 2, front = i === 0, m = w.p(M, 0), back = w.p(M, 0, -7);
    k.facade(r, LOW, EAVES, [up], { ...opt, not: s => front && Math.abs(s.n[0] - w.n[0]) + Math.abs(s.n[1] - w.n[1]) < .1 }); if (front) k.panel('plaster', WHITE, w, 0, L, LOW, EAVES);
    k.cornice('stone', STONE, r, [[.16, LOW, 1]]); k.cornice('stone', TRIM, r, [[.12, 8.95, 9.2], [.3, 9.9, 10.15], [.55, 10.15, 10.4], [.75, 10.4, EAVES]]);
    k.gable('metal', COPPER, [m[0], m[2]], [back[0], back[2]], L / 2, EAVES, EAVES + 3, null, null, .5); pediment(k, WHITE, TRIM, w, 0, L, EAVES, 3, .6, -.4);
    // a stone finial on the top of every gable, and a carved coat of arms in the front one
    const tip = w.p(M, 0, .1); k.lathe('stone', STONE, tip[0], tip[2], [[.45, EAVES + 2.7], [.45, EAVES + 3.5], [.6, EAVES + 3.55], [.6, EAVES + 3.75], [.3, EAVES + 3.95], [.48, EAVES + 4.3], [.3, EAVES + 4.7], [.13, EAVES + 5.2], [.17, EAVES + 5.35], [0, EAVES + 5.5]], 8); k.bar('bronze', DARK, [tip[0], EAVES + 5.4, tip[2]], [tip[0], EAVES + 6.1, tip[2]], .04, .02, 5);
    if (front) for (const [s, y, a, b] of [[-.42, 1, .36, .46], [.42, 1, .36, .46], [0, 1.72, .42, .2], [-1.15, .85, .38, .3], [1.15, .85, .38, .3], [-1.75, .6, .3, .16], [1.75, .6, .3, .16]]) k.ball('plaster', TRIM, ...w.p(M + s, EAVES + y, .25), .1, b * .85, a * .85, 10);
    // pairs of pilasters on tall pedestals
    for (const s of front ? [.75, 2.05, L - 2.05, L - .75] : [.6, L - .6]) { k.block('stone', STONE, w, s - .55, s + .55, LOW, 1, .46); k.block('stone', TRIM, w, s - .52, s + .52, 1, 2.3, .4); k.block('stone', BASE, w, s - .62, s + .62, 2.1, 2.3, .5); k.block('stone', TRIM, w, s - .42, s + .42, 2.3, 8.95, .26); for (const [g, y] of [[.5, 2.3], [.5, 8.5], [.56, 8.72]]) k.block('stone', TRIM, w, s - g, s + g, y, y + .23, .36); }
    if (!front) return;
    // the way in: a tall door in a sandstone frame with a tablet over it, inside a shallow arch; a smaller window above, and steps down to the square
    arch(k, 'stone', TRIM, w, M, .6, 6, 4.3, .12); arch(k, 'plaster', '#e2ddd0', w, M, .6, 5.75, 3.8, .15); k.block('stone', FRAME, w, M - 1.15, M + 1.15, .6, 4.75, .3); k.block('stone', FRAME, w, M - 1.4, M + 1.4, 4.75, 4.98, .5); k.panel('stone', '#6d6048', w, M - .75, M + .75, 3.75, 4.5, .32);
    k.panel('plaster', '#2e241c', w, M - .75, M + .75, .65, 3.4, .32); k.panel('plaster', '#1d1713', w, M - .02, M + .02, .65, 3.4, .34); for (const e of [-1, 1]) for (const y of [.85, 2.1]) k.panel('plaster', '#3d3025', w, M + e * .38 - .26, M + e * .38 + .26, y, y + 1.05, .34);
    k.block('stone', TRIM, w, M - 1.2, M + 1.2, 6.35, 6.55, .3); arch(k, 'stone', TRIM, w, M, 6.55, 8.75, 2, .1); arch(k, 'glass', '#2b3840', w, M, 6.65, 8.6, 1.6, .14); for (const s of [-.27, .27]) k.block('plaster', '#e4dfd2', w, M + s - .03, M + s + .03, 6.65, 8.4, .17); for (const y of [7.25, 7.85]) k.block('plaster', '#e4dfd2', w, M - .8, M + .8, y - .03, y + .03, .17);
    for (let i = 0; i < 4; i++) k.block('stone', i % 2 ? '#b5ad9d' : '#bfb7a7', w, M - 2.6 - i * .35, M + 2.6 + i * .35, LOW, .64 - i * .19, .55 + i * .36);
  });
  // the octagon that rises between them: four broad sides over the arms and four narrow ones in the corners
  const O = [[-6.3, -4.1], [-4.8, -6.2], [4.6, -6.2], [5.7, -4.9], [5.7, 5.8], [4.6, 7], [-4.7, 7], [-6.3, 5.3]], T1 = 16.4, cu = -.3, cv = .4;
  k.facade(O, LOW, T1, [win(12.4, 2.6, 1.9, { trim: TRIM, arch: true, frame: '#e4dfd2' })], { ...opt, bay: 9, pad: .4, min: 7 }); k.cornice('stone', TRIM, O, [[.12, 11, 11.25], [.2, 15.3, 15.55], [.45, 15.75, 16], [.75, 16, T1]]);
  O.forEach((p, i) => { const w = k.side(p, O[(i + 1) % 8]); if (w.L > 5) { for (const s of [.55, w.L - .55]) k.block('stone', TRIM, w, s - .4, s + .4, 11.25, 15.3, .16); return; } k.block('stone', TRIM, w, .2, .5, -2, 15.3, .12); k.block('stone', TRIM, w, w.L - .5, w.L - .2, -2, 15.3, .12); arch(k, 'glass', '#2b3840', w, w.L / 2, 12.6, 14.6, .8, .03); });
  // the dome keeps the eight sides; its curve is a quarter of an ellipse, with thin ribs on the edges
  const R = grow(O, .35), N = 9, at = ([u, v], t) => { const f = t * Math.PI / 2 * .9, q = Math.cos(f); return [cu + (u - cu) * q, T1 + .5 + 8 * Math.sin(f), cv + (v - cv) * q]; };
  k.prism('metal', RIB, R, T1, T1 + .5); R.forEach((a, i) => { const b = R[(i + 1) % 8], out = [b[1] - a[1], 1.5, a[0] - b[0]]; for (let j = 0; j < N; j++) { const q = [at(a, j / N), at(b, j / N), at(b, (j + 1) / N), at(a, (j + 1) / N)]; k.face('metal', j % 2 ? COPPER : '#75a08e', q, out); k.bar('metal', RIB, q[0], q[3], .07, .07, 5); } });
  // the lantern
  const y = at(R[0], 1)[1] - .15, ring = r => circle(r, 8, cu, cv, Math.PI / 8); k.prism('stone', TRIM, ring(2), y - .5, y + .4); k.facade(ring(1.35), y + .4, y + 3.6, [win(y + .8, 2.1, .62, { arch: true, frame: null, deep: .15 })], { mat: 'plaster', col: WHITE, bay: 1, min: .5 }); k.cornice('stone', TRIM, ring(1.35), [[.2, y + 3.2, y + 3.4], [.4, y + 3.4, y + 3.65]]); k.cap('stone', TRIM, ring(1.7), y + 3.65);
  k.lathe('metal', COPPER, cu, cv, [[1.75, y + 3.6], [1.6, y + 4.1], [1.15, y + 4.8], [.45, y + 5.3], [.16, y + 5.8], [.1, y + 6.4]], 8, Math.PI / 8, false); k.ball('bronze', DARK, cu, y + 6.6, cv, .3, .3, .3, 10); k.box('bronze', DARK, cu, y + 6.8, cv, .1, 1.7, .1); k.box('bronze', DARK, cu, y + 7.75, cv, .1, .1, .95);
  convent(k, world); return k.build(world.group), k;
}
// four plain wings round a yard, and two low ones behind the church
function convent(k, world) {
  const outside = p => { const c = Math.cos(k.t), s = Math.sin(k.t); return [k.at[0] + p[0] * c - p[2] * s, k.at[2] + p[0] * s + p[2] * c]; };
  const o = { mat: 'plaster', col: '#e6dfcd', bay: 3.6, pad: 1, min: 5 }, LOW = -9, E = 7.6, rows = [win(-2.2, 1.5, 1.05), win(1.4, 1.9, 1.1, { trim: TRIM }), win(4.9, 1.7, 1.1, { trim: TRIM })];
  const wing = (u0, v0, u1, v1, e = E, r = rows) => { const R = rect(u0, v0, u1, v1), long = u1 - u0 > v1 - v0, w = (long ? v1 - v0 : u1 - u0) / 2, c = long ? (v0 + v1) / 2 : (u0 + u1) / 2; k.facade(R, LOW, e, r, o); k.cornice('stone', TRIM, R, [[.2, e - .4, e - .2], [.4, e - .2, e]]); const [a, b] = long ? [[u0, c], [u1, c]] : [[c, v0], [c, v1]]; k.gable('tile', TILE[0], a, b, w, e, e + w * .75, 'plaster', '#e6dfcd', .5); };
  wing(-4.7, 23.2, 7.5, 53); wing(7.5, 24.9, 38, 32.4); wing(7.5, 45.6, 38, 52.9); wing(38, 14.6, 51.2, 81.4); wing(4.6, 6.9, 13.1, 23.2, 6.6); wing(13.2, 21.2, 37.8, 24.9, 2.6, rows.slice(0, 1)); wing(11.8, -5.8, 17.8, 7.3, 3.4, rows.slice(0, 1)); wing(4.7, -18.9, 13.9, -5.9, 3.4, rows.slice(0, 1));
  // its front on the square: a gabled bay with pilasters and the door, skylights and a small copper turret on the ridge
  const w = k.side([-5.2, 42.6], [-5.2, 33.6]), M = w.L / 2; k.panel('plaster', WHITE, w, 0, w.L, LOW, E); k.walls('plaster', WHITE, rect(-5.2, 33.6, -4.7, 42.6), LOW, E); k.block('stone', TRIM, w, -.1, w.L + .1, E - .4, E, .3); pediment(k, WHITE, TRIM, w, 0, w.L, E, 2.7, .5, -3); k.gable('tile', TILE[0], [-5.4, 38.1], [1.4, 38.1], 4.6, E, E + 2.9, null, null, .2);
  for (const s of [.6, 2.5, w.L - 2.5, w.L - .6]) { k.block('stone', TRIM, w, s - .4, s + .4, LOW, E - .4, .16); k.block('stone', TRIM, w, s - .5, s + .5, E - .75, E - .4, .26); }
  const at = world.land(...outside(w.p(M, 0, 1))) - k.at[1]; arch(k, 'stone', FRAME, w, M, at - .1, at + 3.6, 2.1, .08); arch(k, 'plaster', '#2e241c', w, M, at, at + 3.4, 1.7, .12); arch(k, 'glass', '#2b3840', w, M, at + 4.5, at + 6, 1.1, .08); k.ball('stone', '#ddd5c4', ...w.p(M, E + 1, .3), .1, .6, .9, 12);
  const slope = (v, t) => { k.face('glass', '#27323a', [[-4.7 + 6.1 * t, E + 4.6 * t + .12, v - .45], [-4.7 + 6.1 * t, E + 4.6 * t + .12, v + .45], [-4.7 + 6.1 * (t + .16), E + 4.6 * (t + .16) + .12, v + .45], [-4.7 + 6.1 * (t + .16), E + 4.6 * (t + .16) + .12, v - .45]], [-1, 1, 0]); }; for (const v of [25.5, 28.6, 31.7, 44.5, 47.6, 50.7]) slope(v, .42);
  const T = E + 4.4; k.prism('metal', RIB, circle(.95, 8, 1.4, 38.1, Math.PI / 8), T - .6, T + .5); k.prism('metal', RIB, circle(.75, 8, 1.4, 38.1, Math.PI / 8), T + .5, T + 2.2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.box('glass', '#1f2a28', 1.4 + Math.cos(a) * .7, T + .8, 38.1 + Math.sin(a) * .7, .06, 1.1, .42, a); } k.lathe('metal', COPPER, 1.4, 38.1, [[1.05, T + 2.2], [.95, T + 2.4], [.7, T + 2.9], [.3, T + 3.2], [.1, T + 3.8]], 8, Math.PI / 8, false); k.bar('bronze', DARK, [1.4, T + 3.7, 38.1], [1.4, T + 5.4, 38.1], .05, .03, 5);
  for (const [u, v, y] of [[1.4, 30, 10], [1.4, 46, 10], [20, 28.6, 8], [28, 49, 8], [44.6, 30, 11], [44.6, 66, 11]]) { k.box('plaster', '#cdbfa6', u, y, v, .9, 4, 1.4); k.box('tile', TILE[1], u, y + 4, v, 1.1, .2, 1.6); }
}

// the well: a square cast-iron casing on an eight-sided slab, with a tap and a bowl on two sides; over it a fluted column between four twisted rods,
// and at the very top the girl with the unicorn, small, on a ball
export function studnia(world) {
  const k = new Kit(WELL[0], world.land(...WELL), WELL[1], 25), iron = '#34332f', pale = '#46443f', sq = (mat, col, prof) => k.lathe(mat, col, 0, 0, prof.map(([r, y]) => [r * Math.SQRT2, y]), 4, Math.PI / 4, false);
  k.lathe('stone', '#a89f90', 0, 0, [[3.3, -.6], [3.3, .1], [2.9, .11]], 8, Math.PI / 8, false); k.lathe('stone', '#4a4643', 0, 0, [[3, -.4], [1.85, .08], [1.85, .36], [0, .38]], 8, Math.PI / 8, false);
  sq('bronze', iron, [[.78, .36], [.78, .62], [.7, .68], [.7, .95], [.6, 1.02], [.6, 2.3], [.64, 2.34], [.64, 2.55], [.76, 2.62], [.78, 2.72], [.5, 2.8], [.34, 2.84], [.34, 2.92], [0, 2.92]]);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), P = (o, t, y) => [c * o - s * t, y, s * o + c * t];
    for (const t of [-.27, .27]) k.box('bronze', pale, c * .6 - s * t, 1.12, s * .6 + c * t, .05, 1.08, .42, a); for (const t of [-.56, 0, .56]) k.box('bronze', iron, c * .6 - s * t, 1.02, s * .6 + c * t, .09, 1.28, .08, a); for (let j = 0; j < 7; j++) k.ball('bronze', pale, ...P(.65, (j - 3) * .17, 2.45), .055, .06, .055, 6);
    k.ball('bronze', iron, ...P(.64, 0, 1.72), .15, .15, .15, 10); if (i % 2 === 0) { k.bar('bronze', pale, P(.7, 0, 1.74), P(.98, 0, 1.68), .06, .05, 7); k.bar('bronze', pale, P(.98, 0, 1.69), P(1, 0, 1.56), .05, .055, 7); const b = P(1.02, 0, 0); k.lathe('bronze', iron, b[0], b[2], [[.25, .37], [.25, .42], [.12, .5], [.13, .68], [.3, .78], [.44, .92], [.47, .98], [.42, .98], [.3, .86], [0, .82]], 16); }
    // the rods stand on the corners and end in scrolls
    const x = (c - s) * .33, z = (s + c) * .33, d = [c - s, s + c].map(v => v * .7071); k.lathe('bronze', iron, x, z, [[.08, 2.8], [.08, 3.02], [.035, 3.06]], 8); for (let j = 0; j < 22; j++) { const y = 3.04 + j * .085, f = j * 1.1; k.bar('bronze', j % 2 ? iron : pale, [x + Math.cos(f) * .005, y, z + Math.sin(f) * .005], [x + Math.cos(f + 1.1) * .005, y + .087, z + Math.sin(f + 1.1) * .005], .034, .034, 5); }
    for (const e of [-1, 1]) for (const [y, r] of [[4.98, .075], [5.2, .055]]) for (let j = 0; j < 7; j++) { const f = j * .95, g = f + .95, q = f => [x + d[0] * e * (r - Math.cos(f) * r), y + Math.sin(f) * r, z + d[1] * e * (r - Math.cos(f) * r)]; k.bar('bronze', iron, q(f), q(g), .02, .02, 4); } k.bar('bronze', iron, [x, 4.9, z], [x, 5.36, z], .03, .012, 5);
    k.bar('bronze', iron, [d[0] * .16, 4.86, d[1] * .16], [x, 4.86, z], .035, .03, 5);
  }
  k.lathe('bronze', iron, 0, 0, [[.29, 2.92], [.29, 3.02], [.22, 3.08], [.25, 3.2], [.2, 3.38], [.23, 3.42], [.19, 3.46]], 16); k.lathe('bronze', pale, 0, 0, [[.17, 3.46], [.14, 4.5]], 12); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.bar('bronze', iron, [Math.cos(a) * .175, 3.46, Math.sin(a) * .175], [Math.cos(a) * .145, 4.5, Math.sin(a) * .145], .022, .018, 4); }
  k.lathe('bronze', iron, 0, 0, [[.15, 4.5], [.2, 4.56], [.17, 4.62], [.22, 4.72]], 12); sq('bronze', iron, [[.22, 4.7], [.22, 4.78], [.17, 4.8], [.17, 5], [.23, 5.04], [.23, 5.1], [0, 5.12]]); k.lathe('bronze', iron, 0, 0, [[.1, 5.1], [.05, 5.2], [.05, 5.26]], 8); k.ball('bronze', pale, 0, 5.34, 0, .1, .1, .1, 12);
  // the girl and the unicorn, on its hind legs, hold on to each other
  const Y = 5.43, V = (u, y, v) => [u, Y + y, v], R = (a, b, r0, r1, n = 6) => k.bar('bronze', iron, V(...a), V(...b), r0, r1, n);
  k.lathe('bronze', iron, .1, 0, [[.085, Y - .02], [.06, Y + .16], [.036, Y + .28], [.052, Y + .38], [.045, Y + .43], [.015, Y + .46], [.015, Y + .48]], 10); k.ball('bronze', iron, .1, Y + .515, 0, .035, .042, .035, 8); R([.08, .4, .04], [-.04, .36, .03], .016, .012); R([.13, .4, -.04], [.2, .3, -.02], .016, .012);
  R([-.2, .12, 0], [-.11, .27, 0], .05, .045, 8); R([-.11, .27, 0], [-.1, .42, 0], .036, .024); R([-.1, .43, 0], [-.02, .4, 0], .025, .014); R([-.08, .44, 0], [0, .57, 0], .008, .002, 4); for (const e of [-.025, .025]) { R([-.2, .12, e], [-.16, .02, e], .024, .014); R([-.16, .02, e], [-.05, -.03, e], .014, .012); R([-.12, .24, e], [-.01, .24, e], .015, .01); } R([-.24, .14, 0], [-.31, .02, 0], .016, .006, 5);
  return k.build(world.group), k;
}

const COL = ['#cf9f62', '#c98a5a', '#d8b98a', '#c4a071', '#b97a55', '#d3aa78', '#e0cba0', '#bd8c66', '#c9966b', '#d6c4a0'];
// Houses as they were rebuilt after the war: two floors over the ground floor, plain plaster, tiled roofs, painted bands on some
export function rynek(world) {
  const k = new Kit(SQUARE[0], 0, SQUARE[1], 0), list = world.buildings.filter(o => o.hide === 'nowemiasto');
  list.forEach((o, i) => {
    const r = k.ring(o), seed = rnd(i * 3.7 + 1), M = r.map((a, j) => { const b = r[(j + 1) % r.length], w = k.side(a, b), m = w.p(w.L / 2, 0); return { w, f: w.L < 4 ? -9 : -(m[0] * w.n[0] + m[2] * w.n[1]) / (Math.hypot(m[0], m[2]) || 1) - Math.hypot(m[0], m[2]) * .012 }; }), F = M.reduce((a, b) => b.f > a.f ? b : a).w;
    const y = Math.min(...[0, .5, 1].map(t => { const p = F.p(t * F.L, 0, 1); return world.land(p[0] + SQUARE[0], p[2] + SQUARE[1]); })), floors = o.h > 12 ? 3 : o.h < 9 ? 1 : 2, FL = 3.05, eave = y + 3.7 + floors * FL + .5, col = COL[(i * 3) % COL.length], trim = '#ece4d2', tile = TILE[i % 4];
    const row = (q, m) => ({ y: y + 3.7 + q * FL + .85, h: q === 2 ? 1.25 : 1.6, w: 1.05, deep: .22, frame: '#f0ebdd', trim, tw: .13, fw: .05, ...m }), all = Array.from({ length: floors }, (_, q) => q);
    for (const { w } of M) {
      if (w.L < .05) continue; const m = w.p(w.L / 2, 0, 1.2), open = w.L > 2.5 && !world.inside(m[0] + SQUARE[0], m[2] + SQUARE[1]); if (!open) { k.panel('plaster', col, w, 0, w.L, y - 4, eave); continue; }
      const n = Math.max(1, Math.round((w.L - .8) / 2.9)), bay = (w.L - .8) / n, door = w === F ? Math.floor(seed * n) : -1, main = w === F, st = ['#a4604a', col, '#b57f5c'][i % 3];
      k.wall(w, y - 4, y + 3.5, [{ y: y + .08, h: 2.75, w: 1.5, deep: .35, arch: i % 2 === 0, trim: '#b8ab91', skip: q => q !== door }, { y: y + 1.05, h: 1.6, w: 1.2, deep: .22, frame: '#f0ebdd', trim, lit: main, skip: q => q === door }].slice(main ? 0 : 1), { mat: 'plaster', col: st, bay, pad: .4, min: 2 });
      if (main) k.panel('plaster', '#4b3524', w, .4 + (door + .5) * bay - .72, .4 + (door + .5) * bay + .72, y + .08, y + 2.1, -.3);
      k.wall(w, y + 3.5, eave, all.map(q => row(q, { sill: trim, hood: main && !q && seed > .45 ? trim : null })), { mat: 'plaster', col, bay, pad: .4, min: 2 });
      k.block('stone', '#a79c88', w, 0, w.L, y - 4, y + .55, .07); k.block('stone', trim, w, 0, w.L, y + 3.4, y + 3.62, .14); k.block('stone', trim, w, 0, w.L, eave - .42, eave - .2, .2); k.block('stone', trim, w, 0, w.L, eave - .2, eave, .42);
      if (!main) continue; for (const e of [0, w.L - .36]) k.block('plaster', trim, w, e, e + .36, y + 3.62, eave - .42, .06);
      if (i % 3 === 1 && floors > 1) { const h = y + 3.7 + FL; k.block('plaster', '#e9dfc8', w, .4, w.L - .4, h - .2, h + .42, .04); const P = ['#8c4a35', '#5d6d5a', '#a57c3a'][i % 3]; for (let s = .75; s < w.L - .7; s += .7) { k.face('plaster', P, [w.p(s, h - .1, .055), w.p(s + .26, h + .11, .055), w.p(s, h + .32, .055), w.p(s - .26, h + .11, .055)], w.N); k.panel('plaster', P, w, s + .32, s + .38, h - .1, h + .32, .055); } } // a painted band
      if (i % 4 === 2 && floors > 1) for (let q = 0; q < n - 1; q++) { const c = .4 + (q + 1) * bay, h = y + 3.7 + .9; arch(k, 'plaster', '#e9dfc8', w, c, h, h + 1.5, .7, .03); k.ball('plaster', '#9a5b43', ...w.p(c, h + .85, .03), .04 + Math.abs(w.n[1]) * .16, .38, .04 + Math.abs(w.n[0]) * .16, 8); } // painted medallions
    }
    // the roof: the map knows where the slopes of most of them meet
    const inner = o.i ? Array.from({ length: o.i.length / 2 }, (_, j) => k.local(o.i[j * 2] / 10, o.i[j * 2 + 1] / 10)) : null, own = Array.from({ length: o.r.length / 2 }, (_, j) => k.local(o.r[j * 2] / 10, o.r[j * 2 + 1] / 10)), top = eave + Math.max(2.4, (o.q || 2.4) * 1.45);
    const back = inner && area(own) < 0, lo = !inner ? r : back ? own.reverse() : own, hi = !inner ? grow(r, -3) : back ? inner.reverse() : inner, eaves = grow(lo, .42), c = [0, 1].map(q => r.reduce((a, p) => a + p[q], 0) / r.length);
    lo.forEach((a, j) => { const i = (j + 1) % lo.length, w = k.side(a, lo[i]); if (w.L > .05) k.face('tile', tile, [[eaves[j][0], eave - .1, eaves[j][1]], [eaves[i][0], eave - .1, eaves[i][1]], [hi[i][0], top, hi[i][1]], [hi[j][0], top, hi[j][1]]], [w.n[0], 1, w.n[1]]); });
    k.cap('tile', tile, hi, top); const ch = [c[0] - F.n[0] * 1.5, c[1] - F.n[1] * 1.5], A = Math.atan2(F.d[1], F.d[0]); k.box('plaster', '#cdbfa6', ch[0], top - 2, ch[1], 1.3, 3.4, .7, A); k.box('tile', tile, ch[0], top + 1.4, ch[1], 1.5, .18, .9, A);
    if (seed > .3) for (let q = 0, n = Math.max(1, Math.round(F.L / 5)); q < n; q++) { const p = F.p((q + .5) * F.L / n, eave + .35, -1.05); k.box('plaster', trim, p[0], p[1], p[2], 1.15, 1.3, 1.7, A); k.box('glass', '#2b373d', p[0] + F.n[0] * .87, p[1] + .4, p[2] + F.n[1] * .87, .7, .75, .04, A); k.box('tile', tile, p[0], p[1] + 1.3, p[2], 1.45, .14, 2.05, A); }
  });
  return k.build(world.group), k;
}
