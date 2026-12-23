// The New Town market square: St Casimir's, the church of the Sisters of the Blessed Sacrament, with their convent, the well and the houses round the square.
// Outlines are from the map. Published: Greek cross joined to an octagon, octagonal dome with a lantern, windows on three floors, pairs of pilasters
// on tall pedestals with a low arcade between them; the well is cast iron, with a girl and a unicorn, the old arms of the New Town. The rest is made by eye.
import { Kit, rect, circle, grow, rnd, area } from './kit.js';
import { DARK, win, arch, pediment } from './route.js';

const X = -421.9, Z = -1747, TURN = -21.4; // u points away from the square, so the front of the church is at -u
const WELL = [-461.5, -1691.5], SQUARE = [-458, -1705];
const WHITE = '#ece8dc', TRIM = '#f6f3ea', BASE = '#c9c2b2', COPPER = '#6f9a88', RIB = '#5b8373', GOLD = '#c9a64c', TILE = ['#8b4a38', '#94503b', '#7f4535', '#9a5a42'];
// houses with a front on the square, by the middle of their block and its height
const HOUSES = [[-502.2, -1717.8], [-489.5, -1726.3], [-476.9, -1735.5], [-466.5, -1751.1], [-459.9, -1772], [-458.9, -1785.2], [-529.2, -1703.2], [-523.6, -1691.4, 8], [-519.5, -1678.6], [-516.2, -1660.3], [-483.4, -1654], [-466.7, -1659.5], [-449.6, -1666.4], [-436.9, -1671.4], [-429.6, -1674.4], [-405.7, -1671.9, 14.2]];

const centre = o => { let x = 0, z = 0; for (let i = 0; i < o.r.length; i += 2) { x += o.r[i]; z += o.r[i + 1]; } return [x / o.r.length / 5, z / o.r.length / 5]; };
// before the city is built: marks the houses, and adds the well as something to walk round
export function nowemiastoBlocks(world) {
  const at = world.buildings.map(centre);
  for (const [x, z, h = 10.9] of HOUSES) { const i = at.findIndex(([a, b], i) => Math.hypot(a - x, b - z) < 2.5 && Math.abs(world.buildings[i].h - h) < .6); if (i < 0) console.warn('no house at', x, z); else world.buildings[i].hide = 'nowemiasto'; }
  return [{ r: circle(1.9, 8, ...WELL).flat().map(v => Math.round(v * 10)), h: 2.4, y: world.land(...WELL), g: -1, hide: -1 }];
}

export function kazimierz(world) {
  const k = new Kit(X, 27.2, Z, TURN), LOW = -7, EAVES = 10.6;
  const up = win(6.9, 1.9, 1.35, { trim: TRIM, sill: TRIM }), mid = win(2.5, 3, 1.35, { trim: TRIM, sill: TRIM, hood: TRIM }), opt = { mat: 'plaster', col: WHITE, bay: 3.1, pad: 1.3, min: 6 };
  // four arms of the cross, each with a gable to the outside
  const arms = [[rect(-12.5, -4.4, -5, 5.4), [-12.5, 5.4], [-12.5, -4.4]], [rect(5, -4.9, 11.7, 5.8), [11.7, -4.9], [11.7, 5.8]], [rect(-4.8, -11.2, 4.6, -5), [-4.8, -11.2], [4.6, -11.2]], [rect(-4.7, 6, 4.6, 12.1), [4.6, 12.1], [-4.7, 12.1]]];
  arms.forEach(([r, a, b], i) => {
    const w = k.side(a, b), L = w.L, M = L / 2, front = i === 0, m = w.p(M, 0), back = w.p(M, 0, -7);
    k.facade(r, LOW, EAVES, [mid, up], { ...opt, not: s => front && Math.abs(s.n[0] - w.n[0]) + Math.abs(s.n[1] - w.n[1]) < .1 }); if (front) k.panel('plaster', WHITE, w, 0, L, LOW, EAVES);
    k.cornice('stone', BASE, r, [[.16, LOW, 1]]); k.cornice('stone', TRIM, r, [[.12, 8.95, 9.2], [.3, 9.9, 10.15], [.55, 10.15, 10.4], [.75, 10.4, EAVES]]);
    k.gable('metal', COPPER, [m[0], m[2]], [back[0], back[2]], L / 2, EAVES, EAVES + 3, null, null, .5); pediment(k, WHITE, TRIM, w, 0, L, EAVES, 3, .6, -.4);
    const eye = w.p(M, EAVES + 1.15, .27); k.ball('glass', '#2b3840', ...eye, w.n[0] ? .06 : .6, .45, w.n[0] ? .6 : .06, 14);
    // pairs of pilasters on tall pedestals
    for (const s of front ? [.75, 2.05, L - 2.05, L - .75] : [.6, L - .6]) { k.block('stone', BASE, w, s - .55, s + .55, LOW, 2.3, .42); k.block('stone', TRIM, w, s - .62, s + .62, 2.1, 2.3, .5); k.block('stone', TRIM, w, s - .42, s + .42, 2.3, 8.95, .26); for (const [g, y] of [[.5, 2.3], [.5, 8.5], [.56, 8.72]]) k.block('stone', TRIM, w, s - g, s + g, y, y + .23, .36); }
    if (!front) return;
    // the way in: a low arch between the pairs, a tall window over it, and steps down to the square
    arch(k, 'stone', TRIM, w, M, 0, 4.7, 3.5, .1); arch(k, 'plaster', '#b9b3a4', w, M, 0, 4.4, 2.9, .13); k.panel('plaster', '#4b3524', w, M - .95, M + .95, .7, 3.1, .17); k.panel('plaster', '#38281c', w, M - .03, M + .03, .7, 3.1, .19); for (const e of [-1, 1]) for (const y of [.95, 2.05]) k.panel('plaster', '#5b412d', w, M + e * .48 - .32, M + e * .48 + .32, y, y + .85, .2);
    k.block('stone', TRIM, w, M - 1.9, M + 1.9, 4.95, 5.2, .35); arch(k, 'stone', TRIM, w, M, 5.4, 8.6, 2.1, .1); arch(k, 'glass', '#2b3840', w, M, 5.6, 8.4, 1.65, .14); for (const s of [-.28, .28]) k.block('plaster', '#e4dfd2', w, M + s - .03, M + s + .03, 5.6, 8.2, .17); for (const y of [6.4, 7.3]) k.block('plaster', '#e4dfd2', w, M - .82, M + .82, y - .03, y + .03, .17);
    for (let i = 0; i < 4; i++) k.block('stone', i % 2 ? '#b5ad9d' : '#bfb7a7', w, M - 2.6 - i * .35, M + 2.6 + i * .35, LOW, .64 - i * .19, .55 + i * .36);
    for (const e of [-1, 1]) { const p = w.p(M + e * L / 2, 0, .1); k.lathe('stone', TRIM, p[0], p[2], [[.3, EAVES + .3], [.42, EAVES + .7], [.45, EAVES + 1], [.15, EAVES + 1.4], [0, EAVES + 1.7]], 8); }
  });
  k.box('bronze', GOLD, -12.2, EAVES + 3.2, .5, .1, 1.7, .1); k.box('bronze', GOLD, -12.2, EAVES + 4.2, .5, .1, .1, .9);
  // the octagon that rises between them: four broad sides over the arms and four narrow ones in the corners
  const O = [[-6.3, -4.1], [-4.8, -6.2], [4.6, -6.2], [5.7, -4.9], [5.7, 5.8], [4.6, 7], [-4.7, 7], [-6.3, 5.3]], T1 = 16.4, cu = -.3, cv = .4;
  k.facade(O, LOW, T1, [win(12.4, 2.6, 1.9, { trim: TRIM, arch: true, frame: '#e4dfd2' })], { ...opt, bay: 9, pad: .4, min: 7 }); k.cornice('stone', TRIM, O, [[.12, 11, 11.25], [.2, 15.3, 15.55], [.45, 15.75, 16], [.75, 16, T1]]);
  O.forEach((p, i) => { const w = k.side(p, O[(i + 1) % 8]); if (w.L > 5) { for (const s of [.55, w.L - .55]) k.block('stone', TRIM, w, s - .4, s + .4, 11.25, 15.3, .16); return; } k.block('stone', TRIM, w, .2, .5, -2, 15.3, .12); k.block('stone', TRIM, w, w.L - .5, w.L - .2, -2, 15.3, .12); arch(k, 'glass', '#2b3840', w, w.L / 2, 12.6, 14.6, .8, .03); });
  // the dome keeps the eight sides; its curve is a quarter of an ellipse, with ribs on the edges and round windows low down
  const R = grow(O, .35), N = 9, at = ([u, v], t) => { const f = t * Math.PI / 2 * .9, q = Math.cos(f); return [cu + (u - cu) * q, T1 + .5 + 8 * Math.sin(f), cv + (v - cv) * q]; };
  k.prism('metal', RIB, R, T1, T1 + .5); R.forEach((a, i) => { const b = R[(i + 1) % 8], out = [b[1] - a[1], 1.5, a[0] - b[0]]; for (let j = 0; j < N; j++) { const q = [at(a, j / N), at(b, j / N), at(b, (j + 1) / N), at(a, (j + 1) / N)]; k.face('metal', j % 2 ? COPPER : '#75a08e', q, out); k.bar('metal', RIB, q[0], q[3], .13, .12, 5); } });
  R.forEach((a, i) => { const b = R[(i + 1) % 8], w = k.side(a, b); if (w.L < 5) return; const p = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], .3), A = Math.atan2(w.n[1], w.n[0]); k.box('metal', RIB, p[0], p[1] - .9, p[2], 1.5, 1.9, 1.7, A); const f = [p[0] + w.n[0] * .78, p[1] + .05, p[2] + w.n[1] * .78]; k.ball('glass', '#2b3840', ...f, Math.abs(w.n[0]) > .5 ? .06 : .55, .62, Math.abs(w.n[0]) > .5 ? .55 : .06, 12); });
  // the lantern
  const y = at(R[0], 1)[1] - .15, ring = r => circle(r, 8, cu, cv, Math.PI / 8); k.prism('stone', TRIM, ring(2), y - .5, y + .4); k.facade(ring(1.35), y + .4, y + 3.6, [win(y + .8, 2.1, .62, { arch: true, frame: null, deep: .15 })], { mat: 'plaster', col: WHITE, bay: 1, min: .5 }); k.cornice('stone', TRIM, ring(1.35), [[.2, y + 3.2, y + 3.4], [.4, y + 3.4, y + 3.65]]); k.cap('stone', TRIM, ring(1.7), y + 3.65);
  k.lathe('metal', COPPER, cu, cv, [[1.75, y + 3.6], [1.6, y + 4.1], [1.15, y + 4.8], [.45, y + 5.3], [.16, y + 5.8], [.1, y + 6.4]], 8, Math.PI / 8, false); k.ball('bronze', GOLD, cu, y + 6.6, cv, .3, .3, .3, 10); k.box('bronze', GOLD, cu, y + 6.8, cv, .1, 1.7, .1); k.box('bronze', GOLD, cu, y + 7.75, cv, .1, .1, .95);
  convent(k); return k.build(world.group), k;
}
// four plain wings round a yard, and two low ones behind the church
function convent(k) {
  const o = { mat: 'plaster', col: '#e6dfcd', bay: 3.6, pad: 1, min: 5 }, LOW = -9, E = 7.6, rows = [win(-2.2, 1.5, 1.05), win(1.4, 1.9, 1.1, { trim: TRIM }), win(4.9, 1.7, 1.1, { trim: TRIM })];
  const wing = (u0, v0, u1, v1, e = E, r = rows) => { const R = rect(u0, v0, u1, v1), long = u1 - u0 > v1 - v0, w = (long ? v1 - v0 : u1 - u0) / 2, c = long ? (v0 + v1) / 2 : (u0 + u1) / 2; k.facade(R, LOW, e, r, o); k.cornice('stone', TRIM, R, [[.2, e - .4, e - .2], [.4, e - .2, e]]); const [a, b] = long ? [[u0, c], [u1, c]] : [[c, v0], [c, v1]]; k.gable('tile', TILE[0], a, b, w, e, e + w * .75, 'plaster', '#e6dfcd', .5); };
  wing(-4.7, 23.2, 7.5, 53); wing(7.5, 24.9, 38, 32.4); wing(7.5, 45.6, 38, 52.9); wing(38, 14.6, 51.2, 81.4); wing(4.6, 6.9, 13.1, 23.2, 6.6); wing(13.2, 21.2, 37.8, 24.9, 2.6, rows.slice(0, 1)); wing(11.8, -5.8, 17.8, 7.3, 3.4, rows.slice(0, 1)); wing(4.7, -18.9, 13.9, -5.9, 3.4, rows.slice(0, 1));
  for (const [u, v, y] of [[1.4, 30, 10], [1.4, 46, 10], [20, 28.6, 8], [28, 49, 8], [44.6, 30, 11], [44.6, 66, 11]]) { k.box('plaster', '#cdbfa6', u, y, v, .9, 4, 1.4); k.box('tile', TILE[1], u, y + 4, v, 1.1, .2, 1.6); }
}

// the well: a cast-iron pump on a round stone step; on top the girl with the unicorn
export function studnia(world) {
  const k = new Kit(WELL[0], world.land(...WELL), WELL[1], 25), iron = '#2f3a35', pale = '#45534b', b = (...a) => k.ball('bronze', iron, ...a);
  k.lathe('stone', '#b7afa0', 0, 0, [[2.5, -.6], [2.5, .12], [1.9, .13], [1.9, .3], [0, .31]], 32); k.lathe('stone', '#a59d8e', 0, 0, [[.95, .3], [.95, .5], [.82, .55]], 8, Math.PI / 8, false);
  k.lathe('bronze', iron, 0, 0, [[.78, .5], [.78, .72], [.62, .8], [.62, 1.75], [.7, 1.82], [.74, 1.95], [.52, 2.04], [.4, 2.1], [.33, 2.3], [.3, 2.75], [.4, 2.85], [.56, 2.95], [.56, 3.05], [0, 3.07]], 8, Math.PI / 8, false);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); k.box('bronze', pale, c * .575, .95, s * .575, .03, .62, .34, a); k.bar('bronze', iron, [c * .3, 2.3, s * .3], [c * .47, 2.92, s * .47], .04, .05, 5); }
  for (const e of [-1, 1]) { b(e * .6, 1.45, 0, .12, .15, .15, 10); k.bar('bronze', iron, [e * .66, 1.42, 0], [e * .92, 1.38, 0], .045, .04, 7); k.bar('bronze', iron, [e * .92, 1.38, 0], [e * .96, 1.24, 0], .045, .045, 7); k.lathe('stone', '#8f887a', e * 1.02, 0, [[.34, .3], [.4, .55], [.33, .55], [.3, .42], [0, .42]], 14); }
  k.bar('bronze', iron, [0, 1.7, .55], [0, 1.95, .95], .04, .035, 6); k.bar('bronze', iron, [0, 1.95, .95], [0, .85, 1.25], .035, .03, 6); b(0, .82, 1.26, .06, .06, .06, 8); // the handle
  // the girl
  const Y = 3.05; k.lathe('bronze', pale, 0, .1, [[.27, Y], [.22, Y + .4], [.13, Y + .74], [.17, Y + .98], [.15, Y + 1.08], [.05, Y + 1.15], [.045, Y + 1.22]], 12); k.ball('bronze', pale, 0, Y + 1.31, .1, .085, .11, .09, 10); k.ball('bronze', iron, 0, Y + 1.34, .13, .095, .1, .08, 10); k.bar('bronze', pale, [-.15, Y + 1.03, .1], [-.27, Y + .8, -.02], .045, .04, 6); k.bar('bronze', pale, [-.27, Y + .8, -.02], [-.2, Y + .78, -.2], .04, .03, 6); k.bar('bronze', pale, [.15, Y + 1.03, .1], [.24, Y + .76, .02], .045, .04, 6);
  // the unicorn rears beside her
  k.bar('bronze', iron, [.12, Y + .34, -.24], [-.1, Y + .66, -.27], .15, .13, 9); b(.13, Y + .32, -.24, .16, .16, .13, 9); k.bar('bronze', iron, [-.12, Y + .68, -.27], [-.2, Y + .98, -.26], .11, .07, 8); k.bar('bronze', iron, [-.19, Y + 1, -.26], [-.38, Y + .92, -.26], .07, .04, 7); k.bar('bronze', GOLD, [-.26, Y + 1.03, -.26], [-.42, Y + 1.36, -.26], .02, .005, 5);
  for (const e of [-.07, .07]) { k.bar('bronze', iron, [.2, Y + .28, -.24 + e], [.1, Y, -.24 + e], .06, .035, 6); k.bar('bronze', iron, [-.14, Y + .6, -.27 + e], [-.36, Y + .58, -.27 + e], .045, .035, 6); k.bar('bronze', iron, [-.36, Y + .58, -.27 + e], [-.33, Y + .42, -.27 + e], .035, .03, 6); } k.bar('bronze', iron, [.26, Y + .36, -.24], [.36, Y + .1, -.24], .045, .02, 6);
  return k.build(world.group), k;
}

const COL = ['#d9c08e', '#c9a08a', '#b9bfa6', '#dfd3b8', '#c58f72', '#a9b4b3', '#e0c79a', '#cdb7a4', '#b88a76', '#d6cfa9'];
// Houses as they were rebuilt after the war: two floors over the ground floor, plain plaster, tiled roofs, painted bands on some
export function rynek(world) {
  const k = new Kit(SQUARE[0], 0, SQUARE[1], 0), list = world.buildings.filter(o => o.hide === 'nowemiasto');
  list.forEach((o, i) => {
    const r = k.ring(o), seed = rnd(i * 3.7 + 1), M = r.map((a, j) => { const b = r[(j + 1) % r.length], w = k.side(a, b), m = w.p(w.L / 2, 0); return { w, f: w.L < 4 ? -9 : -(m[0] * w.n[0] + m[2] * w.n[1]) / (Math.hypot(m[0], m[2]) || 1) - Math.hypot(m[0], m[2]) * .012 }; }), F = M.reduce((a, b) => b.f > a.f ? b : a).w;
    const y = Math.min(...[0, .5, 1].map(t => { const p = F.p(t * F.L, 0, 1); return world.land(p[0] + SQUARE[0], p[2] + SQUARE[1]); })), floors = o.h > 12 ? 3 : o.h < 9 ? 1 : 2, FL = 3.05, eave = y + 3.7 + floors * FL + .5, col = COL[(i * 3) % COL.length], trim = '#ece4d2', tile = TILE[i % 4];
    const row = (q, m) => ({ y: y + 3.7 + q * FL + .85, h: q === 2 ? 1.25 : 1.6, w: 1.05, deep: .22, frame: '#f0ebdd', trim, tw: .13, fw: .05, ...m }), all = Array.from({ length: floors }, (_, q) => q);
    for (const { w } of M) {
      if (w.L < .05) continue; const m = w.p(w.L / 2, 0, 1.2), open = w.L > 2.5 && !world.inside(m[0] + SQUARE[0], m[2] + SQUARE[1]); if (!open) { k.panel('plaster', col, w, 0, w.L, y - 4, eave); continue; }
      const n = Math.max(1, Math.round((w.L - .8) / 2.9)), bay = (w.L - .8) / n, door = w === F ? Math.floor(seed * n) : -1, main = w === F, st = i % 3 ? col : '#bfb39b';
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
