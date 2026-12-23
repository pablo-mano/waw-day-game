// The houses with the clocks of Warsaw that had only plain blocks before: Pod Lwem and Simonettich on the Old Town market, Piekarska 20, Mariensztat 19 and the Institute for the Deaf.
// The dials themselves, with their hands and shadows, are in ../clocks.js. DIAL says where on the wall each one goes, so that both agree.
import { Kit, rect, circle, grow, picture, area, rnd } from './kit.js';

const FR = '#f0ebdd', TILE = '#8d4c39';
// name: [middle of the block, its height, the end of the wall from which s is measured, the other end, s: metres along it, up: metres above the pavement, size: half the width of the dial]
export const DIAL = {
  lew: { at: [-174, -1304.3, 10], a: [-183.9, -1309.9], b: [-171.4, -1293.7], s: 6.2, up: 5.7, size: 1.45 },
  simonetti: { at: [-199.9, -1303.25, 14.2], a: [-189.8, -1307.2], b: [-192.4, -1313.1], s: 3.2, up: 6, size: 1 },
  piekarska: { at: [-279.35, -1233.8, 14.2], a: [-276.2, -1219.8], b: [-266.6, -1228.1], s: 5.6, up: 6.9, size: 1.8 },
  mariensztat: { at: [187.3, -948.15, 10.9], a: [175.5, -953.5], b: [175.7, -942.7], s: 3.5, up: 6.1, size: 1.6 },
  instytut: { at: [413.15, 922.9, 14.2], a: [440.7, 933.7], b: [407.7, 902.4], s: 22.75, up: 11.1, size: .85, out: 1.12 },
};
export function wallPoint(world, d, s = d.s, out = 0) { // a point on the wall, the way it faces, and the height of the pavement there
  const L = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]), t = [(d.b[0] - d.a[0]) / L, (d.b[1] - d.a[1]) / L]; let n = [t[1], -t[0]]; const m = [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2]; if ((m[0] - d.at[0]) * n[0] + (m[1] - d.at[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const x = d.a[0] + t[0] * s, z = d.a[1] + t[1] * s; return { x: x + n[0] * out, z: z + n[1] * out, n, y: world.land(x + n[0] * 1.5, z + n[1] * 1.5) };
}
const same = (k, w, d) => { const p = k.local(...d.a), q = k.local(...d.b), e = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < .6, a = [w.p(0, 0)[0], w.p(0, 0)[2]], b = [w.p(w.L, 0)[0], w.p(w.L, 0)[2]]; return e(a, p) && e(b, q) ? 1 : e(a, q) && e(b, p) ? -1 : 0; }; // is this the wall with the dial; -1: it runs the other way

// a house on its block: pavement, walls with windows that leave room for the dial, cornice and tiled roof
function house(k, world, o, d, { col, ground, trim = '#e9dfc8', floors = 3, first = 3.7, FL = 2.95, tile = TILE, bay = 2.9, rise = 1.4, shop = true, gap = d.size + .35, row = {}, front }) {
  const [x0, , z0] = k.at, r = k.ring(o), foot = wallPoint(world, d).y, eave = foot + first + floors * FL + .45, out = {}; let main = null;
  r.forEach((a, j) => {
    const w = k.side(a, r[(j + 1) % r.length]); if (w.L < .05) return; const dir = same(k, w, d), m = w.p(w.L / 2, 0, 1.2), y = Math.min(world.land(m[0] + x0, m[2] + z0), foot); if (dir) { main = w; out.dir = dir; }
    if (!dir && world.inside(m[0] + x0, m[2] + z0)) { k.panel('plaster', col, w, 0, w.L, y - 3, eave); return; }
    const face = front?.(w), n = Math.max(1, Math.round((w.L - .8) / bay)), B = (w.L - .8) / n, s = dir > 0 ? d.s : w.L - d.s, free = (i, y0, y1) => dir && Math.abs(.4 + (i + .5) * B - s) < gap + .55 && y1 > foot + d.up - gap && y0 < foot + d.up + gap;
    const up = Array.from({ length: floors }, (_, q) => { const y0 = foot + first + q * FL + .8, h = q === floors - 1 && floors > 2 ? 1.3 : 1.7; return { y: y0, h, w: 1.08, deep: .24, frame: FR, trim, tw: .13, fw: .05, sill: trim, skip: i => free(i, y0, y0 + h), ...row }; });
    if (face) face.call?.(null, w, foot, eave); const door = dir || face ? Math.floor(n / 2 + (dir ? 1 : 0)) % n : -1;
    k.wall(w, y - 3, foot + first - .15, shop ? [{ y: foot + .08, h: 2.7, w: 1.45, deep: .36, arch: true, trim: '#b8ab91', frame: '#4b3524', lit: true, skip: i => i !== door }, { y: foot + 1.05, h: 1.65, w: 1.25, deep: .24, frame: FR, trim, lit: true, skip: i => i === door }] : [{ y: foot + 1.2, h: 1.7, w: 1.1, deep: .26, frame: FR, trim, sill: trim }], { mat: 'plaster', col: ground || col, bay, pad: .4, min: 2 });
    k.wall(w, foot + first - .15, eave, up, { mat: 'plaster', col, bay, pad: .4, min: 2 }); k.block('stone', '#a79c88', w, 0, w.L, y - 3, foot + .5, .07); k.block('stone', trim, w, 0, w.L, foot + first - .25, foot + first - .02, .14);
    for (const [y0, y1, e] of [[eave - .5, eave - .3, .16], [eave - .3, eave - .14, .3], [eave - .14, eave, .46]]) k.block('stone', trim, w, 0, w.L, y0, y1, e);
  });
  roof(k, o, r, eave, eave + Math.max(2.4, (o.q || 2.6) * rise), tile); return { r, foot, eave, main, ...out, point: (s, y, e) => main.p(out.dir > 0 ? s : main.L - s, y, e) };
}
function roof(k, o, r, eave, top, tile) {
  const inner = o.i ? Array.from({ length: o.i.length / 2 }, (_, j) => k.local(o.i[j * 2] / 10, o.i[j * 2 + 1] / 10)) : null, own = Array.from({ length: o.r.length / 2 }, (_, j) => k.local(o.r[j * 2] / 10, o.r[j * 2 + 1] / 10));
  const back = inner && area(own) < 0, lo = !inner ? r : back ? own.reverse() : own, hi = !inner ? grow(r, -Math.min(3.2, top - eave + .4)) : back ? inner.reverse() : inner, eaves = grow(lo, .42);
  lo.forEach((a, j) => { const i = (j + 1) % lo.length, w = k.side(a, lo[i]); if (w.L > .05 && hi[j] && hi[i]) k.face('tile', tile, [[eaves[j][0], eave - .06, eaves[j][1]], [eaves[i][0], eave - .06, eaves[i][1]], [hi[i][0], top, hi[i][1]], [hi[j][0], top, hi[j][1]]], [w.n[0], 1, w.n[1]]); }); k.cap('tile', tile, hi, top);
}
const chimney = (k, tile, u, v, y, h, a = 0) => { k.box('plaster', '#cdbfa6', u, y, v, 1.3, h, .7, a); k.box('tile', tile, u, y + h, v, 1.5, .18, .9, a); };
const kit = (world, d) => new Kit(d.at[0], 0, d.at[1], 0);

// Rynek 13, "Under the Lion": a painted front with a gable, a gilded lion on the corner and the sundial on the side wall
export function lew(world, find) {
  const d = DIAL.lew, k = kit(world, d), o = find('lew', ...d.at), col = '#a59a62', cream = '#e3d3a6'; let F = null;
  const h = house(k, world, o, d, { col, ground: '#c08d7c', trim: cream, tile: '#84493a', rise: 1.7, front: w => { const m = w.p(w.L / 2, 0); if (w.L > 5 && w.L < 12 && m[2] < -4) { F = w; return true; } } }), { main: w, foot, eave } = h;
  const B = (w.L - .8) / Math.max(1, Math.round((w.L - .8) / 2.9)), pane = (s, y) => Math.abs((s + .11) % B - B / 2) < 1.28 && [0, 1, 2].some(q => y + .56 > foot + 4.35 + q * 2.95 && y < foot + 6.45 + q * 2.95);
  for (let y = foot + 4.1, i = 0; y < eave - .8; y += .62, i++) for (let s = (i % 2) * .55 + .2; s < w.L - .9; s += 1.1) if (Math.abs((h.dir > 0 ? s + .5 : w.L - s - .5) - d.s) > d.size + .25 || Math.abs(y - foot - d.up) > d.size + .4) { if (rnd(i * 7 + s) > .72 && !pane(s, y)) k.panel('plaster', '#8f8650', w, s, s + 1.02, y, y + .56, .012); } // some of the painted blocks are darker
  k.block('plaster', '#8a4a35', w, ...(c => [c - d.size - .16, c + d.size + .16])(h.dir > 0 ? d.s : w.L - d.s), foot + d.up - d.size - .16, foot + d.up + d.size + .16, .06);
  if (F) { // the painted front: a band of figures, a gable with scrolls
    const c = F.L / 2, fig = picture(512, 1024, (g, W, H) => { g.fillStyle = '#e8d6a4'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8a4a35'; g.lineWidth = 22; g.strokeRect(11, 11, W - 22, H - 22); g.fillStyle = '#b5452f'; g.beginPath(); g.moveTo(150, 960); g.quadraticCurveTo(120, 560, 210, 380); g.lineTo(310, 380); g.quadraticCurveTo(400, 560, 370, 960); g.fill(); g.fillStyle = '#2f5a6b'; g.beginPath(); g.moveTo(210, 400); g.lineTo(256, 700); g.lineTo(306, 400); g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = ['#e0a52c', '#2f6b3c', '#f0ead8'][i % 3]; g.fillRect(150 - i * 3, 740 + i * 36, 214 + i * 6, 16); } g.fillStyle = '#d9a784'; g.beginPath(); g.ellipse(258, 300, 58, 74, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(258, 268, 64, Math.PI, 0); g.fill(); g.fillStyle = '#b5452f'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(196 + i * 21, 240 - Math.sin(i / 6 * Math.PI) * 26, 15, 0, 7); g.fill(); } g.fillStyle = '#d9a784'; g.fillRect(120, 470, 40, 170); g.fillRect(356, 470, 40, 170); });
    const b1 = (F.L - .8) / Math.max(1, Math.round((F.L - .8) / 2.9)); for (const s of [.4 + b1, F.L - .4 - b1]) { const p = F.p(s, foot + 5.9, .04); k.sign(fig, ...p, .95, 1.9, F.n); }
    const G = (s, y, e = .3) => F.p(s, y, e), pts = [[0, 0], [F.L, 0], [F.L - .5, 1], [F.L - 1.5, 1.35], [F.L - 1.8, 2.6], [F.L - 2.7, 3], [c + .7, 3.9], [c, 4.5], [c - .7, 3.9], [2.7, 3], [1.8, 2.6], [1.5, 1.35], [.5, 1]].map(([s, y]) => [s, eave + y]); for (const [e, q] of [[.3, 1], [-.2, -1]]) for (let i = 1; i + 1 < pts.length; i++) k.face('plaster', col, [G(...pts[0], e), G(...pts[i], e), G(...pts[i + 1], e)], F.N.map(v => v * q)); pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; if (i) k.bar('stone', cream, G(...a, .1), G(...b, .1), .17, .17, 6); });
    for (const s of [2.6, F.L - 2.6]) k.ball('stone', cream, ...G(s, eave + 1.7, .34), .5, .5, .12, 12); k.block('glass', '#2b373d', F, c - .45, c + .45, eave + 1, eave + 2.3, .33); for (const s of [.9, c, F.L - .9]) k.lathe('stone', cream, ...(([a, , b]) => [a, b])(G(s, 0, .1)), [[.16, eave + (s === c ? 4.4 : 1.1)], [.22, eave + (s === c ? 4.7 : 1.4)], [.05, eave + (s === c ? 5.2 : 1.9)]], 10);
    // the lion, gilded, on a bracket over the corner next to the lane
    const e = [w.p(0, 0), w.p(w.L, 0)].sort((a, b) => a[2] - b[2])[0], n = [w.n[0] + F.n[0], w.n[1] + F.n[1]], l = Math.hypot(...n), P = (a, y, s = 0) => [e[0] + n[0] / l * a - n[1] / l * s, foot + 4 + y, e[2] + n[1] / l * a + n[0] / l * s], g = '#d3a63c', b = (a, y, s, ...q) => k.ball('bronze', g, ...P(a, y, s), ...q, 10); k.lathe('stone', cream, ...(([a, , c]) => [a, c])(P(.45, 0)), [[.08, foot + 3.3], [.4, foot + 3.9], [.5, foot + 4]], 12); b(.35, .45, 0, .3, .32, .3); b(.55, .85, 0, .27, .36, .27); b(.66, 1.25, 0, .3, .32, .3); b(.86, 1.28, 0, .2, .22, .2); b(1, 1.2, 0, .1, .09, .1); for (const s of [-.14, .14]) { k.bar('bronze', g, P(.7, .8, s), P(.8, .02, s), .09, .07, 8); b(.32, .1, s * 1.6, .28, .11, .11); b(.8, 1.52, s, .06, .07, .06); }
  }
  const p = h.point(w.L * .7, 0, -4); chimney(k, '#84493a', p[0], p[2], eave + .5, 3.4); return k.build(world.group), k;
}

// Rynek 15: red, with a ring of stone round the clock, and above it a stone head with a bell
export function simonetti(world, find) {
  const d = DIAL.simonetti, k = kit(world, d), o = find('simonetti', ...d.at), red = '#a3453a', cream = '#d9c9a6', h = house(k, world, o, d, { col: red, ground: '#b9a98a', trim: cream, floors: 3, gap: 1.75, tile: '#8b5140', bay: 2.6 }), { main: w, foot } = h, y = foot + d.up, c = h.dir > 0 ? d.s : w.L - d.s, P = (a, r, e) => w.p(c + Math.cos(a) * r, y + Math.sin(a) * r, e);
  for (const y0 of [foot + 3.72, foot + 9.3]) { k.block('plaster', cream, w, .1, w.L - .1, y0, y0 + .6, .03); for (let s = .4; s < w.L - .5; s += .56) { k.face('plaster', '#8a3a2e', [w.p(s, y0 + .1, .04), w.p(s + .42, y0 + .1, .04), w.p(s + .21, y0 + .5, .04)], w.N); k.face('plaster', '#5c6a55', [w.p(s + .28, y0 + .5, .04), w.p(s + .56, y0 + .5, .04), w.p(s + .42, y0 + .24, .04)], w.N); } } // scratched plaster in two colours
  // an arched niche with triangles of red and white
  const R = 1.62, N = 20; for (let i = 0; i < N; i++) { const a = i / N * Math.PI, b = (i + 1) / N * Math.PI, m = (a + b) / 2; k.face('plaster', '#e2d3b2', [w.p(c, y, .05), P(a, R, .05), P(b, R, .05)], w.N); k.face('plaster', '#8f3529', [P(a, 1.24, .062), P(b, 1.24, .062), P(m, R - .03, .062)], w.N); for (const [q, e] of [[R, 1], [R + .2, 0]]) k.face('stone', cream, [P(a, q, .16), P(b, q, .16), P(b, q + .2 * e, .16), P(a, q + .2 * e, .16)], w.N); k.face('stone', cream, [P(a, R, .05), P(b, R, .05), P(b, R, .16), P(a, R, .16)], [0, -1, 0]); k.face('stone', cream, [P(a, R + .2, .02), P(b, R + .2, .02), P(b, R + .2, .16), P(a, R + .2, .16)], [0, 1, 0]); }
  k.panel('plaster', '#e2d3b2', w, c - R, c + R, y - 1.35, y, .05); for (const e of [-1, 1]) { k.block('stone', cream, w, Math.min(c + e * R, c + e * (R + .2)), Math.max(c + e * R, c + e * (R + .2)), y - 1.35, y, .16); for (let i = 0; i < 4; i++) k.face('plaster', '#8f3529', [w.p(c + e * (R - .03), y - .05 - i * .32, .062), w.p(c + e * (R - .03), y - .35 - i * .32, .062), w.p(c + e * 1.24, y - .2 - i * .32, .062)], w.N); } k.block('stone', cream, w, c - R - .35, c + R + .35, y - 1.55, y - 1.35, .3);
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, b = (i + 1) / 28 * Math.PI * 2, A = '#c7b793'; k.face('stone', A, [P(a, 1, .24), P(b, 1, .24), P(b, 1.24, .2), P(a, 1.24, .2)], w.N); k.face('stone', A, [P(a, 1.24, .05), P(b, 1.24, .05), P(b, 1.24, .2), P(a, 1.24, .2)], [w.d[0] * Math.cos(a), Math.sin(a), w.d[1] * Math.cos(a)]); if (i % 7 === 3) k.ball('stone', '#ddcfae', ...P(a, 1.12, .24), .1, .1, .1, 8); }
  { const Y = y + 1.75, s = (u, v, e) => w.p(c + u, Y + v, e), st = '#b9ab8d', b = (u, v, e, ...r) => k.ball('stone', st, ...s(u, v, e), ...r, 12); k.block('stone', cream, w, c - .45, c + .45, Y - .38, Y - .24, .5); b(0, .16, .3, .3, .36, .3); b(0, .1, .55, .07, .1, .07); b(-.11, .22, .53, .06, .035, .06); b(.11, .22, .53, .06, .035, .06); b(0, .42, .24, .34, .16, .3); for (const e of [-1, 1]) b(e * .29, .08, .22, .1, .22, .14); b(0, -.12, .42, .2, .14, .16); k.lathe('bronze', '#b98f3a', ...(([a, , q]) => [a, q])(s(0, 0, .3)), [[.17, Y + .72], [.13, Y + .82], [.09, Y + 1], [.02, Y + 1.08]], 12); k.ball('bronze', '#8a6a2a', ...s(0, .7, .3), .04, .05, .04, 6); k.bar('metal', '#2b2d2c', s(0, 1.12, 0), s(0, 1.12, .36), .025, .025, 5); }
  const p = h.point(w.L / 2, 0, -5); chimney(k, '#8b5140', p[0], p[2], h.eave + 1, 3); return k.build(world.group), k;
}

// Piekarska 20: a quiet cream wall that belongs to the clock
export function piekarska(world, find) {
  const d = DIAL.piekarska, k = kit(world, d), o = find('piekarska', ...d.at), h = house(k, world, o, d, { col: '#dccfae', ground: '#cbbb95', trim: '#efe6d0', gap: 2.2, tile: '#8d4c39', rise: 1.3 }), { main: w, foot, eave } = h, c = h.dir > 0 ? d.s : w.L - d.s;
  for (const y of [eave - .85, eave - 1.05]) k.block('stone', '#efe6d0', w, 0, w.L, y, y + .1, .1); for (const s of [c - 3.4, c + 3.4]) if (s > .5 && s < w.L - .5) { k.bar('metal', '#2b2d2c', w.p(s, foot + 3.1, 0), w.p(s, foot + 3.25, .7), .025, .025, 5); k.ball('lamp', '#ffe2ab', ...w.p(s, foot + 2.95, .7), .14, .2, .14, 8); } // two lanterns
  k.block('stone', '#b8ab91', w, c - 1.3, c + 1.3, foot + d.up - 2.5, foot + d.up - 2.33, .16); const p = h.point(w.L * .75, 0, -4); chimney(k, TILE, p[0], p[2], eave + .4, 3.2); return k.build(world.group), k;
}

// Mariensztat 19: two floors, a red hipped roof, grey-brown plaster
export function mariensztat(world, find) {
  const d = DIAL.mariensztat, k = kit(world, d), o = find('mariensztat', ...d.at), h = house(k, world, o, d, { col: '#a99c86', ground: '#9c8e78', trim: '#ded2b8', floors: 2, first: 3.5, gap: 1.95, tile: '#96513c', rise: 1.5, bay: 2.7 }), { main: w, foot, eave } = h, c = h.dir > 0 ? d.s : w.L - d.s, s = d.size + .02;
  for (const [a, b, y0, y1] of [[c - s - .16, c - s, -s - .16, s + .16], [c + s, c + s + .16, -s - .16, s + .16], [c - s, c + s, s, s + .16], [c - s, c + s, -s - .16, -s]]) k.block('stone', '#cbbfa5', w, a, b, foot + d.up + y0, foot + d.up + y1, .09);
  for (const x of [178, 187, 195]) { const [u, v] = k.local(x, -948.2); chimney(k, '#96513c', u, v, eave + 1.6, 2.6, Math.PI / 2); } return k.build(world.group), k;
}

// The Institute for the Deaf on Three Crosses Square: two tall floors, a middle part with pilasters and the clock in its pediment
export function* instytut(world, find) {
  const d = DIAL.instytut, k = kit(world, d), o = find('instytut', ...d.at), wall = '#ece4d0', white = '#f6f1e3', tile = '#a0523c', h = house(k, world, o, { ...d, up: 40 }, { col: wall, ground: '#dfd5bd', trim: white, floors: 1, first: 4.3, FL: 4.1, bay: 3.05, shop: false, tile, rise: 1.15, row: { h: 2.35, w: 1.25, hood: white, cross: .68 } }), { main: w, foot, eave } = h; yield;
  const c = w.L / 2, H = 7.6, O = 1.05, q = (s, e) => { const p = w.p(s, 0, e); return [p[0], p[2]]; }, M = k.side(q(c - H, O), q(c + H, O)), f = foot; // the middle part stands a metre forward
  for (const [a, b] of [[q(c - H, -.2), q(c - H, O)], [q(c + H, O), q(c + H, -.2)]]) k.panel('plaster', wall, k.side(a, b), 0, O + .2, f - 3, eave);
  k.wall(M, f - 3, f + 4.2, [{ y: f + .3, h: 3.1, w: 1.6, deep: .4, arch: true, frame: '#5a4028', trim: white, skip: i => i !== 2 }, { y: f + 1.2, h: 1.9, w: 1.25, deep: .3, arch: true, frame: FR, trim: white, skip: i => i === 2 }], { mat: 'stone', col: '#dfd5bd', bay: 3.04, min: 2 });
  k.wall(M, f + 4.2, eave + .1, [{ y: f + 5, h: 2.5, w: 1.3, deep: .3, arch: true, frame: FR, trim: white, sill: white }], { mat: 'plaster', col: wall, bay: 3.04, min: 2 }); k.block('stone', white, M, 0, M.L, f + 4, f + 4.3, .16); k.block('stone', '#a79c88', M, 0, M.L, f - 3, f + .45, .1);
  for (let i = 0; i <= 5; i++) { const s = Math.max(.38, Math.min(M.L - .38, i * M.L / 5)); k.block('stone', white, M, s - .34, s + .34, f + 4.3, eave - .75, .17); k.block('stone', white, M, s - .42, s + .42, f + 4.3, f + 4.6, .25); k.block('stone', white, M, s - .44, s + .44, eave - 1.05, eave - .75, .28); } yield;
  for (const [y0, y1, e] of [[eave - .75, eave - .3, .2], [eave - .3, eave - .1, .4], [eave - .1, eave + .12, .62]]) k.block('stone', white, M, -.05, M.L + .05, y0, y1, e);
  const top = eave + 3.75, T = (s, y, e) => M.p(s, y, e); k.face('plaster', wall, [T(0, eave + .12, .02), T(M.L, eave + .12, .02), T(M.L / 2, top, .02)], M.N); // the pediment, its mouldings and the roof behind it
  for (const e of [-1, 1]) { const s = e < 0 ? -.35 : M.L + .35, up = [0, 1, 0]; for (const [y, o1] of [[0, .62], [-.28, .36]]) { k.face('stone', white, [T(s, eave + .12 + y, o1), T(M.L / 2, top + .2 + y, o1), T(M.L / 2, top + .42 + y, o1), T(s, eave + .36 + y, o1)], M.N); k.face('stone', white, [T(s, eave + .12 + y, o1), T(M.L / 2, top + .2 + y, o1), T(M.L / 2, top + .2 + y, .02), T(s, eave + .12 + y, .02)], [0, -1, 0]); } k.face('tile', tile, [T(s, eave + .36, .62), T(M.L / 2, top + .42, .62), T(M.L / 2, top + .42, -8), T(s, eave + .36, -5)], up); }
  { const y = f + d.up, C = M.L / 2; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * Math.PI, b = (i + 1) / 28 * 2 * Math.PI, P = (t, r, e) => M.p(C + Math.cos(t) * r, y + Math.sin(t) * r, e); k.face('stone', white, [P(a, .86, .14), P(b, .86, .14), P(b, 1.06, .1), P(a, 1.06, .1)], M.N); k.face('stone', white, [P(a, 1.06, .02), P(b, 1.06, .02), P(b, 1.06, .1), P(a, 1.06, .1)], [M.d[0] * Math.cos(a), Math.sin(a), M.d[1] * Math.cos(a)]); } for (const e of [-1, 1]) { k.ball('stone', white, ...M.p(C + e * 1.75, y - .45, .06), .5 * Math.abs(M.d[0]) + .1, .22, .5 * Math.abs(M.d[1]) + .1, 10); k.ball('stone', white, ...M.p(C + e * 2.6, y - .7, .06), .4 * Math.abs(M.d[0]) + .1, .15, .4 * Math.abs(M.d[1]) + .1, 10); } } // laurels on both sides
  { const p = M.p(M.L / 2, 0, 1.1); for (let i = 0; i < 3; i++) { const s = M.L / 2, a = 1.5 + (2 - i) * .35; k.block('stone', '#b7ab95', M, s - a, s + a, f - 1, f + .12 + i * .1, 1.5 - i * .4); } } // steps to the door
  for (const s of [6, 13, 33, 40]) { const p = w.p(s, 0, -4.2), A = Math.atan2(w.d[1], w.d[0]); chimney(k, tile, p[0], p[2], eave + 1.4, 2.8, A); } for (const s of [4.5, 10, 35.5, 41]) { const p = w.p(s, 0, -1.6), A = Math.atan2(w.d[1], w.d[0]); k.box('plaster', white, p[0], eave + .5, p[2], 1.1, 1.25, 1.8, A); k.box('glass', '#2b373d', p[0] + w.n[0] * .92, eave + .85, p[2] + w.n[1] * .92, .66, .7, .04, A); k.box('tile', tile, p[0], eave + 1.75, p[2], 1.4, .14, 2.1, A); }
  return k.build(world.group), k;
}
