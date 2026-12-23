// Ujazdów Castle: four wings round a courtyard, six-sided towers with copper domes, the terrace above the escarpment,
// and the Laboratory, the low house with the red roof to the south. Made by eye from photographs.
import { Kit, rect, grow, ccw } from './kit.js';
import { TILE, win, arch, pediment } from './route.js';

const AT = [1071.4, 2001], TURN = 2.2, Y = 32.4; // u runs east, down to the river, v south; Y is the threshold of the main door
const WALL = '#e9e3d5', TRIM = '#cbbf9f', BASE = '#b9ad90', COPPER = '#90b0a0', PATINA = '#7b998b', DARK = '#1c2022', WOOD = '#4a3024', CHIMNEY = '#ece8de', GOLD = '#c9a64c';
const W0 = -24.8, E0 = 26.1, V = 25.9; // the outside of the four wings
const MID = 5.1, EAVES = 12, RIDGE = 20; // the band between the storeys, the main cornice, the ridge
const FRONT = 31.9, HALF = 12.4, TOP = 13.2; // the part that stands out to the east, and its cornice
const TERRACE = [E0, 38, 16.5], STAIR = [34, 37.5, 25]; // the terrace: from, to, half its length; the flights at both ends: from, to, foot
const LAB = [1066.9, 2067.3, -73.2];

const turned = (x0, z0, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return ([u, v]) => [x0 + u * c - v * s, z0 + u * s + v * c]; };
const out = turned(...AT, TURN);
const foot = world => [-1, 1].map(e => Math.min(...[STAIR[0], STAIR[1]].map(u => world.land(...out([u, e * STAIR[2]])))) - Y);
const STEPS = 22;

// floors and walls of the terrace, for walking; called before the city is built
export function ujazdowBlocks(world) {
  if (!world.buildings.some(o => o.hide === 'ujazdow')) return [];
  for (const o of world.buildings) if (o.hide === 'ujazdow' && !o.m) o.h = o.s ? 18 : EAVES; // the map has the walls lower than they are; this keeps the camera out of them
  const list = [], box = (u0, v0, u1, v1) => rect(u0, Math.min(v0, v1), u1, Math.max(v0, v1)), [a, b, half] = TERRACE;
  const solid = (r, y0, y1, more = {}) => list.push({ r: r.flatMap(p => out(p).map(q => Math.round(q * 10))), h: y1 - y0, y: Y + y0, g: -1, hide: -1, m: .01, abs: true, ...more });
  const thin = (r, y0, y1) => solid(r, y0, y1, { from: Y + y0, thin: true });
  world.decks.add(box(a - .2, -half, b, half).map(out), Y); solid(box(a, -half, b, half), -8, -.5);
  thin(box(b - .3, -half, b, half), -.4, 1);
  foot(world).forEach((low, i) => { const e = i ? 1 : -1, at = v => low + (0 - low) * Math.max(0, Math.min(1, (STAIR[2] - v) / (STAIR[2] - half)));
    thin(box(a, e * half, STAIR[0], e * (half - .3)), -.4, 1); thin(box(STAIR[1], e * half, b, e * (half - .3)), -.4, 1);
    world.decks.add(box(STAIR[0], e * (half - .1), STAIR[1], e * (STAIR[2] + .3)).map(out), (x, z) => { const dx = x - AT[0], dz = z - AT[1], t = TURN * Math.PI / 180; return Y + at(Math.abs(-dx * Math.sin(t) + dz * Math.cos(t))); });
    for (let j = 0; j < 4; j++) { const v0 = half + j * (STAIR[2] - half) / 4, v1 = v0 + (STAIR[2] - half) / 4; if (at(v1) - low > .3) solid(box(STAIR[0], e * v0, STAIR[1], e * v1), -8, at(v1) - .5); for (const u of [STAIR[0] + .15, STAIR[1] - .15]) thin(box(u - .15, e * v0, u + .15, e * v1), at(v1) - .4, at(v0) + 1); }
  });
  world.decks.zones.push(box(a, -STAIR[2], b, STAIR[2]).map(out));
  return list;
}

// ---- parts
const row = (y, h, w, more = {}) => win(y, h, w, { trim: TRIM, tw: .26, hood: TRIM, frame: WOOD, fw: .045, deep: .28, ...more });
const LOW = row(1.4, 2, 1.35), UP = row(6.9, 2.2, 1.4), HIGH = row(14, 1.8, 1.25), SMALL = row(8.4, 1, 1, { sill: TRIM });
// a wall with windows at the given places along it: list of [s, rows]
function bays(k, w, y0, y1, list, mat = 'plaster', col = WALL) {
  let from = 0; for (const [s, rows] of [...list].sort((a, b) => a[0] - b[0])) {
    const wide = Math.max(...rows.map(r => r.w)) + .7, a = s - wide / 2, b = s + wide / 2, P = q => { const p = w.p(q, 0); return [p[0], p[2]]; };
    k.panel(mat, col, w, from, a, y0, y1); k.wall(k.side(P(a), P(b)), y0, y1, rows, { mat, col, bay: wide, min: 0 }); from = b;
    for (const r of rows) if (r === UP) k.block('stone', TRIM, w, s - r.w / 2 - .26, s + r.w / 2 + .26, MID + .75, r.y, .07); // the panel under an upper window
  } k.panel(mat, col, w, from, w.L, y0, y1);
}
const even = (L, n, pad) => Array.from({ length: n }, (_, i) => pad + (L - 2 * pad) * i / (n - 1));
const BANDS = [[.22, -7, 0], [.12, 0, .35], [.1, MID, MID + .2], [.18, MID + .2, MID + .42]];
const crown = y => [[.12, y - 1, y - .8], [.25, y - .5, y - .32], [.5, y - .32, y - .12], [.65, y - .12, y]];

// a tower on its six corners from the map
function tower(k, ring) {
  const u = ring.reduce((a, p) => a + p[0], 0) / 6, v = ring.reduce((a, p) => a + p[1], 0) / 6, a0 = Math.atan2(ring[0][1] - v, ring[0][0] - u), lathe = (mat, col, prof) => k.lathe(mat, col, u, v, prof, 6, a0, false), slim = ring.map(([a, b]) => [u + (a - u) * .96, v + (b - v) * .96]);
  ring.forEach((p, i) => { const w = k.side(p, ring[(i + 1) % 6]); bays(k, w, -7, EAVES + .4, [[w.L / 2, [LOW, UP]]]); });
  slim.forEach((p, i) => { const w = k.side(p, slim[(i + 1) % 6]); bays(k, w, EAVES + .4, 18, [[w.L / 2, [HIGH]]]); });
  k.cornice('stone', TRIM, ring, [...BANDS, ...crown(EAVES + .5)]); k.cap('plaster', PATINA, grow(ring, .65), EAVES + .52); k.cornice('stone', TRIM, slim, crown(18.1)); k.cap('plaster', PATINA, grow(slim, .65), 18.12);
  lathe('plaster', COPPER, [[4.42, 18.1], [4.25, 18.45], [4.12, 19], [4, 19.9], [3.75, 20.9], [3.25, 21.9], [2.45, 22.75], [1.5, 23.3], [1.3, 23.6]]);
  for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 3; k.box('plaster', PATINA, u + Math.cos(a) * 1.05, 23.6, v + Math.sin(a) * 1.05, .3, 1.75, .3, a);
    if (i % 2) { const b = a + Math.PI / 6; k.box('plaster', PATINA, u + Math.cos(b) * 3.35, 19.6, v + Math.sin(b) * 3.35, .7, .85, .75, b); k.box('metal', DARK, u + Math.cos(b) * 3.72, 19.72, v + Math.sin(b) * 3.72, .06, .6, .5, b); } }
  lathe('metal', DARK, [[.45, 23.6], [.45, 25.3]]); lathe('plaster', COPPER, [[1.3, 25.25], [1.6, 25.4], [1.42, 25.65], [1.15, 26.1], [.65, 26.5], [.2, 26.75], [.08, 27.2]]);
  k.ball('bronze', GOLD, u, 27.35, v, .24, .24, .24, 8); k.bar('bronze', GOLD, [u, 27.4, v], [u, 28.5, v], .05, .03); k.box('bronze', GOLD, u + .25, 28.05, v, .5, .25, .04);
}
// white chimneys with a row of round openings on top
function chimney(k, u, y, v, h, long, along) {
  const w = along ? long : .95, d = along ? .95 : long; k.box('plaster', CHIMNEY, u, y, v, w, h, d); k.box('stone', TRIM, u, y + h, v, w + .25, .2, d + .25);
  const n = Math.max(2, Math.round(long / .7)); for (let i = 0; i < n; i++) { const q = (i + .5) / n * long - long / 2, a = u + (along ? q : 0), b = v + (along ? 0 : q); k.ball('plaster', CHIMNEY, a, y + h + .2, b, along ? .3 : .5, .42, along ? .5 : .3, 8); }
}

export function ujazdow(world) {
  const k = new Kit(AT[0], Y, AT[1], TURN), towers = world.buildings.filter(o => o.hide === 'ujazdow' && o.s).map(o => k.ring(o));
  // the outside walls, in the order that keeps the outside on the right side of each
  const west = k.side([W0, V], [W0, -V]), north = k.side([W0, -V], [E0, -V]), south = k.side([E0, V], [W0, V]);
  bays(k, west, -7, EAVES, [3.7, 7.5, 12.2, 17, 20.7].flatMap(s => [-s, s]).map(s => [V + s, [LOW, UP]]).concat([[V, [UP]]]));
  bays(k, north, -7, EAVES, even(north.L, 10, 6.6).map(s => [s, [LOW, UP]])); bays(k, south, -7, EAVES, even(south.L, 10, 6.6).map((s, i) => [s, i === 6 ? [LOW, SMALL] : [LOW, UP]]));
  const ring = rect(W0, -V, E0, V); for (const [a, b] of [[HALF, V], [-V, -HALF]]) { const w = k.side([E0, a], [E0, b]), m = w.L / 2 + (a > 0 ? -1.6 : 1.6); bays(k, w, -7, EAVES, [[m - 2, [LOW, UP]], [m + 2, [LOW, UP]]]); }
  k.cornice('stone', TRIM, ring, [...BANDS, ...crown(EAVES)]);
  // the main door, with the flag over it
  arch(k, 'stone', TRIM, west, V, -.4, 4.3, 3.6, .12); arch(k, 'glass', DARK, west, V, -.4, 3.85, 2.7, .16); k.block('stone', TRIM, west, V - .25, V + .25, 3.8, 4.6, .3); k.block('plaster', WOOD, west, V - 1.35, V + 1.35, 2.4, 2.55, .2); k.block('plaster', WOOD, west, V - .06, V + .06, -.2, 2.4, .2);
  { const a = west.p(V + 1.2, 5.8, .1), b = west.p(V + 1.2, 7.4, 1.9), f = (t, d) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - d, a[2] + (b[2] - a[2]) * t + d * .45 * t]; k.bar('metal', '#d8d4c8', a, b, .035, .035); for (const s of [1, -1]) { k.face('plaster', '#f2f0ea', [f(.35, 0), f(1, 0), f(1, .55), f(.35, .55)], [0, 0, s]); k.face('plaster', '#c2283a', [f(.35, .55), f(1, .55), f(1, 1.1), f(.35, 1.1)], [0, 0, s]); } }
  // the east front: three arches on the terrace between shallow pilasters
  const E = k.side([FRONT, -HALF], [FRONT, HALF]), M = HALF, B = 3.6, BIG = row(7.2, 2.6, 1.55), DOOR = { y: 0, h: 3.9, w: 2.6, arch: true, deep: .5, trim: TRIM, frame: WOOD, cross: .62 };
  bays(k, E, -7, TOP, [...[-B, 0, B].map(s => [M + s, [DOOR, BIG]]), [M - 9.3, [LOW, BIG]], [M + 10.2, [row(2.4, 1.1, 1.05, { sill: TRIM }), row(10, 1, 1, { sill: TRIM })]], [M + 7.9, [row(9, 1, 1, { sill: TRIM })]]]);
  for (const e of [-1, 1]) { const w = e > 0 ? k.side([FRONT, HALF], [E0 - 1.6, HALF]) : k.side([E0 - 1.6, -HALF], [FRONT, -HALF]); bays(k, w, -7, TOP, [[e > 0 ? 2.9 : w.L - 2.9, [LOW, BIG]]]); }
  for (const s of [-HALF + .45, -7, -B * 1.5, -B / 2, B / 2, B * 1.5, 7, HALF - .45]) { const low = Math.abs(s) < 6; k.block(low ? 'stone' : 'plaster', low ? TRIM : WALL, E, M + s - .42, M + s + .42, 0, MID, .16); k.block('plaster', WALL, E, M + s - .42, M + s + .42, MID + .42, TOP - 1, .16); }
  for (const s of [-B, 0, B]) k.block('stone', TRIM, E, M + s - .2, M + s + .2, 3.95, MID, .22);
  const part = rect(E0 - 1.4, -HALF, FRONT, HALF); k.cornice('stone', TRIM, part, [...BANDS, ...crown(TOP)]);
  // roofs: four wings that meet in the corners, sloping out to the street and in to the courtyard
  const eave = grow(ring, .65), ridge = rect(-16.7, -19.3, 20.5, 19.3), inner = rect(-8.5, -8.7, 14.8, 8.8), slope = (a, ya, b, yb, s) => a.forEach((p, i) => { const j = (i + 1) % 4, q = a[j]; k.face('plaster', COPPER, [[p[0], ya, p[1]], [q[0], ya, q[1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]]], [(q[1] - p[1]) * s, 20, (p[0] - q[0]) * s]); });
  slope(eave, EAVES, ridge, RIDGE, 1); slope(inner, 9.4, ridge, RIDGE, -1);
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) k.bar('plaster', PATINA, [ridge[a][0], RIDGE, ridge[a][1]], [ridge[b][0], RIDGE, ridge[b][1]], .14, .14);
  k.hip('plaster', '#f1f1ee', inner, 9.6, 11.6, .5); // the white cover of the courtyard
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) k.box('plaster', PATINA, -4 + i * 3.6, 11, e * 10.9, 2.6, 1.5, 1.5); // skylights on the slopes to the courtyard
  // the higher roof of the east part, which runs into the main ridge
  { const o = .65, a = FRONT + o, b = HALF + o, H = 22.3, c = 22.2, d = 6.4, r = 20.4, q = 17.4; k.face('plaster', COPPER, [[a, TOP, -b], [a, TOP, b], [c, H, d], [c, H, -d]], [1, 1, 0]); k.face('plaster', COPPER, [[q, TOP, -b], [q, TOP, b], [r, H, d], [r, H, -d]], [-1, 1, 0]); k.face('plaster', COPPER, [[c, H, d], [c, H, -d], [r, H, -d], [r, H, d]], [0, 1, 0]);
    for (const e of [-1, 1]) k.face('plaster', COPPER, [[a, TOP, e * b], [q, TOP, e * b], [r, H, e * d], [c, H, e * d]], [0, 1, e]); }
  // small eyes in the roofs, dormers to the south and north, chimneys
  const eye = (u, y, v, along) => { k.ball('plaster', PATINA, u, y, v, along ? .75 : .4, .32, along ? .4 : .75, 8); k.box('metal', DARK, u + (along ? 0 : -.38), y, v + (along ? Math.sign(v) * .38 : 0), along ? .7 : .1, .16, along ? .1 : .7); };
  for (const v of [-11.5, 0, 11.5]) eye(-18.9, 18, v); for (const v of [-17, -6, 6, 17]) eye(-22.6, 14.6, v);
  for (const e of [-1, 1]) for (const u of [-10, 1, 12]) { k.box('plaster', PATINA, u, 14.1, e * 23.6, 1.3, 1.6, 2); k.box('metal', DARK, u, 14.45, e * 24.61, .85, .95, .06); k.box('plaster', COPPER, u, 15.7, e * 23.7, 1.6, .12, 2.4); }
  for (const e of [-1, 1]) { chimney(k, -16.7, 18.8, e * 13.5, 3.3, 2, true); chimney(k, 20.5, 18.8, e * 14.2, 3.4, 2, true); for (const [u, l] of [[-9.5, 3], [-3.5, 2.4], [6, 2.6], [12.5, 2.4]]) chimney(k, u, 17.6, e * 20.2, 3.6, l, true); }
  if (towers.length !== 4) console.warn('Ujazdów Castle: towers in the map data:', towers.length); for (const t of towers) tower(k, ccw(t));
  terrace(k, foot(world)); laboratory(world, k); return k.build(world.group), k;
}

function terrace(k, feet) {
  const [a, b, half] = TERRACE, PAVE = '#c2bcae', RAIL = '#5c6266', deck = rect(a, -half, b, half); k.walls('stone', BASE, deck, -8, -.3); k.cornice('stone', TRIM, deck, [[.12, -.3, 0]]); k.cap('stone', PAVE, deck, .01);
  const rail = (p, q) => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]), n = Math.max(1, Math.round(L / 1.6)), at = (t, y) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + y, p[2] + (q[2] - p[2]) * t]; for (const y of [1, .55, .2]) k.bar('metal', RAIL, at(0, y), at(1, y), .03, .03, 5); for (let i = 0; i <= n; i++) k.bar('metal', RAIL, at(i / n, 0), at(i / n, 1), .035, .035, 5); };
  rail([b - .15, 0, -half + .15], [b - .15, 0, half - .15]);
  feet.forEach((low, i) => { const e = i ? 1 : -1, run = STAIR[2] - half, [u0, u1] = STAIR;
    rail([a + .3, 0, e * (half - .15)], [u0 + .15, 0, e * (half - .15)]); rail([u1 - .15, 0, e * (half - .15)], [b - .15, 0, e * (half - .15)]);
    for (let j = 0; j < STEPS; j++) { const v = e * (half + (j + .5) * run / STEPS), top = low * (j + .5) / STEPS; k.box('stone', j % 2 ? PAVE : '#b9b3a5', (u0 + u1) / 2, low - 3, v, u1 - u0, top - low + 3, run / STEPS); }
    for (const u of [u0 + .15, u1 - .15]) rail([u, 0, e * half], [u, low, e * STAIR[2]]);
  });
  // café tables in front of the arches
  for (const [u, v] of [[35.4, -9.5], [35.2, -5.6], [35.6, 5.2], [35.2, 9], [33.8, 11.6]]) { k.lathe('metal', '#8a8d8c', u, v, [[.28, .02], [.05, .06], [.04, .7], [.45, .72], [.45, .76], [0, .76]], 10); for (let i = 0; i < 4; i++) { const c = i * Math.PI / 2 + .5, x = u + Math.cos(c) * .85, z = v + Math.sin(c) * .85; k.box('plaster', '#5a332b', x, .42, z, .42, .05, .42, c); k.box('plaster', '#5a332b', x + Math.cos(c) * .2, .45, z + Math.sin(c) * .2, .05, .45, .42, c); for (const q of [-.16, .16]) k.box('metal', '#3a3a3a', x - Math.sin(c) * q, .02, z + Math.cos(c) * q, .3, .4, .03, c); } }
}

// the Laboratory: one storey under a tiled roof, with a gable over the door on both long sides
function laboratory(world, into) {
  if (!world.buildings.some(o => o.hide === 'ujazdowLab')) return;
  const k = new Kit(LAB[0], 31.3, LAB[1], LAB[2]), L = 25.2, D = 8.3, T = 3.9, H = 9, WHITE = '#efece4', PALE = '#dcd8cd', body = rect(-L, -D, L, D), pane = win(1, 1.45, 1, { frame: '#efece4', fw: .05, trim: PALE, tw: .1, sill: PALE });
  for (const e of [-1, 1]) { const w = e > 0 ? k.side([L, D], [-L, D]) : k.side([-L, -D], [L, -D]); bays(k, w, -4, T, [7.2, 10.6, 14, 17.4, 20.8].flatMap(s => [-s, s]).map(s => [L + s, [pane]]), 'plaster', WHITE);
    const f = e > 0 ? k.side([4.3, D + .35], [-4.3, D + .35]) : k.side([-4.3, -D - .35], [4.3, -D - .35]), M = 4.3; bays(k, f, -4, T, [[M - 2.2, [pane]], [M + 2.2, [pane]]], 'plaster', WHITE); k.block('plaster', DARK, f, M - .75, M + .75, .1, 2.5, .03); k.block('stone', PALE, f, M - .95, M + .95, -.6, .1, .8);
    for (const s of [.45, f.L - .45]) for (let y = 0; y < T - .4; y += .5) k.block('stone', WHITE, f, s - .45, s + .45, y, y + .43, .07);
    pediment(k, WHITE, PALE, f, 0, f.L, T, 3.4, .35, -5.4); k.block('stone', PALE, f, -.2, f.L + .2, T - .25, T, .35); arch(k, 'glass', '#2b3840', f, M, T + .7, T + 1.7, 2, .05);
    for (const s of [-19, -14.5, -10, 10, 14.5, 19]) { const v = e * 5.6; k.box('plaster', WHITE, s, 5.2, v, 1.1, 1.5, 1.6); k.box('glass', '#2b3840', s, 5.45, v + e * .81, .7, 1, .04); k.gable('tile', TILE, [s, v - e * 1.6], [s, v + e * .95], .7, 6.6, 7.2, 'plaster', WHITE, .15); } }
  for (const e of [-1, 1]) { const w = e > 0 ? k.side([L, -D], [L, D]) : k.side([-L, D], [-L, -D]); bays(k, w, -4, T, [2.6, 6.2, 10.4, 14].map(s => [s, [pane]]), 'plaster', WHITE); }
  k.cornice('stone', PALE, body, [[.12, -4, .3], [.15, T - .4, T - .2], [.35, T - .2, T]]);
  const o = .45, a = L + o, b = D + o, r = L - 7; for (const e of [-1, 1]) { k.face('tile', TILE, [[-a, T, e * b], [a, T, e * b], [r, H, 0], [-r, H, 0]], [0, 1, e]); k.face('tile', TILE, [[e * a, T, -b], [e * a, T, b], [e * r, H, 0]], [e, 1, 0]); }
  k.bar('tile', TILE, [-r, H, 0], [r, H, 0], .14, .14); for (const u of [-15, -5.5, 5.5, 15]) chimney(k, u, 7.6, .6, 2.4, 1.6, true);
  k.build(world.group); into.tris = (into.tris || 0) + k.tris;
}
