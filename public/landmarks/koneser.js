// The former Koneser vodka factory in Praga: the rectification building with its tower and chimney (now the Polish Vodka Museum),
// the spirit store, the workers' building with the hotel behind it, the bottling plant, the new houses on the square, and the guardhouse by the gate.
// The frame of the square: u runs along Ząbkowska to the east, v to the south, towards the street.
import { Kit, rect, circle, ccw, grow, picture } from './kit.js';
import { lancet } from './route.js';

const AT = [2030, -1985], TURN = -14.8, OFFICE = [1961.5, -1916.7, 45]; // the office and the guardhouse stand askew
const BRICK = '#97593f', TRIM = '#854b36', DARK = '#6f3e2d', ROOF = '#8b9294', PANE = '#2a343a', FRAME = '#1d2123', CONCRETE = '#a9a8a2', COAL = '#2b2e31', STEEL = '#c9cbc9';

// map blocks replaced by the model, for index.js
export const koneserBlocks = {
  koneser: [2107.3, -2011.2, 18, 5], koneserStore: [2053.3, -2008.8, 7.6, 5], koneserPlant: [2063.6, -1966.8, 17.5, 5], koneserOld: [2067.4, -1939.5, 12.6, 5], koneserHotel: [2011.65, -1933.55, 15.8, 5],
  koneserGym: [2004.2, -1995.8, 10.9, 5], koneserPassage: [2013.55, -2035.3, 17.5, 5], koneserHutW: [2098.7, -1929.3, 8, 5], koneserHutE: [2114.5, -1934.5, 8, 5], kordegarda: [1961.55, -1916.7, 7.6, 5],
};
const turned = (u, v) => { const c = Math.cos(TURN * Math.PI / 180), s = Math.sin(TURN * Math.PI / 180); return [AT[0] + u * c - v * s, AT[1] + u * s + v * c]; };
const POSTS = [[-65.8, 73.6], [-57.4, 73.6]], TRUSS = [4.9, .4], STACK = [91.6, -13];
// things the map does not have but one cannot walk through
export function koneserSolids(world) {
  if (!world.buildings.some(o => o.hide === 'koneser')) return [];
  const post = ([u, v], r, h) => { const [x, z] = turned(u, v); return { r: [[-r, -r], [r, -r], [r, r], [-r, r]].flatMap(([a, b]) => [Math.round((x + a) * 10), Math.round((z + b) * 10)]), h, y: world.land(x, z), g: -1, hide: -1 }; };
  return [...POSTS.map(p => post(p, .4, 6)), post(TRUSS, .4, 8), post(STACK, 1.7, 30)];
}

// ---- parts; w is a stretch of wall from Kit.side
const win = (y, h, wide, m = {}) => ({ y, h, w: wide, deep: .28, frame: FRAME, fw: .035, sill: TRIM, ...m });
// a window or door drawn on a wall that is one flat piece, with a flat brick arch over it
function pane(k, w, s, y0, y1, wide, o = {}) {
  const r = wide / 2, N = 6, rise = o.round ? r : wide * .13, bow = (q, e) => { const f = -1 + 2 * q / N; return w.p(s + f * (r + e), y1 - rise + (rise + e) * Math.sqrt(Math.max(0, 1 - f * f)), .1); };
  const pts = [w.p(s - r, y0, .03), w.p(s + r, y0, .03)]; for (let i = N; i >= 0; i--) { const p = bow(i, 0); pts.push(w.p(s + (-1 + 2 * i / N) * r, p[1], .03)); } k.face(o.door ? 'bronze' : 'glass', o.door || PANE, pts, w.N);
  for (let i = 0; i < N; i++) { const [a, b, c, d] = [bow(i, 0), bow(i + 1, 0), bow(i + 1, .3), bow(i, .3)]; k.face('brick', DARK, [a, b, c, d], w.N); }
  for (const q of [-1, 1]) k.block('brick', TRIM, w, s + q * (r + .1) - .1, s + q * (r + .1) + .1, y0, y1 - rise, .1);
  if (o.door) return; const n = Math.max(2, Math.round(wide / .55)); for (let i = 1; i < n; i++) k.panel('plaster', FRAME, w, s - r + i / n * wide - .025, s - r + i / n * wide + .025, y0, y1 - (o.round ? .25 * r : rise * .3), .05); for (let y = y0 + .6; y < y1 - rise; y += .6) k.panel('plaster', FRAME, w, s - r, s + r, y - .025, y + .025, .05); k.block('stone', TRIM, w, s - r - .15, s + r + .15, y0 - .16, y0, .16);
}
const poly = (k, col, w, pts, out = 0, mat = 'brick') => k.face(mat, col, pts.map(([s, y]) => w.p(s, y, out)), w.N);
// a row of brick teeth under a moulding, level or along a slope
function teeth(k, w, a, b, out = .18, drop = .55) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / .55)), at = i => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n];
  k.face('brick', TRIM, [w.p(a[0], a[1] - .28, out), w.p(b[0], b[1] - .28, out), w.p(...b, out), w.p(...a, out)], w.N); k.face('brick', DARK, [w.p(a[0], a[1] - .28, out), w.p(b[0], b[1] - .28, out), w.p(b[0], b[1] - .28, 0), w.p(a[0], a[1] - .28, 0)], [0, -1, 0]);
  for (let i = 0; i < n; i++) { const p = at(i + .5); k.block('brick', TRIM, w, p[0] - .14, p[0] + .14, p[1] - .28 - drop * .6, p[1] - .2, out - .03); }
}
// an end wall: straight up to y0 and then along the points of `top`, with pilasters, teeth and a coping
function endWall(k, w, top, o = {}) {
  poly(k, BRICK, w, [[0, -3], [w.L, -3], ...[...top].reverse()]); for (let i = 0; i + 1 < top.length; i++) { const [a, b] = [top[i], top[i + 1]]; if (Math.abs(b[0] - a[0]) < .2) continue; teeth(k, w, [a[0], a[1] - .25], [b[0], b[1] - .25]);
    k.face('metal', ROOF, [w.p(a[0], a[1] + .12, .32), w.p(b[0], b[1] + .12, .32), w.p(b[0], b[1] + .12, -.4), w.p(a[0], a[1] + .12, -.4)], [0, 1, 0]); k.face('metal', ROOF, [w.p(a[0], a[1] - .08, .32), w.p(b[0], b[1] - .08, .32), w.p(b[0], b[1] + .12, .32), w.p(a[0], a[1] + .12, .32)], w.N); k.face('metal', ROOF, [w.p(a[0], a[1] - .08, .32), w.p(b[0], b[1] - .08, .32), w.p(b[0], b[1] - .08, -.4), w.p(a[0], a[1] - .08, -.4)], [0, -1, 0]); }
  k.block('brick', TRIM, w, 0, w.L, -3, .7, .12); for (const s of o.piers || [.4, w.L - .4]) { let y = 1e9; for (let i = 0; i + 1 < top.length; i++) if (s >= top[i][0] - .01 && s <= top[i + 1][0] + .01) y = Math.min(y, top[i][1] + (top[i + 1][1] - top[i][1]) * (s - top[i][0]) / (top[i + 1][0] - top[i][0] || 1)); k.block('brick', BRICK, w, s - .38, s + .38, .7, y - .7, .16); }
}
const brickSide = (k, w, y1, rows, bay, o = {}) => { k.wall(w, -3, y1, rows, { mat: 'brick', col: BRICK, bay, pad: .6, ...o }); teeth(k, w, [0, y1], [w.L, y1]); k.block('brick', TRIM, w, 0, w.L, -3, .7, .1); if (o.mid) k.block('brick', TRIM, w, 0, w.L, o.mid, o.mid + .3, .1); };
const slab = (k, pts, mat = 'metal', col = ROOF) => k.face(mat, col, pts, [0, 1, 0]);
const chimney = (k, u, v, y, h, w = .8) => { k.box('brick', BRICK, u, y, v, w, h, w); k.box('brick', DARK, u, y + h - .35, v, w + .2, .2, w + .2); k.box('stone', '#6d6a66', u, y + h, v, w * .7, .15, w * .7); };
const sign = (k, w, s, y, wide, h, out, draw, px = 1024) => { const p = w.p(s, y, out); k.sign(picture(px, Math.round(px * h / wide), draw), ...p, wide, h, w.n); };
const lettering = (text, col, font = '600 %px Barlow, sans-serif', back) => (c, W, H) => { if (back) { c.fillStyle = back; c.fillRect(0, 0, W, H); } c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; const L = [].concat(text), h = H / L.length; L.forEach((q, i) => { c.font = font.replace('%', Math.round(h * .78)); c.fillText(q, W / 2, h * (i + .54), W * .94); }); };

// ---- the rectification building: a tower four storeys high between two lower wings, and the chimney
function rectification(k) {
  const U0 = 69.4, U1 = 93.4, N = -31.1, A = -9.6, B = -.6, S = 20, EV = 8.2;
  // north wing, with a flat gable at its end
  const mid = (U0 + U1) / 2, NE = 6.4, NR = 9.6; brickSide(k, k.side([U0, A], [U0, N]), NE, [win(1.2, 2.3, 1.35), win(4.4, 1.2, 1.35)], 3.1); brickSide(k, k.side([U1, N], [U1, A]), NE, [win(1.2, 2.3, 1.35), win(4.4, 1.2, 1.35)], 3.1);
  { const w = k.side([U0, N], [U1, N]); endWall(k, w, [[0, NE], [w.L / 2, NR], [w.L, NE]], { piers: [.4, 8, 16, 23.6] }); for (const s of [4, 20]) { pane(k, w, s - 1.4, 1.2, 3.6, 1.3); pane(k, w, s + 1.4, 1.2, 3.6, 1.3); } pane(k, w, 12, 0, 5.2, 2.6, { round: true }); }
  k.gable('metal', ROOF, [mid, N + .3], [mid, A], 12, NE, NR, null, null, .5);
  // south wing: two floors, a wide gable with the great arched window
  brickSide(k, k.side([U0, S], [U0, B]), EV, [win(.4, 3.1, 1.3), win(5, 2.1, 1.3)], 3.3, { mid: 4.2 }); brickSide(k, k.side([U1, B], [U1, S]), EV, [win(1, 2.5, 1.3), win(5, 2.1, 1.3)], 3.3, { mid: 4.2 }); k.gable('metal', ROOF, [mid, B], [mid, S - .3], 12, EV, 12.4, null, null, .5);
  { const w = k.side([U1, S], [U0, S]), m = w.L / 2; endWall(k, w, [[0, EV + .2], [1.4, EV + .2], [m - 1.4, 12.5], [m - 1.4, 13.3], [m + 1.4, 13.3], [m + 1.4, 12.5], [w.L - 1.4, EV + .2], [w.L, EV + .2]], { piers: [.45, 7.6, w.L - 7.6, w.L - .45] });
    k.block('brick', TRIM, w, .8, m - 3, 4.2, 4.5, .1); k.block('brick', TRIM, w, m + 3, w.L - .8, 4.2, 4.5, .1); for (const q of [-1, 1]) { pane(k, w, m + q * 6.1, 5, 7.1, 1.35); pane(k, w, m + q * 9.3, 5, 7.1, 1.35); pane(k, w, m + q * 9.3, 1, 3.4, 1.35); pane(k, w, m + q * 6.1, 0, 3.1, 1.4, { door: '#2a2422' }); }
    pane(k, w, m, 3.4, 9.6, 2.9, { round: true }); k.block('bronze', COAL, w, m - 1.45, m + 1.45, 0, 3.1, .1); for (const q of [-.7, .7]) k.panel('glass', PANE, w, m + q - .6, m + q + .6, .1, 2.9, .13); k.block('metal', COAL, w, m - 2, m + 2, 3.15, 3.35, 1.5);
    sign(k, w, m, 11.2, 6.2, 1.1, .12, lettering(['1897–1920', 'REKTYFIKACJA SPIRYTUSU'], '#d8c7ae')); sign(k, w, m, 4.5, 2.5, .95, .16, lettering(['MUZEUM', 'POLSKIEJ WÓDKI'], '#f3efe6', undefined, '#15181a'), 512); }
  // the tower, its ridge along the short side of the wings
  const TV = (A + B) / 2, TE = 17.4, TR = 19.4, half = (B - A) / 2;
  for (const [w, front] of [[k.side([U0, B], [U0, A]), true], [k.side([U1 - 2, A], [U1 - 2, B]), false]]) {
    const m = w.L / 2; endWall(k, w, [[0, TE + .3], [.9, TE + .3], [m - .8, TR + .1], [m - .8, TR + .9], [m + .8, TR + .9], [m + .8, TR + .1], [w.L - .9, TE + .3], [w.L, TE + .3]], { piers: [.4, w.L - .4] });
    for (const y of [6.6, 10.2, 13.8]) for (const q of [-1.1, 1.1]) pane(k, w, m + q, y, y + 2.2, 1.3); for (const y of [5.9, 9.4]) k.block('brick', TRIM, w, .8, w.L - .8, y, y + .22, .1);
    if (front) { pane(k, w, m, 0, 4.9, 3.3, { round: false }); k.block('bronze', COAL, w, m - 1.65, m + 1.65, 2.75, 2.95, 1.3); k.block('bronze', COAL, w, m - 1.65, m + 1.65, 0, 2.7, .06); for (const q of [-.75, .75]) k.panel('glass', PANE, w, m + q - .65, m + q + .65, .1, 2.6, .09); sign(k, w, m, 3.6, 2.6, .9, .12, lettering(['MUZEUM', 'POLSKIEJ WÓDKI'], '#f3efe6', undefined, '#15181a'), 512); }
  }
  for (const w of [k.side([U0, A], [U1 - 2, A]), k.side([U1 - 2, B], [U0, B])]) { k.wall(w, 5.5, TE, [win(12.4, 1.9, 1.1)], { mat: 'brick', col: BRICK, bay: 5, pad: 1 }); teeth(k, w, [0, TE], [w.L, TE]); }
  k.gable('metal', '#7d8486', [U0 + .3, TV], [U1 - 2.3, TV], half, TE, TR, null, null, .4); for (const [a, b] of [[U1 - 2, U1]]) k.prism('brick', BRICK, rect(a, A, b, B), -3, EV);
  // a terrace with a glass bar on the roof of the south wing
  k.box('metal', COAL, 75.8, 10.4, 6, 9, .3, 10.5); for (const [a, b] of [[[71.3, .9], [71.3, 11.2]], [[71.3, 11.2], [80.3, 11.2]]]) { const w = k.side(a, b); k.panel('metal', '#3b3f42', w, 0, w.L, 11.55, 11.62); for (let s = 0; s <= w.L; s += 1) k.block('metal', COAL, w, s - .025, s + .025, 10.7, 11.65, .03, -.03); k.block('metal', COAL, w, 0, w.L, 11.6, 11.7, .04, -.04); for (let y = 10.95; y < 11.5; y += .22) k.block('metal', COAL, w, 0, w.L, y, y + .03, .015, -.015); } k.prism('glass', '#3c4c55', rect(76.5, 1.2, 81.5, 7.5), 10.7, 13.4); k.box('metal', COAL, 79, 13.4, 4.4, 5.4, .2, 6.8);
  // the chimney
  const [cu, cv] = STACK; k.box('brick', BRICK, cu, -3, cv, 3.4, 6, 3.4); k.box('brick', DARK, cu, 3, cv, 3.7, .3, 3.7); k.lathe('brick', '#945640', cu, cv, [[1.5, 3.2], [1.42, 9], [1.05, 29.2], [1.28, 29.4], [1.28, 30], [1.1, 30.1], [1.1, 30.6]], 16); for (const y of [9, 13, 17, 21, 25]) { const r = 1.5 - (y - 3) * .0172; k.lathe('metal', '#4a4440', cu, cv, [[r + .03, y], [r + .03, y + .14]], 16); } k.cap('metal', '#15120f', circle(1.05, 16, cu, cv), 30.5);
}
// ---- the spirit store: a big gabled hall with a lean-to on the west side
function store(k) {
  const U = 15.5, W0 = 23.4, W1 = 41.7, N = -31.4, S = -2.7, EV = 11, R = 14.4, C = (W0 + W1) / 2;
  brickSide(k, k.side([W1, N], [W1, S]), EV, [win(1.2, 2.2, 1.35), win(6.7, 2.3, 1.35)], 3.6, { mid: 5.1, pier: [.6, .14, .7, 10] }); brickSide(k, k.side([U, S], [U, N]), 5, [win(1.3, 2.4, 1.5)], 3.6, { pier: [.5, .12, .7, 4.3] }); k.wall(k.side([W0, S], [W0, N]), 5, EV, [], { mat: 'brick', col: BRICK, bay: 4 });
  { const w = k.side([W0 - .1, S - 6], [W0 - .1, N + 5]); k.panel('glass', '#4c5e66', w, 0, w.L, 8.4, 10.8, .05); for (let s = 0; s <= w.L; s += 1.3) k.block('metal', COAL, w, s - .04, s + .04, 8.3, 10.9, .1); k.block('metal', COAL, w, 0, w.L, 10.8, 11, .12); }
  k.gable('metal', ROOF, [C, N + .3], [C, S - .3], (W1 - W0) / 2, EV, R, null, null, .35); slab(k, [[U - .3, 4.95, N], [U - .3, 4.95, S], [W0, 8.3, S], [W0, 8.3, N]]); for (let v = N + 5; v < S - 3; v += 5) k.box('glass', '#3d4c56', C + 4, R - 1.9, v, 2.6, .5, 1.6);
  for (const q of [-1, 1]) {
    const w = q > 0 ? k.side([W1, S], [W0, S]) : k.side([W0, N], [W1, N]), m = w.L / 2, l = q > 0 ? k.side([W0, S], [U, S]) : k.side([U, N], [W0, N]);
    endWall(k, w, [[0, EV + .2], [1.2, EV + .2], [m - 1.1, R], [m - 1.1, R + 1], [m + 1.1, R + 1], [m + 1.1, R], [w.L - 1.2, EV + .2], [w.L, EV + .2]], { piers: [.45, m - 3.1, m + 3.1, w.L - .45] }); for (const y of [4.7, 6.1]) k.block('brick', TRIM, w, .8, w.L - .8, y, y + .26, .1);
    for (const e of [-1, 1]) { pane(k, w, m + e * .5, 11.2, 12.7, .55); pane(k, w, m + e * 5.8, 7.6, 9, 1.4); pane(k, w, m + e * 5.8, 1.2, 3.5, 1.4); } pane(k, w, m, 7, 9.2, 1.4); pane(k, w, m, 0, 3.4, 1.5, { door: '#2a2422' });
    k.block('metal', COAL, w, m - 1.2, m + 1.2, 6.85, 6.95, 1); for (let s = -1.2; s <= 1.21; s += .3) k.block('metal', COAL, w, m + s - .02, m + s + .02, 6.95, 7.9, 1, .96); k.block('metal', COAL, w, m - 1.2, m + 1.2, 7.88, 7.94, 1.02, .95);
    endWall(k, l, q > 0 ? [[0, 8.4], [l.L, 5.1]] : [[0, 5.1], [l.L, 8.4]], { piers: [l.L / 2] }); for (const s of [.25, .75]) pane(k, l, l.L * s, 1.3, 4, 1.6);
  }
}
// ---- the workers' building: two pavilions with a lower link, and the dark hotel behind them on the street
function hotel(k) {
  const H = 9.6, rows = [win(1, 2.5, 1.35), win(5.6, 2.9, 1.45, { arch: true })];
  for (const r of [rect(-57, 25.1, -42.6, 44.2), rect(-23.6, 25, -8.9, 43.4)]) {
    ccw(r).forEach((a, i, all) => { const w = k.side(a, all[(i + 1) % 4]); k.wall(w, -3, H, rows, { mat: 'brick', col: BRICK, bay: 3.55, pad: .8 }); teeth(k, w, [0, H - .1], [w.L, H - .1]); k.block('brick', TRIM, w, 0, w.L, 4.5, 4.75, .12); k.block('brick', TRIM, w, 0, w.L, 5.1, 5.3, .14); k.block('brick', TRIM, w, 0, w.L, -3, .7, .12); for (const s of [.35, w.L - .35]) k.block('brick', BRICK, w, s - .35, s + .35, .7, H - .5, .16);
      const n = Math.max(1, Math.round((w.L - 1.6) / 3.55)), B = (w.L - 1.6) / n; for (let j = 0; j < n; j++) { const s = .8 + (j + .5) * B, y = 7.78; for (let q = 0; q < 8; q++) { const a = q / 8 * Math.PI, b = (q + 1) / 8 * Math.PI, P = (t, e) => w.p(s + Math.cos(t) * e, y + Math.sin(t) * e, .1); k.face('brick', DARK, [P(a, .8), P(a, 1.15), P(b, 1.15), P(b, .8)], w.N); } } });
    k.cornice('metal', ROOF, r, [[.35, H, H + .15]]); k.hip('metal', ROOF, grow(r, .3), H + .15, H + 2.7, .12); k.box('metal', STEEL, (r[0][0] + r[2][0]) / 2, H + 2.6, (r[0][1] + r[2][1]) / 2, 1.6, .7, 1.6);
  }
  const l = rect(-42.6, 26.4, -23.6, 45), L = k.side([-42.6, 26.4], [-23.6, 26.4]); k.prism('metal', COAL, rect(-42.6, 27, -23.6, 45), -3, 6); k.wall(L, -3, 5.2, [win(.3, 3.6, 2.6, { sill: null })], { mat: 'metal', col: COAL, bay: 3.8, pad: .4 }); k.block('metal', COAL, L, 0, L.L, 5.2, 6.1, .15); k.cap('stone', '#8f8674', l, 6.05);
  const M = rect(-57.1, 45.4, -9.3, 64.2), T = 17.2; k.facade(M, -3, 4.2, [win(.3, 3.4, 3.2, { sill: null, deep: .5 })], { mat: 'metal', col: COAL, bay: 4, pad: .5 });
  ccw(M).forEach((a, i, all) => { const w = k.side(a, all[(i + 1) % 4]), north = w.n[1] < -.5; k.wall(w, 4.2, T, [0, 1, 2, 3].map(f => win(5 + f * 3.1, 2.2, .95, { sill: null, thin: true, deep: .35 })), { mat: north ? 'metal' : 'brick', col: north ? COAL : BRICK, bay: 2.75, pad: .5 }); });
  const top = grow(M, -.8); k.facade(top, T, T + 3.2, [win(T + .4, 2.4, 1.6, { sill: null, thin: true, deep: .2 })], { mat: 'metal', col: '#34383b', bay: 2.6, pad: .4 }); k.cap('metal', '#4a4d4f', M, T); k.cap('metal', '#4a4d4f', top, T + 3.2);
  { const g = grow(M, -.4); for (const y of [T + 3.7, T + 4.3, T + 4.9]) k.cornice('metal', COAL, g, [[.06, y, y + .1]]); k.along(g, 2.6, (u, v) => k.box('metal', COAL, u, T + 3, v, .12, 2.1, .12)); }
}
// ---- the bottling plant: a concrete lattice over a glass ground floor, joined to the old brick hall on the street
function plant(k) {
  const R = rect(4.4, 13.7, 50.4, 35.4), H = 14, B = 4.7; k.prism('glass', '#1d2629', grow(R, -1.6), -3, B); k.cap('plaster', '#77766f', R, B, -1); k.walls('glass', '#2b3942', R, B, H); k.cap('plaster', '#767b46', R, H - .5); k.cornice('plaster', CONCRETE, R, [[.3, B - .1, B + .5], [.3, H - .7, H + .3]]); k.walls('plaster', CONCRETE, [...grow(R, -.35)].reverse(), H - .5, H + .3); k.cornice('plaster', CONCRETE, grow(R, -.35), [[.65, H + .28, H + .3]]);
  // each face of the lattice: solid pieces and beams, in parts of its length and height
  const solid = [[[0, 0], [.33, 0], [.21, .62], [.04, .16]], [[.62, 1], [1, 1], [1, .22], [.82, .55]], [[.33, 0], [.52, 0], [.36, .4]]], beams = [[0, .05, .27, 1], [.12, .55, .3, 0], [.27, 1, .55, 0], [.18, .68, .5, 1], [.5, 1, .8, 0], [.42, .45, .7, 1], [.55, 0, .82, .55], [.66, .5, 1, .12], [.8, 0, 1, .4], [.36, .4, .6, .62]];
  R.forEach((a, i) => {
    const w = k.side(a, R[(i + 1) % 4]), n = w.L > 30 ? 2 : 1, F = w.L / n, h = H - B - 1; for (let j = 0; j < n; j++) { const P = (s, t) => [(j + .03 + .94 * (j % 2 ? 1 - s : s)) * F, B + .5 + t * h];
      for (const q of solid) poly(k, CONCRETE, w, q.map(p => P(...p)), .22, 'plaster');
      for (const [s0, t0, s1, t1] of beams) { const p = P(s0, t0), q = P(s1, t1), l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = -(q[1] - p[1]) / l * .3, y = (q[0] - p[0]) / l * .3; poly(k, CONCRETE, w, [[p[0] - x, p[1] - y], [q[0] - x, q[1] - y], [q[0] + x, q[1] + y], [p[0] + x, p[1] + y]], .3, 'plaster'); for (const e of [-1, 1]) k.face('plaster', '#8e8d87', [w.p(p[0] + e * x, p[1] + e * y, .3), w.p(q[0] + e * x, q[1] + e * y, .3), w.p(q[0] + e * x, q[1] + e * y, 0), w.p(p[0] + e * x, p[1] + e * y, 0)], [w.d[0] * x * e, y * e, w.d[1] * x * e]); } }
    // slanting legs, and the bars of the shop windows
    const legs = Math.round(w.L / 11); for (let j = 0; j < legs; j++) { const s = (j + .5) * w.L / legs; for (const e of [-1, 1]) { const f = [s, 0], g = [s + e * 3, B]; k.face('plaster', CONCRETE, [w.p(f[0] - .35, -.5, 0), w.p(f[0] + .35, -.5, 0), w.p(g[0] + .35, g[1], 0), w.p(g[0] - .35, g[1], 0)], w.N); k.face('plaster', CONCRETE, [w.p(f[0] - .35, -.5, -.5), w.p(f[0] + .35, -.5, -.5), w.p(g[0] + .35, g[1], -.5), w.p(g[0] - .35, g[1], -.5)], w.N.map(q => -q)); for (const d of [-.35, .35]) k.face('plaster', '#8e8d87', [w.p(f[0] + d, -.5, 0), w.p(f[0] + d, -.5, -.5), w.p(g[0] + d, g[1], -.5), w.p(g[0] + d, g[1], 0)], [w.d[0] * d, 0, w.d[1] * d]); } } for (let s = 3; s < w.L - 2; s += 2.2) k.block('metal', COAL, w, s - .05, s + .05, 0, B, -1.55, -1.7);
  });
  k.box('plaster', '#8f9089', 40, H - .5, 27, 6, 1.8, 5); k.prism('metal', '#565b5d', rect(20.4, 35.4, 42.3, 42.8), -3, 9.5);
  // a lattice beam that runs out over the square
  { const a = k.side([TRUSS[0] - .5, 13.7], [TRUSS[0] - .5, TRUSS[1] - .4]), W = '#d5d5d0'; for (const o of [0, -3.2]) { const top = 8.4, low = 4.9, P = (s, y) => a.p(s, y, o), L = a.L; k.bar('stone', W, P(0, top), P(L, top), .2, .2, 4); k.bar('stone', W, P(0, low), P(L, low), .2, .2, 4); for (let i = 0; i < 3; i++) { const s = i * L / 3, e = s + L / 3; k.bar('stone', W, P(s, low), P(e, top), .15, .15, 4); k.bar('stone', W, P(s, top), P(e, low), .15, .15, 4); } } const z = TRUSS[1]; k.box('stone', W, TRUSS[0] + 1.1, 4.7, z, 3.8, .35, .4); k.box('stone', W, TRUSS[0] + 1.1, 8.2, z, 3.8, .35, .4); k.box('stone', W, TRUSS[0], -2, z, .55, 10.4, .55); }
  // the old hall
  const O = rect(-3.7, 42.8, 52.6, 64.5), EV = 9; for (const w of [k.side([52.6, 64.5], [-3.7, 64.5]), k.side([-3.7, 42.8], [52.6, 42.8]), k.side([-3.7, 64.5], [-3.7, 42.8])]) brickSide(k, w, EV, [win(1.2, 2.4, 1.6), win(5.4, 2.4, 1.6)], 3.8, { mid: 4.4, pier: [.6, .16, .7, 8.2] });
  { const w = k.side([52.6, 42.8], [52.6, 64.5]), L = w.L; endWall(k, w, [[0, EV + .2], [L * .42, 14.2], [L * .58, 14.2], [L, EV + .2]], { piers: [.45, L / 3, L * 2 / 3, L - .45] }); for (const s of [.2, .5, .8]) { pane(k, w, L * s, 5.6, 7.8, 1.5); pane(k, w, L * s, 1.2, 3.6, 1.5); } pane(k, w, L / 2, 9.6, 11.8, 1.4, { round: true }); }
  slab(k, [[43, EV + .1, 42.8], [52.4, EV + .1, 42.8], [52.4, 14.1, 51.9], [43, 14.1, 51.9]]); slab(k, [[43, EV + .1, 64.5], [52.4, EV + .1, 64.5], [52.4, 14.1, 55.4], [43, 14.1, 55.4]]); slab(k, [[43, 14.1, 51.9], [52.4, 14.1, 51.9], [52.4, 14.1, 55.4], [43, 14.1, 55.4]]); k.cap('metal', '#565b5d', O, EV + .05);
  const G = rect(-2.5, 44.2, 44, 63); k.curtain(() => G, EV, 18.3, { floor: 3.1, bay: 1.5, glass: ['#6e8794', '#7c95a1', '#5e7682', '#8fa5ae'], slab: .35, slabCol: '#dfe3e3' }); k.cap('metal', '#c3c7c7', G, 18.3); for (const [u, v, a, b] of [[5, 53, 9, 6], [21, 54, 12, 5], [35, 52, 6, 6]]) k.box('metal', '#aeb4b5', u, 18.3, v, a, 1.6, b);
}
// ---- the new houses on the north-west side: the gym block and the glass passage
function modern(k) {
  const grey = '#9aa1a3', H = 12.4;
  for (const [u0, u1] of [[-48.2, -27.6], [-16.5, 3.7]]) {
    const r = rect(u0, -31.5, u1, -2.7), S = k.side([u1, -2.7], [u0, -2.7]), L = S.L; k.walls('metal', grey, r, -3, H); k.cap('metal', '#878d8f', r, H); k.cornice('metal', '#7d8486', r, [[.12, H - .3, H + .2]]);
    k.block('metal', '#4b5154', S, L * .3, L - .8, 5, 11.3, .35); for (let i = 0; i < 3; i++) k.panel('glass', '#3e5560', S, L * .3 + .5 + i * (L * .7 - 1.8) / 3, L * .3 + .3 + (i + 1) * (L * .7 - 1.8) / 3, 5.4, 10.9, .38); k.wall({ ...S, p: (s, y, o = 0) => S.p(s, y, o + .06) }, -.5, 4.2, [win(.1, 3.7, 3.4, { sill: null, deep: .05 })], { mat: 'metal', col: '#4b5154', bay: 4, pad: .4 });
    for (const w of [k.side([u0, -2.7], [u0, -31.5]), k.side([u1, -31.5], [u1, -2.7])]) { for (let s = 2.4; s < w.L; s += 2.4) k.block('metal', '#868d8f', w, s - .03, s + .03, -1, H - .3, .04); k.panel('glass', '#3e5560', w, 4, 12, 5.4, 10.9, .05); k.panel('glass', '#33454e', w, 3, w.L - 3, .2, 3.8, .05); }
    k.box('metal', '#aeb4b5', (u0 + u1) / 2, H, -14, 6, 1.4, 4);
  }
  const l = rect(-27.6, -31.5, -16.5, -7.6); k.prism('metal', '#6a7174', l, -3, 8.2); const F = k.side([-16.5, -7.6], [-27.6, -7.6]); k.wall({ ...F, p: (s, y, o = 0) => F.p(s, y, o + .05) }, -.5, 7.6, [win(.1, 3.3, 3, { sill: null, deep: .04 }), win(4.2, 3, 3, { sill: null, deep: .04 })], { mat: 'metal', col: COAL, bay: 3.6, pad: .2 });
  const P = [[-43.7, -31.6], [-43.6, -38.5], [-47.9, -38.5], [-48, -67.4], [-42, -67.4], [-41.9, -75.4], [32.8, -75.4], [32.7, -67.6], [41.7, -67.6], [41.9, -38.4], [.2, -38.2], [.2, -31.5]]; k.curtain(() => P, -.2, 14.6, { floor: 4.9, bay: 1.7, glass: ['#3f545d', '#4b626c', '#384a52', '#566e78'], slab: .4, slabCol: '#4b5154' }); k.walls('metal', '#4b5154', P, -3, -.2); k.cap('metal', '#878d8f', P, 14.6); k.cornice('metal', '#4b5154', P, [[.1, 14.3, 15]]);
  for (const [u, v, a, b] of [[-34, -52, 9, 7], [-10, -55, 14, 5], [18, -52, 10, 8]]) k.box('metal', '#aeb4b5', u, 14.6, v, a, 1.8, b);
}
// ---- the two huts at the eastern gate, and the sign over the main one
function gates(k) {
  for (const r of [rect(45.6, 67.5, 58.7, 75.1), rect(64.5, 65.5, 73.1, 75.2)]) { k.facade(r, -3, 4, [win(1.1, 2, 1.2)], { mat: 'brick', col: BRICK, bay: 3.2, pad: .5 }); ccw(r).forEach((a, i, all) => { const w = k.side(a, all[(i + 1) % 4]); teeth(k, w, [0, 4], [w.L, 4]); k.block('brick', TRIM, w, 0, w.L, -3, .6, .1); for (const s of [.35, w.L - .35]) k.block('brick', TRIM, w, s - .35, s + .35, -1, 4.5, .14); }); k.hip('metal', ROOF, grow(r, .4), 4, 5.9, .3); }
  const [[u0, v], [u1]] = POSTS, m = (u0 + u1) / 2, L = u1 - u0; for (const u of [u0, u1]) { k.box('brick', BRICK, u, -2, v, .8, 5.6, .8); k.box('stone', DARK, u, 3.6, v, 1.05, .25, 1.05); k.box('metal', FRAME, u, 3.85, v, .12, 2.3, .12); }
  const w = k.side([u1, v], [u0, v]), b = k.side([u0, v], [u1, v]); k.box('metal', FRAME, m, 5.1, v, L, .95, .1); k.box('metal', FRAME, m, 6.15, v, 3.6, .95, .1); for (const s of [w, b]) { sign(k, s, L / 2, 5.57, L - .3, .75, .07, lettering('WARSZAWSKA WYTWÓRNIA WÓDEK', '#23211f', '600 %px Georgia, serif', '#ece6d8')); sign(k, s, L / 2, 6.62, 3.4, .8, .07, lettering('Koneser', '#8c2f27', 'italic 700 %px Georgia, serif', '#ece6d8'), 512); }
}
export function koneser(world) {
  const k = new Kit(AT[0], world.land(...AT), AT[1], TURN); rectification(k); store(k); hotel(k); plant(k); modern(k); gates(k); return k.build(world.group), k;
}

// ---- the office on Ząbkowska with its two gables, and the little neo-Gothic guardhouse with a spire. Here u runs south-east along the office, v faces the street
export function kordegarda(world) {
  const k = new Kit(OFFICE[0], world.land(...OFFICE), OFFICE[1], OFFICE[2]), EV = 8.4, U0 = -25, U1 = 11, V0 = -9, V1 = 5.4, G = [3.2, 9.6], two = [win(1.3, 2.1, 1.35, { hood: DARK }), win(5.2, 2.1, 1.35, { hood: DARK })];
  for (const w of [k.side([G[0], V1], [U0, V1]), k.side([U0, V0], [G[0], V0]), k.side([U0, V1], [U0, V0]), k.side([U1, V0], [U1, V1]), k.side([U1, V1], [G[1], V1]), k.side([G[1], V0], [U1, V0])]) { brickSide(k, w, EV, w.L > 4 ? two : [], 3.45, { mid: 4.3 }); if (w.L > 20) for (let s = 3.45; s < w.L - 1; s += 3.45) { k.block('brick', TRIM, w, s - .3, s + .3, 7.6, 8.9, .3); k.block('brick', DARK, w, s - .38, s + .38, 8.9, 9.05, .4); } }
  k.cornice('metal', ROOF, rect(U0, V0, U1, V1), [[.35, EV, EV + .12]]); k.hip('metal', ROOF, grow(rect(U0, V0, U1, V1), .3), EV + .12, 11.2, .45);
  for (const w of [k.side([G[1], V1 + .5], [G[0], V1 + .5]), k.side([G[0], V0 - .5], [G[1], V0 - .5])]) { // the tall gables with stepped shoulders
    const m = w.L / 2; endWall(k, w, [[0, 9], [.5, 9], [m - 1.1, 12.4], [m - 1.1, 13.4], [m + 1.1, 13.4], [m + 1.1, 12.4], [w.L - .5, 9], [w.L, 9]], { piers: [.4, w.L - .4] }); for (const q of [-1.05, 1.05]) { pane(k, w, m + q, 1.3, 3.5, 1.15); pane(k, w, m + q, 5.1, 7.5, 1.15, { round: true }); } k.block('brick', TRIM, w, 0, w.L, 4.2, 4.5, .14); k.block('brick', TRIM, w, 0, w.L, 8.1, 8.35, .16);
    for (const q of [-.75, 0, .75]) k.block('brick', DARK, w, m + q - .13, m + q + .13, 9.4 + (q ? 0 : .6), 11 + (q ? 0 : .8), .12); k.block('brick', TRIM, w, m - 1.3, m + 1.3, 13.2, 13.6, .22, -.7); k.box('brick', BRICK, ...w.p(m, 13.6, -.3), 1.4, .5, .7, Math.atan2(w.d[1], w.d[0]));
    k.block('metal', FRAME, w, m - 2, m + 2, 4.75, 4.85, 1); for (let s = -2; s <= 2.01; s += .25) k.block('metal', FRAME, w, m + s - .015, m + s + .015, 4.85, 5.75, 1, .97); k.block('metal', FRAME, w, m - 2, m + 2, 5.72, 5.79, 1.02, .95); for (const s of [.01, w.L - .01]) k.face('brick', BRICK, [w.p(s, -3, 0), w.p(s, -3, -.5), w.p(s, 9, -.5), w.p(s, 9, 0)], [w.d[0] * (s > 1 ? 1 : -1), 0, w.d[1] * (s > 1 ? 1 : -1)]);
  }
  k.gable('metal', ROOF, [(G[0] + G[1]) / 2, V0 - .3], [(G[0] + G[1]) / 2, V1 + .3], (G[1] - G[0]) / 2, 9, 12.3, null, null, .05); for (const [u, v] of [[-21, -5], [-14, -6.2], [-8, 2.6], [-1.5, -5.6], [-17, 2.6], [10, -4]]) chimney(k, u, v, 8.6, 3, .85);
  // the single-storey link with the turret
  const L = [[11, 4.8], [25, 4.8], [18.5, -1.6], [16.6, -1.8], [16.5, -6.4], [14.1, -8.7], [11, -8.7]], LE = 4.7; ccw(L).forEach((a, i, all) => { const w = k.side(a, all[(i + 1) % L.length]); if (Math.abs(a[0] - 11) < .1 && Math.abs(all[(i + 1) % L.length][0] - 11) < .1) return; brickSide(k, w, LE, [win(1.3, 2.3, 1.4, { hood: DARK })], 4.2); }); k.cornice('metal', ROOF, L, [[.35, LE, LE + .12]]); k.hip('metal', ROOF, grow(L, .3), LE + .12, 7.6, .25);
  { const u = 24.2, v = 5, r = 1.15; k.lathe('brick', TRIM, u, v, [[.25, 2.6], [.6, 3.1], [.8, 3.6], [1.05, 4], [r, 4.2]], 14); k.lathe('brick', BRICK, u, v, [[r, 4.2], [r, 7.2], [r + .18, 7.35], [r + .18, 7.6]], 16); k.lathe('metal', ROOF, u, v, [[r + .42, 7.6], [r + .1, 8], [.12, 12.1]], 16); k.ball('metal', '#5c6365', u, 12.2, v, .2, .2, .2, 8); k.bar('metal', FRAME, [u, 12.2, v], [u, 13.9, v], .05, .02, 5); k.ball('metal', FRAME, u, 13.1, v, .13, .13, .13, 6); for (const a of [.6, 2.1]) k.box('glass', PANE, u + Math.cos(a) * r, 5.4, v + Math.sin(a) * r, .2, 1.2, .4, a); }
  // the guardhouse: its gable with the pointed door faces the street
  const q = [[20.9, -6.1], [30.5, -.5], [28.2, 3.5], [18.5, -1.6]], F = k.side(q[1], q[2]), m = F.L / 2, GE = 6.2; for (const [a, b] of [[q[0], q[1]], [q[2], q[3]], [q[3], q[0]]]) brickSide(k, k.side(a, b), GE, [win(1.6, 2.2, .95, { hood: DARK })], 2.7, { mid: 4.4 });
  endWall(k, F, [[0, GE], [.45, GE], [m - .45, 9.3], [m - .45, 10.5], [m + .45, 10.5], [m + .45, 9.3], [F.L - .45, GE], [F.L, GE]], { piers: [.35, F.L - .35] }); k.block('brick', DARK, F, m - .6, m + .6, 10.2, 10.4, .22, -.5); k.box('brick', BRICK, ...F.p(m, 9.2, -.3), .9, 1.6, .55, Math.atan2(F.d[1], F.d[0]));
  lancet(k, 'brick', DARK, F, m, .3, 4.5, 2.2, .06); lancet(k, 'brick', TRIM, F, m, .3, 4.3, 1.9, .1); lancet(k, 'bronze', '#2c221c', F, m, .3, 4.05, 1.5, .14); k.panel('bronze', '#15110e', F, m - .025, m + .025, .3, 3.9, .17); k.block('brick', DARK, F, m - .13, m + .13, 6.4, 7.9, .1); teeth(k, F, [.7, 5.5], [F.L - .7, 5.5]); for (const e of [-1, 1]) for (const [s, y] of [[.55, 7.2], [1.05, 6.8]]) k.block('brick', TRIM, F, m + e * s - .22, m + e * s + .22, y, y + .5, .1);
  for (let i = 0; i < 2; i++) k.block('stone', '#9c988c', F, m - 1.2, m + 1.2, -2, .3 - i * .15, .4 + i * .35); k.cornice('metal', ROOF, q, [[.3, GE, GE + .12]]); { const a = [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2], b = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2]; k.gable('metal', ROOF, a, b, m - .1, GE, 9, 'brick', BRICK, .2); }
  { const c = F.p(m, 0, -2.6), T = Math.atan2(F.d[1], F.d[0]) + Math.PI / 4; k.lathe('metal', '#868e90', c[0], c[2], [[2.5, 7.2], [2.35, 7.7], [.75, 13.4]], 4, T, false); k.lathe('metal', FRAME, c[0], c[2], [[.9, 13.4], [.9, 13.6], [.05, 13.6]], 4, T, false); for (const e of [-1, 1]) { const p = F.p(m + e * .55, 0, -2.6); k.bar('metal', FRAME, [p[0], 13.6, p[2]], [p[0], 15.3, p[2]], .05, .025, 5); k.ball('metal', FRAME, p[0], 14.7, p[2], .12, .12, .12, 6); } const a = F.p(m - .55, 14.1, -2.6), b = F.p(m + .55, 14.1, -2.6); k.bar('metal', FRAME, a, b, .03, .03, 4); }
  for (const [p, s] of [[q[2], -1], [q[1], 1]]) chimney(k, p[0] - 5, p[1] - 2.9 + s * -.2, 6.6, 2.7, .7);
  return k.build(world.group), k;
}
