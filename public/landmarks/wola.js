// Wola: the LIXA C office building at Kasprzaka 4.
import { Kit, grow } from './kit.js';

// logo: { wide, mark }, two sign textures, or null for a building without signs
export function lixa(world, find, logo = null) {
  const o = find('lixa', -2637, 824, 20.8), k = new Kit(-2637, o.y, 824, -9.6), r = k.ring(o), dark = '#45444c', glass = ['#5c6a78', '#647383', '#6c7b8a', '#566472'], F = [4.3, 20.8];
  // a glazed ground floor set back behind round pillars
  const back = grow(r, -1.6); k.facade(back, -6, 4.3, [{ y: .12, h: 3.7, w: 4.2, deep: .15, lit: true, frame: '#2e2f33', cross: .74 }], { mat: 'metal', col: '#3b3b41', bay: 4.4, min: 2 }); k.cap('plaster', '#8f7258', r, 4.3, -1);
  k.along(r, 7.2, (u, v, c, w) => { const p = [u - w.n[0] * .7 + (c ? w.d[0] * .8 : 0), v - w.n[1] * .7 + (c ? w.d[1] * .8 : 0)]; k.lathe('stone', '#a7a39f', p[0], p[1], [[.38, -6], [.38, 4.3]], 14); }, 5);
  // five office floors: long bands of glass between dark metal strips
  k.curtain(() => r, ...F, { bay: 1.35, floor: 3.3, glass, slab: .95, slabCol: dark, fin: '#55545c', finW: .07, finD: .06, min: .4, corner: dark }); for (let f = 0; f <= 5; f++) { const y = F[0] + f * 3.3; k.cornice('metal', '#514f58', r, [[.16, y, y + .22]]); if (f < 5) k.cornice('metal', '#514f58', r, [[.16, y + .8, y + .95]]); }
  k.walls('metal', dark, r, 20.8, 21.7); k.cap('metal', '#6f6f72', r, 20.9);
  // plant on the roof behind a louvred screen
  const top = grow(r, -5.5); k.walls('metal', '#5d5d65', top, 20.9, 24.4); for (let y = 21.2; y < 24.4; y += .34) k.cornice('metal', '#77767e', top, [[.12, y, y + .1]]); k.cap('metal', '#7c7c80', top, 24.2);
  // the street front on Kasprzaka, with the logo
  const sides = R => R.map((a, i) => k.side(a, R[(i + 1) % R.length])), south = R => sides(R).filter(w => w.L > 20 && w.n[1] > .8).sort((a, b) => b.p(0, 0)[2] - a.p(0, 0)[2])[0];
  // the ground falls away behind the building, so it stands at the height of its street front, or the entrance would be below the pavement
  const w = south(r), f = w.p(w.L * .72, 0, 3), ct = Math.cos(k.t), st = Math.sin(k.t); k.at[1] = world.land(k.at[0] + f[0] * ct - f[2] * st, k.at[2] + f[0] * st + f[2] * ct);
  const wide = logo && logo.wide, put = (e, at, y, out, W, H, t, glow) => { const p = e.p(at, y, out); k.sign(t, p[0], p[1], p[2], W, H, e.n, glow); };
  if (logo) {
    k.block('metal', '#2b2c33', w, w.L / 2 - 11, w.L / 2 + 11, 21.6, 26.4, -.4, -.9); put(w, w.L / 2, 24, -.36, 21, 4.1, wide, .9); // on the edge of the roof
    for (let i = -2; i <= 2; i++) { const p = w.p(w.L / 2 + i * 4.6, 0, -1), b = w.p(w.L / 2 + i * 4.6, 0, -3.2); k.bar('metal', '#55555c', [p[0], 25.8, p[2]], [b[0], 21, b[2]], .08); }
    for (const x of sides(top).filter(e => e.L > 18 && Math.abs(e.n[0]) > .8).sort((a, b) => b.L - a.L).slice(0, 2)) { k.block('metal', '#33333a', x, x.L / 2 - 8.6, x.L / 2 + 8.6, 21.7, 25.6, .5); put(x, x.L / 2, 23.65, .54, 16.4, 3.2, wide, .9); }
  }
  // the entrance: canopy, revolving door, and with a logo its sign and a free-standing board
  const m = w.L * .72, door = w.p(m, 0, -1.2); k.block('metal', '#2f2f35', w, m - 4, m + 4, 3.5, 3.9, 2.2, -1.6); k.lathe('glass', '#6c7b8a', door[0], door[2], [[1.5, 0], [1.5, 3.1]], 20); k.lathe('metal', '#2f2f35', door[0], door[2], [[1.6, 3.1], [1.6, 3.5]], 20); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.box('metal', '#2f2f35', door[0] + Math.cos(a) * 1.5, 0, door[2] + Math.sin(a) * 1.5, .07, 3.1, .07); }
  // where the game lets the player in, for office.js
  const e = w.p(m, 0, 1.4), c = Math.cos(k.t), s = Math.sin(k.t); world.office = { t: k.t, at: k.at, x: k.at[0] + e[0] * c - e[2] * s, z: k.at[2] + e[0] * s + e[2] * c, yaw: Math.atan2(w.n[0], w.n[1]) - k.t, logo };
  if (logo) {
    k.block('metal', '#f3f6f8', w, m - 3.4, m + 3.4, 3.95, 5.25, 2.1, 1.9); put(w, m, 4.6, 2.13, 5.9, 1.15, wide, .35);
    const q = w.p(m - 6.5, 0, 3.4), a = Math.atan2(w.d[1], w.d[0]), g = world.land(-2637 + q[0] * Math.cos(k.t) - q[2] * Math.sin(k.t), 824 + q[0] * Math.sin(k.t) + q[2] * Math.cos(k.t)) - k.at[1]; k.box('metal', '#f3f6f8', q[0], g, q[2], 1.7, 2.7, .35, a); const c = w.p(m - 6.5, 0, 3.4 + .19); k.sign(logo.mark, c[0], g + 1.55, c[2], 1.5, 1.5, w.n, .3);
  }
  return k.build(world.group), k;
}
