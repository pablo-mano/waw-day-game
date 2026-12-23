// Plac Zbawiciela: the church of the Holiest Saviour and the two arcaded houses on the south side. And the main building of the Politechnika.
import { Kit, rect, circle, grow, ccw } from './kit.js';
import { COPPER, win, arch, pillar, pediment, statue } from './route.js';

const GOLD = '#c9a64c', PANE = '#2b3840', NIGHT = '#171513';
const cross = (k, u, y, v, h) => { k.box('bronze', GOLD, u, y, v, h * .07, h, h * .07); k.box('bronze', GOLD, u, y + h * .62, v, h * .5, h * .07, h * .07); };

// ---------- the church; v runs away from the square
export function zbawiciel(world, find) {
  const o = find('zbawiciel', 195.6, 2037.2, 34), k = new Kit(195.75, o.y, 2037, 1), wall = '#ded6c4', trim = '#ece6d8', base = '#a79f90', roof = '#6d7f77';
  const nave = rect(-7.9, -21, 7.9, -3), arms = rect(-18.6, -3.8, 18.6, 10.9), choir = [[-7.9, 10], [7.9, 10], [7.9, 23], [5, 25.7], [-5, 25.7], [-7.9, 23]];
  for (const r of [nave, arms, choir]) {
    k.facade(r, -3, 20, [win(2.6, 4, 1.5, { arch: true, trim }), win(11, 6, 2.3, { arch: true, trim })], { mat: 'plaster', col: wall, bay: 5, pad: .7, min: 4, not: w => w.n[1] < -.9 && r !== arms });
    k.cornice('stone', base, r, [[.25, -3, 1.4]]); k.cornice('stone', trim, r, [[.18, 8.7, 9.2], [.25, 18.4, 18.8], [.5, 18.8, 19.3], [.8, 19.3, 20]]);
  }
  k.gable('metal', roof, [0, -21], [0, 20], 7.9, 20, 29.5); k.gable('metal', roof, [-18.4, 3.55], [18.4, 3.55], 7.3, 20, 29); 
  { const E = [[7.9, 23], [5, 25.7], [-5, 25.7], [-7.9, 23]]; k.face('metal', roof, [[8.4, 20, 20], [8.4, 20, 23.2], [0, 29.5, 20]], [1, 1, 0]); k.face('metal', roof, [[-8.4, 20, 20], [-8.4, 20, 23.2], [0, 29.5, 20]], [-1, 1, 0]); for (let i = 0; i < 3; i++) k.face('metal', roof, [[E[i][0] * 1.05, 20, E[i][1] + .3], [E[i + 1][0] * 1.05, 20, E[i + 1][1] + .3], [0, 29.5, 20]], [0, 1, 1]); }
  // the gables: scrolls at the sides, obelisks on the shoulders, a small pediment on top
  const crown = (w, half) => {
    const m = w.L / 2, S = [[1, 0], [.97, .12], [.82, .2], [.7, .32], [.64, .5], [.62, .56], [.44, .6], [.36, .72], [.33, .84], [.33, .9]], H = 9.8, y = 20;
    for (let i = 0; i + 1 < S.length; i++) { const [a, p] = S[i], [b, q] = S[i + 1], P = (s, h, d) => w.p(m + s * half, y + h * H, d); k.face('plaster', wall, [P(-a, p, .1), P(a, p, .1), P(b, q, .1), P(-b, q, .1)], w.N); k.face('plaster', wall, [P(-a, p, -.6), P(a, p, -.6), P(b, q, -.6), P(-b, q, -.6)], w.N.map(n => -n)); for (const e of [-1, 1]) k.face('stone', trim, [P(e * a, p, .22), P(e * b, q, .22), P(e * b, q, -.7), P(e * a, p, -.7)], [w.d[0] * e, .6, w.d[1] * e]); }
    k.block('stone', trim, w, m - half * .68, m + half * .68, y + 5.35, y + 5.8, .4, -.7); k.block('stone', trim, w, m - half * .4, m + half * .4, y + 8.7, y + 9.1, .4, -.7); pediment(k, wall, trim, w, m - half * .38, m + half * .38, y + 9.1, 1.7, .4, -.7);
    for (const e of [-1, 1]) { for (const s of [.5, .3]) k.block('stone', trim, w, m + e * half * s - .25, m + e * half * s + .25, y + .4, y + 5.3, .28); for (const [s, h, z] of [[.93, .9, 3.2], [.6, 5.8, 2.6]]) { const p = w.p(m + e * half * s, 0, -.25); k.pinnacle('stone', trim, p[0], p[2], y + h, z, .7); } }
    arch(k, 'stone', trim, w, m, y + .9, y + 4.9, 2.3, .16); arch(k, 'glass', PANE, w, m, y + 1.2, y + 4.6, 1.7, .22); const c = w.p(m, 0, -.2); cross(k, c[0], y + 10.7, c[2], 2.4);
  };
  for (const e of [-1, 1]) { const w = e > 0 ? k.side([18.6, -3.8], [18.6, 10.9]) : k.side([-18.6, 10.9], [-18.6, -3.8]); crown(w, 7.3); for (const s of [.5, w.L - .5]) k.block('stone', trim, w, s - .5, s + .5, 1.4, 18.4, .22); }
  // over the crossing
  const drum = circle(4.1, 8, 0, 3.55, Math.PI / 8); k.facade(drum, 24, 30.6, [win(27.3, 2.4, 1.1, { arch: true, trim })], { mat: 'plaster', col: wall, bay: 3, min: 1 }); k.cornice('stone', trim, drum, [[.35, 30.1, 30.6]]);
  k.lathe('bronze', COPPER, 0, 3.55, [[4.5, 30.6], [4.2, 32], [3.2, 33.4], [1.5, 34.4], [.95, 34.6]], 16); k.lathe('bronze', '#40594f', 0, 3.55, [[.8, 34.6], [.8, 36.4]], 8); k.lathe('bronze', COPPER, 0, 3.55, [[1.15, 36.4], [.9, 37], [.3, 37.7], [.06, 38.8]], 8); cross(k, 0, 38.6, 3.55, 1.8);

  // the front between the towers, and the portico before it
  const F = k.side([-7.9, -21], [7.9, -21]), M = F.L / 2; k.panel('plaster', wall, F, 0, F.L, -3, 20); crown(F, 7.6);
  k.block('stone', trim, F, 0, F.L, 18.8, 20, .6); arch(k, 'stone', trim, F, M, 13.2, 18.6, 4.4, .1); arch(k, 'glass', PANE, F, M, 13.5, 18.2, 3.6, .16); for (const s of [-.6, .6]) k.panel('stone', trim, F, M + s - .07, M + s + .07, 13.5, 17.6, .2);
  for (const s of [2.2, F.L - 2.2]) { arch(k, 'plaster', '#b5ab97', F, s, 13.4, 17.8, 1.8, .06); k.block('stone', trim, F, s - 1.2, s + 1.2, 13, 13.4, .5); }
  k.box('stone', '#b3aa9a', 0, -3, -23.3, 16.2, 3.35, 4.9); // floor
  const Q = k.side([-7.9, -24.9], [7.9, -24.9]); for (const s of [1, 5.6, F.L - 5.6, F.L - 1]) { k.block('stone', base, Q, s - .75, s + .75, -3, 1.9, .45, -.9); pillar(k, trim, Q, s, 1.9, 10.6, .56, -.2); const f = k.side([-7.9, -21], [7.9, -21]); k.block('stone', trim, f, s - .5, s + .5, 0, 10.6, .3); }
  k.box('stone', trim, 0, 10.6, -23.3, 16.4, .7, 4.4); k.box('stone', wall, 0, 11.3, -23.3, 16, .8, 4.1); k.box('stone', trim, 0, 12.1, -23.3, 17, .5, 5);
  for (let u = -7.6; u <= 7.7; u += .76) k.lathe('stone', trim, u, -25.3, [[.1, 12.6], [.17, 12.95], [.08, 13.4], [.12, 13.6]], 5); k.box('stone', trim, 0, 13.6, -25.3, 16.2, .24, .5);
  for (const u of [-7.4, -2.3, 2.3, 7.4]) k.box('stone', trim, u, 12.6, -25.3, .8, 1.4, .8); statue(k, trim, [-6.9, 14, -25.3], 3.3, .4); statue(k, trim, [6.9, 14, -25.3], 3.3, 2.7); // St Peter and St Paul
  arch(k, 'stone', trim, F, M, .3, 7.8, 3.9, .1); arch(k, 'bronze', '#4a3626', F, M, .35, 7.2, 3, .16); k.panel('bronze', '#33251a', F, M - .05, M + .05, .35, 5.6, .2); for (const s of [3.3, F.L - 3.3]) { arch(k, 'stone', trim, F, s, .3, 5.6, 2.5, .1); arch(k, 'bronze', '#4a3626', F, s, .35, 5.2, 1.8, .16); }

  // two slim towers
  for (const u of [-9, 9]) {
    const v = -16.2, R = d => rect(u - d, v - d, u + d, v + d), t = R(4); k.walls('plaster', wall, t, -3, 30); k.cornice('stone', base, t, [[.3, -3, 1.4]]); k.cornice('stone', trim, t, [[.22, 11.3, 11.7], [.5, 11.7, 12.3], [.3, 20.2, 20.6], [.6, 20.6, 21.2], [.35, 28.8, 29.3], [.8, 29.3, 30]]); k.cap('stone', trim, R(4.6), 30.02);
    ccw(t).forEach((a, i, r) => { const w = k.side(a, r[(i + 1) % 4]), m = w.L / 2; for (const [y0, y1] of [[1.4, 11.3], [12.3, 20.2], [21.2, 28.8]]) for (const s of [.55, w.L - .55]) k.block('stone', trim, w, s - .5, s + .5, y0, y1, .2);
      for (const [y0, y1, b, c] of [[4, 9, 1.5, PANE], [13.6, 18.6, 1.6, PANE], [22, 27.8, 2.3, NIGHT]]) { arch(k, 'stone', trim, w, m, y0 - .3, y1 + .4, b + .8, .06); arch(k, 'glass', c, w, m, y0, y1, b, .12); k.block('stone', trim, w, m - b / 2 - .5, m + b / 2 + .5, y0 - .65, y0 - .3, .3); } });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.pinnacle('stone', trim, u + a * 3.7, v + b * 3.7, 30, 4.2, .85);
    // the open storey under the spire
    const A = Math.PI / 8, c = circle(3.5, 8, u, v, A); k.walls('stone', wall, c, 30, 32); k.cornice('stone', trim, c, [[.25, 31.6, 32], [.3, 41.4, 41.9], [.7, 41.9, 42.6]]); k.walls('stone', wall, c, 39.8, 41.5); k.lathe('stone', '#8d8576', u, v, [[1.5, 32], [1.5, 40]], 8, A, false); k.cap('stone', '#8d8576', c, 32.01); k.cap('stone', '#6e675b', c, 39.8, -1);
    c.forEach((p, i) => { const w = k.side(p, c[(i + 1) % 8]), n = w.L; k.block('stone', wall, w, 0, .5, 32, 40, 0, -.6); k.block('stone', wall, w, n - .5, n, 32, 40, 0, -.6); k.block('stone', trim, w, -.2, .35, 32, 41.4, .16); k.block('stone', trim, w, n - .35, n + .2, 32, 41.4, .16);
      const r = n / 2 - .5; for (let j = 0; j < 6; j++) { const f = q => { const a = Math.PI * q / 6; return [n / 2 - Math.cos(a) * r, 38.6 + Math.sin(a) * r]; }, [s0, h0] = f(j), [s1, h1] = f(j + 1); k.face('stone', wall, [w.p(s0, h0), w.p(s1, h1), w.p(s1, 40), w.p(s0, 40)], w.N); } });
    k.lathe('bronze', COPPER, u, v, [[4.1, 42.6], [4, 43.2], [3.3, 44.2], [3.35, 45.4], [2.9, 47], [1.9, 48.6], [1.6, 49.4]], 8, A, false); k.lathe('bronze', '#40594f', u, v, [[1.2, 49.4], [1.2, 52.8]], 8, A, false); for (let i = 0; i < 8; i++) { const a = A + i * Math.PI / 4; k.bar('bronze', COPPER, [u + Math.cos(a) * 1.5, 49.4, v + Math.sin(a) * 1.5], [u + Math.cos(a) * 1.5, 52.8, v + Math.sin(a) * 1.5], .13, .13, 5); }
    k.lathe('bronze', COPPER, u, v, [[1.95, 52.8], [1.9, 53.2], [1.45, 54.2], [1.4, 55], [.9, 56.6], [.62, 58.6], [.3, 65], [.1, 72.4]], 8, A, false); k.ball('bronze', GOLD, u, 72.6, v, .42, .42, .42, 8); cross(k, u, 72.9, v, 3);
  }
  return k.build(world.group), k;
}

// ---------- the houses from 1952 with a covered walk behind tall columns
const CENTRE = [199, 1962], DEEP = 3.8;
const ARCS = { mdmW: [[152, 1975.2], [156.3, 1986.7], [162.4, 1995.3], [169.3, 2000.9], [174.5, 2003.4]], mdmE: [[226.4, 2001.7], [231.1, 2000.3], [235.2, 1996.7], [237.4, 1994.3], [240.9, 1989.6], [242.5, 1987], [243.8, 1984.4], [245.8, 1978.6]] };
const back = ([x, z]) => { const l = Math.hypot(x - CENTRE[0], z - CENTRE[1]); return [x + (x - CENTRE[0]) / l * DEEP, z + (z - CENTRE[1]) / l * DEEP]; };
// before the city is built: opens the covered walk in the outline that people bump into; the walls above keep the old one
export function openArcades(world) {
  // the map lays the paving of the middle over its lawns: the paving goes first
  const over = (a, [x, z]) => { const r = a.p[0]; let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z * 10) !== (r[j + 1] > z * 10) && x * 10 < (r[j] - r[i]) * (z * 10 - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
  const paved = world.areas.findIndex(a => a.k === 6 && over(a, [210, 1950])), lawn = world.areas.findIndex(a => a.k === 1 && [[210, 1950], [190, 1978], [215, 1975]].some(p => over(a, p))); if (lawn >= 0 && paved > lawn) world.areas.splice(lawn, 0, ...world.areas.splice(paved, 1));
  for (const [name, arc] of Object.entries(ARCS)) for (const o of world.buildings) if (o.hide === name) {
    const at = p => { for (let i = 0; i < o.r.length; i += 2) if (Math.hypot(o.r[i] / 10 - p[0], o.r[i + 1] / 10 - p[1]) < .3) return i / 2; return -1; }, a = at(arc[0]), b = at(arc[arc.length - 1]); if (a < 0 || b < 0) { console.warn('no arcade:', name); continue; }
    const P = []; for (let i = 0; i < o.r.length; i += 2) P.push([o.r[i] / 10, o.r[i + 1] / 10]);
    const n = P.length, len = (s, e) => (e - s + n) % n, fwd = len(a, b) < len(b, a), s = fwd ? a : b, e = fwd ? b : a, inner = (fwd ? arc : [...arc].reverse()).map(back), rest = []; for (let i = e; ; i = (i + 1) % n) { rest.push(P[i]); if (i === s) break; }
    o.outer = o.r; o.r = [...rest, ...inner].flatMap(p => p.map(q => Math.round(q * 10)));
  }
}
export const tenement = name => (world, find) => {
  const o = world.buildings.find(b => b.hide === name); if (!o) return { tris: 0 };
  const arc = ARCS[name], m = arc[arc.length >> 1], k = new Kit(m[0], o.y, m[1]), wall = '#cfc5b0', stone = '#c4b99f', trim = '#ddd4c0', ring = k.ring({ r: o.outer || o.r }), H = o.h - 1.2, L = p => k.local(...p);
  // the outer line, in the direction that has the square on its outside
  let out = arc.map(L), inn = arc.map(back).map(L); const c = L(CENTRE), w0 = k.side(out[0], out[1]); if (w0.n[0] * (c[0] - out[0][0]) + w0.n[1] * (c[1] - out[0][1]) < 0) { out.reverse(); inn.reverse(); }
  const front = (w, a, b) => { const u = (a[0] + b[0]) / 2, v = (a[1] + b[1]) / 2; return out.some((p, i) => { const q = out[i + 1]; if (!q) return false; const d = Math.hypot(q[0] - p[0], q[1] - p[1]), t = ((u - p[0]) * (q[0] - p[0]) + (v - p[1]) * (q[1] - p[1])) / d / d; return t > 0 && t < 1 && Math.hypot(u - p[0] - (q[0] - p[0]) * t, v - p[1] - (q[1] - p[1]) * t) < 1.2; }); };
  const floors = [0, 1, 2, 3].map(i => win(9.6 + i * 3.3, i ? 1.9 : 2.1, 1.35, { trim, tw: .15, sill: trim, hood: i ? null : trim, lit: true }));
  k.facade(ring, 8, H, floors, { mat: 'plaster', col: wall, bay: 3.3, pad: .35, min: 2.2 });
  k.facade(ring, -3, 8, [win(.6, 3.1, 2.2, { frame: '#3d3a35' }), win(5, 1.9, 1.5, { trim })], { mat: 'stone', col: stone, bay: 4, pad: .5, min: 3, not: front });
  k.cornice('stone', trim, ring, [[.2, 7.7, 8.1], [.4, 8.1, 8.5], [.3, H - .9, H - .5], [.75, H - .5, H]]); k.facade(ring, H, H + 1.2, [], { mat: 'stone', col: trim, bay: 4 }); k.cap('stone', '#8b857a', ring, H + .3); ring.forEach((a, i) => { const w = k.side(ring[(i + 1) % ring.length], a); if (w.L > .03) k.panel('stone', trim, w, 0, w.L, H + .3, H + 1.2, .02); });
  // columns, the ceiling and the shops behind
  const total = out.reduce((s, p, i) => i ? s + Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) : 0, 0), n = Math.round(total / 3.9);
  for (let i = 0; i + 1 < out.length; i++) {
    const f = k.side(out[i], out[i + 1]), g = k.side(inn[i], inn[i + 1]); k.block('stone', trim, f, 0, f.L, 6.9, 8, 0, -1);
    k.face('plaster', '#d8d0c0', [[out[i][0], 6.95, out[i][1]], [out[i + 1][0], 6.95, out[i + 1][1]], [inn[i + 1][0], 6.95, inn[i + 1][1]], [inn[i][0], 6.95, inn[i][1]]], [0, -1, 0]);
    k.wall(g, -3, 7, [win(.4, 3.2, 2.6, { frame: '#3b2f26', fw: .07, lit: true, deep: .2 }), win(4.5, 1.7, 1.7, { trim, lit: true })], { mat: 'stone', col: stone, bay: 3.6, min: 2 });
  }
  for (let i = 0; i <= n; i++) { let s = Math.min(total - .55, Math.max(.55, i / n * total)), j = 0, l; for (; j + 2 < out.length; j++) { l = Math.hypot(out[j + 1][0] - out[j][0], out[j + 1][1] - out[j][1]); if (s <= l) break; s -= l; } const f = k.side(out[j], out[j + 1]), p = f.p(s, 0, -.5); if (i === 0 || i === n) k.box('stone', stone, p[0], -3, p[2], 1, 9.95, 1, Math.atan2(f.d[1], f.d[0])); else k.column('stone', trim, p[0], p[2], -.3, 7.2, .4); }
  for (const [a, b] of [[out[0], inn[0]], [out[out.length - 1], inn[inn.length - 1]]]) for (const w of [k.side(a, b), k.side(b, a)]) k.panel('stone', stone, w, 0, w.L, -3, 7, .01);
  return k.build(world.group), k;
};

// ---------- the main building of the Politechnika: u points out of the front, towards the square
const PW = [-288.25, 1900.25], PA = 25.3, pwAt = (u, v) => { const c = Math.cos(PA * Math.PI / 180), s = Math.sin(PA * Math.PI / 180); return [PW[0] + u * c - v * s, PW[1] + u * s + v * c]; };
export const pwBlocks = world => [{ r: [[-.5, -8.6], [2.3, -8.6], [2.3, 8.6], [-.5, 8.6]].flatMap(p => pwAt(...p).map(q => Math.round(q * 10))), h: 1, y: world.land(...pwAt(1, 0)), g: -1, hide: -1 }]; // the steps
export function politechnika(world, find) {
  const o = find('politechnika', -338.8, 1863.5, 20), k = new Kit(PW[0], 44.3, PW[1], PA), ring = k.ring(o), wall = '#d6c8a9', rust = '#bfb196', trim = '#e6dcc6', metal = '#77807c', T = 19.4;
  const isFront = (w, a, b) => a[0] > -5.45 && b[0] > -5.45;
  // the long sides and the back: a rusticated ground floor and three storeys
  k.facade(ring, -3, 5.4, [win(1, 2.9, 1.7, { arch: true, trim: rust })], { mat: 'stone', col: rust, bay: 3.7, pad: .4, min: 2.4, not: isFront });
  k.facade(ring, 5.4, T, [win(6.5, 2.7, 1.5, { trim, sill: trim, hood: trim }), win(10.9, 2.7, 1.5, { arch: true, trim, sill: trim }), win(15.1, 1.9, 1.4, { trim })], { mat: 'plaster', col: wall, bay: 3.7, pad: .4, min: 2.4, not: isFront });
  k.cornice('stone', trim, ring, [[.25, 5.2, 5.8], [.15, 17.5, 17.9], [.45, 18.4, 18.8], [.9, 18.8, 19.4]]); k.along(ring, 1.1, (u, v, f, w) => { const p = [u + w.n[0] * .4, v + w.n[1] * .4]; k.box('stone', trim, p[0], 18, p[1], .28, .5, .8, Math.atan2(w.d[1], w.d[0])); }, 4);
  // projections with a triangular pediment
  for (const [a, b] of [[[-57.4, 45.5], [-38.6, 37.5]], [[-16.6, 27.3], [-5.2, 22.6]], [[-92.1, 58], [-80.5, 53.4]]]) for (const e of [1, -1]) {
    const w = e > 0 ? k.side(b, a) : k.side([a[0], -a[1]], [b[0], -b[1]]), n = Math.max(3, Math.round(w.L / 3.7)); for (let i = 0; i <= n; i++) { const s = Math.min(w.L - .5, Math.max(.5, i / n * w.L)); k.block('stone', trim, w, s - .4, s + .4, 5.8, 17.5, .5); k.block('stone', trim, w, s - .55, s + .55, 16.7, 17.5, .65); }
    k.block('stone', wall, w, 0, w.L, T, T + .6, .5, -1); pediment(k, wall, trim, w, 0, w.L, T + .6, w.L * .17, 1, -2.5);
  }
  // roofs round the two open courts, and the glass over the great hall
  const holes = o.o.map(h => k.ring({ r: h })), R0 = ccw([[-.6, 13], [-6, 20.6], [-81, 51.4], [-91.5, 55.5], [-114, 5], [-114, -5], [-91.5, -55.5], [-81, -51.4], [-6, -20.6], [-.6, -13]]), R1 = grow(R0, -5), top = 22.2;
  k.cap('metal', metal, ring, T + .02, 1, holes); R0.forEach((a, i) => { const j = (i + 1) % R0.length, b = R0[j]; k.face('metal', metal, [[a[0], T + .1, a[1]], [b[0], T + .1, b[1]], [R1[j][0], top, R1[j][1]], [R1[i][0], top, R1[i][1]]], [b[1] - a[1], 1, a[0] - b[0]]); }); k.cap('metal', metal, R1, top, 1, holes);
  for (const h of holes) h.forEach((a, i) => { const w = k.side(h[(i + 1) % h.length], a); if (w.L > .03) k.wall(w, -1, top, [win(1, 2.4, 1.5), win(6.3, 2.5, 1.5), win(10.9, 2.5, 1.5, { arch: true }), win(15.1, 1.9, 1.4)], { mat: 'plaster', col: wall, bay: 3.9, pad: .4, min: 2.4 }); });
  const hall = circle(15, 5, -34, 0, Math.PI); k.prism('plaster', wall, grow(hall, .3), top - .5, 23.4); k.cornice('metal', '#5d6663', hall, [[.5, 23.2, 23.5]]);
  hall.forEach((a, i) => { const b = hall[(i + 1) % 5], N = 6; for (let r = 0; r < 4; r++) for (let j = 0; j < N; j++) { const P = (t, q) => { const s = 1 - q * .25; return [-34 + (a[0] + 34 + (b[0] - a[0]) * t) * s, 23.5 + q * 1.5, (a[1] + (b[1] - a[1]) * t) * s]; }; k.face('glass', ['#5b7078', '#677c83', '#536971'][(i + j + r) % 3], [P(j / N, r), P((j + 1) / N, r), P((j + 1) / N, r + 1), P(j / N, r + 1)], [0, 1, 0]); if (!r) { const e = P(j / N, 0), f = [-34, 29.5, 0]; k.bar('metal', '#4c5553', e, f, j ? .06 : .16, .04, 4); } } });

  // ---- the front: straight in the middle, round at the corners, one tall order over a rusticated base
  // line(s) walks along it from one long side to the other: where it is and which way it looks
  const EU = 5.7, EV = 8.6, CU = -5.5, CV = 13.4, N = 40, corner = [[0, Math.PI / 2, 0]]; for (let i = 1; i <= N; i++) { const a = Math.PI / 2 * (1 - i / N), b = Math.PI / 2 * (1 - (i - .5) / N); corner.push([corner[i - 1][0] + Math.hypot(EU * Math.sin(b), EV * Math.cos(b)) * Math.PI / 2 / N, a]); }
  const CL = corner[N][0]; // length of a round corner
  const round = e => (s, y, d = 0) => { let i = 0; while (i < N - 1 && corner[i + 1][0] < s) i++; const t = (s - corner[i][0]) / (corner[i + 1][0] - corner[i][0]), a = corner[i][1] + (corner[i + 1][1] - corner[i][1]) * t, nx = Math.cos(a) / EU, nz = Math.sin(a) / EV, l = Math.hypot(nx, nz); return [CU + Math.cos(a) * EU + nx / l * d, y, e * (CV + Math.sin(a) * EV + nz / l * d)]; };
  const flat = (s, y, d = 0) => [d, y, 8.8 - s];
  const curved = (p, len, opens) => { // a wall along p with round-topped openings: [middle, width, bottom, top, colour, how deep]
    const cut = new Set([0, len]); for (let s = .5; s < len; s += .5) cut.add(s); for (const [m, w] of opens) for (let i = 0; i <= 12; i++) cut.add(m - Math.cos(i / 12 * Math.PI) * w / 2); const S = [...cut].sort((a, b) => a - b);
    for (let i = 0; i + 1 < S.length; i++) {
      const a = S[i], b = S[i + 1], c = (a + b) / 2; if (b - a < 1e-4) continue; const q = p(c, 0, 1), z = p(c, 0, 0), to = [q[0] - z[0], 0, q[2] - z[2]], put = (mat, col, y0, y1, y2, d) => k.face(mat, col, [p(a, y0, d), p(b, y0, d), p(b, y2, d), p(a, y1, d)], to); // y1 and y2: the upper edge at a and at b
      for (const [lo, hi, mat, col] of [[-3, 6.2, 'stone', rust], [6.2, T, 'plaster', wall]]) {
        const h = opens.find(h => h[2] >= lo && h[2] < hi && Math.abs(c - h[0]) < h[1] / 2); if (!h) { put(mat, col, lo, hi, hi, 0); continue; }
        const [m, w, y0, y1, tint, deep] = h, r = w / 2, Y = s => y1 - r + Math.sqrt(Math.max(0, r * r - (s - m) ** 2)), A = Y(a), B = Y(b);
        put(mat, col, lo, y0, y0, 0); put(tint === 'door' ? 'bronze' : 'glass', tint === 'door' ? '#4b3322' : tint, y0, A, B, -deep); k.face(mat, col, [p(a, A), p(b, B), p(b, hi), p(a, hi)], to);
        k.face('stone', trim, [p(a, A), p(b, B), p(b, B, -deep), p(a, A, -deep)], [0, -1, 0]); k.face('stone', trim, [p(a, y0), p(b, y0), p(b, y0, -deep), p(a, y0, -deep)], [0, 1, 0]);
        const O = s => { const f = (s - m) / r, g = .32; return [m + f * (r + g), y1 - r + Math.sqrt(Math.max(0, 1 - f * f)) * (r + g)]; }, [oa, ha] = O(a), [ob, hb] = O(b); k.face('stone', trim, [p(a, A, .1), p(b, B, .1), p(ob, hb, .1), p(oa, ha, .1)], to);
      }
    }
    for (const [m, w, y0, y1, tint, deep] of opens) for (const e of [-1, 1]) { const s = m + e * w / 2, i = p(m, y0), j = p(s, y0); k.face('stone', trim, [p(s, y0), p(s, y1 - w / 2), p(s, y1 - w / 2, -deep), p(s, y0, -deep)], [i[0] - j[0], 0, i[2] - j[2]]); const t = e < 0 ? [s - .32, s] : [s, s + .32], q = p(s, 0, 1), z = p(s, 0, 0); k.face('stone', trim, [p(t[0], y0, .1), p(t[1], y0, .1), p(t[1], y1 - w / 2, .1), p(t[0], y1 - w / 2, .1)], [q[0] - z[0], 0, q[2] - z[2]]);
      const x = m + e * w / 6, b0 = -deep + .08; k.face('plaster', '#d9d2c2', [p(x - .06, y0, b0), p(x + .06, y0, b0), p(x + .06, y1 - w * .06, b0), p(x - .06, y1 - w * .06, b0)], [q[0] - z[0], 0, q[2] - z[2]]); if (e > 0 && tint !== 'door') for (const f of [.3, .62]) { const h = y0 + (y1 - y0) * f; for (let c = 0; c < 6; c++) { const s0 = m - w / 2 + w * c / 6, s1 = s0 + w / 6; k.face('plaster', '#d9d2c2', [p(s0, h, b0), p(s1, h, b0), p(s1, h + .13, b0), p(s0, h + .13, b0)], [q[0] - z[0], 0, q[2] - z[2]]); } } }
  };
  // mouldings that follow the line
  const mould = (p, len, step, list) => { for (const [d, y0, y1, c = trim] of list) for (let s = 0; s < len - 1e-6; s += step) { const e = Math.min(len, s + step), q = p((s + e) / 2, 0, 1), z = p((s + e) / 2, 0, 0); k.face('stone', c, [p(s, y0, d), p(e, y0, d), p(e, y1, d), p(s, y1, d)], [q[0] - z[0], 0, q[2] - z[2]]); for (const [y, up] of [[y0, -1], [y1, 1]]) k.face('stone', c, [p(s, y, 0), p(e, y, 0), p(e, y, d), p(s, y, d)], [0, up, 0]); } };
  const order = [[.35, -3, .9, '#a3967d'], [.35, 6, 6.6], [.3, 16.6, 17.2], [.2, 17.2, 18.2, wall], [.7, 18.2, 18.7], [1.1, 18.7, T]];
  const half = (p, s) => { const q = p(s, 0, .3), r = .46, y0 = 7.9, y1 = 16.6, b = p(s, 0, .25), n = p(s, 0, 1), z = p(s, 0, 0), a = Math.atan2(n[2] - z[2], n[0] - z[0]); k.box('stone', trim, b[0], 6.6, b[2], 1.1, 1.3, 1.15, a); k.lathe('stone', trim, q[0], q[2], [[r * 1.3, y0], [r * 1.3, y0 + .3], [r, y0 + .5], [r * .98, y0 + 3], [r * .84, y1 - 1.25], [r * .95, y1 - 1.2], [r * .92, y1 - .9], [r * 1.35, y1 - .55], [r * 1.15, y1 - .5], [r * 1.55, y1 - .15]], 14); k.box('stone', trim, q[0], y1 - .16, q[2], 1.3, .17, 1.3, a); };
  curved(flat, 17.6, [2.95, 8.8, 14.65].flatMap(m => [[m, 2.7, .55, 5.1, 'door', .5], [m, 3.5, 7.6, 15.6, PANE, .55]])); mould(flat, 17.6, 17.6, order); for (const m of [0, 5.87, 11.73, 17.6]) for (const e of [-.62, .62]) if (m + e > 0 && m + e < 17.6) half(flat, m + e);
  for (const e of [-1, 1]) { const p = round(e), W = CL / 2; curved(p, CL, [W / 2 + .35, W * 1.5 - .1].flatMap(m => [[m, 1.7, 1.2, 4.9, PANE, .4], [m, 2.6, 7.6, 15.6, PANE, .5]])); mould(p, CL, .5, order); for (const s of [.45, W - .4, W + .7, CL - .45]) half(p, s);
    // the narrow projections: a relief, a tablet, and an obelisk with a torch above
    const v = e * 11.1, w = e > 0 ? k.side([1.25, 8.8], [1.25, 13.4]) : k.side([1.25, -13.4], [1.25, -8.8]), m = w.L / 2; k.block('stone', rust, w, 0, w.L, -3, 6.2, 0, -3); k.block('stone', wall, w, 0, w.L, 6.2, T, 0, -3); for (const [d, y0, y1, c = trim] of order) k.block('stone', c, w, -d * .5, w.L + d * .5, y0, y1, d * .7, -3);
    k.block('stone', trim, w, .5, w.L - .5, 7.4, 15.9, .14); k.panel('stone', '#c7b998', w, .8, w.L - .8, 7.7, 15.6, .16); arch(k, 'stone', '#a8997a', w, m, 8.2, 12.6, 2, .18); statue(k, trim, w.p(m, 8.3, .4), 3.2, e > 0 ? 1 : 2); k.block('stone', trim, w, m - 1.2, m + 1.2, 7.9, 8.3, .8); k.block('stone', trim, w, m - 1.1, m + 1.1, 13.4, 15, .3); k.lathe('stone', '#a8997a', w.p(m, 0, .2)[0], v, [[.7, 2.4], [.7, 4]], 12); 
    k.box('stone', wall, -.2, T, v, 3.2, 2.6, 4.2); k.box('stone', trim, -.2, T + 2.6, v, 3.6, .4, 4.6); k.lathe('stone', trim, -.2, v, [[1.5, T + 3], [1.1, T + 3.5], [.62, T + 7.2], [.95, T + 7.4], [.75, T + 7.8]], 4, Math.PI / 4, false); k.lathe('bronze', GOLD, -.2, v, [[.4, T + 7.8], [.55, T + 8.3], [.25, T + 9], [0, T + 9.6]], 8); }
  // parapet and the group above the middle: Knowledge with a torch, and those who serve it
  k.box('stone', wall, -.6, T, 0, 1.4, 1.7, 17.6); k.box('stone', trim, -.6, T + 1.7, 0, 1.8, .35, 17.8); k.box('stone', wall, -.6, T + 2, 0, 2.6, 1.5, 7.4); k.box('stone', trim, -.6, T + 3.5, 0, 3, .35, 7.8); { const y = T + 3.85, c = '#d9cdb2'; k.box('stone', c, -.6, y, 0, 1.4, .9, 1.6); statue(k, c, [-.6, y + .9, 0], 4, 0); k.bar('stone', c, [-.6, y + 3.7, .4], [-.4, y + 5.6, 1.1], .17, .12); k.ball('bronze', GOLD, -.4, y + 5.9, 1.15, .24, .4, .24, 8);
    for (const e of [-1, 1]) { k.face('stone', c, [[-.9, y + 3.6, e * .3], [-1.2, y + 5.3, e * 1.5], [-1.2, y + 3.4, e * 1.9], [-.9, y + 2, e * .5]], [1, 0, 0]); k.face('stone', c, [[-.92, y + 3.6, e * .3], [-1.22, y + 5.3, e * 1.5], [-1.22, y + 3.4, e * 1.9], [-.92, y + 2, e * .5]], [-1, 0, 0]); k.box('stone', c, -.6, y, e * 2.1, 1.3, .9, 1.1); statue(k, c, [-.5, y + .7, e * 2.1], 2.3, e); statue(k, c, [-.5, T + 2.05, e * 6.2], 2.6, -e); } }
  // steps and lanterns
  for (const [d, y] of [[2.3, .17], [1.9, .34], [1.5, .5]]) k.box('stone', '#a9a294', d / 2 - .2, -1, 0, d + .4, 1 + y, 17.2 + d * .2);
  for (const v of [-8.2, -2.95, 2.95, 8.2]) { k.box('stone', trim, 1.9, 0, v, .8, 1.3, .8); k.bar('bronze', '#2b302e', [1.9, 1.3, v], [1.9, 3.7, v], .09, .06, 8); for (const e of [-1, 0, 1]) k.ball('lamp', '#fff0cf', 1.9, e ? 3.6 : 4.1, v + e * .45, .2, .22, .2, 8); k.bar('bronze', '#2b302e', [1.9, 3.35, v - .45], [1.9, 3.35, v + .45], .04); }
  return k.build(world.group), k;
}
