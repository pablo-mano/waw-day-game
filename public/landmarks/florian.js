// St Michael's and St Florian's cathedral in Praga: a brick basilica with a transept and two 75 m towers.
// The frame runs along the church: u from the front on Floriańska to the apse, v to the south.
import { Kit, rect, circle, grow, picture } from './kit.js';
import { statue, COPPER } from './route.js';

const AT = [1074.5, -1587.7], TURN = 31.4, BRICK = '#8c5443', DARK = '#6c4034', STONE = '#d2c5a9', GLASS = '#26343d', GOLD = '#c9a64c', DOOR = '#4a3b2a';
// aisles and sacristies are missing from the map data: [u0, half-width from, u1, to]
const AISLE = [-26.4, 7.6, .9, 14.4], SACRISTY = [11.9, 7.7, 21, 14];
const both = ([u0, v0, u1, v1]) => [rect(u0, v0, u1, v1), rect(u0, -v1, u1, -v0)];

// blocks for collisions and the minimap where the data has nothing
export function florianBlocks(world) {
  if (!world.buildings.some(o => o.hide === 'florian')) return [];
  const c = Math.cos(TURN * Math.PI / 180), s = Math.sin(TURN * Math.PI / 180), y = world.land(...AT);
  return [[AISLE, 14], [SACRISTY, 9]].flatMap(([b, h]) => both(b).map(r => ({ r: r.flatMap(([u, v]) => [Math.round((AT[0] + u * c - v * s) * 10), Math.round((AT[1] + u * s + v * c) * 10)]), h, y, g: -1, hide: -1 })));
}

// ---- parts; w is a stretch of wall from Kit.side
// a sharply pointed opening, drawn as a flat face: each side is an arc around the foot of the other
const half = (y, y1, wide) => { const q = Math.max(0, (y - y1) / wide + Math.sqrt(3) / 2); return wide * (Math.sqrt(1 - Math.min(1, q * q)) - .5); };
function lancet(k, mat, col, w, s, y0, y1, wide, out) {
  const pts = [], N = 6, arc = q => { for (let i = 0; i <= N; i++) { const a = (q > 0 ? i : N - i) / N * Math.PI / 3; if (q < 0 && !i) continue; pts.push(w.p(s + q * wide * (Math.cos(a) - .5), y1 + wide * (Math.sin(a) - Math.sqrt(3) / 2), out)); } };
  pts.push(w.p(s - wide / 2, y0, out), w.p(s + wide / 2, y0, out)); arc(1); arc(-1); k.face(mat, col, pts, w.N);
}
function disc(k, mat, col, w, s, y, r, out, n = 20) { k.face(mat, col, Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return w.p(s + Math.cos(a) * r, y + Math.sin(a) * r, out); }), w.N); }
function rose(k, w, s, y, r) { // a round window with stone tracery
  disc(k, 'brick', DARK, w, s, y, r * 1.2, .05); disc(k, 'stone', STONE, w, s, y, r * 1.08, .1); disc(k, 'glass', GLASS, w, s, y, r * .94, .14);
  const n = r > 2 ? 12 : 6;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), t = r * .035, P = (d, e) => w.p(s + c * d - q * e, y + q * d + c * e, .18); k.face('stone', STONE, [P(r * .25, -t), P(r * .96, -t), P(r * .96, t), P(r * .25, t)], w.N); if (r > 2) { const b = a + Math.PI / n, x = s + Math.cos(b) * r * .76, z = y + Math.sin(b) * r * .76; disc(k, 'stone', STONE, w, x, z, r * .17, .17, 8); disc(k, 'glass', GLASS, w, x, z, r * .11, .2, 8); } }
  disc(k, 'stone', STONE, w, s, y, r * .28, .19, 12); disc(k, 'glass', '#5a3a34', w, s, y, r * .18, .22, 12);
}
function gothic(k, w, s, y0, y1, wide, parts = 3) { // a pointed window in several lights with a small rose on top
  lancet(k, 'brick', DARK, w, s, y0 - .3, y1 + .35, wide + .8, .04); lancet(k, 'stone', STONE, w, s, y0, y1, wide + .2, .08); lancet(k, 'glass', GLASS, w, s, y0 + .15, y1 - .2, wide - .12, .12);
  const top = y1 - wide * .85; for (let i = 1; i < parts; i++) { const x = s - wide / 2 + i / parts * wide; k.panel('stone', STONE, w, x - .07, x + .07, y0 + .1, top, .16); }
  if (parts > 1) { k.panel('stone', STONE, w, s - wide / 2 + .06, s + wide / 2 - .06, top - .07, top + .07, .16); disc(k, 'stone', STONE, w, s, top + wide * .3, wide * .25, .16, 10); disc(k, 'glass', GLASS, w, s, top + wide * .3, wide * .17, .19, 10); }
}
function buttress(k, w, s, half, steps, y = -3) { // steps: [top, depth] from the bottom; each ends in a sloping stone cap
  steps.forEach(([t, d], i) => {
    const e = steps[i + 1]?.[1] ?? 0, h = Math.min(1.4, (d - e) * 1.5); k.block('brick', i % 2 ? BRICK : DARK, w, s - half, s + half, y, t, d); y = t;
    k.face('stone', STONE, [w.p(s - half - .06, t, d + .1), w.p(s + half + .06, t, d + .1), w.p(s + half + .06, t + h, e), w.p(s - half - .06, t + h, e)], [w.N[0], 1, w.N[2]]);
    for (const q of [-1, 1]) k.face('brick', BRICK, [w.p(s + q * half, t, d), w.p(s + q * half, t, e), w.p(s + q * half, t + h, e)], [w.d[0] * q, 0, w.d[1] * q]);
  });
}
function wimperg(k, w, s, half, y, h, out) { // a steep gable over a door, with stone edges
  k.face('brick', BRICK, [w.p(s - half, y, out), w.p(s + half, y, out), w.p(s, y + h, out)], w.N);
  for (const q of [-1, 1]) {
    const a = [s + q * (half + .3), y - .3], b = [s, y + h + .5], c = [s, y + h - .3], d = [s + q * (half - .15), y - .3]; k.face('stone', STONE, [w.p(...a, out + .12), w.p(...b, out + .12), w.p(...c, out + .12), w.p(...d, out + .12)], w.N);
    k.face('stone', STONE, [w.p(...a, out + .12), w.p(...b, out + .12), w.p(...b, 0), w.p(...a, 0)], [w.d[0] * q, .6, w.d[1] * q]);
  }
  const t = w.p(s, 0, out * .6); cross(k, 'stone', STONE, t[0], y + h + .4, t[2], 1.1, w);
}
function cross(k, mat, col, u, y, v, h, w) { const a = w ? Math.atan2(w.d[1], w.d[0]) : Math.PI / 2, t = h * .09; k.box(mat, col, u, y, v, t, h, t, a); k.box(mat, col, u, y + h * .6, v, h * .55, t, t, a); }
function portal(k, w, s, half, h, out, roof) { // a porch of stepped arches
  k.block('brick', BRICK, w, s - half, s + half, -3, h, out); wimperg(k, w, s, half, h, roof, out);
  [[.8, STONE], [.71, DARK], [.63, STONE], [.55, DARK]].forEach(([f, c], i) => lancet(k, i % 2 ? 'brick' : 'stone', c, w, s, -.5, h - .25 - i * .28, half * 2 * f, out + .04 + i * .03)); // the last one is behind the door
  const wide = half * .92, top = h * .56; k.panel('bronze', DOOR, w, s - wide / 2, s + wide / 2, -.5, top, out + .17); k.panel('stone', STONE, w, s - .06, s + .06, -.5, top, out + .2); k.block('stone', STONE, w, s - wide / 2 - .1, s + wide / 2 + .1, top, top + .25, out + .2, out);
  for (const q of [-1, 1]) { const x = s + q * wide / 4; k.panel('bronze', GOLD, w, x - .05, x + .05, top * .3, top * .75, out + .2); k.panel('bronze', GOLD, w, x - .28, x + .28, top * .58, top * .58 + .1, out + .2); }
}
// an eight-sided storey with a pointed opening and a small gable on each side, and a spire
function lantern(k, u, v, r, y0, y1, open, top, gables) {
  const ring = circle(r, 8, u, v, Math.PI / 8); k.walls('brick', BRICK, ring, y0, y1); k.cornice('stone', STONE, ring, [[r * .05, y0, y0 + r * .08], [r * .06, y1 - r * .09, y1]]);
  ring.forEach((a, i) => { const w = k.side(a, ring[(i + 1) % 8]), m = w.L / 2; lancet(k, 'stone', STONE, w, m, y0 + (y1 - y0) * .14, y1 - r * .22, w.L * .62, .04); lancet(k, 'glass', open, w, m, y0 + (y1 - y0) * .16, y1 - r * .3, w.L * .48, .07); k.panel('stone', STONE, w, m - w.L * .03, m + w.L * .03, y0 + (y1 - y0) * .16, y1 - r * .7, .1); if (gables) { const h = w.L * 1.15; k.face('brick', BRICK, [w.p(.15, y1, .1), w.p(w.L - .15, y1, .1), w.p(m, y1 + h, .1)], w.N); for (const q of [-1, 1]) k.face('bronze', COPPER, [w.p(m + q * (m - .05), y1, .2), w.p(m, y1 + h + .2, .2), w.p(m, y1 + h + .2, -r * .3)], [w.d[0] * q, .8, w.d[1] * q]); } });
  const H = top - y1; k.lathe('bronze', COPPER, u, v, [[r * 1.05, y1], [r * .9, y1 + H * .06], [r * .06, top]], 8, Math.PI / 8, false);
  k.ball('bronze', GOLD, u, top, v, r * .11, r * .11, r * .11, 8);
}
function pinnacle(k, u, v, y, h, w) { k.box('brick', BRICK, u, y, v, w, h * .5, w); k.box('stone', STONE, u, y + h * .5, v, w * 1.25, h * .05, w * 1.25); k.lathe('stone', STONE, u, v, [[w * .68, y + h * .55], [w * .08, y + h * .95], [0, y + h]], 4, Math.PI / 4, false); }
function flyer(k, w, s, [o0, y0], [o1, y1]) { // an arch leaning against the nave, over the aisle roof
  const t = .32, N = 6, at = i => { const f = i / N, o = o0 + (o1 - o0) * f; return [o, y0 + (y1 - y0) * f, y0 - 1.1 + (y1 - 1.1 - y0) * f + Math.sin(f * Math.PI) * .75 - (f < .01 || f > .99 ? .5 : 0)]; };
  for (let i = 0; i < N; i++) { const a = at(i), b = at(i + 1); for (const q of [-t, t]) k.face('brick', BRICK, [w.p(s + q, a[2], a[0]), w.p(s + q, a[1], a[0]), w.p(s + q, b[1], b[0]), w.p(s + q, b[2], b[0])], [w.d[0] * q, 0, w.d[1] * q]); k.face('stone', STONE, [w.p(s - t - .08, a[1], a[0]), w.p(s + t + .08, a[1], a[0]), w.p(s + t + .08, b[1], b[0]), w.p(s - t - .08, b[1], b[0])], [0, 1, 0]); k.face('brick', DARK, [w.p(s - t, a[2], a[0]), w.p(s + t, a[2], a[0]), w.p(s + t, b[2], b[0]), w.p(s - t, b[2], b[0])], [0, -1, 0]); }
}

const mosaic = () => picture(256, 256, (g, W, H) => { // Christ with the open book, on gold, cut to the arch over the door
  g.beginPath(); for (const q of [-1, 1]) for (let i = 0; i <= 24; i++) { const y = (q < 0 ? 24 - i : i) / 24 * 2.4; g.lineTo(W / 2 + q * Math.min(1.5, half(-y, 0, 3.8)) * W / 3, y / 2.4 * H); } g.closePath(); g.clip(); g.fillStyle = '#c79a3c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1500; i++) { g.fillStyle = ['#d9b45a', '#b88a30', '#e6c778'][i % 3]; g.fillRect((i * 97) % W, (i * 57.3) % H, 5, 5); }
  g.translate(0, -8); H += 8; g.fillStyle = '#f0dc9c'; g.beginPath(); g.arc(W / 2, 112, 44, 0, 7); g.fill(); g.fillStyle = '#f3efe4'; g.beginPath(); g.moveTo(52, H); g.quadraticCurveTo(66, 160, 128, 150); g.quadraticCurveTo(190, 160, 204, H); g.fill(); g.fillStyle = '#9c2f2a'; g.beginPath(); g.moveTo(128, 152); g.quadraticCurveTo(200, 165, 204, H); g.lineTo(140, H); g.fill();
  g.fillStyle = '#5b3a24'; g.beginPath(); g.ellipse(128, 118, 27, 34, 0, 0, 7); g.fill(); g.fillStyle = '#dcae86'; g.beginPath(); g.ellipse(128, 114, 18, 24, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(140, 205, 50, 40); g.fillStyle = '#6b5a45'; g.fillRect(164, 205, 2, 40);
});
const clock = () => picture(256, 256, g => {
  g.translate(128, 128); g.fillStyle = '#efe8d6'; g.beginPath(); g.arc(0, 0, 124, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = '#2b2520'; g.stroke(); g.fillStyle = '#2b2520';
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillRect(-5, -110, 10, i % 3 ? 20 : 32); g.restore(); } for (const [a, l, t] of [[-1.05, 62, 11], [.95, 92, 7]]) { g.save(); g.rotate(a); g.fillRect(-t / 2, -l, t, l + 12); g.restore(); }
});

export function florian(world) {
  const k = new Kit(AT[0], world.land(...AT), AT[1], TURN), EAVES = 22, RIDGE = 34.5;
  // ---- nave, transept, choir and apse
  const apse = [[29.8, -7.7], [35.2, -4], [36.9, 0], [35.2, 4], [29.8, 7.7]], choir = [[11.9, 7.7], [11.9, -7.7], ...apse], nave = rect(-30, -7.6, .9, 7.6), cross0 = rect(.9, -18.9, 11.9, 18.9);
  for (const r of [nave, choir, cross0]) { k.walls('brick', BRICK, r, -3, EAVES); k.cornice('stone', STONE, r, [[.12, EAVES - 1.6, EAVES - 1.35], [.4, EAVES - .4, EAVES]]); }
  k.gable('bronze', COPPER, [-29, 0], [29.8, 0], 7.7, EAVES, RIDGE, null, null); k.gable('bronze', COPPER, [6.4, -18.4], [6.4, 18.4], 5.5, EAVES, RIDGE - .4, null, null);
  for (let i = 0; i < 4; i++) k.face('bronze', COPPER, [[apse[i][0], EAVES, apse[i][1]], [apse[i + 1][0], EAVES, apse[i + 1][1]], [29.8, RIDGE, 0]], [1, 1, (i - 1.5) * .7]);
  cross(k, 'bronze', GOLD, 29.6, RIDGE, 0, 2);
  // ---- aisles in four bays, with flying buttresses over their roofs
  for (const q of [-1, 1]) {
    const [u0, v0, u1, v1] = AISLE, w = q > 0 ? k.side([u1, v1], [u0, v1]) : k.side([u0, -v1], [u1, -v1]), hi = q > 0 ? k.side([u1, v0], [u0, v0]) : k.side([u0, -v0], [u1, -v0]), B = w.L / 4;
    k.panel('brick', BRICK, w, 0, w.L, -3, 9.6); k.block('stone', STONE, w, 0, w.L, 9.2, 9.6, .35); k.block('stone', STONE, w, 0, w.L, -3, .9, .2);
    k.face('bronze', COPPER, [w.p(0, 9.6, .4), w.p(w.L, 9.6, .4), hi.p(hi.L, 13.8), hi.p(0, 13.8)], [0, 1, q]);
    for (let i = 0; i < 4; i++) { gothic(k, w, (i + .5) * B, 2.8, 8.4, 2.6); gothic(k, hi, (i + .5) * B, 14.8, 20.2, 2.8); }
    for (let i = 1; i < 4; i++) { buttress(k, w, i * B, .55, [[4.4, 1.8], [10.4, 1.2]]); const p = w.p(i * B, 0, .5); pinnacle(k, p[0], p[2], 10.4, 6.2, 1.1); flyer(k, hi, i * B, [v1 - v0 + .1, 13.6], [0, 19.4]); k.block('brick', DARK, hi, i * B - .4, i * B + .4, 13.6, 20.4, .35); }
    // ---- sacristy and stair tower beside the choir
    const [a0, b0, a1, b1] = SACRISTY, S = rect(a0, q > 0 ? b0 : -b1, a1, q > 0 ? b1 : -b0), sw = q > 0 ? k.side([a1, b1], [a0, b1]) : k.side([a0, -b1], [a1, -b1]), se = q > 0 ? k.side([a1, b0], [a1, b1]) : k.side([a1, -b1], [a1, -b0]);
    k.walls('brick', BRICK, S, -3, 7); k.cornice('stone', STONE, S, [[.3, 6.6, 7]]); k.face('bronze', COPPER, [[a0, 7, q * (b1 + .4)], [a1 + .3, 7, q * (b1 + .4)], [a1 + .3, 10.5, q * b0], [a0, 10.5, q * b0]], [0, 1, q]); k.face('brick', BRICK, [[a1, 7, q * b1], [a1, 7, q * b0], [a1, 10.5, q * b0]], [1, 0, 0]);
    for (const s of [.28, .72]) gothic(k, sw, sw.L * s, 1.8, 5.6, 1.6, 2); gothic(k, se, se.L * .5, 1.8, 5.6, 1.6, 2);
    const tv = q * 9.1, tu = 22.6; k.prism('brick', BRICK, circle(2, 8, tu, tv, Math.PI / 8), -3, 25); k.cornice('stone', STONE, circle(2, 8, tu, tv, Math.PI / 8), [[.12, 9.5, 9.8], [.12, 17.4, 17.7]]);
    { const f = k.side([tu + 1.85, tv - .75], [tu + 1.85, tv + .75]); for (const y of [3, 11, 19]) lancet(k, 'glass', GLASS, f, .75, y, y + 2.2, .5, .06); } lantern(k, tu, tv, 1.95, 25, 30, '#14110f', 41, true); cross(k, 'bronze', GOLD, tu, 41, tv, 1.8);
    // ---- choir windows
    const cw = q > 0 ? k.side([29.8, 7.7], [11.9, 7.7]) : k.side([11.9, -7.7], [29.8, -7.7]), at = u => q > 0 ? 29.8 - u : u - 11.9; gothic(k, cw, at(16.4), 12, 20, 2.8); gothic(k, cw, at(27), 7, 20, 2.8); buttress(k, cw, at(29.3), .55, [[8, 2], [15, 1.4], [19.4, .8]]);
    // ---- transept: a tall window, a rose, a stepped gable and the patron: Michael on the north, Florian on the south
    const t = q > 0 ? k.side([11.9, 18.9], [.9, 18.9]) : k.side([.9, -18.9], [11.9, -18.9]), m = t.L / 2;
    portal(k, t, m, 1.9, 4.4, 1, 3.4); rose(k, t, m, 16.2, 3); for (const e of [-1, 1]) { lancet(k, 'stone', STONE, t, m + e * 1.5, 8.6, 12.2, 1.7, .05); lancet(k, 'glass', GLASS, t, m + e * 1.5, 8.8, 11.9, 1.2, .09); buttress(k, t, m + e * (m - .7), .7, [[7, 2], [14, 1.4], [20.5, .8]]); }
    const top = [35.2, 31.9, 28.6, 25.3];
    for (let i = -3; i <= 3; i++) { const n = Math.abs(i), W = t.L / 7, s0 = (i + 3) * W, c = s0 + W / 2; k.block('brick', BRICK, t, s0, s0 + W, EAVES, top[n], 0, -.9); k.block('stone', STONE, t, s0, s0 + W, top[n], top[n] + .2, .12, -1); if (n) lancet(k, 'plaster', '#cdbd9e', t, c, EAVES + .7, top[n] - .5, W * .56, .05); }
    for (let i = 0; i <= 7; i++) { const n = Math.min(3, Math.round(Math.abs(i - 3.5) - .5)), p = t.p(Math.min(t.L - .3, Math.max(.3, i * t.L / 7)), 0, -.35); pinnacle(k, p[0], p[2], EAVES, top[n] - EAVES + 2.4, .62); }
    lancet(k, 'brick', DARK, t, m, 24.2, 31, 1.4, .05); const sp = t.p(m, 0, .45); k.block('stone', STONE, t, m - .75, m + .75, 23.6, 24.2, 1); statue(k, STONE, [sp[0], 24.2, sp[2]], 3.2, q > 0 ? Math.PI : 0);
    if (q < 0) for (const e of [-1, 1]) k.face('stone', STONE, [t.p(m + e * .2, 26.6, .2), t.p(m + e * 1.05, 27.9, .16), t.p(m + e * .9, 25.8, .16), t.p(m + e * .25, 25, .2)], t.N); // Michael's wings
    k.bar('stone', STONE, t.p(m + .62, 24.2, .8), t.p(m + .62, 27.9, .8), .05);
    // side walls of the transept
    for (const u of [.9, 11.9]) { const f = (u > 1) === (q > 0) ? k.side([u, q * 7.7], [u, q * 18.9]) : k.side([u, q * 18.9], [u, q * 7.7]); const s = v => Math.abs(v - Math.abs(f.p(0, 0)[2])); gothic(k, f, s(16.6), u > 1 ? 9.5 : 11.5, 20, 2); if (u < 1) gothic(k, f, s(11.5), 14.8, 20, 2); else gothic(k, f, s(12.6), 11.5, 20, 2); }
  }
  // ---- apse
  for (let i = 0; i < 4; i++) { const w = k.side(apse[i], apse[i + 1]); gothic(k, w, w.L / 2, 7, 20, 2.4, 2); if (i) { const [u, v] = apse[i], a = Math.atan2(v, u - 27); for (const [y0, y1, d] of [[-3, 8, 1.9], [8, 15, 1.3], [15, 19.6, .7]]) { k.box('brick', y0 > 0 && y0 < 10 ? BRICK : DARK, u + Math.cos(a) * d / 2, y0, v + Math.sin(a) * d / 2, d, y1 - y0, 1, a); k.box('stone', STONE, u + Math.cos(a) * d / 2, y1, v + Math.sin(a) * d / 2, d + .12, .22, 1.12, a); } } }
  // ---- the small bell tower over the crossing
  lantern(k, 6.4, 0, 1.5, RIDGE - 1.8, RIDGE + 4, '#14110f', 51, false); cross(k, 'bronze', GOLD, 6.4, 51, 0, 1.8);
  // ---- the two towers
  const F = k.side([-34.7, 14.6], [-34.7, -14.6]), M = F.L / 2;
  for (const q of [-1, 1]) {
    const cu = -30.6, cv = q * 10.6, h = 4, T = rect(cu - 4.1, cv - h, cu + 4.1, cv + h);
    k.walls('brick', BRICK, T, -3, 40); k.cap('stone', STONE, T, 40); k.cornice('stone', STONE, T, [[.2, -3, 1], [.16, 14.7, 15.1], [.16, 27, 27.4], [.35, 39.5, 40]]);
    T.forEach((a, i) => {
      const w = k.side(a, T[(i + 1) % 4]), m = w.L / 2, inner = w.n[1] * q < -.5, back = w.n[0] > .5, front = w.n[0] < -.5;
      for (const e of [-1, 1]) { const s = m + e * (m - .55), from = inner || back ? 27.4 : -3; if (from < 0) buttress(k, w, s, .55, [[8, 1.7], [18, 1.3], [28, .9], [37, .5]]); else k.block('brick', DARK, w, s - .55, s + .55, 27.4, 37, .4); }
      if (front) { portal(k, w, m, 2.1, 6, 1.1, 4.2); disc(k, 'stone', STONE, w, m, 12.6, 1.05, .06, 14); disc(k, 'glass', GLASS, w, m, 12.6, .8, .1, 14); } else if (!inner && !back) gothic(k, w, m, 4, 12.4, 2.4, 2);
      if (!inner && !back) for (const e of [-1, 1]) { lancet(k, 'stone', STONE, w, m + e * 1.15, 16.6, 25.8, 1.5, .05); lancet(k, 'glass', GLASS, w, m + e * 1.15, 16.8, 25.4, 1, .09); }
      lancet(k, 'brick', DARK, w, m, 28.4, 38.6, 5, .04); for (const e of [-1, 1]) { lancet(k, 'stone', STONE, w, m + e * 1.1, 28.8, 36.6, 1.7, .08); lancet(k, 'glass', '#14110f', w, m + e * 1.1, 29, 36.2, 1.2, .12); for (let y = 29.6; y < 35; y += .8) k.panel('stone', '#6a5545', w, m + e * 1.1 - .58, m + e * 1.1 + .58, y, y + .22, .15); } disc(k, 'stone', STONE, w, m, 36.9, .55, .1, 10);
    });
    for (const a of [-1, 1]) for (const b of [-1, 1]) pinnacle(k, cu + a * 3.4, cv + b * 3.3, 40, 9, 1.25);
    lantern(k, cu, cv, 3.7, 40, 50, '#14110f', 72.6, true); cross(k, 'bronze', GOLD, cu, 72.6, cv, 2.4);
  }
  // ---- the front between the towers: door with the mosaic and the clock, rose, gable with windows
  const U = 6.6; k.block('brick', BRICK, F, M - U, M + U, -3, 27, -.5, -3); k.block('stone', STONE, F, M - U, M + U, 14.7, 15.1, -.3, -.5); k.block('stone', STONE, F, M - U, M + U, 26.6, 27.1, -.2, -3); k.block('stone', STONE, F, M - U, M + U, -3, 1, -.3, -.5);
  const f = { ...F, p: (s, y, o = 0) => F.p(s, y, o - .5) };
  portal(k, f, M, 3.5, 8.6, 1.7, 7); rose(k, f, M, 20.9, 3.9);
  k.face('brick', BRICK, [f.p(M - U, 27.1), f.p(M + U, 27.1), f.p(M, 40)], F.N); k.face('brick', BRICK, [f.p(M - U, 27.1, -1), f.p(M + U, 27.1, -1), f.p(M, 40, -1)], F.N.map(q => -q));
  for (const e of [-1, 1]) { k.face('stone', STONE, [f.p(M + e * U, 27.1, .2), f.p(M, 40.4, .2), f.p(M, 40.4, -1.2), f.p(M + e * U, 27.1, -1.2)], [F.d[0] * e, .6, F.d[1] * e]); k.face('stone', STONE, [f.p(M + e * U, 27.1, .2), f.p(M, 40.4, .2), f.p(M, 39.6, .2), f.p(M + e * (U - .45), 27.1, .2)], F.N); }
  for (const [s, y] of [[0, 35.6], [-1.7, 32.6], [1.7, 32.6], [-3.4, 29.8], [3.4, 29.8]]) { lancet(k, 'stone', STONE, f, M + s, 27.9, y, 1.25, .05); lancet(k, 'glass', GLASS, f, M + s, 28.1, y - .3, .85, .09); }
  { const c = f.p(M, 0, -.5); cross(k, 'bronze', '#3a3632', c[0], 40.2, c[2], 2, F); }
  const n = [-1, 0], m0 = f.p(M, 0, 1.96), c0 = f.p(M, 0, 1.76); k.sign(mosaic(), m0[0], 6.26, m0[2], 3, 2.4, n); k.sign(clock(), c0[0], 10.9, c0[2], 2.2, 2.2, n);
  return k.build(world.group), k;
}
