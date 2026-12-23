// Fabryka Norblina: the old plating works between Żelazna, Prosta and Łucka, with two office blocks standing over its halls.
// The frame of the whole place: u runs east towards Żelazna, v south towards Prosta. Made by eye from photographs, on the outlines of the map.
import * as THREE from '../lib/three.module.min.js';
import { Kit, rect, ccw, grow, circle, picture, rnd } from './kit.js';
import { win, arch } from './route.js';

const AT = [-1620, 590], TURN = -20.2, LEVEL = 38.6, C = Math.cos(TURN * Math.PI / 180), S = Math.sin(TURN * Math.PI / 180);
const out = ([u, v]) => [AT[0] + u * C - v * S, AT[1] + u * S + v * C], dm = r => r.flatMap(p => out(p).map(q => Math.round(q * 10)));
const WHITE = '#e6e3db', TRIM = '#f1eee7', ROOF = '#5b6165', BRICK = '#957566', OLD = '#a68c7e', COPPER = '#755d54', STEEL = '#3c4144', BAND = '#7d7e7e', FIN = ['#a5a7a7', '#9a9c9c', '#afb1b0'], PANE = '#26363d';
const PANES = ['#2b4650', '#35525c', '#27404a', '#3f5d66', '#4a6468'], INK = '#22282b';

// for the list of replaced map blocks in index.js
export const norblinReplaced = {
  norblin: [-1610, 552, 50, 20], norblinWest: [-1693, 583, 50, 12], norblinVerit: [-1634, 631, 4.3, 8], norblinShed: [-1681, 644, 4.3, 10], norblinHall: [-1587, 613, 7.6, 8], norblinEast: [-1581, 583, 7.6, 8],
  norblinFar: [-1657, 611, 7.6, 8], norblinMid: [-1625, 599, 7.6, 5], norblinMural: [-1558, 601, 7.6, 5], norblinCorner: [-1595, 514, 10.9, 8],
};
const WERNER = [-31.2, -19.6]; // the covered street between the two blocks: from u to u
const CHIMNEY = [-59.1, 37.6], VATS = [[-28.9, -33], [-28.9, -37.6]], PRESS = [1.1, 34.6], TROLLEY = [11, 16.4], TREES = [-51, -38, -13, -4, 24, 37];
const TABLES = [-51, -44.3, -37.8, -31.5, -12.6, -5.5, 24.6, 31.6, 38.6];

// before the city is built: opens the two covered streets, paves the yard, and adds what has to be walked round
export function norblinBlocks(world) {
  if (!world.buildings.some(o => o.hide === 'norblin')) return [];
  const roof = (o, [u, v], h) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const [x, z] = out([u, v]); for (let i = 0; i < o.r.length; i += 2) { a = Math.min(a, o.r[i]); c = Math.max(c, o.r[i]); b = Math.min(b, o.r[i + 1]); d = Math.max(d, o.r[i + 1]); } return !o.hide && Math.abs(o.h - h) < .6 && Math.hypot((a + c) / 20 - x, (b + d) / 20 - z) < 9; };
  world.buildings = world.buildings.filter(o => !roof(o, [-25, -34], 14.2) && !roof(o, [3.3, 35], 7.6));
  for (const o of world.roads) if (/^(Teodora Wernera|Pasaż Stefana Przanowskiego)$/.test(o.n || '')) delete o.x; // people walk through them
  world.areas.push({ k: 6, p: [dm(rect(-100, -71, 59, 42.6))] });
  // the plane trees are kept small: the size of a tree in world.js follows from where it stands
  for (const u of TREES) { let best = null, low = 1; for (let i = 0; i < 30; i++) { const p = dm([[u + (i - 15) * .05, 16.5]]), r = rnd(p[0] / 10 + p[1] / 10 * 3); if (r < low) { low = r; best = p; } } world.pts.tree.push(...best); }
  const solid = (r, h) => ({ r: dm(r), h, y: Math.min(...r.map(p => world.land(...out(p)))), g: -1, hide: -1 });
  return [solid(circle(1.5, 8, ...CHIMNEY), 7), ...VATS.map(p => solid(circle(1.4, 8, ...p), 2)), solid(rect(PRESS[0] - 1.9, PRESS[1] - 1.7, PRESS[0] + 1.7, PRESS[1] + 1.7), 6), solid(rect(TROLLEY[0] - 1.7, TROLLEY[1] - .7, TROLLEY[0] + 1.7, TROLLEY[1] + .7), 1.2), solid(rect(-27.6, -71.4, -26.4, -70.2), 5), ...TABLES.map(u => solid(circle(.5, 6, u, 14.7), .8))];
}

const west = (k, u, v0, v1) => k.side([u, v1], [u, v0]), east = (k, u, v0, v1) => k.side([u, v0], [u, v1]), north = (k, v, u0, u1) => k.side([u0, v], [u1, v]), south = (k, v, u0, u1) => k.side([u1, v], [u0, v]);
const dark = (y, h, w, m = {}) => win(y, h, w, { frame: INK, deep: .2, ...m });

// ---- the office blocks
function office(k, w, y0, floors, H = 3.9) { // bands of glass: one wide pane and one narrow in every bay
  const n = Math.max(1, Math.round(w.L / 3.3)), B = w.L / n, y1 = y0 + floors * H;
  for (let f = 0; f < floors; f++) { const y = y0 + f * H; k.block('metal', BAND, w, 0, w.L, y - .1, y + .5, .16); for (let i = 0; i < n; i++) k.panel('glass', PANES[Math.floor(rnd(i * 3.7 + f * 11.3 + w.L) * 5)], w, i * B, (i + 1) * B, y + .5, y + H - .1); }
  for (let i = 0; i <= n; i++) { const s = Math.min(w.L - .12, Math.max(.12, i * B)); k.block('metal', BAND, w, s - .12, s + .12, y0, y1, .22); if (i < n) k.block('metal', BAND, w, i * B + B * .27 - .04, i * B + B * .27 + .04, y0, y1, .1); }
}
function fins(k, w, y0, y1) { // upright strips of metal, some further out than others
  const n = Math.max(1, Math.round(w.L / .8)), B = w.L / n; k.panel('metal', '#57554f', w, 0, w.L, y0, y1);
  for (let i = 0; i < n; i++) { const r = rnd(i * 5.3 + w.L), d = r > .5 ? .34 : .18, a = i * B + .07, b = (i + 1) * B - .1, c = FIN[Math.floor(r * 97) % 3]; k.panel('metal', c, w, a, b, y0, y1, d); for (const [s, e] of [[a, -1], [b, 1]]) k.face('metal', c, [w.p(s, y0, 0), w.p(s, y0, d), w.p(s, y1, d), w.p(s, y1, 0)], [w.d[0] * e, 0, w.d[1] * e]); }
}
function gallery(k, w, y0, y1) { // the top storey behind a row of posts
  const n = Math.max(1, Math.round(w.L / 1.15)), B = w.L / n; k.panel('glass', PANE, w, 0, w.L, y0, y1, -.55); k.block('metal', BAND, w, 0, w.L, y1 - .4, y1, .16, -.6); k.block('metal', BAND, w, 0, w.L, y0 - .1, y0 + .35, .16, -.6);
  for (let i = 0; i <= n; i++) { const s = Math.min(w.L - .16, Math.max(.16, i * B)); k.block('metal', FIN[0], w, s - .16, s + .16, y0 + .35, y1 - .4, .1, -.3); }
}
const sides = (r, f) => { r = ccw(r); r.forEach((a, i) => f(a, r[(i + 1) % r.length])); };
function penthouse(k, [u0, v0, u1, v1], y) {
  const r = rect(u0, v0, u1, v1), top = y + 8.6; k.cap('metal', '#4b4d4d', r, top - .5); sides(r, (a, b) => { const w = k.side(a, b); k.panel('glass', PANE, w, 0, w.L, y, y + 2.5, -.3); for (let s = 1.6; s < w.L; s += 1.6) k.block('metal', BAND, w, s - .06, s + .06, y, y + 2.5, 0, -.3); k.face('metal', '#57554f', [w.p(0, y + 2.5, 0), w.p(w.L, y + 2.5, 0), w.p(w.L, y + 2.5, -.4), w.p(0, y + 2.5, -.4)], [0, -1, 0]); fins(k, w, y + 2.5, top); k.panel('metal', '#57554f', k.side(b, a), 0, w.L, top - .5, top); });
  for (let i = 0; i < 4; i++) { const a = u0 + (u1 - u0) * (.2 + .6 * rnd(i + u0)), b = v0 + (v1 - v0) * (.2 + .6 * rnd(i * 3 + v1)); k.box('metal', ['#8d9192', '#a2a5a4', '#74787a'][i % 3], a, top - .5, b, 2 + 2.5 * rnd(i + 7), 1.2, 1.6 + 2 * rnd(i + 3)); }
}
// a storey that steps back leaves a terrace with a rail and shrubs
function terrace(k, r, y, green = 5) {
  k.cap('stone', '#8f8a80', r, y); sides(r, (a, b) => { const w = k.side(a, b); k.block('metal', STEEL, w, 0, w.L, y + 1.02, y + 1.08, -.12, -.18); for (let s = .2; s < w.L; s += 2.4) k.block('metal', STEEL, w, s - .03, s + .03, y, y + 1.05, -.12, -.18); });
  const b = [0, 1].map(i => [Math.min(...r.map(p => p[i])), Math.max(...r.map(p => p[i]))]); for (let i = 0; i < green; i++) { const u = b[0][0] + 2 + (b[0][1] - b[0][0] - 4) * rnd(i * 7 + y), v = b[1][1] - 1.4 - 1.6 * rnd(i + 5), s = .7 + .7 * rnd(i + 2); k.ball('plaster', ['#4c5f35', '#566a3a', '#60703c'][i % 3], u, y + s * .8, v, s, s, s, 7); }
}

// ---- the old houses and halls
// a long house with its ridge along u or v; `rows` are the windows of the four sides, in the order north, east, south, west
function house(k, [u0, v0, u1, v1], eaves, ridge, along, rows, o = {}) {
  const wall = o.wall || WHITE, mat = o.mat || 'plaster', m = along === 'u' ? (v0 + v1) / 2 : (u0 + u1) / 2, W = [north(k, v0, u0, u1), east(k, u1, v0, v1), south(k, v1, u0, u1), west(k, u0, v0, v1)];
  W.forEach((w, i) => { if (rows[i]) k.wall(w, -3, eaves, rows[i], { mat, col: wall, bay: o.bay || 3.4, pad: .5 }); });
  k.gable('metal', o.roof || ROOF, ...(along === 'u' ? [[u0, m], [u1, m], (v1 - v0) / 2] : [[m, v0], [m, v1], (u1 - u0) / 2]), eaves, ridge, mat, wall, o.over ?? .3); return W;
}
const SMALL = [dark(.25, 3, 1.9, { lit: true }), dark(5, 1.6, 1.4, { sill: TRIM })];
function trimmed(k, W, eaves) { for (const w of W) { k.block('plaster', TRIM, w, 0, w.L, 4.1, 4.3, .08); k.block('plaster', TRIM, w, 0, w.L, eaves - .35, eaves - .05, .16); } }
const OVAL = () => picture(512, 288, (g, w, h) => { g.fillStyle = '#1d2022'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, 7); g.fill(); g.strokeStyle = '#d9b27c'; g.lineWidth = 12; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 22, h / 2 - 22, 0, 0, 7); g.stroke(); g.fillStyle = '#e8c595'; g.font = '700 104px Barlow, sans-serif'; g.textAlign = 'center'; g.fillText('NOR', w / 2, h / 2 - 8); g.fillText('BLINA', w / 2, h / 2 + 84); });
// our own drawing for the end wall: blue roofs of the city round the copper-red works
const MURAL = () => picture(900, 660, (g, w, h) => {
  g.fillStyle = '#a9d3e6'; g.fillRect(0, 0, w, h); const blue = ['#1f6fa8', '#3f93c4', '#74b8da', '#c9e6f0', '#12527f', '#e9f4f6'];
  const block = (x, y, a, b, t, cols) => { const P = (...p) => { g.beginPath(); p.forEach(([u, v]) => g.lineTo(u, v)); g.closePath(); g.fill(); g.stroke(); }; g.fillStyle = cols[0]; P([x, y], [x + a, y - a * .35], [x + a, y - a * .35 - t], [x, y - t]); g.fillStyle = cols[1]; P([x, y], [x - b, y - b * .35], [x - b, y - b * .35 - t], [x, y - t]); g.fillStyle = cols[2]; P([x, y - t], [x + a, y - a * .35 - t], [x + a - b, y - (a + b) * .35 - t], [x - b, y - b * .35 - t]); };
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(10,50,90,.55)'; for (let j = 0; j < 19; j++) for (let i = 0; i < 17; i++) { const s = i * 31 + j * 17, x = i * 60 + (j % 2) * 30 - 20 + rnd(s) * 14, y = 40 + j * 37 + rnd(s + 1) * 12; block(x, y, 24 + rnd(s + 2) * 14, 22 + rnd(s + 3) * 12, 12 + rnd(s + 4) * (j < 6 ? 95 : 34), [blue[Math.floor(rnd(s + 5) * 5)], blue[Math.floor(rnd(s + 6) * 5)], blue[3 + 2 * Math.floor(rnd(s + 7) * 2)]]); }
  g.strokeStyle = '#7a3320'; const red = ['#d9764f', '#e79a72', '#f0c3a2']; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) block(300 + i * 52 - j * 46, 400 + i * -18 + j * 34 + 40, 46, 42, 20 + 12 * rnd(i * 7 + j), red); for (const [x, y, t] of [[330, 400, 150], [420, 385, 185], [280, 440, 110]]) { g.fillStyle = '#c9603d'; g.fillRect(x, y - t, 15, t); g.strokeRect(x, y - t, 15, t); }
});
const NAMES = text => picture(2048, 72, (g, w, h) => { g.fillStyle = '#33211a'; g.font = '600 46px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3, w - 20); });

export function* norblin(world) {
  const k = new Kit(AT[0], LEVEL, AT[1], TURN), land = (u, v) => world.land(...out([u, v])) - LEVEL;
  // Plater in the east and Galwan in the west: copper over the old houses, four bands of glass, a gallery, then boxes with gardens between them
  const G0 = 14.4, G1 = G0 + 4 * 3.9, G2 = G1 + 3.6, PL = [-19, -48, 58.4, .5], GA = [-90, -60, -32, .8];
  for (const [u0, v0, u1, v1] of [PL, GA]) {
    const plater = u1 > 0, S_ = south(k, v1, u0, u1), N_ = north(k, v0, u0, u1), E_ = east(k, u1, v0, v1), W_ = west(k, u0, v0, v1), deep = -.45;
    for (const w of [S_, N_, W_, ...(plater ? [] : [E_])]) { k.panel('plaster', COPPER, w, 0, w.L, 7.8, G0, deep); k.face('metal', STEEL, [w.p(0, G0 - .1, .16), w.p(w.L, G0 - .1, .16), w.p(w.L, G0 - .1, deep), w.p(0, G0 - .1, deep)], [0, -1, 0]); office(k, w, G0, 4); gallery(k, w, G1, G2); for (let s = 9; s < w.L - 4; s += 17.5) k.block('metal', '#8f7565', w, s, s + 1.6, 7.8, G0 - .1, deep + .06, deep); }
    if (plater) { fins(k, E_, 7.7, G1); fins(k, E_, G1, G2); k.panel('metal', STEEL, E_, 0, E_.L, 7.5, 7.7, .02); }
    k.block('metal', '#26292b', S_, 0, S_.L, -2, 7.8, deep, deep - .3); for (let s = 1; s < S_.L - 3; s += 3.6) k.panel('glass', PANE, S_, s, s + 3.2, .2, 4.6, deep + .04); // seen only in the gaps between the houses
    const R = rect(u0, v0, u1, v1); terrace(k, R, G2, 14);
  }
  for (const b of [[39, -46, 56.6, -1.8], [-17.6, -17, 2, -1.8], [6, -45, 27, -27], [-88.4, -31, -67, -1.6], [-54, -35, -33.6, -1.6], [-82, -58, -56, -42]]) penthouse(k, b, G2);
  yield;
  // green roofs between the boxes
  for (const [a, b, n] of [[4, 37, 11], [-65, -56, 5]]) for (let i = 0; i < n; i++) { const s = 1 + 1.1 * rnd(i + a); k.ball('plaster', ['#4a5d33', '#546839', '#5e6e3b'][i % 3], a + (b - a) * (i + .5) / n, G2 + s * .8, -6 - 10 * rnd(i * 3 + a), s, s * 1.05, s, 7); }
  yield;
  // towards Łucka both step down over a brick front; what stands there is a guess
  const step = (r, y0, y1) => { sides(r, (a, b) => { const w = k.side(a, b); if (w.n[1] > .9) return; k.wall(w, -2, 7.2, [dark(1.3, 3.6, 1.7)], { mat: 'brick', col: BRICK, bay: 3.6, pad: .4, min: 3 }); k.block('stone', '#b9ad9b', w, 0, w.L, 7.2, 7.5, .12); office(k, w, 7.5, Math.round((y1 - 7.5) / 3.9)); }); terrace(k, r, y1, 9); };
  step([[-19.4, -59], [33.3, -59], [33.4, -55.1], [40.6, -48], [-19.4, -48]], 0, 7.5 + 4 * 3.9); step([[-19.4, -69.5], [6.6, -69], [33.2, -67.5], [33.2, -59], [-19.4, -59]], 0, 7.5 + 2 * 3.9);
  step(rect(-91, -67.5, -32, -60), 0, 7.5 + 4 * 3.9); step([[-81.2, -76.8], [-32.1, -73.8], [-32, -67.5], [-91, -67.5], [-91, -74.4]], 0, 7.5 + 2 * 3.9);

  // Żelazna: the white wall of the works under the fins
  { const w = east(k, 58.6, -48, .3); k.wall(w, -3, 7.5, [win(.3, 4.2, 2.4, { frame: INK, deep: .5, thin: true, skip: i => i > 6 })], { mat: 'plaster', col: WHITE, bay: 4.4, pad: .6 }); k.block('plaster', TRIM, w, 0, w.L, 7.1, 7.5, .14); k.cap('metal', STEEL, rect(57.6, -48, 58.75, .3), 7.5); const n = north(k, -48, 40, 58.6); k.panel('plaster', WHITE, n, 0, n.L, -3, 7.8, .02); }

  yield;
  // the white row along Ludwika Norblina
  trimmed(k, [house(k, [-58, 1, -26.8, 12.9], 7.4, 10.7, 'u', [null, [], SMALL, []])[2], house(k, [-19.5, .7, 4, 12.6], 7.4, 10.7, 'u', [null, [], SMALL, []])[2], house(k, [16.6, .5, 50, 12], 7.4, 10.7, 'u', [null, null, SMALL, []])[2]], 7.4);
  { // its head on Żelazna is a dwelling house with a hipped roof
    const R = rect(49.6, .4, 59, 17.8), tall = [win(1.1, 2, 1.1, { trim: TRIM, sill: TRIM }), win(5, 1.9, 1.1, { trim: TRIM, sill: TRIM })]; k.facade(R, -3, 7.8, tall, { mat: 'plaster', col: WHITE, bay: 3.4, pad: .6 }); k.cornice('plaster', TRIM, R, [[.08, 4.1, 4.35], [.2, 7.4, 7.6], [.4, 7.6, 7.85]]);
    const a = [49.1, -.1], b = [59.5, 18.3], P = [[a[0], a[1]], [b[0], a[1]], [b[0], b[1]], [a[0], b[1]]], y = 7.85, t = 11.4, m = 54.3, r = [m, t, 5], s = [m, t, 13.2], p = i => [P[i][0], y, P[i][1]]; k.face('metal', ROOF, [p(0), p(1), r], [0, 1, -1]); k.face('metal', ROOF, [p(1), p(2), s, r], [1, 1, 0]); k.face('metal', ROOF, [p(2), p(3), s], [0, 1, 1]); k.face('metal', ROOF, [p(3), p(0), r, s], [-1, 1, 0]);
    for (const [u, v] of [[52.6, 4], [55.6, 13]]) k.box('plaster', WHITE, u, 9.6, v, .8, 2.6, 1.3);
  }
  // steel frames grown over with vines in the two gaps of the row
  for (const [u0, u1, green] of [[-26.6, -19.7, 1], [4.2, 16.4, 0]]) {
    const n = Math.round((u1 - u0) / 1.15); for (let i = 0; i <= n; i++) { const u = u0 + .15 + (u1 - u0 - .3) * i / n; k.box('metal', STEEL, u, 7.3, 6.8, .14, .32, 12.4); k.box('metal', STEEL, u, 4.4, 12.9, .14, 3.1, .3); if (i % 3 === 0 && (i === 0 || i === n || !green)) for (const v of [3, 12.6]) if (i === 0 || i === n) k.box('metal', STEEL, u, -1, v, .28, 8.3, .28); }
    for (const v of [1.2, 6.8, 12.6]) k.box('metal', STEEL, (u0 + u1) / 2, 7.05, v, u1 - u0, .28, .2); k.box('metal', STEEL, (u0 + u1) / 2, 4.2, 12.9, u1 - u0, .26, .36);
    if (green) for (const u of [u0 + .35, u1 - .35]) for (let i = 0; i < 420; i++) { const y = 7.6 * Math.sqrt(rnd(i + u)), x = u + (rnd(i * 3 + u) - .5) * (.5 + y * .09), z = 12.75 + (rnd(i * 5 + 9) - .5) * .8, a = rnd(i * 7) * 6.3, q = .13 + .09 * rnd(i * 11), c = Math.cos(a) * q, d = Math.sin(a) * q, pts = [[x, y + q, z], [x + c, y, z + d], [x, y - q * 1.3, z + .05], [x - c, y, z - d]]; for (const e of [1, -1]) k.face('plaster', ['#6f8a3a', '#5d7a33', '#87994a'][i % 3], pts, [-d * e, 0, c * e]); }
    else { k.box('stone', '#9d978b', (u0 + u1) / 2, 4, 6.8, u1 - u0, .22, 12); } // a terrace over the yard behind
  }

  yield;
  // the corner of Żelazna and Prosta, with the mural
  {
    const old = [win(1.1, 2.1, 1.15, { trim: TRIM, sill: TRIM }), win(5.2, 2.1, 1.15, { trim: TRIM, sill: TRIM, hood: TRIM })], [n, e, s, w] = house(k, [49.7, 22.8, 59, 40.4], 8.6, 10.7, 'v', [[], old, [], old], { bay: 3.4, over: .35 });
    for (const x of [n, e, s, w]) { k.block('plaster', TRIM, x, 0, x.L, 4.2, 4.5, .1); k.block('plaster', TRIM, x, 0, x.L, 8.2, 8.6, .25); for (const q of [.35, x.L - .35]) k.block('plaster', TRIM, x, q - .35, q + .35, -1, 8.2, .12); }
    k.sign(MURAL(), 54.35, 5.05, 40.56, 7.9, 5.8, [0, 1]); k.sign(OVAL(), 54.35, 9.35, 40.48, 1.9, 1.07, [0, 1]);
  }
  yield;
  // the white hall on Prosta with a lantern along its ridge
  {
    const strip = { frame: INK, deep: .18, cross: 0 }, S_ = [win(1.7, 1.9, 2.3, { frame: INK, deep: .22 }), win(4.8, .7, 2.3, strip)], N_ = [dark(.1, 3.2, 1.8, { skip: i => i % 4 !== 1 }), win(4.8, .7, 2.3, strip)];
    const [, e, , w] = house(k, [7.7, 23.5, 38.9, 42.2], 6.5, 10.8, 'u', [N_, [dark(.1, 2.8, 2, { skip: i => i % 2 })], S_, []], { over: .5, bay: 3.45 });
    for (const q of [e, w]) { const c = q.p(q.L / 2, 7.9, .06), R = .75, ring = circle(R, 14); k.face('glass', INK, ring.map(([a, b]) => [c[0], c[1] + a, c[2] + b]), q.N); }
    const L = [12, 30.4, 32, 35.3]; k.box('metal', '#4c5255', 22, 9, 32.85, 20, 3, 4.9); for (const x of [south(k, L[3], L[0], L[2]), north(k, L[1], L[0], L[2])]) { k.panel('glass', PANE, x, 3.6, x.L - 2, 10.5, 11.7, .04); for (let s = 3.6; s <= x.L - 2; s += .9) k.block('metal', INK, x, s - .03, s + .03, 10.5, 11.7, .07); } k.gable('metal', ROOF, [11.8, 32.85], [32.2, 32.85], 2.45, 12, 12.8, 'metal', '#4c5255', .3);
    for (const [u, v] of [[34.5, 30], [36, 36]]) k.box('metal', '#a4a8a8', u, 8.8, v, .7, 1.5, .7);
  }
  // the glazed link next to it, open at both ends, with the great press
  { for (const u of [-.7, 7.4]) for (const v of [30.5, 35, 39.4]) k.box('metal', STEEL, u, -2, v, .22, 7.6, .22); k.box('metal', STEEL, 3.35, 5.5, 35, 8.5, .3, 9.4); press(k, ...PRESS, land(...PRESS)); }
  yield;
  // the long new hall on Prosta: glass to the street, copper at the ends and along the lane
  {
    const [n, e, s, w] = house(k, [-53.4, 26.9, -1, 41.4], 7.3, 11, 'u', [null, null, null, null], { mat: 'plaster', wall: COPPER, over: .12 }), N = 12, B = (s.L - .4) / N; for (const x of [n, e, w]) k.panel('plaster', COPPER, x, 0, x.L, -3, 7.3);
    k.panel('metal', '#2b2f31', s, 0, s.L, -3, 7.3, -.1); for (let i = 0; i < N; i++) { const a = .2 + i * B; k.panel('glass', PANES[i % 5], s, a, a + B, .1, 3.5, .02); if (i < N - 1) k.panel('glass', PANES[(i * 3) % 5], s, a, a + B, 4, 7, .02); else k.block('plaster', COPPER, s, a, a + B, 4, 7, .1); k.block('metal', STEEL, s, a + B * .5 - .03, a + B * .5 + .03, .1, 7, .08); } for (let i = 0; i <= N; i++) { const a = Math.min(s.L - .15, .2 + i * B); k.block('metal', STEEL, s, a - .14, a + .14, -1, 7.3, .3); } k.block('metal', STEEL, s, 0, s.L, 3.5, 4, .2); k.block('metal', STEEL, s, 0, s.L, 7, 7.35, .3);
    for (const [a, b] of [[3, 12], [19, 32], [39, 49]]) { k.panel('metal', '#2b2f31', n, a - .15, b + .15, -1, 3.75, .04); const m = Math.round((b - a) / 2.2); for (let i = 0; i < m; i++) k.panel('glass', PANES[(i + 2) % 5], n, a + (b - a) * i / m + .05, a + (b - a) * (i + 1) / m - .05, .1, 3.5, .07); } k.block('metal', '#2b2f31', n, 20, 31, 4.1, 7.3, .5); for (let i = 0; i < 5; i++) k.panel('glass', PANES[i], n, 20.2 + i * 2.15, 22.2 + i * 2.15, 4.3, 7.1, .53);
    for (const x of [n, e, w]) for (let s_ = 2.6; s_ < x.L; s_ += 2.6) k.panel('plaster', '#5d4238', x, s_ - .02, s_ + .02, -1, 7.3, .02);
  }
  yield;
  // the short chimney, and the pair of new sheds west of it
  k.lathe('brick', BRICK, ...CHIMNEY, [[1.5, -2], [1.42, 1], [1.2, 5.3], [1.4, 5.5], [1.42, 6.1], [1.25, 6.3], [1.25, 6.8], [1, 6.9], [1, 6.2]], 20);
  for (const [u0, u1, ridge] of [[-77, -61.2, 9.4], [-92.9, -77, 8.8]]) {
    const y = 4.8, m = (u0 + u1) / 2, half = (u1 - u0) / 2, [, e, s, w] = house(k, [u0, 24, u1, 40], y, ridge, 'v', [null, null, null, null], { mat: 'metal', wall: '#2f3335', roof: ROOF, over: .1 });
    for (const q of [e, w]) k.panel('brick', BRICK, q, 0, q.L, -3, y); k.panel('metal', '#2b2f31', s, 0, s.L, -3, y, -.05); for (let i = 0; i < 6; i++) k.panel('glass', PANES[(i + 1) % 5], s, i * s.L / 6 + .1, (i + 1) * s.L / 6 - .1, .1, 3.5);
    for (let h = 3.6; h < ridge - .4; h += .42) { const x = h < y ? half : half * (ridge - h) / (ridge - y); k.box('metal', '#565c5f', m, h, 40.14, x * 2, .16, .2); }
    for (const g of [-1, 1]) { k.face('metal', STEEL, [[m, ridge, 40.3], [m + g * (half + .15), y, 40.3], [m + g * (half + .15), y - .45, 40.3], [m, ridge - .45, 40.3]], [0, 0, 1]); k.box('metal', STEEL, m + g * half, -1, 40.15, .35, y + 1, .35); }
  }
  yield; { // behind them a terrace with white awnings
    const r = [[-92.7, 14.9], [-68.8, 15.7], [-65.9, 18.9], [-66, 24], [-92.8, 24]], y = 5; sides(r, (a, b) => { const w = k.side(a, b), n = Math.max(1, Math.round(w.L / 3)); k.panel('metal', '#2b2f31', w, 0, w.L, -3, y); for (let i = 0; i < n; i++) k.panel('glass', PANES[(i * 2) % 5], w, i * w.L / n + .1, (i + 1) * w.L / n - .1, .1, 4.2, .04); }); terrace(k, r, y, 3);
    k.box('metal', '#2b2f31', -89, y, 19.5, 7, 3.6, 7.6); for (const w of [east(k, -85.5, 15.7, 23.3), north(k, 15.7, -92.5, -85.5)]) k.panel('glass', PANES[1], w, .3, w.L - .3, y + .3, y + 3.2, .03);
    for (const [u, v] of [[-81.2, 19.6], [-74, 19.8]]) { const q = rect(u - 3.4, v - 3.4, u + 3.4, v + 3.4); q.forEach((p, i) => { const n = q[(i + 1) % 4], mid = [(p[0] + n[0]) / 2 * .96 + u * .04, (p[1] + n[1]) / 2 * .96 + v * .04]; for (const up of [1, -1]) for (const [a, b] of [[p, mid], [mid, n]]) k.face('plaster', '#f0ece2', [[a[0], y + 2.6 + (a === mid ? .45 : 0), a[1]], [b[0], y + 2.6 + (b === mid ? .45 : 0), b[1]], [u, y + 4.9, v]], [0, up, 0]); k.bar('metal', '#d0d0cc', [p[0], y, p[1]], [p[0], y + 2.7, p[1]], .06); }); k.bar('metal', '#d0d0cc', [u, y, v], [u, y + 5.1, v], .08); }
  }
  yield; brickHalls(k); yield; wernera(k, land);

  yield;
  // the old factory house at the corner of Łucka, three storeys
  { const r = [[58.1, -54.9], [58, -68.1], [39.8, -69.2], [39.5, -62.6], [46.5, -62.3], [46.4, -60], [49.3, -59.9], [49.1, -55.3]], q = [2.2, 5.6, 8.8].map((y, i) => win(y, i === 2 ? 1.6 : 2, 1.15, { trim: TRIM, sill: TRIM, hood: i === 1 ? TRIM : null })); k.facade(r, -3, 11.2, q, { mat: 'plaster', col: '#d9d3c4', bay: 3, pad: .5, min: 3 }); k.cornice('plaster', TRIM, ccw(r), [[.1, 4.7, 4.95], [.3, 10.8, 11], [.5, 11, 11.25]]); k.cap('metal', ROOF, r, 11.25); k.hip('metal', ROOF, rect(39.7, -68.8, 57.8, -62.6), 11.26, 13, .45); k.hip('metal', ROOF, rect(49.4, -63, 57.8, -55.2), 11.26, 13, .4); }
  for (const [u, t] of [[-47, 'WINCENTY KONSTANTY NORBLIN  ·  TEODOR WERNER  ·  LUDWIK NORBLIN'], [-7, 'BRACIA BUCH  ·  TEODOR WERNER  ·  WARSZAWA'], [32, 'NORBLIN  ·  BRACIA BUCH  ·  T. WERNER  ·  WARSZAWA']]) k.sign(NAMES(t), u, 13.55, u < -31 ? .5 : .2, 22, .77, [0, 1]);
  k.build(world.group); yield; yard(world, land); return k;
}

// the brick halls west of the row: a long one towards the lane, and three gables towards the path in the west
function brickHalls(k) {
  const tall = [win(1, 2.9, 1.15, { frame: INK, deep: .35, fw: .04 })];
  const w = west(k, -100.2, -34.4, 5), G = w.L / 3; k.wall(w, -3, 5.4, tall, { mat: 'brick', col: OLD, bay: G / 6, pad: .3 });
  for (let i = 0; i < 3; i++) { const a = i * G, m = a + G / 2, P = (s, y, d = 0) => w.p(s, y, d); k.face('brick', OLD, [P(a, 5.4), P(a + G, 5.4), P(a + G, 5.9), P(m, 8.9), P(a, 5.9)], w.N); for (const [s, e] of [[a, m], [a + G, m]]) { k.face('brick', '#7f7067', [P(s, 5.9, .14), P(e, 8.9, .14), P(e, 9.15, .14), P(s, 6.15, .14)], w.N); k.face('metal', ROOF, [P(s, 6.15, .2), P(e, 9.15, .2), P(e, 9.15, -10.4), P(s, 6.15, -10.4)], [0, 1, 0]); }
    k.block('stone', '#b7a48c', w, m - 5, m + 5, 3.9, 4.25, .05); for (const s of [a + .3, a + G - .3]) k.block('brick', '#8d6a59', w, s - .3, s + .3, -1, 5.9, .22); }
  const s = south(k, 5, -100.2, -66), arcs = [win(.4, 3.4, 1.9, { arch: true, frame: INK, deep: .35, fw: .04 })]; k.wall(s, -3, 6.4, arcs, { mat: 'brick', col: OLD, bay: 3.6, pad: .5 }); k.block('brick', '#7f7067', s, 0, s.L, 6, 6.4, .14); const d = k.side([-58.2, 1.4], [-66, 5]); k.wall(d, -3, 6.4, [win(.2, 3.4, 2.4, { arch: true, frame: INK })], { mat: 'brick', col: OLD, bay: 6, pad: .4 }); k.block('brick', '#7f7067', d, 0, d.L, 6, 6.4, .14);
  k.face('metal', ROOF, [[-100.2, 6.4, 5.3], [-66, 6.4, 5.3], [-58.2, 6.4, 1.6], [-58.2, 8.4, .2], [-90, 8.6, .2]], [0, 1, .3]); k.face('metal', ROOF, [[-100.2, 6.4, 5.3], [-90, 8.6, .2], [-90, 6.4, 5]], [0, 1, 0]);
  const n = north(k, -34.4, -100.2, -90); k.panel('brick', OLD, n, 0, n.L, -3, 6.2);
}

// Teodora Wernera: a street under a glass roof, between the gables of the old halls
function wernera(k, land) {
  const [a, b] = WERNER, V0 = -69.6, V1 = -.4, n = 5, G = (V1 - V0) / n, top = 13.2;
  for (const w of [east(k, a, V0, V1), west(k, b, V0, V1)]) for (let i = 0; i < n; i++) {
    const s = i * G, m = s + G / 2, y = 5.6, P = (q, h, o = 0) => w.p(q, h, o), brick = i % 2 ? OLD : BRICK, x = k.side([P(s, 0)[0], P(s, 0)[2]], [P(s + G, 0)[0], P(s + G, 0)[2]]);
    k.wall(x, -2, y, [win(.05, 3.7, G * .62, { frame: INK, deep: .5, fw: .05, lit: true, reveal: STEEL, cross: .74 })], { mat: 'brick', col: brick, bay: G, pad: 0 }); k.block('metal', STEEL, x, G * .16, G * .84, 3.8, 4.15, .12); for (const q of [.33, .5, .67]) k.panel('plaster', INK, x, G * q - .04, G * q + .04, .05, 3.7, -.42);
    k.face('brick', brick, [P(s, y), P(s + G, y), P(s + G, y + .4), P(m, y + 3.4), P(s, y + .4)], w.N); for (const e of [s, s + G]) { k.face('brick', '#7f5e50', [P(e, y + .4, .12), P(m, y + 3.4, .12), P(m, y + 3.75, .12), P(e, y + .75, .12)], w.N); k.face('metal', ROOF, [P(e, y + .75, .14), P(m, y + 3.75, .14), P(m, y + 3.75, -.8), P(e, y + .75, -.8)], [0, 1, 0]); }
    { const R = 1.45, pts = []; for (let j = 0; j <= 10; j++) { const f = Math.PI * (1 - j / 10); pts.push(P(m + Math.cos(f) * R, y + .7 + Math.sin(f) * R, .04)); } k.face('lit', '#6f6250', pts, w.N); for (const q of [-.7, 0, .7]) k.panel('plaster', INK, x, m - s + q - .04, m - s + q + .04, y + .7, y + .7 + Math.sqrt(R * R - q * q), .07); }
    k.panel('metal', '#50565a', x, 0, G, y, G0, -.6); for (const q of [.1, .9]) { const p = P(s + G * q, 4.6, .45); k.bar('metal', INK, P(s + G * q, 4.8, 0), [p[0], 4.95, p[2]], .03, .03, 4); k.lathe('metal', INK, p[0], p[2], [[.28, 4.6], [.08, 4.85], [.05, 4.95]], 10); k.ball('lamp', '#ffe3b0', p[0], 4.6, p[2], .1, .08, .1, 6); }
  }
  for (const u of [a - .4, b + .4]) k.box('brick', BRICK, u, -2, .2, 1, 9.8, 1.8);
  // the roof: steel beams, and panes that let the light through
  for (let v = V0; v <= V1 + .1; v += G / 4) k.box('metal', STEEL, (a + b) / 2, top, v, b - a + 1.6, .4, .16); for (let u = a + 1.45; u < b; u += 2.9) k.box('metal', STEEL, u, top + .25, (V0 + V1) / 2, .12, .16, V1 - V0);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(b - a + 1.2, V1 - V0), new THREE.MeshStandardMaterial({ color: '#a9c4c8', transparent: true, opacity: .2, roughness: .1, side: THREE.DoubleSide, depthWrite: false })); pane.rotation.x = -Math.PI / 2; pane.position.set((a + b) / 2, top + .45, (V0 + V1) / 2); k.extra.push(pane);
  // a footbridge between the blocks
  for (const v of [-48.5, -17]) { k.box('metal', STEEL, (a + b) / 2, 9.2, v, b - a + 1.4, .35, 2.6); for (const e of [-1, 1]) { k.box('metal', '#4b5154', (a + b) / 2, 10.55, v + e * 1.25, b - a + 1.4, .07, .07); for (let u = a; u < b; u += 1.4) k.box('metal', '#4b5154', u, 9.5, v + e * 1.25, .05, 1.1, .05); } }
  // towards the lane a steel lattice closes the gap above the frames
  { const y0 = 7.8, y1 = G0 + 1.2, v = -.2, m = 9, B = (b - a + .8) / m; for (let i = 0; i <= m; i++) k.box('metal', '#6b6f70', a - .4 + i * B, y0, v, .1, y1 - y0, .14); for (let y = y0; y <= y1; y += B) k.box('metal', '#6b6f70', (a + b) / 2, y, v, b - a + .8, .1, .14); for (let i = 0; i < m; i++) for (let j = 0; y0 + (j + 1) * B <= y1 + .1; j++) { const u = a - .4 + i * B, y = y0 + j * B, f = (i + j) % 2; k.bar('metal', '#5b5f60', [u, f ? y : y + B, v], [u + B, f ? y + B : y, v], .04, .04, 4); } }
  // the brick gateway on Łucka with the sign
  { const v = -70.8, y = land(-25, v), bar = '#7f7067'; for (const [u, w] of [[a + .5, 1], [-27, 1.2], [b - .5, 1]]) { k.box('brick', BRICK, u, y - 1, v, w, 5.6, 1); k.box('brick', bar, u, y - .4, v, w + .24, .8, 1.24); } k.box('metal', STEEL, (a + b) / 2, y + 4.1, v, b - a, .34, .7); k.box('brick', BRICK, (a + b) / 2, y + 4.44, v, b - a, .9, .8); k.box('stone', '#b7a48c', (a + b) / 2, y + 5.34, v, b - a + .3, .16, 1.1); for (const e of [-1, 1]) k.sign(OVAL(), -23, y + 6.35, v + e * .09, 3, 1.7, [0, e]); for (const u of [-24, -22]) k.box('metal', INK, u, y + 5.4, v, .1, .6, .1); }
  vats(k, land);
}
const G0 = 14.4;

// ---- machines kept from the works
function press(k, u, v, y) {
  const iron = '#5a5755', rust = '#7d6656'; k.box('metal', iron, u, y - .3, v, 3.4, .9, 3); for (const a of [-1.2, 1.2]) for (const b of [-1, 1]) { k.lathe('metal', '#8b8784', u + a, v + b, [[.24, y + .6], [.24, y + 4.4]], 10); k.lathe('metal', iron, u + a, v + b, [[.4, y + 4.9], [.4, y + 5.2]], 6); } k.box('metal', iron, u, y + 3.7, v, 3.3, 1.2, 2.9); k.lathe('metal', rust, u, v, [[.75, y + 2.2], [.75, y + 3.7]], 16); k.box('metal', rust, u, y + 1.75, v, 2.1, .45, 1.8); k.box('metal', rust, u, y + .6, v, 2, .4, 1.8); for (const e of [-1, 1]) k.bar('metal', rust, [u - 1.75, y, v + e * .5], [u - 1.75, y + 4, v + e * .5], .09);
}
function vats(k, land) { // melting pots with iron lids and valves
  for (const [u, v] of VATS) { const y = land(u, v); k.lathe('metal', '#6a625e', u, v, [[1.3, y - .3], [1.3, y + 1.15], [1.38, y + 1.2], [1.38, y + 1.34], [1, y + 1.4], [.95, y + 1.1], [0, y + 1.1]], 20); k.lathe('brick', '#b08a6c', u, v, [[1.02, y + 1.3], [.9, y + 1.45], [.85, y + 1.2]], 16); k.bar('metal', '#3a3634', [u + 1.2, y + .8, v], [u + 1.65, y + .8, v], .16, .16, 10); k.bar('metal', '#3a3634', [u + 1.55, y + .8, v], [u + 1.55, y + 2.3, v], .06, .06, 6); }
  const [u, v] = VATS[0], y = land(u, v); k.lathe('metal', '#55504c', u, v, [[1.05, y + 1.5], [.9, y + 1.68], [.2, y + 1.95], [.08, y + 2.2]], 18);
}

// ---- the small things of the yard: rails in the paving, a trolley, tables, wires with lamps
function yard(world, land) {
  const k = new Kit(AT[0], LEVEL, AT[1], TURN), strip = (a, b, w, col, h = .02) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 3), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], q = [-d[1] * w / 2, d[0] * w / 2]; for (let i = 0; i < n; i++) { const P = (t, e) => { const u = a[0] + (b[0] - a[0]) * t + q[0] * e, v = a[1] + (b[1] - a[1]) * t + q[1] * e; return [u, land(u, v) + h, v]; }; k.face('metal', col, [P(i / n, -1), P((i + 1) / n, -1), P((i + 1) / n, 1), P(i / n, 1)], [0, 1, 0]); } };
  for (const e of [-.38, .38]) { strip([-57, 18.2 + e], [48, 18.2 + e], .09, '#4a403a', .03); strip([-22.2 + e, -69], [-22.2 + e, 18], .09, '#4a403a', .03); }
  for (let u = -56; u < 48; u += 26) strip([u, 13.4], [u, 23], .5, '#35322f', .025);
  { const [u, v] = TROLLEY, y = land(u, v), iron = '#4a3a30'; k.box('metal', iron, u, y + .42, v, 3, .16, 1.1); for (const a of [-1, 1]) for (const b of [-.4, .4]) k.bar('metal', '#2f2b29', [u + a, y + .24, v + b - .05], [u + a, y + .24, v + b + .05], .24, .24, 12); for (let i = 0; i < 5; i++) k.bar('metal', ['#6a4a36', '#594032'][i % 2], [u - 1 + i * .5, y + .8, v - .45], [u - 1 + i * .5, y + .8, v + .45], .23, .23, 10); }
  for (const c of TABLES) { const y = land(c, 14.7); k.lathe('plaster', '#d8d2c4', c, 14.7, [[.04, y], [.04, y + .7], [.48, y + .72], [.48, y + .76], [0, y + .76]], 10, 0, false); for (const a of [.4, 2.5, 4.6]) { const u = c + Math.cos(a) * .85, v = 14.7 + Math.sin(a) * .75, t = a + Math.PI / 2; k.box('plaster', '#7a5a3e', u, y + .4, v, .42, .06, .42, t); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box('metal', INK, u + i * .17, y, v + j * .17, .03, .42, .03); k.box('plaster', '#7a5a3e', u + Math.cos(a) * .2, y + .45, v + Math.sin(a) * .2, .42, .42, .05, t); } }
  for (let u = -52; u < 47; u += 9) { const y = 6.9, sag = 6.2, lo = u > 7 && u < 39 ? 23.5 : 27, hi = u > -20 && u < 4 ? 12.6 : u > 16 ? 12 : 12.9; if (u > 4 && u < 16.4 || u > -26.6 && u < -19.6 || u > 39) continue; const m = (lo + hi) / 2; k.bar('metal', INK, [u, y, hi], [u, sag, m], .015, .015, 3); k.bar('metal', INK, [u, sag, m], [u, lo > 25 ? y : 6.4, lo], .015, .015, 3); k.lathe('metal', '#1f2224', u, m, [[.26, sag - .62], [.24, sag - .35], [.1, sag - .1], [.03, sag]], 10); k.ball('lamp', '#ffe3b0', u, sag - .58, m, .14, .07, .14, 6); }
  for (const u of [-45, -9, 33]) { const v = u < -20 ? 13 : u < 5 ? 12.7 : 12.1; k.bar('metal', INK, [u, 3.4, v], [u, 3.5, v + .6], .03, .03, 4); k.lathe('metal', INK, u, v + .6, [[.08, 3.05], [.18, 3.5], [.05, 3.72]], 6); k.ball('lamp', '#ffe3b0', u, 3.3, v + .6, .07, .12, .07, 6); }
  world.props.push([k.build(world.group), 320, ...AT]);
}
