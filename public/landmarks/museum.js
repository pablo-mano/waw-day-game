// The Museum of Modern Art on Plac Defilad: two long blocks of white concrete, one on the other, over an open arcade, and its cinema tower.
import { Kit, grow, rnd } from './kit.js';

const AT = [-408.8, 490.1], TURN = 69.95, WHITE = '#efeeea', SHADE = '#dcdad4', JOINT = '#a9a7a1', DARK = '#33383a'; // u runs south along Marszałkowska, v west towards the Palace
const U = 52, V = 19.9, SOFFIT = 5, SLOT = [12.5, 13.7], TOP = 26;
// the legs of the arcade stand clear of the footpaths that the map has under and out of it
const LEG = [1.2, 1.8], LEGS = [...[-50.9, -38.2, -25.4, -12.7, 0, 12.7, 25.4, 38.2, 50.9].flatMap(u => [[u, -V + .95], [u, V - .95]]), ...[-6.3, 6.3].flatMap(v => [[-U + .95, v, 1], [U - .95, v, 1]])];
// the few big windows: [wall, middle, width, foot, height]. Walls are named after the side they face
const WINDOWS = [
  ['east', -30, 9, 6.4, 4.6], ['east', 24, 4, 7, 4], ['east', 2, 4, 16.2, 6.2], ['east', 38, 9, 15.4, 7],
  ['west', 28, 9, 6.4, 4.6], ['west', -22, 4, 7, 4], ['west', 4, 4, 16.2, 6.2], ['west', -38, 9, 15.4, 7],
  ['south', 0, 9, 15.4, 7], ['north', 0, 4, 7, 4],
];

const turn = (u, v) => { const t = TURN * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [AT[0] + u * c - v * s, AT[1] + u * s + v * c]; };
// what has to be walked round under the arcade
export const museumBlocks = world => LEGS.map(([u, v, across]) => {
  const [a, b] = (across ? [LEG[1], LEG[0]] : LEG).map(q => q / 2), y = world.land(...turn(u, v));
  return { r: [[-a, -b], [a, -b], [a, b], [-a, b]].flatMap(([p, q]) => turn(u + p, v + q).map(n => Math.round(n * 10))), h: SOFFIT, y, g: -1, hide: -1 };
});

// a concrete wall with few openings, each with a shallow frame round a deep reveal
function mantle(k, w, y0, y1, holes) {
  const D = [w.d[0], 0, w.d[1]], M = D.map(q => -q), FRAME = .55, STEP = .3, DEEP = 1.3; let s = 0;
  const ring = (a, b, c, d, from, to, col) => { // the four sides of an opening between two depths
    const p = w.p; k.face('plaster', col, [p(a, c, from), p(a, d, from), p(a, d, to), p(a, c, to)], D); k.face('plaster', col, [p(b, c, from), p(b, d, from), p(b, d, to), p(b, c, to)], M);
    k.face('plaster', col, [p(a, c, from), p(b, c, from), p(b, c, to), p(a, c, to)], [0, 1, 0]); k.face('plaster', col, [p(a, d, from), p(b, d, from), p(b, d, to), p(a, d, to)], [0, -1, 0]);
  };
  for (const [m, wide, y, h] of holes.sort((a, b) => a[0] - b[0])) {
    const a = m - wide / 2, b = m + wide / 2, A = a - FRAME, B = b + FRAME, c = y - FRAME, d = y + h + FRAME;
    k.panel('plaster', WHITE, w, s, A, y0, y1); k.panel('plaster', WHITE, w, A, B, y0, c); k.panel('plaster', WHITE, w, A, B, d, y1); s = B;
    ring(A, B, c, d, 0, -STEP, SHADE); k.panel('plaster', WHITE, w, A, a, c, d, -STEP); k.panel('plaster', WHITE, w, b, B, c, d, -STEP); k.panel('plaster', WHITE, w, a, b, c, y, -STEP); k.panel('plaster', WHITE, w, a, b, y + h, d, -STEP);
    ring(a, b, y, y + h, -STEP, -DEEP, SHADE); const n = Math.max(1, Math.round(wide / 4.5));
    for (let i = 0; i < n; i++) k.panel('glass', '#3b4a50', w, a + i / n * wide, a + (i + 1) / n * wide, y, y + h, -DEEP);
    for (let i = 1; i < n; i++) k.block('metal', DARK, w, a + i / n * wide - .04, a + i / n * wide + .04, y, y + h, -DEEP + .1, -DEEP);
  }
  k.panel('plaster', WHITE, w, s, w.L, y0, y1);
  const n = Math.max(1, Math.round(w.L / 13)); // the joints between the stretches that were cast in one go
  for (let i = 1; i < n; i++) { const j = i / n * w.L; if (!holes.some(([m, wide]) => Math.abs(m - j) < wide / 2 + FRAME + .1)) k.panel('plaster', JOINT, w, j - .02, j + .02, y0, y1, .012); }
}

export function museum(world) {
  const base = world.land(...AT), k = new Kit(AT[0], base, AT[1], TURN), box = [[-U, -V], [U, -V], [U, V], [-U, V]], inner = [[-46.1, -14], [46.1, -14], [46.1, 14], [-46.1, 14]];
  const side = { east: [k.side(box[0], box[1]), m => m + U], south: [k.side(box[1], box[2]), m => m + V], west: [k.side(box[2], box[3]), m => U - m], north: [k.side(box[3], box[0]), m => V - m] };
  // the two blocks
  for (const [y0, y1] of [[SOFFIT, SLOT[0]], [SLOT[1], TOP]]) for (const [name, [w, at]] of Object.entries(side)) mantle(k, w, y0, y1, WINDOWS.filter(q => q[0] === name && q[3] > y0 && q[3] < y1).map(([, m, wide, y, h]) => [at(m), wide, y, h]));
  // the slot between them, with a ribbon of low windows all the way round
  const back = grow(box, -.9); k.cap('plaster', SHADE, box, SLOT[0], 1, [back]); k.cap('plaster', SHADE, box, SLOT[1], -1, [back]);
  k.along(back, 2.4, (u, v, first, w) => k.box('metal', DARK, u, SLOT[0], v, .09, SLOT[1] - SLOT[0], .09)); k.walls('glass', '#2f3b40', back, ...SLOT);
  // the arcade: ceiling with round lamps, legs, and a ground floor of glass behind them
  k.cap('plaster', WHITE, box, SOFFIT, -1, [inner]);
  for (const [u, v, across] of LEGS) k.box('plaster', WHITE, u, -3, v, across ? LEG[1] : LEG[0], SOFFIT + 3, across ? LEG[0] : LEG[1]);
  for (let u = -44.5; u < 46; u += 6.35) for (const v of [-16.9, 16.9]) k.lathe('lamp', '#fff0d2', u, v, [[0, SOFFIT - .02], [.16, SOFFIT - .02]], 10);
  k.walls('stone', '#8d8b86', inner, -3, .12);
  inner.forEach((a, e) => {
    const w = k.side(a, inner[(e + 1) % 4]), n = Math.round(w.L / 3.07), doors = e === 0 ? [31.6, 67] : e === 2 ? [27.4] : []; // the paths of the map lead to these doors
    for (let i = 0; i < n; i++) k.panel(rnd(i * 7.1 + e * 3.7) > .7 ? 'lit' : 'glass', ['#59564e', '#4a4d4c', '#3c4649'][Math.floor(rnd(i * 2.3 + e) * 3)], w, i / n * w.L, (i + 1) / n * w.L, .12, SOFFIT);
    for (let i = 0; i <= n; i++) { const s = Math.min(w.L - .04, Math.max(.04, i / n * w.L)); k.block('metal', DARK, w, s - .04, s + .04, .12, SOFFIT, .1); }
    for (const s of doors) { k.block('metal', DARK, w, s - 2.3, s + 2.3, 2.75, 3, .5); for (const q of [-2.25, -.03, 2.19]) k.block('metal', DARK, w, s + q, s + q + .07, -1, 2.75, .14); for (const q of [-.3, .3]) k.block('metal', '#c9cbca', w, s + q - .03, s + q + .03, .9, 2.1, .2); }
  });
  // the roof: a parapet and long rows of skylights over the upper galleries
  const lip = grow(box, -.6), roof = TOP - .9; k.cap('plaster', WHITE, box, TOP, 1, [lip]); lip.forEach((a, i) => { const b = lip[(i + 1) % 4], w = k.side(b, a); k.panel('plaster', SHADE, w, 0, w.L, roof, TOP); }); k.cap('stone', '#cfcdc7', lip, roof);
  for (let i = 0; i < 22; i++) for (const v of [-9.2, 9.2]) { const u = -46.2 + i * 4.4; k.box('metal', '#d9dbda', u, roof, v, 3.3, .35, 16.4); k.face('glass', '#8fa3ab', [[u - 1.5, roof + .4, v - 8], [u + 1.5, roof + .4, v - 8], [u + 1.5, roof + .4, v + 8], [u - 1.5, roof + .4, v + 8]], [0, 1, 0]); }
  { // the cinema tower: as high as the museum, blank, with a tall doorway towards it
    const [a, b, c, d] = [-64.4, -53.9, 16.5, 27], H = [0, 8], m = (c + d) / 2, W = 2.2, IN = .9, ring = [[a, c], [b, c], [b, d], [a, d]];
    ring.forEach((p, i) => { const w = k.side(p, ring[(i + 1) % 4]); if (i !== 1) { k.panel('plaster', WHITE, w, 0, w.L, -3, TOP); return; }
      const s = m - c, D = [w.d[0], 0, w.d[1]]; k.panel('plaster', WHITE, w, 0, s - W, -3, TOP); k.panel('plaster', WHITE, w, s + W, w.L, -3, TOP); k.panel('plaster', WHITE, w, s - W, s + W, H[1], TOP);
      for (const e of [-1, 1]) k.face('plaster', SHADE, [w.p(s + e * W, -3), w.p(s + e * W, H[1]), w.p(s + e * W, H[1], -IN), w.p(s + e * W, -3, -IN)], D.map(q => -q * e)); k.face('plaster', SHADE, [w.p(s - W, H[1]), w.p(s + W, H[1]), w.p(s + W, H[1], -IN), w.p(s - W, H[1], -IN)], [0, -1, 0]);
      k.panel('metal', '#b9bcbb', w, s - W, s + W, -3, H[1], -IN); for (let q = -1; q <= 1; q++) k.block('metal', '#8b8f8e', w, s + q * W / 2 - .03, s + q * W / 2 + .03, -3, H[1], -IN + .06, -IN);
    });
    const lip = grow(ring, -.5); k.cap('plaster', WHITE, ring, TOP, 1, [lip]); lip.forEach((p, i) => { const w = k.side(lip[(i + 1) % 4], p); k.panel('plaster', SHADE, w, 0, w.L, TOP - .8, TOP); }); k.cap('stone', '#cfcdc7', lip, TOP - .8);
  }
  return k.build(world.group), k;
}
