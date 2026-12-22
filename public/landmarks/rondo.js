// Offices near Rondo Daszyńskiego: Warsaw Unit, with Warta's sign, and Mennica Legacy Tower, with mBank's.
import { Kit, grow } from './kit.js';

const mark = (k, tex, w, at, y, out, W, H) => { const p = w.p(at, y, out); k.sign(tex, p[0], p[1], p[2], W, H, w.n, .55); };
const edges = (k, r) => r.map((a, i) => k.side(a, r[(i + 1) % r.length]));

// logo: the texture of the sign, or null for none
export function unit(world, blocks, logo = null) {
  const at = (h, m) => blocks.find(o => o.h === h && (o.m || 0) === m), top = at(202, 180), k = new Kit(-1988, top.y, 814), dark = '#2b323d';
  const glass = ['#4f6b7d', '#587588', '#476273', '#628093'], shaft = k.ring(at(177.8, 168.8)), long = w => Math.abs(w.n[1]) > .8;
  // the lower floors, in steps
  for (const o of blocks) {
    const m = o.m || 0; if (o.h > 27) continue; const r = k.ring(o), low = m ? m : -3;
    if (o.h - m > 4) k.curtain(() => r, low, o.h, { bay: 1.5, floor: 4.2, glass, slab: .5, slabCol: '#8b989f', fin: '#59646b', finW: .08, finD: .14, min: .5, corner: '#59646b' }); else k.walls('metal', '#8b989f', r, low, o.h);
    k.cap('metal', '#777c7f', r, o.h);
  }
  // the tower: pale lines at every floor
  k.curtain(() => shaft, 27, 177.8, { bay: 1.5, floor: 3.6, glass, slab: .55, slabCol: '#a5b4bc', fin: '#5c6b74', finW: .06, finD: .05, min: .5, corner: '#5c6b74' });
  k.walls('metal', '#71808a', shaft, 177.8, 180); k.cap('metal', '#5f6568', shaft, 178.4);
  // the black crown
  for (const [h, r] of [[191, k.ring(at(191, 180))], [202, k.ring(top)]]) {
    k.walls('plaster', dark, r, 178, h); k.cap('metal', '#2a2f35', r, h - .3);
    for (const w of edges(k, r)) for (let s = 2.4; s < w.L - 1; s += 2.4) k.block('plaster', '#1c2129', w, s - .05, s + .05, 180, h, .06);
  }
  const crown = k.ring(top); k.cornice('plaster', '#d9dee2', crown, [[.12, 200.9, 201.2]]);
  // the sign is at the western end of both long sides
  if (logo) for (const w of edges(k, crown).filter(w => w.L > 40 && long(w))) { const west = w.p(0, 0)[0] < w.p(w.L, 0)[0], d = (w.n[1] < 0 ? 2.4 : 4.6) + 10; mark(k, logo, w, west ? d : w.L - d, 198.1, .4, 20, 3.7); }
  return k.build(world.group), k;
}

export function mennica(world, blocks, logo = null) {
  const o = blocks.find(b => b.h === 140), k = new Kit(-1498, o.y, 514), r = k.ring(o), hall = k.ring(blocks.find(b => !b.m)), R = 132.5;
  const glass = ['#4d6f8c', '#577a97', '#456581', '#6386a2'], line = '#6d7f8c', all = edges(k, r), sides = all.filter(w => w.L > 35);
  // an open ground floor: dark red wood behind tall steel columns
  k.facade(hall, -3, 13, [{ y: .1, h: 5.6, w: 3.4, deep: .2, lit: true, frame: '#2d2b2b' }], { mat: 'metal', col: '#5b2a1e', bay: 4.6, min: 2 }); k.cap('plaster', '#cfd2d2', r, 13, -1);
  k.along(grow(r, -1.1), 7.5, (u, v) => k.lathe('metal', '#b9bec0', u, v, [[.45, -3], [.45, 13]], 14), 5);
  k.curtain(() => r, 13, R, { bay: 1.5, floor: 3.75, glass, slab: .5, slabCol: line, fin: '#5b6c78', finW: .06, finD: .05, min: .3, corner: '#5b6c78' });
  for (const w of sides) for (let n = Math.round(w.L / 1.5), i = 0; i <= n; i++) k.block('metal', '#a9b5bd', w, i / n * w.L - .05, i / n * w.L + .05, 13, R, .42);
  // the glass goes on above the roof and is highest at the south-eastern corner
  const peak = [20.5, 28.8], tall = p => R + 7.5 * Math.max(0, 1 - Math.hypot(p[0] - peak[0], p[2] - peak[1]) / 40) + 1.2;
  for (const w of all) for (let n = Math.max(1, Math.round(w.L / 1.5)), i = 0; i < n; i++) {
    const a = i / n * w.L, b = (i + 1) / n * w.L, A = tall(w.p(a, 0)), B = tall(w.p(b, 0));
    for (const [out, s] of [[0, 1], [-.15, -1]]) k.face('glass', glass[i % 4], [w.p(a, R, out), w.p(b, R, out), w.p(b, B, out), w.p(a, A, out)], w.N.map(q => q * s));
    k.face('metal', line, [w.p(a, A, .04), w.p(b, B, .04), w.p(b, B, -.19), w.p(a, A, -.19)], [0, 1, 0]);
    k.block('metal', '#8f9da6', w, a - .04, a + .04, R, A, sides.includes(w) ? .42 : .06);
  }
  k.cap('metal', '#6c7072', r, R); k.prism('metal', '#7c8184', grow(r, -5.5), R, R + 4.2);
  if (logo) { // beside the south-eastern corner: on the front towards Prosta and on the long eastern side
    const front = k.side([20.5, 28.8], [6.9, 32.6]), east = sides.find(w => w.n[0] > .8), W = 13, H = 2.68, w = front.n[1] > 0 ? front : k.side([6.9, 32.6], [20.5, 28.8]);
    mark(k, logo, w, w.L / 2, 133.2, 1.1, W, H); const south = east.p(0, 0)[2] > east.p(east.L, 0)[2]; mark(k, logo, east, south ? 1.2 + W / 2 : east.L - 1.2 - W / 2, 132.6, .6, W, H);
  }
  return k.build(world.group), k;
}
