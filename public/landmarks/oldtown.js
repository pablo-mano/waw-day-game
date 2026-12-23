// The Old Town: the Royal Castle, Sigismund's Column, the houses round the market and the mermaid.
import { Kit, rect, circle, grow, picture, rnd, ccw } from './kit.js';

const TILE = ['#8d4c39', '#955442', '#84493a', '#8b5140'], COPPER = '#5f8a78', SAND = '#cfc2a4';
// a baroque copper cap: bell, lantern, small bell, spike and ball
function helmet(k, u, v, y, r, h, n = 8, a = Math.PI / 8) {
  const q = (x, t) => [r * x, y + h * t]; k.lathe('bronze', COPPER, u, v, [q(1.18, 0), q(1.2, .02), q(1.02, .06), q(.98, .12), q(.84, .2), q(.55, .27), q(.5, .29)], n, a, false);
  k.lathe('bronze', '#3d5a50', u, v, [q(.38, .29), q(.38, .42)], n, a, false); for (let i = 0; i < n; i++) { const f = a + i / n * Math.PI * 2; k.bar('bronze', COPPER, [u + Math.cos(f) * r * .46, y + h * .29, v + Math.sin(f) * r * .46], [u + Math.cos(f) * r * .46, y + h * .42, v + Math.sin(f) * r * .46], r * .055, r * .055, 4); }
  k.lathe('bronze', COPPER, u, v, [q(.62, .42), q(.62, .44), q(.5, .48), q(.44, .53), q(.2, .59), q(.13, .64), q(.18, .67), q(.07, .7), q(.03, .97)], n, a, false); k.ball('bronze', '#c9a64c', u, y + h * .73, v, r * .13, r * .13, r * .13, 8); k.ball('bronze', '#c9a64c', u, y + h * .97, v, r * .07, r * .07, r * .07, 6);
}
const dial = () => picture(256, 256, (g, w) => { g.translate(w / 2, w / 2); g.fillStyle = '#2a2723'; g.beginPath(); g.arc(0, 0, 126, 0, 7); g.fill(); g.strokeStyle = g.fillStyle = '#d9b45a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 118, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke(); g.font = '600 30px Barlow, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.rotate(i * Math.PI / 6); g.translate(0, -98); g.fillText(t, 0, 2); g.restore(); }); for (const [a, l, b] of [[(17.4) / 6 * Math.PI, 62, 9], [.8 * Math.PI, 92, 6]]) { g.save(); g.rotate(a); g.fillRect(-b / 2, -l, b, l + 14); g.restore(); } });

export function* castle(world, find) {
  const Y = 30.9, k = new Kit(-26, Y, -1140, 2.4), P = (x, z) => k.local(x, z), red = '#a5604b', inner = '#b48a58', trim = SAND, tile = '#8d4c39', clock = dial();
  const w1 = (y, h, w, m = {}) => ({ y, h, w, deep: .34, frame: '#5b6a52', trim, tw: .2, sill: trim, fw: .055, ...m });
  const rows = [w1(1.5, 1.25, 1.1), w1(4.6, 2.5, 1.35, { hood: trim }), w1(9, 1.75, 1.35)], opt = { mat: 'plaster', col: red, bay: 4.3, pad: 1.4, min: 4 };
  const out = [P(-58, -1188.2), P(-63.9, -1094.3), P(8.8, -1093), P(12.9, -1100.6)], ins = [P(-44.5, -1170.1), P(-46.4, -1108.4), P(6.6, -1107.5), P(-.1, -1169.7)], rid = [P(-51.3, -1179.2), P(-55.2, -1101.3), P(12.9, -1100.6), P(10.9, -1178.7)], ne = P(-7.4, -1187.9);
  const wing = (a, b, o = opt, r = rows) => { // a wall whose outside is on the left of a -> b
    const w = k.side(a, b); k.wall(w, -7, 12.6, r, o); k.block('stone', '#8f8a7e', w, 0, w.L, -7, .9, .14); k.block('stone', trim, w, 0, w.L, 11.9, 12.2, .22); k.block('stone', trim, w, 0, w.L, 12.2, 12.6, .5);
    for (let y = -.2, i = 0; y < 11.6; y += .62, i++) for (const e of [0, 1]) { const l = i % 2 ? .75 : 1.15; k.block('stone', trim, w, e ? w.L - l : 0, e ? w.L : l, y, y + .57, .07); }
  };
  const roof = (a, b, c, d) => k.face('tile', tile, [[a[0], 12.6, a[1]], [b[0], 12.6, b[1]], [c[0], 18.4, c[1]], [d[0], 18.4, d[1]]], [0, 1, 0]);
  const s = (p, d) => p.map((q, i) => q + d[i]);
  yield;
  // outside walls: west, south, north; then the courtyard
  const tw = P(-57.4, -1139.1), C = P(-20, -1140); wing(...order(k, out[0], out[1], C, 1)); wing(...order(k, out[1], out[2], C, 1)); wing(...order(k, out[0], ne, C, 1));
  const court = { ...opt, col: inner }; for (const [a, b] of [[0, 1], [1, 2], [3, 0]]) wing(...order(k, ins[a], ins[b], C, -1), court);
  const e = .55; roof(s(out[0], [-e, 0]), s(out[1], [-e, 0]), rid[1], rid[0]); roof(ins[0], ins[1], rid[1], rid[0]); roof(s(out[1], [0, e]), s(out[2], [0, e]), rid[2], rid[1]); roof(ins[1], ins[2], rid[2], rid[1]); roof(s(out[0], [0, -e]), s(ne, [0, -e]), rid[3], rid[0]); roof(ins[0], ins[3], rid[3], rid[0]);
  for (const [a, b] of [[0, 1], [1, 2], [0, 3]]) for (let i = 1; i < 6; i++) { const t = i / 6, u = rid[a][0] + (rid[b][0] - rid[a][0]) * t, v = rid[a][1] + (rid[b][1] - rid[a][1]) * t; if (i % 2) { k.box('plaster', '#d8cfb9', u, 16.6, v, 1, 3.4, .8); k.box('tile', tile, u, 20, v, 1.25, .25, 1.05); } }
  yield;
  // dormers towards the square
  for (const t of [.13, .27, .4, .62, .75, .88]) { const u = out[0][0] + (out[1][0] - out[0][0]) * t + 2.2, v = out[0][1] + (out[1][1] - out[0][1]) * t; dormer(k, [u, v], [-1, 0], 13.4, 1.6, 2, tile, red); }
  for (const t of [.2, .4, .6, .8]) { const u = out[1][0] + (out[2][0] - out[1][0]) * t, v = out[1][1] + (out[2][1] - out[1][1]) * t - 2.2; dormer(k, [u, v], [0, 1], 13.4, 1.6, 2, tile, red); }
  yield;
  // the east wings above the river, each with its own roof
  for (const [x, z, h] of [[10.6, -1187.7, 19.5], [9.2, -1162.5, 19.5], [14.7, -1122, 18.5], [21.8, -1122.8, 18.5], [14.6, -1094.9, 18.5], [-6.5, -1204.5, 19.5], [-5, -1227.5, 19.8], [23.2, -1157, 19.8], [25.6, -1123.5, 10.9], [30.3, -1155.2, 12.7], [10.7, -1189.2, 9.9], [26.9, -1149.9, 19.8], [4.1, -1226, 12.7], [.2, -1219.3, 19.8], [-5.3, -1225.2, 18.4]]) {
    const o = find('castle', x, z, h), r = k.ring(o), top = o.y + h - Y, up = top > 9, eave = up ? Math.min(12.6, top) : top; k.facade(r, -9, eave, up ? rows : [w1(-2.6, 2.4, 1.6, { arch: true }), ...(top > 7 ? [w1(4, 2, 1.4)] : [])], { ...opt, col: x > 5 && x < 16 && z > -1160 && z < -1105 ? inner : red }); k.cornice('stone', trim, r, [[.3, eave - .5, eave]]); k.hip('tile', tile, grow(r, .4), eave, up ? 17.6 : eave + 1.6, up ? .12 : .4);
  }
  yield; { // the clock tower over the gate
    const [u, v] = tw, a = 4.15, T = rect(u - a, v - a, u + a, v + a), row = [w1(5.4, 2.2, 1.3), w1(10.4, 1.9, 1.3), w1(15.4, 2, 1.3), w1(20.2, 1.9, 1.2)]; k.facade(T, -3, 29, row, { ...opt, bay: 9, pad: 0, min: 5 });
    for (const [y, d] of [[13, .3], [18.6, .4], [24, .35], [28.6, .6]]) k.cornice('stone', trim, T, [[d * .6, y, y + .35], [d, y + .35, y + .7]]); k.cap('stone', trim, grow(T, .6), 29.3);
    for (const p of T) for (let y = 0, i = 0; y < 28; y += .66, i++) k.box('stone', trim, p[0], y, p[1], i % 2 ? 1 : 1.5, .6, i % 2 ? 1.5 : 1);
    for (const n of [[-1, 0], [1, 0], [0, 1], [0, -1]]) k.sign(clock, u + n[0] * (a + .1), 26.4, v + n[1] * (a + .1), 3.6, 3.6, n, .15);
    k.facade(circle(3.7, 8, u, v, Math.PI / 8), 29.3, 34.6, [w1(30.4, 3, 1.2, { arch: true, hood: null, sill: null, frame: null })], { ...opt, bay: 3, pad: 0, min: 1 }); k.cornice('stone', trim, circle(3.7, 8, u, v, Math.PI / 8), [[.3, 34.1, 34.6]]); helmet(k, u, v, 34.6, 3.9, 25);
    // the gate
    k.box('stone', trim, u - a - .25, -1, v, .7, 5.6, 5); k.box('glass', '#15120f', u - a - .62, -1, v, .1, 4.4, 2.7); k.box('stone', trim, u - a - .4, 4.6, v, 1, .5, 5.6); k.box('stone', trim, u - a - .7, -1, v - 1.9, .4, 5.4, .55); k.box('stone', trim, u - a - .7, -1, v + 1.9, .4, 5.4, .55);
  }
  yield; for (const [x, z] of [[-56, -1185.9], [-61.4, -1096.4]]) { // corner turrets
    const [u, v] = P(x, z), T = rect(u - 2.1, v - 2.1, u + 2.1, v + 2.1); k.facade(T, 11, 18.6, [w1(14.6, 1.6, 1)], { ...opt, bay: 4, pad: 0, min: 2 }); k.cornice('stone', trim, T, [[.25, 13, 13.4], [.4, 18.2, 18.7]]); for (const p of T) for (let y = 13.4, i = 0; y < 18; y += .6, i++) k.box('stone', trim, p[0], y, p[1], i % 2 ? .6 : .9, .54, i % 2 ? .9 : .6); helmet(k, u, v, 18.7, 2.4, 13);
  }
  { const [u, v] = P(12.2, -1137.7), T = circle(3.7, 8, u, v, Math.PI / 8); k.facade(T, -4, 22, [w1(1, 2.2, 1.1), w1(6, 2.2, 1.1), w1(11.4, 1.9, 1.1), w1(16.8, 1.9, 1.1)], { ...opt, col: inner, bay: 2.8, pad: 0, min: 1 }); k.cornice('stone', trim, T, [[.2, 14, 14.4], [.4, 21.5, 22]]); helmet(k, u, v, 22, 3.8, 16); }
  return k.build(world.group), k;
}
// puts a and b in the order that makes the wall face away from (sign 1) or towards (sign -1) the point c
function order(k, a, b, c, sign) { const w = k.side(a, b), m = w.p(w.L / 2, 0), d = (m[0] - c[0]) * w.n[0] + (m[2] - c[1]) * w.n[1]; return d * sign > 0 ? [a, b] : [b, a]; }
function dormer(k, [u, v], n, y, w, h, tile, col) {
  const a = Math.atan2(n[1], n[0]), t = [-n[1], n[0]], P = (s, f, q) => [u + t[0] * s + n[0] * f, y + q, v + t[1] * s + n[1] * f]; k.box('plaster', col, u - n[0] * .4, y - .6, v - n[1] * .4, 2.4, h + .6, w, a); k.box('glass', '#2b373d', u + n[0] * .82, y + .35, v + n[1] * .82, .06, h * .62, w * .55, a);
  for (const s of [-1, 1]) k.face('tile', tile, [P(s * (w / 2 + .25), 1.1, h - .1), P(0, 1.1, h + .75), P(0, -2.2, h + .75), P(s * (w / 2 + .25), -2.2, h - .1)], [t[0] * s, 1, t[1] * s]); k.face('plaster', col, [P(-w / 2, .8, h), P(w / 2, .8, h), P(0, .8, h + .7)], [n[0], 0, n[1]]);
}

export function column(world, [x, z]) {
  const k = new Kit(x, world.land(x, z), z, 210), gr = '#8d8983', dk = '#6e6b67', red = '#a08d84', br = '#46574e', go = '#c4a04a', sq = h => rect(-h, -h, h, h);
  [[4.6, -.6, .22], [4, .22, .46], [3.4, .46, .7], [2.8, .7, .94], [2.3, .94, 1.3]].forEach(([h, a, b], i) => k.prism('stone', i % 2 ? '#a39e96' : '#97928a', sq(h), a, b));
  // two-part plinth with bronze plaques and eagles
  k.prism('stone', dk, sq(1.75), 1.3, 2.1); k.prism('stone', gr, sq(1.45), 2.1, 5.3); k.cornice('stone', gr, sq(1.45), [[.12, 2.1, 2.3], [.16, 5, 5.15], [.32, 5.15, 5.4]]); k.cap('stone', gr, sq(1.7), 5.4);
  k.prism('stone', dk, sq(1.25), 5.4, 7); k.cornice('stone', gr, sq(1.25), [[.15, 6.75, 6.9], [.3, 6.9, 7.1]]); k.cap('stone', gr, sq(1.5), 7.1);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { k.box('bronze', '#5a5a48', a * 1.48, 2.7, b * 1.48, a ? .1 : 2, 2, b ? .1 : 2); k.box('bronze', go, a * 1.53, 3, b * 1.53, a ? .04 : 1.5, 1.4, b ? .04 : 1.5); }
  for (const a of [-1.4, 1.4]) for (const b of [-1.4, 1.4]) { k.ball('bronze', br, a, 5.85, b, .22, .42, .22, 8); k.ball('bronze', br, a * 1.02, 6.32, b * 1.02, .11, .13, .11, 6); for (const s of [-1, 1]) k.ball('bronze', br, a + s * .25 * Math.sign(b), 5.95, b - s * .25 * Math.sign(a), .2, .36, .2, 6); }
  // shaft, Corinthian capital, block
  k.lathe('stone', gr, 0, 0, [[1.05, 7.1], [1.05, 7.3], [1.1, 7.45], [.95, 7.65], [.98, 7.85], [.8, 8]], 28); k.lathe('plaster', red, 0, 0, [[.76, 8], [.75, 11], [.68, 14], [.61, 16.3], [.68, 16.4], [.6, 16.5]], 32);
  k.lathe('bronze', dk, 0, 0, [[.6, 16.5], [.66, 17], [.86, 17.5], [1, 17.7]], 24); for (const [y, r, h, n] of [[16.75, .7, .32, 12], [17.12, .82, .34, 12]]) for (let i = 0; i < n; i++) { const a = (i + (y > 17 ? .5 : 0)) / n * Math.PI * 2; k.ball('bronze', '#7d7a72', Math.cos(a) * r, y, Math.sin(a) * r, .13, h * .7, .13, 6); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.ball('bronze', '#7d7a72', a * .74, 17.6, b * .74, .2, .16, .2, 8); k.prism('stone', gr, sq(1), 17.7, 18); k.prism('stone', gr, sq(1.18), 18, 18.35); k.prism('stone', gr, sq(1.4), 18.35, 18.6); k.prism('stone', gr, sq(.85), 18.6, 19.5); k.cornice('stone', gr, sq(.85), [[.14, 19.35, 19.5]]); k.cap('stone', gr, sq(.85), 19.5);
  // King Sigismund in armour, looking down -v: cloak, sabre in his right hand, cross in his left
  const b = (...a) => k.ball('bronze', br, ...a), Y = 19.5; for (const s of [-1, 1]) { k.bar('bronze', br, [s * .2, Y, -.08], [s * .17, Y + .62, -.12], .1, .14, 8); k.bar('bronze', br, [s * .17, Y + .62, -.12], [s * .13, Y + 1.25, 0], .14, .19, 8); b(s * .2, Y + .06, -.2, .11, .08, .24, 8); }
  k.lathe('bronze', br, 0, 0, [[.42, Y + 1], [.36, Y + 1.25], [.27, Y + 1.42], [.36, Y + 1.8], [.36, Y + 2], [.14, Y + 2.15]], 14); b(-.38, Y + 1.98, 0, .18, .16, .18); b(.38, Y + 1.98, 0, .18, .16, .18); k.lathe('bronze', br, 0, 0, [[.1, Y + 2.1], [.19, Y + 2.2], [.1, Y + 2.26]], 10); b(0, Y + 2.42, -.02, .15, .2, .17, 12); b(0, Y + 2.27, -.12, .09, .13, .08, 8);
  k.lathe('bronze', go, 0, 0, [[.15, Y + 2.52], [.19, Y + 2.7], [.04, Y + 2.78]], 10); b(0, Y + 2.8, 0, .04, .05, .04, 6);
  { const E = 12, H = 7; const Q = (i, j) => { const a = (.02 + i / E * .96) * Math.PI, t = j / H, r = .38 + t * .42 + .05 * Math.sin(i * 2.3 + j) * t; return [Math.cos(a) * r, Y + 2.05 - t * 1.85, Math.sin(a) * r * .8 + .06]; }; for (let i = 0; i < E; i++) for (let j = 0; j < H; j++) { const q = [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)], m = (i + .5) / E * Math.PI; k.face('bronze', '#3c4b43', q, [Math.cos(m), .1, Math.sin(m)]); k.face('bronze', '#3c4b43', q.map(p => [p[0] * .96, p[1], p[2] * .96]), [-Math.cos(m), 0, -Math.sin(m)]); } }
  k.bar('bronze', br, [-.4, Y + 1.95, 0], [-.68, Y + 1.5, -.1], .12, .1, 8); k.bar('bronze', br, [-.68, Y + 1.5, -.1], [-.62, Y + 1.25, -.42], .09, .07, 8); k.bar('bronze', '#8c8a78', [-.6, Y + 1.15, -.44], [-.86, Y + 2.2, -.66], .035, .012, 5); k.bar('bronze', go, [-.72, Y + 1.25, -.4], [-.5, Y + 1.25, -.5], .03, .03, 5);
  k.bar('bronze', br, [.4, Y + 1.95, 0], [.66, Y + 1.7, -.18], .12, .1, 8); k.bar('bronze', br, [.66, Y + 1.7, -.18], [.62, Y + 1.95, -.4], .09, .07, 8); k.box('bronze', '#59645a', .62, Y, -.42, .13, 3.6, .13); k.box('bronze', '#59645a', .62, Y + 2.85, -.42, 1, .14, .13);
  return k.build(world.group), k;
}

const COLOURS = ['#b99168', '#84908b', '#cdbb92', '#a87260', '#c2b49e', '#929c87', '#b98a7b', '#d6ccb4', '#9a6555', '#c3a473', '#97a3a4', '#c4a594'];
// one tenement: the side towards the market gets the full treatment, the others plain windows
export function* houses(world, list, [mx, mz]) {
  const k = new Kit(mx, 0, mz, 0);
  for (const [i, o] of list.entries()) {
    if (i % 8 === 7) yield;
    const r = k.ring(o), seed = rnd(o.g + .3), cu = r.reduce((a, p) => a + p[0], 0) / r.length, cv = r.reduce((a, p) => a + p[1], 0) / r.length; let best = -1, score = -1e9;
    r.forEach((a, j) => { const b = r[(j + 1) % r.length], w = k.side(a, b), m = w.p(w.L / 2, 0); if (w.L < 4) return; const f = -(m[0] * w.n[0] + m[2] * w.n[1]) / Math.hypot(m[0], m[2]), s = f * 30 - Math.hypot(m[0], m[2]) * .4 + w.L * .4; if (s > score) { score = s; best = j; } }); if (best < 0) return;
    const F = k.side(r[best], r[(best + 1) % r.length]), y = Math.min(...[0, .5, 1].map(t => { const p = F.p(t * F.L, 0, 1); return world.land(p[0] + mx, p[2] + mz); })), eave = y + 11.6 + Math.floor(seed * 3) * .9 + seed, col = COLOURS[(i * 5 + Math.floor(seed * 3)) % COLOURS.length], trim = i % 3 === 1 ? '#efe6d2' : '#d5c8ac', tile = TILE[i % 4], fr = '#f0ebdd';
    const H = (eave - y - 4.1) / 3, row = (q, more) => ({ y: y + 4.1 + q * H + .75, h: H * (q === 2 ? .44 : .56), w: 1.15, deep: .24, frame: fr, trim, tw: .15, fw: .05, ...more });
    r.forEach((a, j) => {
      const w = k.side(a, r[(j + 1) % r.length]); if (w.L < .05) return; if (j !== best) { k.wall(w, y - 4, eave, [0, 1, 2].map(q => row(q, { trim: null })), { mat: 'plaster', col, bay: 3.4, pad: .8, min: 5 }); return; }
      const bay = w.L / Math.max(2, Math.round(w.L / 2.7)), n = Math.round(w.L / bay), door = Math.floor(seed * n);
      k.wall(w, y - 4, y + 3.7, [{ y: y + .05, h: 2.9, w: 1.7, deep: .4, arch: true, frame: '#4b3524', trim: '#b8ab91', lit: true, skip: q => q !== door }], { mat: 'stone', col: i % 2 ? '#a79c88' : '#b7a98d', bay, min: 2 });
      for (let q = 0; q < n; q++) if (q !== door) { const c = (q + .5) * bay; k.block('stone', '#b8ab91', w, c - 1, c + 1, y + .75, y + 2.95, .06); k.panel('lit', '#6f6250', w, c - .82, c + .82, y + .92, y + 2.78, .08); k.block('plaster', '#4b3524', w, c - .04, c + .04, y + .92, y + 2.78, .12); if (rnd(o.g + q) > .5) { const A = ['#8c2f27', '#2f5a45', '#d8cfb6'][q % 3]; k.face('plaster', A, [w.p(c - 1, y + 3.15, .05), w.p(c + 1, y + 3.15, .05), w.p(c + 1, y + 2.7, 1), w.p(c - 1, y + 2.7, 1)], [w.n[0], 1, w.n[1]]); k.face('plaster', A, [w.p(c - 1, y + 3.15, .05), w.p(c + 1, y + 3.15, .05), w.p(c + 1, y + 2.7, 1), w.p(c - 1, y + 2.7, 1)], [-w.n[0], -1, -w.n[1]]); } }
      k.block('stone', trim, w, 0, w.L, y + 3.6, y + 3.95, .2); k.wall(w, y + 3.7, eave, [row(0, { hood: seed > .4 ? trim : null, sill: trim }), row(1, { sill: trim }), row(2, { sill: trim })], { mat: 'plaster', col, bay, min: 2 });
      for (const e of [0, w.L - .42]) k.block('plaster', trim, w, e, e + .42, y + 3.95, eave - .5, .08); // corner strips
      if (seed > .55) for (const q of [1, 2]) { const h = y + 4.1 + q * H; k.block('plaster', trim, w, .42, w.L - .42, h - .12, h + .2, .05); for (let s = .8; s < w.L - .8; s += .62) k.panel('plaster', '#7d5a3a', w, s, s + .3, h - .04, h + .12, .06); } // painted band
      if (seed > .3 && seed < .6) for (let q = 0; q < n; q++) { const c = (q + .5) * bay, h = y + 4.1 + H + .28; k.block('plaster', trim, w, c - .62, c + .62, h - .3, h + .12, .07); }
      k.block('stone', trim, w, 0, w.L, eave - .5, eave - .2, .28); k.block('stone', trim, w, 0, w.L, eave - .2, eave, .48);
      if (seed > .7) { const c = (door + .5) * bay; k.block('stone', trim, w, c - 1.4, c + 1.4, y + 4.05, y + 4.2, .95); for (let s = -1.35; s <= 1.36; s += .3) k.bar('metal', '#26282a', w.p(c + s, y + 4.2, .9), w.p(c + s, y + 5.05, .9), .015, .015, 4); k.bar('metal', '#26282a', w.p(c - 1.4, y + 5.05, .9), w.p(c + 1.4, y + 5.05, .9), .03, .03, 4); }
    });
    // steep tiled roof with its ridge along the street
    const dep = Math.max(...r.map(p => -((p[0] - r[best][0]) * F.n[0] + (p[1] - r[best][1]) * F.n[1]))), al = r.map(p => (p[0] - r[best][0]) * F.d[0] + (p[1] - r[best][1]) * F.d[1]), s0 = Math.min(...al), s1 = Math.max(...al), hR = Math.min(5.2, dep * .36), G = F.p;
    for (const [d0, s] of [[.5, 1], [-dep, -1]]) k.face('tile', tile, [G(s0, eave - (s > 0 ? .1 : 0), d0), G(s1, eave - (s > 0 ? .1 : 0), d0), G(s1, eave + hR, -dep / 2), G(s0, eave + hR, -dep / 2)], [F.n[0] * s, .6, F.n[1] * s]);
    for (const [s, m] of [[s0, -1], [s1, 1]]) { k.face('plaster', col, [G(s, eave, 0), G(s, eave, -dep), G(s, eave + hR, -dep / 2)], [F.d[0] * m, 0, F.d[1] * m]); const p = G(s - m * .7, 0, -dep * .36); k.box('plaster', '#cdbfa6', p[0], eave + hR * .5, p[2], .9, hR * .5 + 1.6, .9, Math.atan2(F.d[1], F.d[0])); k.box('tile', tile, p[0], eave + hR + 1.6, p[2], 1.1, .2, 1.1, Math.atan2(F.d[1], F.d[0])); }
    const dn = Math.max(1, Math.round(F.L / 4)); if (i % 5 === 2) { // a roof lantern, as on the north side
      const p = G(F.L / 2, 0, -dep * .42), a = Math.atan2(F.d[1], F.d[0]), W = Math.min(5, F.L * .6), c = Math.cos(a), sn = Math.sin(a), R = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => [p[0] + e * W / 2 * c - f * 1.8 * sn, p[2] + e * W / 2 * sn + f * 1.8 * c]); k.facade(R, eave + hR * .4, eave + hR + 3, [{ y: eave + hR + .5, h: 1.6, w: .9, deep: .15, frame: fr }], { mat: 'plaster', col: '#d9b56a', bay: 1.4, min: 1 }); k.hip('tile', tile, grow(R, .35), eave + hR + 3, eave + hR + 4.7, .3);
    } else for (let q = 0; q < dn; q++) { const p = G((q + .5) * F.L / dn, 0, -1.7); dormer(k, [p[0], p[2]], F.n, eave + 1.2, 1.25, 1.35, tile, trim); }
  }
  return k.build(world.group), k;
}

// the mermaid with her sabre and shield, on a block in the middle of the market
export function mermaid(world, [x, z]) {
  const k = new Kit(x, world.land(x, z), z, 45), br = '#4a4238', b = (...a) => k.ball('bronze', br, ...a);
  k.lathe('stone', '#c7b48c', 0, 0, [[4.4, -.6], [4.4, .1], [.1, .2]], 40); k.prism('stone', '#cdc3ae', rect(-.85, -.85, .85, .85), .1, 2.3); b(0, 2.35, 0, .85, .22, .75, 12);
  // two coils of scaled tail, then body, arms, head
  for (const s of [-1, 1]) { let p = [s * .2, 3.1, 0]; for (let i = 1; i <= 9; i++) { const t = i / 9, q = [s * (.2 + .55 * Math.sin(t * 2.6)), 3.1 - .75 * Math.sin(t * 1.7) + (t > .7 ? (t - .7) * 1.6 : 0), .1 + .5 * Math.sin(t * 4)]; k.bar('bronze', br, p, q, .27 * (1 - (i - 1) / 11), .27 * (1 - i / 11), 10); b(...q, .27 * (1 - i / 11), .27 * (1 - i / 11), .27 * (1 - i / 11), 8); p = q; } for (const e of [-1, 1]) k.face('bronze', br, [p, [p[0] + s * .35, p[1] + .35, p[2] + e * .2], [p[0] + s * .1, p[1] + .45, p[2]]], [0, 0, e]); }
  b(0, 3.2, 0, .34, .34, .3, 12); k.lathe('bronze', br, 0, 0, [[.31, 3.25], [.23, 3.6], [.27, 3.85], [.31, 4.02], [.12, 4.2], [.09, 4.32]], 14); b(0, 4.5, -.02, .14, .19, .16, 12); b(0, 4.52, .08, .17, .2, .15, 10);
  k.bar('bronze', br, [-.28, 4.05, 0], [-.62, 4.28, -.05], .1, .08, 8); k.bar('bronze', br, [-.62, 4.28, -.05], [-.5, 4.78, -.1], .08, .06, 8); k.bar('bronze', '#77705f', [-.52, 4.82, -.1], [.45, 5.02, -.12], .035, .012, 5); k.bar('bronze', br, [.28, 4.05, 0], [.6, 3.85, -.2], .1, .08, 8); k.ball('bronze', '#554c40', .62, 3.9, -.34, .42, .46, .07, 16);
  return k.build(world.group), k;
}

// the market's café gardens, which the map data took for buildings
export function parasols(world, spots) {
  const k = new Kit(0, 0, 0, 0), wood = '#7a5c3f';
  spots.forEach(([x, z], i) => {
    const y = world.land(x, z), c = i % 3 ? '#e9dfc6' : '#8f3a2e'; k.bar('metal', '#d8d4c8', [x, y, z], [x, y + 2.9, z], .035, .035, 6); k.lathe('plaster', c, x, z, [[1.75, y + 2.25], [1.72, y + 2.42], [.05, y + 3]], 8); k.lathe('plaster', c, x, z, [[.05, y + 2.97], [1.72, y + 2.4]].reverse().map(p => p), 8); k.lathe('plaster', '#b9ae96', x, z, [[.04, y + 2.9], [1.7, y + 2.36]], 8);
    for (const [a, b] of [[.75, .5], [-.75, -.5]]) { k.lathe('plaster', wood, x + a, z + b, [[.4, y + .72], [.4, y + .76], [0, y + .765]], 12); k.bar('metal', '#2c2c2c', [x + a, y, z + b], [x + a, y + .72, z + b], .03, .03, 5); for (const s of [-1, 1]) { const u = x + a + s * .62; k.box('plaster', wood, u, y + .42, z + b, .38, .04, .38); k.box('plaster', wood, u + s * .18, y + .46, z + b, .03, .42, .36); for (const e of [-.16, .16]) for (const f of [-.16, .16]) k.box('metal', '#2c2c2c', u + e, y, z + b + f, .025, .42, .025); } }
  });
  return k.build(world.group), k;
}
