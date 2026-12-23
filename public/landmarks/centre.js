// The city centre: Warszawa Centralna, the Palace of Culture, Złote Tarasy, Varso Tower, the LIM Center and Złota 44.
import * as THREE from '../lib/three.module.min.js';
import { Kit, rect, grow, picture, rnd } from './kit.js';

const PI = Math.PI;

export function centralna(world, find) {
  const k = new Kit(-806, world.land(-806, 966), 966, -19.2), black = '#3a3f42', panel = '#474c4f', pale = '#b9b5aa', rib = '#a29e94', conc = '#a8a398', steel = '#8b8f90', white = '#e6e4de';
  const glass = ['#2b3d45', '#304550', '#364d57', '#293a41', '#3d5660'], smooth = t => t * t * (3 - 2 * t);
  // the roof: valleys over the two rows of pillars, a low vault between them and wings that sweep up at the long edges
  const top = v => { const a = Math.abs(v); return a < 21 ? 17.9 - 1.15 * smooth(a / 21) : 16.75 + 1.75 * smooth((a - 21) / 22); };
  const under = v => { const a = Math.abs(v); return a < 19.6 ? 12.3 + 3.1 * Math.pow(Math.cos(a / 19.6 * PI / 2), .8) : a < 22.4 ? 12.3 : 12.3 + 4.9 * Math.pow((a - 22.4) / 20.6, .82); };
  const end = v => { const a = Math.abs(v); return a < 21 ? 68.7 + 1.4 * a / 21 : 70.1 - 4 * (a - 21) / 22; };
  const V = []; for (let i = -24; i <= 24; i++) V.push(i / 24 * 43); V.push(-22.4, -19.6, 19.6, 22.4); V.sort((a, b) => a - b);
  for (let i = 0; i + 1 < V.length; i++) {
    const a = V[i], b = V[i + 1], ea = end(a), eb = end(b);
    k.face('metal', '#a9aca9', [[-ea, top(a), a], [ea, top(a), a], [eb, top(b), b], [-eb, top(b), b]], [0, 1, 0]); k.face('plaster', pale, [[-ea, under(a), a], [ea, under(a), a], [eb, under(b), b], [-eb, under(b), b]], [0, -1, 0]);
    for (const s of [-1, 1]) k.face('plaster', '#c4c0b4', [[s * ea, under(a), a], [s * eb, under(b), b], [s * eb, top(b), b], [s * ea, top(a), a]], [s, 0, 0]);
    // seams on top, corrugated sheet below
    for (let u = -63; u <= 63; u += 4.2) k.face('metal', '#8f9390', [[u, top(a) + .1, a], [u + .35, top(a) + .1, a], [u + .35, top(b) + .1, b], [u, top(b) + .1, b]], [0, 1, 0]);
    if (Math.abs(a + b) / 2 > 19) for (let u = -65; u <= 65; u += 1.3) for (const [q, d] of [[u, -1], [u + .4, 1]]) k.face('plaster', rib, [[q, under(a), a], [q, under(b), b], [q, under(b) - .22, b], [q, under(a) - .22, a]], [d, 0, 0]);
    if (Math.abs(a + b) / 2 > 19) for (let u = -65; u <= 65; u += 1.3) k.face('plaster', '#cbc7bb', [[u, under(a) - .22, a], [u + .4, under(a) - .22, a], [u + .4, under(b) - .22, b], [u, under(b) - .22, b]], [0, -1, 0]);
  }
  // the ribbed ends of the roof
  for (const s of [-1, 1]) for (let v = -42.6; v < 42.6; v += .62) if (Math.abs(Math.abs(v) - 21) > 1.7) k.face('plaster', '#dcd8cc', [[s * (end(v) + .1), under(v), v], [s * (end(v + .3) + .1), under(v + .3), v + .3], [s * (end(v + .3) + .1), top(v + .3), v + .3], [s * (end(v) + .1), top(v), v]], [s, 0, 0]);
  for (const s of [-1, 1]) for (const v of [-21, 21]) { k.box('metal', '#c9c6bb', s * 70.2, 12, v, .5, 4.9, 3, 0); for (let y = 12.7; y < 16.5; y += .75) for (const q of [-1, 1]) k.box('metal', '#6f716f', s * 70.5, y, v + q, .16, .2, .2); }
  // long edges: a deep white band that carries the station's name
  const red = '#c8202c';
  for (const s of [-1, 1]) {
    k.box('plaster', white, 0, 17, s * 43.1, 132, 1.75, .5); k.box('metal', '#77797a', 0, 18.75, s * 43.1, 132.4, .16, .8); k.box('metal', '#77797a', 0, 16.85, s * 43.1, 132.4, .15, .8);
    for (const u of [-54, 0, 54]) for (let i = 0; i < 4; i++) for (const [a, b] of [[0, 1], [1, 0]]) { const x = u - 5 + i * 2.5 + b * 1.25, z = s * 43.37; k.face('plaster', red, [[x, 17.1 + b * 1.5, z], [x + .8, 17.1 + b * 1.5, z], [x + 2.05, 17.1 + a * 1.5, z], [x + 1.25, 17.1 + a * 1.5, z]], [0, 0, s]); }
  }
  // pillars that widen under the roof
  for (const u of [-62, 62]) for (const v of [-21, 21]) { k.box('stone', conc, u, -1, v, 2.1, 10, 1.5); const f = (y, w, d) => rect(u - w / 2, v - d / 2, u + w / 2, v + d / 2); const a = f(0, 2.1, 1.5), b = f(0, 7, 3.2); a.forEach((p, i) => { const j = (i + 1) % 4; k.face('stone', conc, [[p[0], 9, p[1]], [a[j][0], 9, a[j][1]], [b[j][0], 12.4, b[j][1]], [b[i][0], 12.4, b[i][1]]], [a[j][1] - p[1], 0, p[0] - a[j][0]]); }); }
  for (const u of [-37, -12.4, 12.4, 37]) for (const s of [-1, 1]) k.box('stone', conc, u, 3, s * 27.6, 1, under(27.6) - 3, 1);
  // ground floor, shops and doors under a canopy
  const base = k.ring(find('centralna', -805, 969, 3.3)); k.facade(base, -2, 3.3, [{ y: .15, h: 2.65, w: 3.2, deep: .25, lit: true, frame: black, cross: .8 }], { mat: 'plaster', col: panel, bay: 3.7, min: 3 });
  k.cap('stone', '#77736b', base, 3.3); k.cornice('metal', steel, base, [[1.6, 3.25, 3.55]]);
  // the hall: dark panels with a ribbon of windows, and glass from there up to the roof
  const U = 47, Z = 25.4, H = rect(-U, -Z, U, Z);
  k.facade(H, 3.3, 9.2, [{ y: 5, h: 2.6, w: 3.6, deep: .25, frame: black, fw: .05, cross: 0, glass }], { mat: 'metal', col: black, bay: 3.9 });
  k.cornice('metal', '#4c5153', H, [[.35, 9.05, 9.35], [.2, 3.5, 3.7]]);
  for (const s of [-1, 1]) {
    const n = 24; for (let i = 0; i < n; i++) { // ends, under the vault
      const a = -Z + i * 2 * Z / n, b = a + 2 * Z / n, q = (v, e = 0) => [s * (U + e), under(v) + .1, v]; k.face('glass', glass[i % 5], [[s * U, 9.2, a], [s * U, 9.2, b], q(b), q(a)], [s, 0, 0]); k.box('metal', '#5b6062', s * (U + .06), 9.2, a, .14, Math.max(.2, under(a) - 9.1), .12);
    }
    k.box('metal', '#5b6062', s * (U + .05), 11.2, 0, .1, .12, 2 * Z);
    for (let i = 0; i < 48; i++) { const a = -U + i * U / 24, b = a + U / 24; k.face('glass', glass[(i * 7) % 5], [[a, 9.2, s * Z], [b, 9.2, s * Z], [b, under(Z) + .1, s * Z], [a, under(Z) + .1, s * Z]], [0, 0, s]); k.box('metal', '#5b6062', a, 9.2, s * (Z + .06), .12, under(Z) - 9.1, .14); }
  }
  const name = picture(2048, 192, (g, w, h) => { g.font = '600 168px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f4f1e8'; g.fillText('WARSZAWA CENTRALNA', w / 2, h / 2 + 8, w - 40); });
  for (const s of [-1, 1]) { k.box('metal', black, s * (U + .45), 9.4, 0, .3, 2.9, 31); k.sign(name, s * (U + .64), 10.85, 0, 30, 2.8, [s, 0], .5); k.box('metal', black, 0, 9.55, s * (Z + .45), 31, 2.8, .3); k.sign(name, 0, 10.75, s * (Z + .64), 30, 2.75, [0, s], .5); }
  return k.build(world.group), k;
}

export function* palace(world, find) {
  const k = new Kit(-600.5, 40.5, 638.3, 70.128), st = '#c3b597', lt = '#d3c7ac', dk = '#a59878', cu = '#6f7f6c', ring = (x, z, h) => k.ring(find('palace', x, z, h)), frame = '#8f8a7c';
  const win = (y, h, w, more = {}) => ({ y, h, w, deep: .35, frame, sill: dk, ...more });
  yield;
  // ---- the lower palace, 18 m
  const base = ring(-601, 638, 18).filter((p, i, a) => { const q = a[(i + 1) % a.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > .4; });
  const front = (a, b) => a[1] < -51 && b[1] < -51 && Math.abs(a[0]) < 24 && Math.abs(b[0]) < 24, holes = (find('palace', -601, 638, 18).o || []).map(r => k.ring({ r }));
  const low = { mat: 'stone', col: st, bay: 4.6, min: 3.6, pier: [.75, .32, 1.4, 14.6], pierCol: lt }, rows = [win(1.9, 2.5, 1.7), win(6, 4.6, 1.9, { trim: lt, hood: lt, cross: .72 }), win(12.1, 1.7, 1.7)];
  k.facade(base, -4, 15.1, rows, { ...low, not: (w, a, b) => front(a, b) }); for (const h of holes) k.facade([...h], -1, 15.1, rows, { ...low, not: () => true });
  holes.forEach(h => { const r = [...h]; r.forEach((a, i) => { const w = k.side(r[(i + 1) % r.length], a); k.wall(w, -1, 18, rows, { mat: 'stone', col: st, bay: 4.6, min: 3.6 }); }); });
  k.cornice('stone', lt, base, [[.25, .9, 1.4], [.35, 15.1, 15.7], [.7, 15.7, 16.1], [1.05, 16.1, 16.6]]); k.walls('stone', st, base, 15.1, 18.3);
  for (const w of [base]) k.along(w, 1.05, (u, v) => k.box('stone', dk, u, 15.35, v, .5, .55, .5), 2); // brackets under the cornice
  { const v = base.map(p => p), T = capWithHoles(v, holes); for (const t of T) k.face('stone', '#8f897d', t.map(p => [p[0], 17.2, p[1]]), [0, 1, 0]); }
  k.along(base, 9.2, (u, v, corner) => corner && k.pinnacle('stone', lt, u, v, 18.2, 2.6, .9), 12);
  yield;
  // ---- the main entrance: a deep porch behind eight columns
  k.box('stone', '#8b8168', -1, -1, -43.2, 42, 19, .6); for (const s of [-22, 19.8]) k.box('stone', st, s + (s < 0 ? 1.2 : -1.2), -2, -47.6, 2.4, 20, 9);
  k.box('stone', st, -1.1, 13.2, -47.6, 42, 5, 9); k.box('stone', lt, -1.1, 12.9, -47.6, 43, .7, 9.6); k.box('stone', lt, -1.1, 16, -47.6, 43.6, .7, 10.4); k.box('stone', '#a39a86', -1.1, -1.5, -47.6, 42, 2, 9);
  for (let i = 0; i < 8; i++) { const u = -17.3 + i * 4.62; k.column('stone', lt, u, -50.4, .5, 12.5, .78, 18); }
  for (let i = 0; i < 7; i++) { const u = -15 + i * 4.62; k.box('glass', '#4a3a28', u, .5, -43.6, 2.3, 4.2, .2); k.box('glass', '#26343a', u, 5.6, -43.6, 2.3, 5.4, .2); k.box('bronze', '#4d4130', u, 4.7, -43.6, 2.7, .7, .3); }
  for (let i = 0; i < 9; i++) k.box('stone', '#a7a08f', -1.1, -1.6 - i * .02, -52.6 - i * .36, 44, 2.1 - i * .22, .4);
  const pk = picture(2048, 128, (g, w, h) => { g.fillStyle = '#6d6146'; g.font = '600 100px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PAŁAC   KULTURY   I   NAUKI', w / 2, h / 2 + 6, w - 60); }); k.sign(pk, -1.1, 14.8, -52.16, 34, 2.1, [0, -1]);
  yield;
  // ---- blocks that rise out of the lower palace
  const upper = (x, z, h) => { const r = ring(x, z, h); k.facade(r, 16.5, h - .9, h > 25 ? [win(19.2, 2.3, 1.5), win(23.6, 2.6, 1.5)] : [win(18.9, 1.6, 1.3)], { mat: 'stone', col: st, bay: 4, min: 3 }); k.cornice('stone', lt, r, [[.3, h - 1.6, h - 1.1], [.65, h - 1.1, h - .6]]); k.walls('stone', st, r, h - .9, h + .4); k.cap('stone', '#8f897d', r, h); return r; };
  for (const [x, z, h] of [[-631, 750, 22.5], [-565, 626, 22.5], [-696, 571, 22.5], [-504, 703, 22.5], [-570, 525, 22.5], [-617, 596, 30], [-585, 678, 30], [-637, 651, 22.5]]) upper(x, z, h);
  { // the round Congress Hall on the west side, with columns round its drum
    const r = upper(-677, 663, 22.5), c = [-.5, 85]; k.lathe('metal', '#7f8780', c[0], c[1], [[25, 22.5], [24, 24.4], [17, 26.4], [8, 27.5], [0, 27.8]], 40);
    r.forEach((p, i) => { const q = r[(i + 1) % r.length]; if (p[1] > 90 && q[1] > 90) k.box('stone', lt, p[0], 17.5, p[1], .7, 4, .7, Math.atan2(p[1] - c[1], p[0] - c[0])); });
    base.forEach(p => { if (p[1] > 92) { const a = Math.atan2(p[1] - 86, p[0]); k.column('stone', lt, p[0] + Math.cos(a) * .7, p[1] + Math.sin(a) * .7, 1, 14, .62, 12); } });
  }
  // the four side palaces: columned porches at both ends
  for (const [u, v0, v1] of [[132.6, 59.6, 72.9], [131.9, -74.8, -61], [-133.4, 60.9, 75.3], [-134, -73.3, -59.8]]) { const s = Math.sign(u), m = (v0 + v1) / 2; for (let i = 0; i < 5; i++) k.column('stone', lt, u + s * 1.7, m - 6 + i * 3, .4, 13.6, .62, 12); k.box('stone', lt, u + s * 1.4, 14, m, 3.6, 1.3, 14.6); k.box('stone', '#a7a08f', u + s * 1.6, -2.6, m, 4.4, 3, 15); }
  yield;
  // ---- towers
  const floors = (y0, n, step, w, h) => Array.from({ length: n }, (_, i) => win(y0 + i * step, h, w, { sill: null, cross: 0, deep: .5, thin: true }));
  const crown = (r, y, big) => { // the attic: cornice, arcade, parapet with spikes
    k.cornice('stone', lt, r, [[.35, y - .5, y], [.75, y, y + .5], [1.1, y + .5, y + 1]]); k.facade(r, y, y + 5, [win(y + 1.6, 2.3, 1.1, { arch: true, sill: null, frame: null })], { mat: 'stone', col: st, bay: 2.3, min: 1.6 }); k.cornice('stone', lt, r, [[.3, y + 4.5, y + 5], [.6, y + 5, y + 5.4]]);
    k.walls('stone', st, r, y + 5, y + 6.2); k.walls('stone', st, grow(r, -.5), y + 6.2, y + 5); k.cornice('stone', lt, grow(r, -.5), [[.5, y + 6.1, y + 6.2]]); k.cap('stone', '#8f897d', r, y + 5.1); k.along(r, big ? 2.9 : 2.7, (u, v, c) => k.pinnacle('stone', lt, u, v, y + 6, c ? 4.4 : 2.3, c ? 1 : .6), 1.6);
  };
  for (const [a, b, c, d] of [[16.6, 13.6, 34.2, 31.8], [16.6, -31.7, 34.2, -13.9], [-36.1, -31.8, -18, -14.1], [-35.7, 15, -17.8, 32.5]]) {
    const r = rect(a, b, c, d); k.facade(r, 16.5, 60.5, floors(20.5, 11, 3.6, 1.5, 2.3), { mat: 'stone', col: st, bay: 3.05, pad: 1.1, pier: [.9, .6, 18, 59.6], pierCol: lt, spandrel: '#8d8168' }); crown(r, 60.5);
  }
  const shaft = ring(-601, 638, 139); k.facade(shaft, 16.5, 131.4, floors(21, 30, 3.66, 1.5, 2.4), { mat: 'stone', col: st, bay: 2.95, min: 2, pier: [.9, .65, 18, 130.4], pierCol: lt, spandrel: '#8d8168' }); crown(shaft, 131.4, true);
  for (const [u, v] of [[21.4, 21.8], [21.4, -21], [-22, -21], [-22, 22.2]]) k.pinnacle('stone', lt, u, v, 137, 8, 1.7);
  // upper stages
  const sq = h => rect(-h, -h, h, h);
  k.facade(sq(11.4), 136, 146, floors(138.6, 2, 3.6, 1.4, 2.3), { mat: 'stone', col: st, bay: 2.9, pad: 1, pier: [.7, .4], pierCol: lt }); k.cornice('stone', lt, sq(11.4), [[.4, 145.5, 146], [.8, 146, 146.5]]); k.cap('stone', dk, sq(11.4), 146.4); k.along(sq(11.2), 3.8, (u, v, c) => k.pinnacle('stone', lt, u, v, 146.4, c ? 5 : 2.4, c ? 1.1 : .6));
  k.facade(sq(8.7), 146, 164, [win(148.4, 2.2, 1.3), win(152.6, 7.6, 2, { arch: true, deep: 1.3, sill: null, frame: null, trim: lt, glass: ['#14181a', '#1b2022'] })], { mat: 'stone', col: st, bay: 3.2, pad: .8, pier: [.6, .4, 146.5, 161.5], pierCol: lt });
  k.cornice('stone', lt, sq(8.7), [[.4, 161.4, 161.9], [.9, 161.9, 162.4], [.25, 151.2, 151.6]]); k.cap('stone', dk, sq(8.7), 164); k.along(sq(8.5), 2.85, (u, v, c) => k.pinnacle('stone', lt, u, v, 163.6, c ? 6 : 3, c ? 1.2 : .7));
  // the clock stage; each face is 6.3 m across
  k.walls('stone', st, sq(6.2), 163, 180.5); for (const u of [-5.6, 5.6]) for (const v of [-5.6, 5.6]) k.box('stone', lt, u, 163, v, 1.9, 17.4, 1.9); k.cornice('stone', lt, sq(6.2), [[.5, 167.4, 167.9], [.5, 179, 179.6], [1, 179.6, 180.4]]); k.cap('stone', dk, sq(6.4), 180.4);
  const clock = picture(512, 512, (g, w) => { const c = w / 2; g.translate(c, c); g.fillStyle = '#efe9d6'; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = '#4b4636'; g.stroke(); g.fillStyle = '#2b2a26'; for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * PI / 30); g.fillRect(i % 5 ? -2 : -8, -228, i % 5 ? 4 : 16, i % 5 ? 14 : 48); g.restore(); } for (const [a, l, b] of [[(17 + 24 / 60) / 12 * 2 * PI, 130, 17], [24 / 30 * PI, 195, 11]]) { g.save(); g.rotate(a); g.fillRect(-b / 2, -l, b, l + 30); g.restore(); } g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill(); });
  for (const [x, z] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { k.sign(clock, x * 6.42, 173.4, z * 6.42, 6.3, 6.3, [x, z], .25); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, b = (i + 1) / 24 * 2 * PI, P = (r, q, o) => [x ? x * (6.2 + o) : Math.cos(q) * r, 173.4 + Math.sin(q) * r, z ? z * (6.2 + o) : Math.cos(q) * r]; k.face('bronze', '#7a6a44', [P(3.1, a, .5), P(3.1, b, .5), P(3.6, b, .5), P(3.6, a, .5)], [x, 0, z]); const m = (a + b) / 2; k.face('bronze', '#7a6a44', [P(3.6, a, .5), P(3.6, b, .5), P(3.6, b, 0), P(3.6, a, 0)], [x ? 0 : Math.cos(m), Math.sin(m), z ? 0 : Math.cos(m)]); } }
  // copper roof and spire
  const dia = PI / 4, q = Math.SQRT2; k.lathe('bronze', cu, 0, 0, [[6.6 * q, 180.4], [6.2 * q, 181.2], [4.2 * q, 184], [3 * q, 187.4], [2.7 * q, 189]], 4, dia); for (const u of [-5.8, 5.8]) for (const v of [-5.8, 5.8]) k.pinnacle('stone', lt, u, v, 180.4, 4.6, 1);
  k.lathe('stone', st, 0, 0, [[2.6, 189], [2.6, 193.5]], 8, PI / 8, false); k.lathe('bronze', cu, 0, 0, [[3.3, 193.5], [3.3, 194], [2.2, 195.6], [1.7, 198]], 8, PI / 8, false);
  const spire = [[1.6, 198]]; for (let y = 199; y < 229; y += 2.1) { const r = 1.45 * (1 - (y - 199) / 38); spire.push([r, y], [r * 1.42, y + .25], [r * 1.42, y + .6], [r * .95, y + .85]); } spire.push([.28, 230], [.12, 236.4]); k.lathe('bronze', '#8d7748', 0, 0, spire, 12); k.ball('bronze', '#c9a64c', 0, 231.4, 0, .75, .75, .75);
  yield; return k.build(world.group), k;
}

function capWithHoles(ring, holes) { const f = r => r.map(p => new THREE.Vector2(p[0], p[1])), a = f(ring), h = holes.map(q => f([...q].reverse())), all = [a, ...h].flat(); return THREE.ShapeUtils.triangulateShape(a, h).map(t => t.map(i => [all[i].x, all[i].y])); }

// the glass roof of Złote Tarasy: domes that melt into each other and run down to the square
export function* tarasy(world, domes, blocks) {
  const k = new Kit(-848, 0, 812, 20), D = domes.map(o => { const b = o.box, c = k.local((b[0] + b[2]) / 2, (b[1] + b[3]) / 2); return { u: c[0], v: c[1], r: (b[2] - b[0]) / 2, h: o.h - (o.h > 30 ? 6 : 3), y: o.y }; }), S = 2.9;
  const base = Math.min(...D.map(d => d.y)), H = (u, v) => { let s = 0; for (const d of D) { const q = 1 - ((u - d.u) ** 2 + (v - d.v) ** 2) / (d.r * d.r * 1.14); if (q > 0) s += Math.pow(d.h * Math.pow(q, .46), 5); } return s ? Math.pow(s, .2) : -1; };
  const glass = ['#526a73', '#5a727b', '#627b84', '#4d646d', '#6a838b'], P = new Map(), at = (i, j) => { const key = i * 1000 + j; let p = P.get(key); if (p === undefined) { const u = i * S + (j % 2 ? S / 2 : 0), v = j * S * .87, h = H(u, v); P.set(key, p = [u, base + Math.max(-.5, h), v, h]); } return p; };
  const rod = (a, b) => k.bar('metal', '#c3c9c9', a, b, .09, .09, 3), seen = new Set();
  for (let j = -28; j <= 28; j++) { if (j % 14 === 0) yield; for (let i = -26; i <= 26; i++) {
    const o = j % 2 ? 1 : 0; for (const t of [[[i, j], [i + 1, j], [i + o, j + 1]], [[i, j], [i + o, j + 1], [i + o - 1, j + 1]]]) {
      const q = t.map(e => at(...e)); if (q.filter(e => e[3] > 0).length < 2) continue; k.face('glass', glass[Math.floor(rnd(i * 13.1 + j * 7.7) * 5)], q.map(e => e.slice(0, 3)), [0, 1, 0]);
      for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], id = [a.join(), b.join()].sort().join('|'); if (!seen.has(id)) { seen.add(id); rod(q[e], q[(e + 1) % 3]); } }
    }
  } }
  // the offices and shops around it: glass above, sandstone with long window bands below
  yield; const pane = ['#3d5058', '#435760', '#4a5f68', '#394b52'];
  for (const o of blocks) {
    const r = k.ring(o), y0 = o.y + (o.m || 0) - (o.m ? 0 : 3), y1 = o.y + o.h, H = y1 - y0; if (r.length < 3 || H < .3) continue; k.cap('metal', '#84898a', r, y1); if (o.m) k.cap('stone', '#8d877a', r, y0, -1);
    if (o.h > 30) { k.curtain(() => r, y0, y1 - .9, { bay: 1.6, floor: 3.7, glass: pane, slab: 1.1, slabCol: '#aeb4b4', fin: '#7d8587', finW: .08, finD: .1, min: .9, corner: '#aeb4b4' }); k.walls('metal', '#c3c7c6', r, y1 - .9, y1 + .3); continue; }
    const rows = []; if (!o.m) rows.push({ y: o.y + .3, h: Math.min(3.2, o.h * .7), w: 4.4, deep: .3, lit: true, frame: '#33383a', cross: .78 }); for (let y = o.y + Math.max(o.m || 0, o.m ? 0 : 4.6) + 1; y + 1.9 < y1 - .7; y += 3.9) rows.push({ y, h: 1.8, w: 4.4, deep: .22, glass: pane, frame: '#4a5052', cross: 0, skip: i => rnd(i * 3.7 + y + o.g) > .72 });
    k.facade(r, y0, y1, rows, { mat: 'stone', col: rnd(o.box[0]) > .7 ? '#9a6a58' : '#b9aa8c', bay: 4.9, min: 2.5 }); k.cornice('stone', '#cbbfa4', r, [[.18, y1 - .35, y1]]);
  }
  yield; return k.build(world.group), k;
}

function mast(k, u, v, y0, y1, r, discs = []) { // lattice mast
  const n = Math.round((y1 - y0) / (r * 2.2)), P = (i, a) => { const t = i / n, q = r * (1 - t * .75); return [u + Math.cos(a) * q, y0 + (y1 - y0) * t, v + Math.sin(a) * q]; };
  for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) { const a = e * 2.0944, b = a + 2.0944; k.bar('metal', '#d6d6d2', P(i, a), P(i + 1, a), .16, .16, 4); k.bar('metal', '#bcbdb9', P(i, a), P(i + 1, b), .07, .07, 3); k.bar('metal', '#bcbdb9', P(i, a), P(i, b), .07, .07, 3); }
  for (const [y, q] of discs) k.lathe('metal', '#6e7376', u, v, [[.5, y - .7], [q, y], [q, y + .35], [.5, y + .4]], 20);
}

export function* varso(world, find) {
  const k = new Kit(-1010, 39, 966, -20.3), glass = ['#37596b', '#3b6073', '#40677a', '#365767', '#456e81'], o = { bay: 1.6, floor: 4, glass, slab: .7, slabCol: '#3a454b', fin: '#4a555a', finW: .14, finD: .22, min: 1.15, corner: '#8f989b' }, wh = { ...o, glass: ['#c9d3d6', '#d8dfe0', '#bccace'], slabCol: '#e4e7e6', fin: '#eceeec' };
  const low = k.ring(find('varso', -1013, 949, 177)), mid = k.ring(find('varso', -1008, 966, 205)), top = k.ring(find('varso', -1008, 974, 230));
  for (const [r, a, b] of [[low, 12, 172], [mid, 12, 200], [top, 200, 206]]) k.curtain(() => r, a, b, o); for (const [r, a, b] of [[low, 172, 181], [mid, 200, 209], [top, 206, 230]]) { k.curtain(() => r, a, b, wh); k.cap('metal', '#8d9496', r, b - 1.2); }
  yield; for (const r of [low, mid]) { k.facade(r, -2, 12, [{ y: .2, h: 7.6, w: 3.6, deep: .3, lit: true, frame: '#2d3336', cross: .5 }], { mat: 'metal', col: '#4b5458', bay: 4, min: 2 }); }
  yield; const [u, v] = k.local(-1012, 984); mast(k, u, v, 205, 306, 2.1, [[240, 2.8], [250, 2.8], [260, 2.8], [274, 2.4]]); k.lathe('metal', '#c9cac6', u, v, [[.35, 300], [.12, 310]], 6);
  return k.build(world.group), k;
}

export function lim(world, find) {
  const k = new Kit(-694.5, 38.4, 1090.9, -18.92), al = '#b4b8b8', tower = k.ring(find('lim', -694, 1091, 140)), g = ['#2f4744', '#34504b', '#395852', '#2c423f', '#3e5f58'];
  k.curtain(() => tower, 14, 139, { bay: 1.35, floor: 3.45, glass: g, slab: .5, slabCol: '#2c3a38', slabMat: 'glass', fin: '#59615f', finW: .1, finD: .14, min: 4, corner: al, bands: [[59, 66.5], [132, 140]] }); k.cap('metal', '#6d7172', tower, 138.6);
  // the pale fins that frame each corner
  for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box('metal', al, a * 15.3, 13, b * 17.9, .9, 126.6, 1.1); k.box('metal', al, a * 17.9, 13, b * 15, 1.1, 126.6, .9); k.box('metal', '#8f9595', a * 16.3, 13, b * 16.2, 1.5, 125, 1.5); }
  mast(k, 0, 0, 138, 168, 1.8, [[146, 1.9], [152, 1.6]]);
  const foot = k.ring(find('lim', -733, 1104, 5)), podium = k.ring(find('lim', -731, 1103, 15)), hat = k.ring(find('lim', -764, 1114, 18));
  k.facade(foot, -2, 5, [{ y: .2, h: 3.8, w: 3.9, deep: .3, lit: true, frame: '#2c3133', cross: .75 }], { mat: 'metal', col: '#70777a', bay: 4.3 });
  k.facade(podium, 5, 15, [{ y: 6.4, h: 2.6, w: 9, deep: .3, glass: g, frame: '#3a4244', cross: 0 }, { y: 10.8, h: 2.6, w: 9, deep: .3, glass: g, frame: '#3a4244', cross: 0 }], { mat: 'metal', col: al, bay: 3 }); k.cap('metal', '#7e8383', podium, 14.6); k.cap('metal', '#8b9091', podium, 5, -1); k.cornice('metal', '#d0d3d2', podium, [[.4, 14.5, 15.3], [.25, 9.6, 10.2]]);
  k.facade(hat, 14.6, 18, [{ y: 15.4, h: 1.6, w: 3, deep: .2, glass: g }], { mat: 'metal', col: '#8f9596', bay: 3.4 }); k.cap('metal', '#74797a', hat, 18);
  return k.build(world.group), k;
}

// Złota 44: a pale sail whose west edge bends away as it climbs
export function zlota(world) {
  const k = new Kit(-862, 40.5, 702.7, -19.04), glass = ['#93adb8', '#9bb5bf', '#8ca7b3', '#a3bbc4', '#86a1ae'];
  const ring = y => { const t = y / 192, a = -20 + 25 * Math.pow(t, 2.8), n = 9, r = []; for (let i = 0; i <= n; i++) { const f = i / n; r.push([a + 3.2 * Math.pow(2 * f - 1, 2), -19.5 + 39 * f]); } r.push([12 + 2.4 * Math.sin(t * PI), 19.5], [15 + 3 * Math.sin(t * PI), 0], [12 + 2.4 * Math.sin(t * PI), -19.5]); return r; };
  k.curtain(ring, 9, 189, { bay: 1.9, floor: 3.5, glass, slab: .75, slabCol: '#eef0ee', min: 0 }); const t = ring(189).map(p => [...p]); k.cap('metal', '#d6dad9', t, 189);
  for (const [v, d] of [[-19.5, -1], [19.5, 1]]) for (let y = 9; y < 186; y += 21) { const a = ring(y), b = ring(y + 21), e = d < 0 ? 0 : 9, f = d < 0 ? 12 : 10; k.bar('metal', '#f1f3f1', [a[e][0], y, v + d * .15], [b[f][0], Math.min(190, y + 21), v + d * .15], .42, .42, 4); }
  k.facade(ring(0), -2, 9, [{ y: .3, h: 6.6, w: 3.6, deep: .4, lit: true, frame: '#5d6769', cross: .6 }], { mat: 'metal', col: '#d9dcda', bay: 4.2, min: 2 });
  return k.build(world.group), k;
}
