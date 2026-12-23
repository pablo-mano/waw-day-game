// The Warsaw Rising Museum in the old tram power station: the brick front on Przyokopowa, the plastered boiler hall,
// the lookout tower with the anchor of Fighting Poland, and the Memory Wall with its bell.
import * as THREE from '../lib/three.module.min.js';
import { Kit, rect, picture } from './kit.js';

const X = -2310, Z = 588, TURN = -2.34; // u points east, v south
const BRICK = '#97614e', DARK = '#7f4e40', PALE = '#d5c9b6', GREY = '#b9b0a3', CEMENT = '#77777a', STEEL = '#3b4145', ROOF = '#7d8387', RUST = '#7a2f2c', GRANITE = '#26272b';
// the Memory Wall: from the first point to the second; the gate in it and the window with the bell are in metres from its start
const FROM = [-2293.1, 511], TO = [-2226.9, 651.1], GATE = [59.5, 63], BELL = 78, TALL = 3.5;
const LONG = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), DIR = [(TO[0] - FROM[0]) / LONG, (TO[1] - FROM[1]) / LONG];
const FRAMES = [[-2270, 573.9], [-2265.9, 583.2], [-2261.8, 592.3], [-2257.3, 601.7]]; // steel frames with photographs and ivy
const FENCE = [[-2344.4, 544.5], [-2340.7, 630.5]];
const along = t => [FROM[0] + DIR[0] * t, FROM[1] + DIR[1] * t];

export const mpwReplaced = {
  mpw: [-2311.5, 586.3, 14.2, 5], mpwHouse: [-2317.2, 520.1, 14.2, 5], mpwTickets: [-2294.2, 535.5, 4.3, 3], mpwGuard: [-2340.5, 535.7, 4.3, 3],
  ...Object.fromEntries(FRAMES.map(([x, z], i) => ['mpwFrame' + i, [x, z, 4.3, 3]])),
};
// trees of the park south of the museum and by the rose garden, which the map leaves out; placed by eye from photographs
const TREES = [[-2322, 641], [-2309, 648], [-2301, 643], [-2296, 654], [-2316, 660], [-2283, 652], [-2272, 660], [-2331, 652], [-2262, 640], [-2251, 648], [-2286, 636], [-2252, 575], [-2246, 589], [-2239, 604], [-2262, 552], [-2272, 533], [-2280, 515], [-2234, 616]];
// things to walk round that the map does not have
export function mpwBlocks(world) {
  world.pts.tree.push(...TREES.flat().map(v => v * 10));
  const strip = ([a, b], [c, d], w, h) => { const l = Math.hypot(c - a, d - b), p = -(d - b) / l * w / 2, q = (c - a) / l * w / 2; return { r: [a + p, b + q, c + p, d + q, c - p, d - q, a - p, b - q].map(v => Math.round(v * 10)), h, y: world.land((a + c) / 2, (b + d) / 2), g: -1, hide: -1 }; };
  return [strip(along(0), along(GATE[0]), .5, TALL), strip(along(GATE[1]), along(LONG), .5, TALL), strip(...FENCE, .5, 2.4)];
}

// ---- pieces of wall
const west = (k, u, s, n) => k.side([u, s], [u, n]), east = (k, u, n, s) => k.side([u, n], [u, s]), south = (k, v, e, w) => k.side([e, v], [w, v]), north = (k, v, w, e) => k.side([w, v], [e, v]);
const part = (k, w, a, b) => { const p = w.p(a, 0), q = w.p(b, 0); return k.side([p[0], p[2]], [q[0], q[2]]); };
// a wall with openings at given places: [middle, width, sill, height, more]
function pierced(k, mat, col, w, y0, y1, list) {
  let s = 0; for (const [c, wide, y, h, more] of [...list].sort((a, b) => a[0] - b[0])) { const a = c - wide * .6, b = c + wide * .6; k.panel(mat, col, w, s, a, y0, y1); k.wall(part(k, w, a, b), y0, y1, [{ y, h, w: wide, arch: true, deep: .35, frame: '#33383a', fw: .04, ...more }], { mat, col, bay: b - a, min: 0 }); s = b; }
  k.panel(mat, col, w, s, w.L, y0, y1);
}
// a blind arch: pale plaster in the brick
function blind(k, w, c, y, wide, h, col = PALE, o = .03) {
  const r = wide / 2, t = y + h - r, pts = [w.p(c - r, y, o), w.p(c + r, y, o)]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI; pts.push(w.p(c + Math.cos(a) * r, t + Math.sin(a) * r, o)); }
  k.face('plaster', col, pts, w.N);
}
function blinds(k, w, y, h, step, wide, a = 0, b = w.L) { const n = Math.max(1, Math.floor((b - a) / step)); for (let i = 0; i < n; i++) blind(k, w, a + (b - a) * (i + .5) / n, y, wide, h); }
const FRAME = { arch: true, deep: .4, frame: '#2f3436', fw: .04, trim: DARK };
// brick cornice with a row of small blind arches under it
function crown(k, w, y) { blinds(k, w, y + .25, .7, .75, .36); k.block('brick', DARK, w, 0, w.L, y, y + .16, .14); k.block('brick', BRICK, w, 0, w.L, y + 1.05, y + 1.25, .16); k.block('brick', DARK, w, 0, w.L, y + 1.25, y + 1.45, .26); }

// one bay of the towers at the ends of the street front
function towerFace(k, w) {
  const n = Math.max(1, Math.round(w.L / 4.4)), B = w.L / n, o = { mat: 'brick', col: BRICK, min: 0 };
  for (let i = 0; i < n; i++) {
    const s = part(k, w, i * B, (i + 1) * B), one = { ...o, bay: B }, two = { ...o, bay: 1.65, pad: (B - 3.3) / 2 };
    k.wall(s, -2, 3.9, [{ ...FRAME, y: 1, h: 2.4, w: 1.5 }], one); k.panel('brick', BRICK, s, 0, B, 3.9, 5.4); blinds(k, s, 4.05, 1.15, .82, .5, B / 2 - 1.7, B / 2 + 1.7);
    k.wall(s, 5.4, 8.1, [{ ...FRAME, y: 5.6, h: 2.1, w: 1.05 }], two); k.panel('brick', BRICK, s, 0, B, 8.1, 9.3); blinds(k, s, 8.3, .85, .9, .45, B / 2 - .95, B / 2 + .95);
    k.wall(s, 9.3, 12.3, [{ ...FRAME, y: 9.5, h: 2.4, w: 1.45, sill: DARK }], one); k.panel('brick', BRICK, s, 0, B, 12.3, 15.4); blinds(k, s, 12.7, .8, .85, .48, .7, B - .7);
  }
  k.block('stone', '#9b9186', w, 0, w.L, -2, .5, .12); crown(k, w, 13.95); k.panel('plaster', PALE, w, 0, w.L, 15.4, 17.3); k.block('metal', STEEL, w, 0, w.L, 17.3, 17.42, .12);
}
function endTower(k, u0, v0, u1, v1, coat) {
  const r = rect(u0, v0, u1, v1); r.forEach((a, i) => towerFace(k, k.side(a, r[(i + 1) % 4]))); k.cap('metal', ROOF, r, 17.36);
  if (!coat) return; // the shield with the mermaid and the winged wheel of the city trams, on the street side
  const w = west(k, u0, v1, v0), m = w.L / 2, P = (s, y, o) => w.p(m + s, y, o); k.face('bronze', '#4b4a47', [P(-.55, 11.9, .16), P(.55, 11.9, .16), P(.55, 10.9, .16), P(0, 10.3, .16), P(-.55, 10.9, .16)], w.N); k.block('bronze', '#4b4a47', w, m - .45, m + .45, 12, 12.35, .18);
  for (const s of [-1, 1]) k.face('bronze', '#4b4a47', [P(0, 9.75, .14), P(s * 1.5, 10.35, .14), P(s * 1.25, 9.85, .14), P(0, 9.35, .14)], w.N);
}
// the big arched windows of the machine hall
function hallBay(k, w, y, slits, top) {
  k.wall(w, y, y + 3.75, [{ ...FRAME, y: y + .15, h: 3.45, w: 2.9, cross: .55 }], { mat: 'brick', col: BRICK, bay: w.L, min: 0 }); k.panel('brick', BRICK, w, 0, w.L, y + 3.75, top); blinds(k, w, y + 3.95, slits, .72, .42, .5, w.L - .5);
}
function lowBay(k, w, top) {
  k.wall(w, -2, 3.2, [{ ...FRAME, y: .9, h: 1.95, w: 1.05 }], { mat: 'brick', col: BRICK, bay: 1.75, pad: Math.max(0, (w.L - 3.5) / 2), min: 0 }); k.panel('brick', BRICK, w, 0, w.L, 3.2, top); blinds(k, w, 3.3, 1.05, .66, .36, .6, w.L - .6);
}

function streetWing(k) {
  const U = -29.8, IN = -24.4, E = -11.3;
  endTower(k, U, -38.4, -23.5, -29.5, true); endTower(k, U, 26.5, -20.8, 35.5, false);
  // seven tall bays
  const w = west(k, U, 12.5, -24.5), B = w.L / 7; k.block('stone', '#9b9186', w, 0, w.L, -2, .5, .1);
  for (let i = 0; i < 7; i++) { const s = part(k, w, i * B, (i + 1) * B); lowBay(k, s, 4.5); k.wall(s, 4.5, 6.4, [{ ...FRAME, y: 4.7, h: 1.4, w: .95 }], { mat: 'brick', col: BRICK, bay: 1.75, pad: (B - 3.5) / 2, min: 0 }); hallBay(k, s, 6.4, 1.05, 11.7); }
  for (let i = 0; i <= 7; i++) k.block('brick', DARK, w, Math.max(0, i * B - .32), Math.min(w.L, i * B + .32), -2, 9.2, .16);
  k.block('brick', DARK, w, 0, w.L, 11.5, 11.8, .2); k.panel('plaster', PALE, w, 0, w.L, 11.8, 13.2, 0);
  for (const s of [B * 2, B * 5]) k.bar('metal', STEEL, w.p(s, 0, .28), w.p(s, 11.8, .28), .08);
  // beside each tower the front steps back above the ground floor
  for (const [s, n] of [[-24.5, -29.5], [26.5, 12.5]]) {
    const lo = west(k, U, s, n), up = west(k, IN, s, n), m = Math.round(lo.L / 4.8), b = lo.L / m;
    for (let i = 0; i < m; i++) { lowBay(k, part(k, lo, i * b, (i + 1) * b), 5.2); const q = part(k, up, i * b, (i + 1) * b); k.panel('brick', BRICK, q, 0, b, 5, 6.4); hallBay(k, q, 6.4, 1.6, 12); }
    k.block('brick', DARK, lo, 0, lo.L, 5, 5.25, .15); k.cap('plaster', '#8d8780', rect(U, n, IN, s), 5.05); crown(k, up, 11.75);
    for (let i = 0; i <= m; i++) k.block('brick', DARK, lo, Math.max(0, i * b - .3), Math.min(lo.L, i * b + .3), -2, 5.7, .15);
  }
  for (const q of [south(k, 12.5, IN, U), north(k, -24.5, U, IN)]) { k.panel('brick', BRICK, q, 0, q.L, 5, 13.2); blind(k, q, q.L / 2, 6.2, 3.1, 3.1, '#bdb9b2'); blinds(k, q, 9.7, 1.9, .82, .5, .9, q.L - .9); crown(k, q, 11.75); }
  // roof with a band of skylights along the ridge
  k.gable('metal', ROOF, [-20.55, -24.5], [-20.55, 12.5], 9.25, 13.1, 15.4, 'plaster', GREY, .15); k.gable('metal', ROOF, [-17.85, -29.5], [-17.85, -24.5], 6.55, 13.1, 14.8, 'plaster', GREY, .1); k.gable('metal', ROOF, [-17.85, 12.5], [-17.85, 26.5], 6.55, 13.1, 14.8, 'plaster', GREY, .1);
  k.box('glass', '#8b979b', -20.55, 15.1, -6, 2.4, .5, 34); k.box('metal', '#c9cccb', -20.55, 15.6, -6, 2.7, .1, 34.3);
  // plastered backs, seen from the park and over the lower roofs
  const e = east(k, E, 5.4, 26.5); pierced(k, 'plaster', GREY, e, -2, 13.2, [4, 11, 18].map(c => [c, 2, 4.4, 3.6])); k.panel('plaster', GREY, east(k, E, -31, 5.4), 0, 36.4, 8, 13.2);
  k.wall(north(k, -29.5, -23.5, E), 8, 13.2, [], { mat: 'plaster', col: GREY, bay: 3 });
  // four floors behind the south tower and beside the north one
  const rows = [1, 4.6, 8.2, 11.6].map(y => ({ y, h: 1.7, w: 1.25, deep: .2, frame: '#3a3f42', sill: PALE }));
  k.facade(rect(-20.8, 26.5, E, 35.5), -2, 14.9, rows, { mat: 'plaster', col: GREY, bay: 3.1, not: v => v.n[0] < -.9 }); k.cap('metal', ROOF, rect(-20.8, 26.5, E, 35.5), 14.9);
  k.facade(rect(-23.5, -38, -17.5, -29.5), -2, 14.4, rows, { mat: 'plaster', col: GREY, bay: 2.9, not: v => v.n[0] < -.9 }); k.cap('metal', ROOF, rect(-23.5, -38, -17.5, -29.5), 14.4);
}

// a gable end behind a steel grid, as the two halls have towards the Memory Wall
function gridGable(k, u, v0, v1, eaves, ridge) {
  const m = (v0 + v1) / 2, top = v => eaves + (ridge - eaves) * (1 - Math.abs(v - m) / ((v1 - v0) / 2)); k.face('plaster', GREY, [[u, -2, v0], [u, eaves, v0], [u, ridge, m], [u, eaves, v1], [u, -2, v1]], [1, 0, 0]);
  const n = 7, g = u + .28; for (let i = 0; i <= n; i++) { const v = v0 + .15 + (v1 - v0 - .3) * i / n; k.box('metal', RUST, g, .2, v, .09, top(v) - .3, .09); }
  for (let y = .5; y < ridge - .4; y += 2.05) { const h = y < eaves - .2 ? (v1 - v0) / 2 : (v1 - v0) / 2 * (1 - (y - eaves) / (ridge - eaves)); if (h > .6) k.box('metal', RUST, g, y, m, .09, .09, h * 2 - .3); }
  for (const s of [-1, 1]) k.bar('metal', RUST, [g, top(m) - .12, m], [g, eaves - .12, m + s * (v1 - v0) / 2], .06);
}
function boilerHall(k) {
  const E = 27.95, W = -11.3;
  // south front, west part: three tall arches between piers
  const a = south(k, 5.4, 7, W), at = u => 7 - u; pierced(k, 'plaster', GREY, a, -2, 10.4, [[at(3.3), 2.1, 3.4, 4.6], [at(-2), 2.1, 3.4, 4.6], [at(-7.6), 1.5, 3.6, 3.8]]); blind(k, a, at(-7.6), 3.6, 1.5, 3.8, '#a9a196', -.3);
  for (const u of [6.6, .7, -4.7, -10.9]) { k.block('plaster', PALE, a, at(u) - .4, at(u) + .4, -2, 11.2, .3); k.block('plaster', GREY, a, at(u) - .5, at(u) + .5, 11.2, 11.4, .38); } k.block('plaster', PALE, a, at(-2) - 1.7, at(-2) + 1.7, 10.4, 11.9, .05, -.5); k.block('plaster', PALE, a, 0, a.L, 9.6, 9.8, .1);
  // the lower link
  const b = south(k, 5.4, 13.3, 7); pierced(k, 'plaster', GREY, b, 3.4, 9.8, [[2.5, .75, 5.5, 1.7], [4, .75, 5.5, 1.7]]); k.panel('plaster', GREY, b, 0, b.L, -2, 3.4); blind(k, b, 3.2, .1, 2, 2.9, '#a9a196'); k.block('plaster', PALE, b, 0, b.L, 9.6, 9.85, .12);
  // the block under the tower, with the way in from the park
  const c = south(k, 6.65, E, 13.3), D = u => E - u; pierced(k, 'plaster', GREY, c, 3.45, 13.5, [...[15.2, 17.5, 19.8].map(u => [D(u), 1.25, 3.6, 4]), ...[22.2, 23.5, 24.8, 26.1].map(u => [D(u), .7, 5.9, 1.75])]);
  pierced(k, 'plaster', GREY, c, -2, 3.45, [[D(24.4), 3, 0, 3.1, { arch: false, deep: .8, frame: STEEL, reveal: STEEL }]]);
  for (const s of [.45, c.L - .45]) k.block('plaster', PALE, c, s - .45, s + .45, -2, 13.9, .18); k.block('plaster', PALE, c, 0, c.L, 13.3, 13.55, .16); k.block('plaster', PALE, c, 0, c.L, 11.3, 11.45, .1);
  k.panel('plaster', GREY, west(k, 13.3, 6.65, -2), 0, 8.65, 0, 13.5); k.panel('plaster', GREY, east(k, E, 6.1, 6.65), 0, .55, -2, 10); k.walls('plaster', GREY, rect(13.3, 6.2, E, 6.65), 10, 13.5); k.cap('plaster', PALE, rect(13.3, 6.2, E, 6.65), 13.55);
  // two halls side by side, their gables to the east
  gridGable(k, E, -10.5, 6.2, 11.4, 13.7); gridGable(k, E - .6, -32.6, -16.5, 11.2, 13.5);
  k.gable('metal', ROOF, [13.3, -2.15], [E, -2.15], 8.3, 11.4, 13.7, 'plaster', GREY, .05); k.gable('metal', ROOF, [W, -2.6], [13.3, -2.6], 7.9, 9.7, 12, 'plaster', GREY, .05); k.gable('metal', ROOF, [W, -24.55], [E - .6, -24.55], 8.05, 11.2, 13.5, 'plaster', GREY, .05);
  k.cap('metal', '#6f7478', rect(W, -16.5, 26.8, -10.5), 10.6); k.panel('plaster', GREY, east(k, 26.8, -16.5, -10.5), 0, 6, -2, 10.6); k.panel('plaster', GREY, south(k, -16.5, E - .6, W), 0, 38, 0, 11.2); k.panel('plaster', GREY, north(k, -10.5, W, E), 0, 39, 0, 11.4);
  for (const u of [-6, 2]) k.box('glass', '#8b979b', u, 11.7, -2.6, 5, .45, 1.6); for (const u of [-5, 4, 13]) k.box('metal', '#a9adad', u, 13.3, -24.55, 1.2, .9, 1.2);
  // the courtyard side: brick to the east
  const f = north(k, -32.8, 7.3, E - .05); k.panel('brick', BRICK, f, 0, f.L, 7.8, 13.2); pierced(k, 'brick', BRICK, part(k, f, 15.4, f.L), 4.4, 7.8, [1.1, 2.6, 4.1].map(q => [q, 1, 5, 1.9, FRAME])); k.panel('brick', BRICK, f, 15.4, f.L, -2, 4.4); k.panel('metal', '#3c4144', f, 16.2, 19.6, 0, 3.9, .05);
  for (const q of [1, 6.1, 11.2, 15.9]) blinds(k, f, 8.9, 2.4, .98, .62, q, q + 4.2); crown(k, f, 11.8); for (const q of [.35, f.L - .35]) k.block('brick', DARK, f, q - .35, q + .35, 7.8, 13.8, .2); k.block('brick', DARK, f, 0, f.L, 7.8, 8.05, .15);
  const an = rect(7.3, -39.2, 22.7, -32.8); for (const [w, n] of [[north(k, -39.2, 7.3, 22.7), 4], [east(k, 22.7, -39.2, -32.8), 1], [west(k, 7.3, -32.8, -39.2), 1]]) {
    k.wall(w, -2, 4, [{ ...FRAME, y: .7, h: 2.9, w: 2.4 }], { mat: 'brick', col: BRICK, bay: w.L / n, min: 0 }); k.panel('brick', BRICK, w, 0, w.L, 4, 8.4); blinds(k, w, 4.3, 2.4, 1.02, .68, .3, w.L - .3); k.block('brick', DARK, w, 0, w.L, 4, 4.14, .1); crown(k, w, 7);
  } k.cap('metal', ROOF, an, 8.4);
  // ... and two plastered floors to the west, where visitors go in
  const g = north(k, -37.7, -17.5, 7.3), n = 7, B = g.L / n; for (let i = 0; i < n; i++) {
    const s = part(k, g, i * B, (i + 1) * B), way = i === n - 1, door = i < n - 2; k.wall(s, -2, 4.3, [door ? { y: .1, h: 2.3, w: 1.3, deep: .3, reveal: STEEL, frame: STEEL, thin: true } : { ...FRAME, y: way ? .3 : .9, h: way ? 3.2 : 2.6, w: 1.9, trim: PALE }], { mat: 'plaster', col: GREY, bay: B, min: 0 });
    k.wall(s, 4.3, 8.3, [{ ...FRAME, y: 5, h: 2, w: 1.25, trim: PALE, sill: PALE }], { mat: 'plaster', col: GREY, bay: B, min: 0 });
    if (door) { blind(k, s, B / 2, 2.75, .8, .8, '#4a4d4e', .04); for (let q = 0; q < 8; q++) { const A = z => { const t = z / 8 * Math.PI; return [B / 2 - Math.cos(t) * 1.45, 2.3 + Math.sin(t) * 1.45]; }, [x0, y0] = A(q), [x1, y1] = A(q + 1); k.bar('plaster', PALE, s.p(x0, y0, .03), s.p(x1, y1, .03), .1, .1, 4); } }
  }
  k.block('metal', STEEL, g, 0, g.L, 8.2, 8.4, .25); k.face('metal', '#5d6266', [[-17.5, 8.4, -37.9], [7.3, 8.4, -37.9], [7.3, 9.8, -32.6], [-17.5, 9.8, -32.6]], [0, 1, 0]); k.panel('plaster', GREY, north(k, -32.6, -17.5, 7.3), 0, 24.8, 8.3, 13);
  // the glazed way down to the basement, on the park side
  const lo = [-11, .1, 8.6], hi = [-3.2, 3.7, 8.6]; k.face('glass', '#7f8c90', [lo, hi, [-3.2, 3.7, 5.5], [-11, .1, 5.5]], [0, 1, 0]); k.face('glass', '#7f8c90', [[-11, 0, 8.6], [-3.2, 0, 8.6], hi], [0, 0, 1]); k.face('metal', STEEL, [[-3.2, 0, 8.6], [-3.2, 0, 5.5], [-3.2, 3.7, 5.5], hi], [1, 0, 0]);
  for (let i = 0; i <= 6; i++) { const u = -11 + i * 1.3, y = .1 + i * .6; k.bar('metal', STEEL, [u, 0, 8.62], [u, y, 8.62], .05); k.bar('metal', STEEL, [u, y, 8.62], [u, y, 5.5], .05); } k.bar('metal', STEEL, lo, hi, .07);
}

// the anchor of Fighting Poland: a P standing on a W
const anchor = () => picture(440, 512, (g, w, h) => {
  g.scale(w / 137, w / 137); g.translate(-862, -289); g.lineWidth = 25; g.strokeStyle = g.fillStyle = '#d6d6d1'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(932, 290); g.lineTo(930, 428); g.stroke(); g.beginPath(); g.moveTo(921, 302); g.lineTo(952, 302); g.bezierCurveTo(989, 302, 989, 354, 952, 354); g.lineTo(932, 354); g.stroke();
  g.beginPath(); g.moveTo(921, 338); g.lineTo(897, 366); g.lineTo(925, 366); g.fill();
  g.beginPath(); g.moveTo(875, 384); g.bezierCurveTo(873, 418, 884, 433, 902, 433); g.bezierCurveTo(918, 433, 929, 424, 930, 410); g.bezierCurveTo(931, 424, 942, 433, 958, 433); g.bezierCurveTo(976, 433, 987, 416, 984, 376); g.stroke();
});
// a wartime photograph as seen from afar: a soldier with an armband in front of ruins. Drawn, not a copy of a real one
const banner = seed => picture(256, 512, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#8b8a88'); f.addColorStop(.45, '#6d6c6e'); f.addColorStop(1, '#333336'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const r = i => Math.abs(Math.sin(i * 91.7 + seed * 13) * 1e3) % 1, shape = (col, p) => { g.fillStyle = col; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  g.filter = 'blur(3px)'; for (let i = 0; i < 9; i++) { const x = i * 32 - 10, y = 130 + r(i) * 130; shape(`rgba(38,38,42,${.35 + r(i + 20) * .3})`, [[x, h], [x, y], [x + 12, y - 26 * r(i + 40)], [x + 26, y + 18], [x + 40, y + 60 * r(i + 60)], [x + 40, h]]); }
  g.filter = 'blur(1.5px)'; g.translate(w / 2 + (seed % 3 - 1) * 16, 26); if (seed % 2) g.scale(-1, 1);
  shape('#1f1f23', [[-20, 150], [22, 150], [58, 170], [70, 235], [64, 318], [48, 322], [46, 250], [44, 320], [52, 490], [6, 490], [0, 370], [-8, 490], [-52, 490], [-42, 320], [-44, 250], [-50, 318], [-66, 312], [-68, 232], [-56, 170]]); // coat, arms, legs
  shape('#8f8c87', [[-11, 128], [12, 128], [14, 152], [0, 164], [-13, 152]]); g.fillStyle = '#b9b5ae'; g.beginPath(); g.ellipse(0, 108, 21, 29, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(40,40,44,.5)'; g.beginPath(); g.ellipse(11, 112, 11, 25, .1, 0, 7); g.fill(); g.fillStyle = '#3a393b'; g.fillRect(-13, 101, 9, 4); g.fillRect(3, 101, 9, 4); g.fillRect(-6, 123, 11, 3);
  shape('#19191c', [[-25, 96], [-28, 80], [-14, 66], [16, 66], [29, 80], [25, 95], [0, 90]]); shape('#d8d5ce', [[-68, 222], [-45, 226], [-45, 236], [-67, 233]]); shape('#77736f', [[-67, 233], [-45, 236], [-45, 246], [-67, 243]]); // cap, armband
  g.fillStyle = '#4b4946'; g.fillRect(-44, 262, 89, 10); shape('#4b4946', [[34, 160], [42, 164], [-34, 268], [-42, 264]]); shape('#101012', [[52, 120], [58, 120], [66, 350], [58, 350]]); g.fillStyle = '#a5a19a'; g.beginPath(); g.ellipse(-58, 322, 9, 11, 0, 0, 7); g.fill();
});

function lookout(k) {
  const U0 = 14.2, U1 = 21.9, V0 = -2.4, V1 = 5.2, DECK = 25.3; // the steel frame with the stairs and the lift
  for (const u of [U0, 18, U1]) for (const v of [V0, V1]) k.box('metal', STEEL, u, 9, v, .32, 20, .32);
  k.box('metal', '#2b3033', 19.6, 9, 2.6, 3.4, 19.8, 3.6); for (let y = 12.2; y < DECK - 1; y += 2.6) { k.box('metal', STEEL, (U0 + U1) / 2, y, V0, U1 - U0, .22, .22); k.box('metal', STEEL, U0, y, (V0 + V1) / 2, .22, .22, V1 - V0); k.box('metal', '#565c60', 18, y, -.9, 7.4, .1, 2.6); k.face('metal', '#565c60', [[15.4, y, .6], [15.4, y + 2.6, 4.6], [16.8, y + 2.6, 4.6], [16.8, y, .6]], [0, 1, 0]); }
  k.sign(banner(1), (U0 + U1) / 2, 18, V1 + .2, U1 - U0 - .1, 13.6, [0, 1]); k.sign(banner(2), U0 - .2, 18, (V0 + V1) / 2, V1 - V0 - .1, 13.6, [-1, 0]);
  k.face('metal', '#3a3d40', [[U0, 11.2, V1 + .1], [U1, 11.2, V1 + .1], [U1, 24.8, V1 + .1], [U0, 24.8, V1 + .1]], [0, 0, 1]); k.face('metal', '#3a3d40', [[U0 - .1, 11.2, V0], [U0 - .1, 11.2, V1], [U0 - .1, 24.8, V1], [U0 - .1, 24.8, V0]], [-1, 0, 0]);
  // the concrete slab with the anchor
  const S = [[5.7, 11], [5.5, 26.5], [-3.2, 26], [-2.9, 18.8], [1.6, 11]], a = 21.95, b = 23; k.face('plaster', CEMENT, S.map(([v, y]) => [b, y, v]), [1, 0, 0]); k.face('plaster', CEMENT, S.map(([v, y]) => [a, y, v]), [-1, 0, 0]);
  S.forEach(([v, y], i) => { const [q, z] = S[(i + 1) % S.length]; k.face('plaster', CEMENT, [[a, y, v], [b, y, v], [b, z, q], [a, z, q]], [0, (v + q) / 2 > 1.5 && i !== 1 ? 0 : i === 1 ? 1 : -.5, i === 0 ? 1 : i === 1 ? 0 : -1]); });
  k.sign(anchor(), b + .03, 22.6, 1.4, 4.5, 4.5 * 512 / 440, [1, 0], .12);
  // the deck runs out to the west and north
  const d = rect(10.8, -6.6, 21.8, V1 + .1); k.prism('metal', '#4a5054', d, DECK, DECK + .35); k.cap('metal', '#33383b', d, DECK, -1); for (let u = 11.6; u < 21.8; u += 1.7) k.box('metal', STEEL, u, DECK - .3, -.7, .16, .3, 11.4); for (const v of [-6.5, -2.4]) k.box('metal', STEEL, 16.3, DECK - .45, v, 11, .45, .2);
  const F = DECK + .35, rail = (p, q) => { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.3); for (let i = 0; i <= n; i++) { const u = p[0] + (q[0] - p[0]) * i / n, v = p[1] + (q[1] - p[1]) * i / n; k.box('metal', STEEL, u, F, v, .07, 1.25, .07); } for (const y of [.15, .45, .75, 1.2]) k.bar('metal', STEEL, [p[0], F + y, p[1]], [q[0], F + y, q[1]], y > 1 ? .05 : .02, undefined, 4); };
  rail([U0, V1], [10.85, V1]); rail([10.85, V1], [10.85, -6.55]); rail([10.85, -6.55], [21.75, -6.55]); rail([21.75, -6.55], [21.75, -3.2]);
  // the cage on top
  for (const u of [U0, 16.1, 18, 20, U1 + .6]) for (const v of [V0, V1]) k.box('metal', STEEL, u, F, v, .2, 3.3, .2); for (const u of [U0, U1 + .6]) for (const v of [.2, 2.7]) k.box('metal', STEEL, u, F, v, .2, 3.3, .2);
  for (const y of [F + 1.6, F + 3.2]) { for (const v of [V0, V1]) k.box('metal', STEEL, 18.35, y, v, 8.4, .16, .16); for (const u of [U0, U1 + .6]) k.box('metal', STEEL, u, y, 1.4, .16, .16, 7.7); } k.box('metal', '#4a5054', 19.4, F + 3.3, 1.8, 6, .3, 6); k.box('glass', '#59666b', 19.6, F, 2.4, 4, 3.2, 4.4);
  // the flag
  const m = [17.2, -3.4]; k.bar('metal', '#c8caca', [m[0], F, m[1]], [m[0], 34, m[1]], .07, .04, 6);
  const P = (i, y) => [m[0] - i * .5, y - i * .05, m[1] + Math.sin(i * 1.1) * .16]; for (let i = 0; i < 6; i++) for (const [col, y] of [['#eeece7', 33], ['#c2202f', 32.1]]) for (const s of [1, -1]) k.face('plaster', col, [P(i, y), P(i + 1, y), P(i + 1, y + .9), P(i, y + .9)], [0, 0, s]);
}

// ---- the Memory Wall: black granite with names towards the park, bare concrete towards the rose garden
const names = () => { const t = picture(2048, 512, (g, w, h) => { // lines of lettering too small to read; not the real names
  for (let c = 0; c < 16; c++) for (let l = 0; l < 42; l++) { let x = c * 128 + 14; const r = i => Math.abs(Math.sin(c * 12.9 + l * 78.2 + i * 37.7) * 4e4) % 1; g.fillStyle = `rgba(190,190,186,${.28 + r(9) * .2})`; for (let i = 0; i < 3; i++) { const n = 12 + r(i) * 26; g.fillRect(x, 6 + l * 12, n, 5); x += n + 6; } }
}); t.wrapS = THREE.RepeatWrapping; return t; };
function memoryWall(k, world) {
  const y = t => world.land(...along(t)) - k.at[1], L = t => k.local(...along(t)), n = Math.round(LONG / 1.6), step = LONG / n, pos = [], uv = [], idx = [];
  const e = [DIR[1], -DIR[0]], c = Math.cos(k.t), s = Math.sin(k.t), E = [e[0] * c + e[1] * s, -e[0] * s + e[1] * c], at = (t, o, h) => { const [u, v] = L(t); return [u + E[0] * o, h, v + E[1] * o]; }; // o: towards the rose garden
  const slab = (t0, t1, lo, hi, joint = true) => { // lo and hi: heights over the ground
    const a = y(t0), b = y(t1), q = (mat, col, o, to, g = 0) => k.face(mat, col, [at(t0 + g, o, a + lo), at(t1 - g, o, b + lo), at(t1 - g, o, b + hi), at(t0 + g, o, a + hi)], to);
    q('metal', GRANITE, -.25, [-E[0], 0, -E[1]], joint ? .012 : 0); q('plaster', '#a5a39d', .2, [E[0], 0, E[1]]); q('metal', '#0f1012', -.23, [-E[0], 0, -E[1]]);
    for (const [h, up] of [[hi, 1], [lo, -1]]) k.face('plaster', '#8f8d88', [at(t0, -.25, a + h), at(t1, -.25, b + h), at(t1, .2, b + h), at(t0, .2, a + h)], [0, up, 0]);
  };
  const end = (t, d, lo, hi) => k.face('plaster', '#8f8d88', [at(t, -.25, y(t) + lo), at(t, .2, y(t) + lo), at(t, .2, y(t) + hi), at(t, -.25, y(t) + hi)], [DIR[0] * c * d + DIR[1] * s * d, 0, -DIR[0] * s * d + DIR[1] * c * d]);
  const B0 = BELL - .85, B1 = BELL + .85, run = (t0, t1) => { const m = Math.max(1, Math.round((t1 - t0) / step)); for (let i = 0; i < m; i++) slab(t0 + (t1 - t0) * i / m, t0 + (t1 - t0) * (i + 1) / m, -.8, TALL); };
  run(0, GATE[0]); run(GATE[1], B0); run(B1, LONG); end(0, -1, -.8, TALL); end(GATE[0], 1, -.8, TALL); end(GATE[1], -1, -.8, TALL); end(LONG, 1, -.8, TALL);
  slab(B0, B1, -.8, 1.25, false); slab(B0, B1, 2.95, TALL, false); end(B0, 1, 1.25, 2.95); end(B1, -1, 1.25, 2.95);
  // names, two bands of them on every slab but those by the bell
  for (const [t0, t1] of [[1, GATE[0] - 1], [GATE[1] + 1, B0 - 1.5], [B1 + 1.5, LONG - 1]]) { const m = Math.ceil((t1 - t0) / 6); for (let i = 0; i < m; i++) { const a = t0 + (t1 - t0) * i / m, b = t0 + (t1 - t0) * (i + 1) / m, v = pos.length / 3; for (const [t, h] of [[a, .55], [b, .55], [b, 3], [a, 3]]) { pos.push(...at(t, -.275, y(t) + h)); uv.push(-t / 9.6, h < 1 ? 0 : 1); } idx.push(v, v + 1, v + 2, v, v + 2, v + 3); } }
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: names(), transparent: true, depthWrite: false, roughness: .6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); mesh.receiveShadow = true; k.extra.push(mesh);
  // the bell "Monter"
  const [u, v] = L(BELL), g = y(BELL); k.bar('metal', '#24262a', at(BELL - .85, 0, g + 2.72), at(BELL + .85, 0, g + 2.72), .06); k.lathe('bronze', '#80745f', u, v, [[.5, g + 1.55], [.47, g + 1.62], [.36, g + 1.9], [.3, g + 2.25], [.24, g + 2.45], [.05, g + 2.52], [.05, g + 2.7]], 18); k.ball('bronze', '#2c2a26', u, g + 1.52, v, .09, .12, .09, 8);
}
function frames(k, world) { // steel frames as tall as a house, with a photograph and ivy
  FRAMES.forEach(([x, z], i) => { const [u, v] = k.local(x, z), g = world.land(x, z) - k.at[1], H = 7.6, a = 1.45, b = 2.1; for (const p of [-1, 1]) for (const q of [-1, 0, 1]) k.box('metal', STEEL, u + p * a, g - .5, v + q * b, .12, H + .5, .12);
    for (let y = .1; y <= H; y += H / 4 - .03) { for (const p of [-1, 1]) k.box('metal', STEEL, u + p * a, g + y, v, .1, .1, b * 2); for (const q of [-1, 1]) k.box('metal', STEEL, u, g + y, v + q * b, a * 2, .1, .1); }
    k.sign(banner(i + 3), u, g + 5, v + b + .1, a * 2 - .1, 4.6, [0, 1]); k.face('metal', '#3a3d40', [[u - a, g + 2.7, v + b + .05], [u + a, g + 2.7, v + b + .05], [u + a, g + 7.3, v + b + .05], [u - a, g + 7.3, v + b + .05]], [0, 0, -1]);
    for (let j = 0; j < 620; j++) { // leaves
      const r = q => Math.abs(Math.sin((i * 700 + j) * 12.99 + q * 78.2) * 4e4) % 1, p = r(1) < .5 ? -1 : 1, h = r(2) * Math.sqrt(r(5)) * (i ? 7.5 : 5), c = [u + p * (a + (r(6) - .4) * .3), g + h, v + (r(3) - .5) * (b * 2 + .3)], t = r(4) * 6.3, z = .2 + r(7) * .16, tip = (r(8) - .5) * .3;
      const Q = [[0, 1], [.8, .1], [0, -1], [-.8, .1]].map(([m, n]) => [c[0] + p * n * tip, c[1] + (n * Math.cos(t) + m * Math.sin(t)) * z, c[2] + (m * Math.cos(t) - n * Math.sin(t)) * z]), col = ['#5a7340', '#6b8349', '#4c6334', '#78904f'][j % 4]; k.face('plaster', col, Q, [1, 0, 0]); k.face('plaster', col, Q, [-1, 0, 0]);
    } });
}
function fence(k, world) { // brick piers and iron bars along Przyokopowa
  const [a, b] = FENCE.map(p => k.local(...p)), w = k.side(b, a), n = 28, B = w.L / n; // seen from the street
  const y = s => { const t = 1 - s / w.L; return world.land(FENCE[0][0] + (FENCE[1][0] - FENCE[0][0]) * t, FENCE[0][1] + (FENCE[1][1] - FENCE[0][1]) * t) - k.at[1]; };
  for (let i = 0; i <= n; i++) {
    const s = i * B, g = y(s), big = i % 4 === 0, h = big ? 2.9 : 2.3, [u, , v] = w.p(s, 0), z = big ? .75 : .5; k.box('brick', BRICK, u, g - 1, v, z, h + 1, z); k.box('brick', DARK, u, g + h, v, z + .16, .12, z + .16); k.lathe('brick', DARK, u, v, [[z * .8, g + h + .12], [.04, g + h + .5]], 4, Math.PI / 4); if (big) blind(k, k.side([u - z / 2 - .01, v + .2], [u - z / 2 - .01, v - .2]), .2, g + .3, .22, 2.1);
    if (i === n) break; const m = s + B / 2, gm = y(m), [p, , q] = w.p(m, 0); k.box('brick', BRICK, p, gm - 1, q, .3, 2.2, B - z); k.box('stone', '#b9b2a6', p, gm + 1.2, q, .38, .08, B - z); for (let j = 1; j < 11; j++) { const [c, , d] = w.p(s + B * j / 11, 0); k.bar('metal', '#26292b', [c, gm + 1.25, d], [c, gm + 2.15, d], .018, .018, 3); } k.box('metal', '#26292b', p, gm + 1.95, q, .04, .04, B - z);
  }
}
// ---- the brick houses of the courtyard
function house(k, u0, v0, u1, v1, y, eaves, ridge, doorWest) { // ridge along u
  const m = (v0 + v1) / 2, r = rect(u0, v0, u1, v1); r.forEach((a, i) => { const w = k.side(a, r[(i + 1) % 4]); k.wall(w, y - 1, y + eaves, [{ ...FRAME, y: y + .7, h: 1.8, w: .95 }], { mat: 'brick', col: BRICK, bay: 2.2, min: 1.2 }); k.block('brick', DARK, w, 0, w.L, y + eaves - .25, y + eaves, .1); });
  k.gable('metal', '#4d565b', [u0, m], [u1, m], (v1 - v0) / 2, y + eaves, y + ridge, 'brick', BRICK, .3);
  if (doorWest) { const w = west(k, u0, v1, v0); k.block('metal', '#2b3033', w, w.L / 2 - .75, w.L / 2 + .75, y, y + 2.5, .06); for (const s of [-.55, 0, .55]) blind(k, w, w.L / 2 + s, y + 2.75, .45, s ? .9 : 1.2, PALE, .12); }
}
function courtyard(k, world) {
  const at = (x, z) => [...k.local(x, z), world.land(x, z) - k.at[1]]; let [u, v, y] = at(-2294.3, 537.6);
  if (world.buildings.some(o => o.hide === 'mpwTickets')) { house(k, u - 3.6, v - 3.6, u + 3.6, v + 3.6, y, 3.2, 5, true); const r = rect(u - .4, v - 8, u + 3.4, v - 3.6); k.facade(r, y - 1, y + 3.1, [{ ...FRAME, arch: false, y: y + .7, h: 1.8, w: 1 }], { mat: 'brick', col: BRICK, bay: 2.1 }); k.cap('metal', '#4d565b', r, y + 3.1); }
  if (world.buildings.some(o => o.hide === 'mpwGuard')) { [u, v, y] = at(-2340.5, 535.7); house(k, u - .6, v - 2.9, u + 4.7, v + 2.9, y, 3.1, 5); house(k, u - 4.7, v - 2.9, u - .6, v - .1, y, 3, 4.4); }
  const o = world.buildings.find(o => o.hide === 'mpwHouse'); if (!o) return; const g = o.y - k.at[1], ring = k.ring(o), rows = [1, 4.2, 7.4, 10.4].map(q => ({ y: g + q, h: 1.8, w: 1.15, deep: .25, frame: '#e2ddd2', sill: DARK }));
  k.facade(ring, g - 2, g + 13, rows, { mat: 'brick', col: BRICK, spandrel: PALE, bay: 2.7 }); k.cornice('brick', DARK, ring, [[.2, g + 12.8, g + 13.1]]);
  const main = [[-2304.7, 523.9], [-2308.1, 510.7], [-2329.7, 516.5], [-2326.3, 529.5]].map(p => k.local(...p)), mid = (p, q, t = .5) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], A = mid(main[0], main[1]), B = mid(main[3], main[2]); // a hipped roof
  const R = [mid(A, B, .22), mid(A, B, .78)], T = p => [p[0], g + 16.6, p[1]], F = p => [p[0], g + 13.05, p[1]], c = mid(A, B); for (const f of [[F(main[0]), F(main[1]), T(R[0])], [F(main[2]), F(main[3]), T(R[1])], [F(main[1]), F(main[2]), T(R[1]), T(R[0])], [F(main[3]), F(main[0]), T(R[0]), T(R[1])]]) k.face('tile', '#96503a', f, [(f[0][0] + f[1][0]) / 2 - c[0], 2, (f[0][2] + f[1][2]) / 2 - c[1]]);
  k.cap('metal', '#4d565b', ring, g + 13.02);
}

export function* mpw(world) {
  const k = new Kit(X, world.land(X, Z), Z, TURN);
  streetWing(k); yield; boilerHall(k); lookout(k); yield; memoryWall(k, world); yield; frames(k, world); fence(k, world); yield; courtyard(k, world);
  k.build(world.group); return k;
}
