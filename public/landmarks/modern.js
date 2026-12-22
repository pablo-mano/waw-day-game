// The National Stadium, the Copernicus Science Centre and Warsaw Spire.
import { Kit, circle, grow, rnd } from './kit.js';

export function narodowy(world, blocks) {
  const k = new Kit(2094, 11.5, -219, 60), big = blocks.filter(o => o.h > 46).sort((a, b) => b.r.length - a.r.length)[0], R = k.ring(big), N = 144, RED = ['#b3202c', '#a81d29', '#bd2a35'], SILVER = ['#dcdcd8', '#cfd0cd', '#e6e5e0'];
  // the outline as a distance from the middle, so that it can be drawn at any height
  const dist = a => { const c = Math.cos(a), s = Math.sin(a); let best = 0; for (let i = 0; i < R.length; i++) { const p = R[i], q = R[(i + 1) % R.length], e = [q[0] - p[0], q[1] - p[1]], D = c * e[1] - s * e[0]; if (Math.abs(D) < 1e-9) continue; const t = (p[0] * e[1] - p[1] * e[0]) / D, m = (p[0] * s - p[1] * c) / D; if (t > 0 && m >= -.001 && m <= 1.001) best = Math.max(best, t); } return best; };
  const raw = Array.from({ length: N }, (_, i) => dist(i / N * Math.PI * 2)), far = raw.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += raw[(i + j + N) % N]; return s / 7; }), P = (i, y, f, d = 0) => { const a = i / N * Math.PI * 2, r = far[(i + N) % N] * f + d; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, lean = y => .865 + (y - 14) / 32 * .135, E = (i, y, A, B) => { const a = i / N * Math.PI * 2; return [Math.cos(a) * A, y, Math.sin(a) * B]; };
  // the woven basket: panels that lean in and out by turns, red and silver
  const rows = 11, y0 = 14.5, dy = 2.85; for (let r = 0; r < rows; r++) for (let i = 0; i < N; i++) {
    const a = y0 + r * dy, b = a + dy * .93, up = (i + r) % 2, red = (i + r * 3) % 4 < 2 !== (r % 4 === 3), c = (red ? RED : SILVER)[Math.floor(rnd(i * 3.7 + r * 11.3) * 3)], lo = up ? .9 : -.5, hi = up ? -.5 : .9; const A = P(i, a, lean(a), lo), B = P(i + 1, a, lean(a), lo), C = P(i + 1, b, lean(b), hi), D = P(i, b, lean(b), hi), n = [A[0] + B[0], 0, A[2] + B[2]]; k.face('metal', c, [A, B, C, D], n);
  }
  const loop = (mat, col, f, g, to, n = N) => { for (let i = 0; i < n; i++) k.face(mat, col, [f(i), f(i + 1), g(i + 1), g(i)], to(f(i))); }, out = p => [p[0], 0, p[2]], inn = p => [-p[0], 0, -p[2]], up = () => [0, 1, 0], down = () => [0, -1, 0];
  loop('metal', '#8f9594', i => P(i, y0, lean(y0), -1.4), i => P(i, 46, 1, -1.4), out); loop('glass', '#33434a', i => P(i, 9.5, .85), i => P(i, y0, .85), out); loop('stone', '#a9a59b', i => P(i, y0, .85), i => P(i, y0, lean(y0), 1), down);
  for (let i = 0; i < N; i += 2) { k.bar('metal', '#d9dbd8', P(i, 10, .845, 2), P(i, 47.5, 1.004, 1.2), .3, .26, 5); } // the slanted masts and the ring that holds the roof
  loop('metal', '#d9dbd8', i => P(i, 46.4, 1, 1.8), i => P(i, 48, 1, 1.8), out); loop('metal', '#d9dbd8', i => P(i, 48, 1, 1.8), i => P(i, 48, 1, -1.2), up);
  // the roof: folded white cloth out to a glass ring, open in the middle
  const inner = (i, y, d = 0) => E(i, y, 70 + d, 52 + d); for (let i = 0; i < N; i++) { const h = i % 2 ? .9 : -.9, g = i % 2 ? -.9 : .9; const p = [P(i, 47.2 + h, 1, -1), P(i + 1, 47.2 + g, 1, -1), inner(i + 1, 43.5 + g * .5), inner(i, 43.5 + h * .5)]; k.face('plaster', '#ebe8df', p, [0, 1, 0]); k.face('plaster', '#c9c5ba', p.map(q => [q[0], q[1] - .1, q[2]]), [0, -1, 0]); if (i % 4 === 0) k.bar('metal', '#e8e9e6', P(i, 47.8, 1), inner(i, 45), .12, .12, 4); }
  loop('glass', '#5b6d74', i => inner(i, 43.6), i => inner(i, 43.6, -6), up); loop('glass', '#5b6d74', i => inner(i, 43.5), i => inner(i, 43.5, -6), down);
  // the needle over the pitch, hung on cables
  k.lathe('metal', '#e4e6e3', 0, 0, [[.1, 34], [1.5, 40], [2.4, 46], [2.4, 54], [1.4, 66], [.5, 84], [.05, 98]], 14); for (let i = 0; i < N; i += 6) { const a = i / N * Math.PI * 2; k.bar('metal', '#c4c8c6', inner(i, 43.6, -5), [Math.cos(a) * 2, 53, Math.sin(a) * 2], .07, .07, 4); k.bar('metal', '#c4c8c6', inner(i, 43.4, -5), [Math.cos(a) * 1.5, 40, Math.sin(a) * 1.5], .07, .07, 4); }
  // the stands and the pitch
  const tier = (A, B, a, C, D, b, steps) => { for (let s = 0; s < steps; s++) { const L = t => [A + (C - A) * t, B + (D - B) * t, a + (b - a) * t], p = L(s / steps), q = L((s + 1) / steps); for (let i = 0; i < N; i++) k.face('plaster', rnd(Math.floor(i / 6) + s * 9.1) > .35 ? '#b32833' : '#cfd0cb', [E(i, p[2], p[0], p[1]), E(i + 1, p[2], p[0], p[1]), E(i + 1, q[2], q[0], q[1]), E(i, q[2], q[0], q[1])], [-Math.cos(i / N * 6.283), 1.6, -Math.sin(i / N * 6.283)]); } };
  tier(64, 47, 2.6, 98, 79, 15, 6); tier(96, 77, 20, 126, 106, 40, 6); loop('stone', '#9a978f', i => E(i, 15, 98, 79), i => E(i, 20, 96, 77), inn); loop('stone', '#8b887f', i => E(i, 0, 64, 47), i => E(i, 2.6, 64, 47), inn); loop('stone', '#a19c90', i => E(i, 1.02, 64, 47), i => E(i, 1.02, 1, 1), up);
  for (let i = 0; i < 12; i++) k.box('plaster', i % 2 ? '#4f8a3c' : '#5a9645', -52.5 + 4.375 + i * 8.75, .95, 0, 8.75, .15, 68); const ln = (u0, v0, u1, v1) => k.box('plaster', '#f2f2ee', (u0 + u1) / 2, 1.08, (v0 + v1) / 2, Math.abs(u1 - u0) + .15, .05, Math.abs(v1 - v0) + .15);
  ln(-52, -33.5, 52, -33.5); ln(-52, 33.5, 52, 33.5); for (const u of [-52, 0, 52]) ln(u, -33.5, u, 33.5); for (const e of [-1, 1]) { ln(e * 35.5, -20, e * 35.5, 20); for (const v of [-20, 20]) ln(e * 35.5, v, e * 52, v); }
  return k.build(world.group), k;
}

export function kopernikC(world, blocks) {
  const main = blocks.reduce((a, b) => area(a) > area(b) ? a : b), k = new Kit(935, main.y, -481, 51.4), PAL = ['#b98f6c', '#a87a58', '#c9b295', '#8f6a50', '#d5c7ae', '#a39684', '#bfa27c', '#7d6b5c'], H = 13;
  // walls of fibre-cement panels in many earth colours, with windows scattered between them
  const skin = (ring, y0, y1, seed) => ring.forEach((a, e) => { const w = k.side(a, ring[(e + 1) % ring.length]); if (w.L < .3) return; const m = Math.max(1, Math.round(w.L / 1.6)), R = Math.max(1, Math.round((y1 - y0) / 2.2)), h = (y1 - y0) / R; k.panel('stone', '#6b5d50', w, 0, w.L, y0, y1, 0); for (let j = 0; j < R; j++) for (let i = 0; i < m; i++) { const q = rnd(i * 5.1 + j * 13.7 + e * 31 + seed), s0 = i / m * w.L, s1 = (i + 1) / m * w.L; if (q > .84 || rnd(Math.floor(i / 5) * 3.3 + j * 7.7 + e) > .9) k.panel('glass', '#34454d', w, s0 + .06, s1 - .06, y0 + j * h + .06, y0 + (j + 1) * h - .06, .04); else k.block('plaster', PAL[Math.floor(q / .84 * PAL.length)], w, s0 + .04, s1 - .04, y0 + j * h + .04, y0 + (j + 1) * h - .04, .1 + rnd(q * 99) * .08); } });
  for (const o of blocks) {
    const r = k.ring(o), a = area(o), m = o.m || 0;
    if (o === main || m) { // two storeys; the ground floor is glass
      k.walls('glass', '#2d3d44', r, m ? 5 : -2, 4.4); if (m) k.cap('plaster', '#cfc8bb', r, 4.4, -1); skin(r, 4.4, H, o.h + a); const inn = grow(r, -.5); k.cap('stone', '#b5ab98', r, H); k.cornice('stone', '#8b7a69', r, [[.12, H - .25, H + .5]]); k.cap('plaster', '#7c9150', grow(r, -3), H + .06);
      if (o === main) { // the roof garden: paths, beds and slanted skylights
        for (let i = 0; i < 26; i++) { const u = -52 + rnd(i * 3.1) * 104, v = -34 + rnd(i * 7.7) * 68; if (!inside(inn, u, v, 6)) continue; const s = 1.5 + rnd(i * 5.3) * 2.6; if (i % 3) k.ball('plaster', ['#5f7b3c', '#8a9a55', '#6d8a45'][i % 3], u, H, v, s, s * .55, s, 8); else { k.lathe('glass', '#465a62', u, v, [[s * 1.1, H], [s * .5, H + 3.2]], 6, i, false); k.lathe('metal', '#c8c5bc', u, v, [[s * .5, H + 3.2], [0, H + 3.3]], 6, i, false); } }
      }
    } else { k.walls('glass', '#33434a', r, -2, o.h - .5); k.prism('stone', '#b5ab98', grow(r, .3), o.h - .5, o.h); }
  }
  { // the planetarium: a great boulder with flat faces
    const [u, v] = k.local(981, -501), n = 9, ring = (s, y, t) => Array.from({ length: n }, (_, i) => { const a = (i + t) / n * Math.PI * 2, r = 15.5 * s * (.88 + rnd(i * 4.7 + y) * .24); return [u + Math.cos(a) * r, y + (rnd(i * 9.1 + y) - .5) * 1.6, v + Math.sin(a) * r]; }), L = [ring(.86, -1.5, 0), ring(1.02, 6, .5), ring(.84, 12.5, 0), ring(.4, 16.5, .5)], c = ['#c4b7a2', '#b7a992', '#cdc1ad', '#ab9d87'];
    L.slice(0, 3).forEach((A, j) => { const B = L[j + 1]; for (let i = 0; i < n; i++) { const i1 = (i + 1) % n, s = j % 2, T = s ? [[A[i], B[i1], A[i1]], [A[i], B[i], B[i1]]] : [[A[i], A[i1], B[i]], [A[i1], B[i1], B[i]]]; for (const t of T) { const g = [0, 1, 2].map(q => (t[0][q] + t[1][q] + t[2][q]) / 3); k.face('plaster', c[Math.floor(rnd(i * 3 + j * 7 + g[0]) * 4)], t, [g[0] - u, j > 1 ? 9 : 0, g[2] - v]); } } }); k.face('plaster', c[0], L[3], [0, 1, 0]);
  }
  return k.build(world.group), k;
}
const area = o => { let a = 0; for (let i = 0, n = o.r.length; i < n; i += 2) a += o.r[i] * o.r[(i + 3) % n] - o.r[(i + 2) % n] * o.r[i + 1]; return Math.abs(a) / 200; };
const inside = (r, u, v) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > v) !== (r[j][1] > v) && u < (r[j][0] - r[i][0]) * (v - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

export function spire(world, find) {
  const o = find('spire', -2107.2, 592, 180), k = new Kit(-2107, o.y, 592, 109), base = k.ring(o), waist = y => .92 + .08 * ((y - 88) / 92) ** 2, at = (y, f = 1) => base.map(p => [p[0], p[1] * waist(y) * f]);
  // u is the long axis. The two long glass skins bend inwards at the waist and rise above the roof
  k.curtain(y => at(y), -1, 180, { floor: 4, bay: 1.5, slab: .7, slabCol: '#9fb0b6', fin: '#c3ced1', glass: ['#4f6a75', '#5a7681', '#46606b', '#64808a'], min: .4 }); k.cap('metal', '#7d8587', at(180), 180);
  const hi = 197, A = at(180), n = A.length; for (let i = 0; i < n; i++) { const a = A[i], b = A[(i + 1) % n], w = k.side(a, b); if (Math.abs(w.n[1]) < .55) continue; const top = p => hi - (p[0] / 30) ** 2 * 11, m = Math.max(1, Math.round(w.L / 1.5)); for (let j = 0; j < m; j++) { const s0 = j / m * w.L, s1 = (j + 1) / m * w.L, p = w.p(s0, 180), q = w.p(s1, 180), f = [p, q, [q[0], top(q), q[2] * 1.05], [p[0], top(p), p[2] * 1.05]]; k.face('glass', '#6b8893', f, w.N); k.face('glass', '#5d7a85', f, w.N.map(v => -v)); k.bar('metal', '#c3ced1', f[0], f[3], .07, .07, 4); } }
  for (const s of [.1, .3, .5, .7, .9]) { const w = k.side([-26, 0], [26, 0]), p = w.p(s * w.L, 0); k.bar('metal', '#aab4b7', [p[0], 190, -14], [p[0], 190, 14], .2, .2, 5); }
  for (const [x, z] of [[-2106.7, 575.1], [-2095.5, 579.1]]) { const [u, v] = k.local(x, z); k.lathe('metal', '#d5dadb', u, v, [[.9, 180], [.8, 200], [.45, 212], [.1, 220]], 10); }
  k.cornice('metal', '#c3ced1', at(0, 1.0), [[2.2, 6.2, 6.8]]); // a canopy round the foot
  return k.build(world.group), k;
}
