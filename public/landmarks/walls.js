// The Barbican and the defensive walls round the Old Town.
import { Kit, ccw, circle } from './kit.js';
import { WALLS } from './wallmap.js';

const BRICK = '#a05a45', LIGHT = '#ab6a52', STONE = '#8f8375', TILE = '#8b4a38';
export const wallBlocks = world => WALLS.filter(([h]) => h >= 1.5).map(([h, r]) => ({ r, h, y: world.land(r[0] / 10, r[1] / 10), g: -1, hide: -1 }));

// teeth along the outside of a ring; y is a function of the place
function teeth(k, ring, y, w = 1.1, gap = .8, h = 1.1, d = .45) {
  ring = ccw(ring); ring.forEach((a, i) => { const s = k.side(a, ring[(i + 1) % ring.length]); if (s.L < w * .9) return; const n = Math.max(1, Math.floor((s.L + gap) / (w + gap))), step = s.L / n; for (let j = 0; j < n; j++) { const c = (j + .5) * step, q = s.p(c, 0, -d / 2), t = y(q[0], q[2]); k.box('brick', LIGHT, q[0], t, q[2], w, h, d, Math.atan2(s.d[1], s.d[0])); k.box('tile', TILE, q[0], t + h, q[2], w + .14, .12, d + .14, Math.atan2(s.d[1], s.d[0])); } });
}
export function walls(world) {
  const k = new Kit(-300, 0, -1300), land = (u, v) => world.land(u - 300, v - 1300);
  for (const [h, r] of WALLS) {
    const ring = ccw(k.ring({ r })), top = (u, v) => land(u, v) + h, foot = Math.min(1.1, h * .4);
    ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], w = k.side(a, b), A = land(...a), B = land(...b), band = (mat, col, a0, a1, b0, b1, o) => k.face(mat, col, [w.p(0, a0, o), w.p(w.L, b0, o), w.p(w.L, b1, o), w.p(0, a1, o)], w.N); if (!(w.L > .02)) return; band('stone', STONE, A - 1.5, A + foot, B - 1.5, B + foot, .04); band('brick', BRICK, A + foot, A + h, B + foot, B + h, 0); });
    k.cap('brick', LIGHT, ring, top); if (h >= 5) teeth(k, ring, top);
    if (h > 10) { const c = ring.reduce((p, q) => [p[0] + q[0] / ring.length, p[1] + q[1] / ring.length], [0, 0]); teeth(k, ring, (u, v) => land(...c) + h - 1.4, .5, .4, .5, .7); }
  }
  return k.build(world.group), k;
}

export function barbakan(world, blocks) {
  const k = new Kit(-329, blocks[0].y, -1456), holes = { mat: 'brick', col: BRICK, bay: 2.7, pad: .5, min: 2.2, glass: ['#1d1a18'] };
  for (const o of blocks) {
    const m = o.m || 0, r = k.ring(o), c = r.reduce((p, q) => [p[0] + q[0] / r.length, p[1] + q[1] / r.length], [0, 0]);
    if (o.h === 13) { // a round turret with a pointed roof
      k.facade(r, m, 13, [{ y: 6, h: 1.3, w: .45, deep: .4 }, { y: 10.6, h: 1.1, w: .7, deep: .4, arch: true }], { ...holes, bay: 1.7, pad: 0, min: 1 }); k.cap('brick', BRICK, r, m, -1); k.cornice('brick', LIGHT, r, [[.12, 9.3, 9.6], [.25, 12.4, 13]]);
      const R = Math.max(...r.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))); k.lathe('tile', TILE, c[0], c[1], [[R * .8, 12.98], [R + .35, 13], [R * .55, 15.6], [.08, 19]], 12); k.lathe('bronze', '#c9a64c', c[0], c[1], [[.05, 18.9], [.03, 20.3]], 5); k.ball('bronze', '#c9a64c', c[0], 19.4, c[1], .16, .16, .16, 6);
    } else if (!m) { // the ring wall
      k.walls('stone', STONE, r, -2, 1.2); k.facade(r, 1.2, 10, [{ y: 2.4, h: 1.2, w: .5, deep: .5 }, { y: 5, h: 1.1, w: .45, deep: .5 }, { y: 7.9, h: 1.2, w: .9, deep: .45, arch: true }], holes); k.cornice('brick', LIGHT, r, [[.1, 4.2, 4.45], [.14, 7, 7.2], [.28, 7.2, 7.4], [.2, 9.7, 10]]); k.cap('brick', LIGHT, r, 10); teeth(k, r, () => 10, .8, .55, 1.3, .4);
    } else { k.walls('brick', BRICK, r, 5.2, 10); k.cap('brick', BRICK, r, 5.2, -1); k.cap('brick', LIGHT, r, 10); teeth(k, r, () => 10, .8, .55, 1.3, .4); }
  }
  return k.build(world.group), k;
}
