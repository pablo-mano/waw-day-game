// The University Library on Dobra: the front with its eight copper pages, the glazed street behind it, and the garden on the roof.
// The outlines and the garden paths follow OpenStreetMap. u runs towards the Vistula, v towards Lipowa, y = 0 is the ground.
import * as THREE from '../lib/three.module.min.js';
import { Kit, circle, rnd, picture } from './kit.js';

const AT = [660, 10.7, -560], DEG = -26.8, H = 10, UP = 4.4; // H: the roof, UP: the first floor
const FRONT = [[-44.9, -47.8], [-38.5, -28.9], [-34.9, -16.6], [-32.2, -6.3], [-28.5, 9.4], [-25.5, 25.2], [-23.1, 40]];
const INNER = [[-19.4, -45.5], [-17.1, -31.8], [-17.3, -22.7], [-20.5, -14.7], [-21.9, -5.2], [-21.9, -.4], [-20.2, 8.6], [-17.2, 15.9], [-17.3, 24.9], [-17.9, 27.3]];
const CRESCENT = [...FRONT, [-22.2, 39.5], ...[...INNER].reverse(), [-20.4, -51.9]];
const WALL = -11.7, STREET = [...INNER, [WALL, 28.3], [WALL, -45.5]]; // the glazed street lies between the crescent and this wall
const HALL = [-7, 5, 6]; // the hall with the stairs: from v, to v, how far in
const EAST = [[60.2, -16.7], [81.8, -16.8], [82.5, -21.3], [85.1, -24.8], [100.1, 44.7], [101.7, 44.8], [103.9, 46.1], [105, 48.8], [104.4, 51.3], [102.4, 53], [100.8, 53.4]];
const MAIN = [[WALL, -52.7], [45.9, -52.7], [45.9, -16.7], ...EAST, [WALL, 53.5]];
const BODY = [...MAIN, [WALL, HALL[1]], [HALL[2], HALL[1]], [HALL[2], HALL[0]], [WALL, HALL[0]]];
const YARD = [[1.6, 26.2], [39.2, 26.2], [37.4, 28.2], [39.8, 30], [37.4, 32], [39.8, 33.7], [37.6, 35.4], [39.2, 36.8], [39.2, 41.8], [36.8, 41.8], [33.2, 38.4], [1.6, 38.4]];
const GLASS = [WALL, -15.1, 44.7, 8.5], RIDGE = -3.3; // the glass roof over the reading rooms
const RAMP = [45.9, 60.2, -60, -16.7]; // the stairs from the lower garden, with the cascade between them
const POOL = [53.4, -3.4], DOME = [71.3, 31.8], LOOK = [101.2, 48.7]; // the fountain, the round skylight, the platform over the river
// footbridges: points [u, v, how high over the roof]
const BRIDGES = [[[-4.9, -27, 0], [-4.9, -8, 3.5], [-4.9, 1.5, 3.5], [-4.9, 19, 0]], [[-7.2, -33.6, 0], [-13, -28.5, 1.7], [-15.5, -26.3, 1.7], [-22.8, -19.8, 0]], [[79.6, 36.3, 0], [98.6, 47.4, 2.8]]], BW = 1.1;
const ring = (c, r) => circle(r, 28, ...c), closed = r => [...r, r[0]];
const PATHS = [
  [2.2, [5.9, -43], [5.9, -34.3], [-6.4, -34.3], [-7.2, -33.6]], [2.2, [-5.4, -34.3], [-4.9, -27]], [2, [5.9, -34.3], [38.6, -34.3]], [2, [5.9, -41.5], [38.6, -41.5]], [2, [13.2, -27], [38.6, -27]], [2, [13.2, -46.3], [13.2, -19.8]], [2, [20.4, -46.3], [20.4, -19.8]], [2, [27.6, -46.3], [27.6, -19.8]], [2, [34.9, -46.3], [34.9, -19.8]],
  [2.2, [-4.9, -28.5], [-2.3, -24.3], [-1.2, -22], [0, -19.9], [45.5, -19.8]], [1.8, [27.6, -34.3], [31.6, -29.9], [34.9, -27.1], [37.6, -23.1], [43.9, -19.9]],
  [2.6, [47.6, -18], [47.6, -13], [50.4, -8]], [2.6, [58.4, -18], [58.4, -13], [56.2, -8]], [2, ...closed(ring(POOL, 5.5))],
  [2.2, [48.4, -.6], [45.5, .8], [45.4, 24.6], [43.8, 28.4], [43.7, 37.7], [44.3, 40.1], [42.7, 43]], [2.2, [58.4, -1], [61.3, .6], [61.3, 26.1], [62.7, 28.6]],
  [2.2, [-4.9, 19], [-6.4, 23.5], [-6, 29.9], [-7.2, 35.3], [-6, 41], [-3.2, 42.4], [2.6, 44.6], [15.7, 44.6], [20.6, 44], [39.9, 44], [51.2, 43.7], [54.9, 41], [57.4, 38.6], [63.6, 37]],
  [2, [-4.8, 19], [-1.9, 21.5], [1.6, 22.2], [10.6, 21.3], [16.8, 20], [22.4, 21.6], [38.5, 22], [42.3, 24.7], [43.8, 28.4]],
  [2, ...closed(ring(DOME, 9.3))], [2, [80.5, 31.7], [90.9, 31.8]], [1.8, [77.9, 25.4], [83.5, 19.8]], [1.8, [71.4, 22.6], [71.3, 12]],
  [2, [-22.8, -19.8], [-28, -25.7], [-28, -32.3], [-28.6, -35], [-27.5, -39.1], [-22.2, -40.5], [-20.7, -45]], [1.8, [-28, -25.7], [-33, -30.2], [-34.2, -35.1], [-34.9, -39.8], [-27.5, -39.1]], [1.8, [-23.6, -20], [-26.8, -8], [-25.4, 5], [-22, 19], [-21.6, 30]],
];
const COPPER = '#6f9d88', DARK = '#4b7565', STONE = '#a6aa9b', STEEL = '#84a596', PAVE = '#c0b7a3';
const mix = (a, b, t) => a + (b - a) * t, inner = v => { let i = 0; while (i + 2 < INNER.length && INNER[i + 1][1] < v) i++; const [a, b] = [INNER[i], INNER[i + 1]]; return mix(a[0], b[0], Math.max(0, Math.min(1, (v - a[1]) / (b[1] - a[1])))); };
const cut = (a, b, step) => { const L = Math.hypot(b[0] - a[0], (b[1] ?? 0) - (a[1] ?? 0)), n = Math.max(1, Math.round(L / step)); return Array.from({ length: n }, (_, i) => [i / n, (i + 1) / n].map(t => a.map((q, k) => mix(q, b[k], t)))); };
const strip = (a, b, w) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[1] - a[1]) / L * w, z = -(b[0] - a[0]) / L * w; return [[a[0] + x, a[1] + z], [b[0] + x, b[1] + z], [b[0] - x, b[1] - z], [a[0] - x, a[1] - z]]; };
const inside = (r, u, v) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > v) !== (r[j][1] > v) && u < (r[j][0] - r[i][0]) * (v - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const edges = (pts, f) => pts.slice(1).forEach((b, i) => f(pts[i], b));
// the open edges of the roof, each with a railing
const RAILS = [[INNER[0], [-20.4, -51.9], ...FRONT, [-22.2, 39.5], INNER.at(-1)], [[WALL, -45.5], [WALL, -52.7], [45.9, -52.7], [45.9, -16.7]], [...EAST, [WALL, 53.5], [WALL, 28.3]], closed(YARD)];

// before the city is built: takes the library's blocks out of the map data and puts in walls, floors and railings
export function prepareLibrary(world) {
  const k = new Kit(...AT, DEG), c = Math.cos(k.t), s = Math.sin(k.t), out = ([u, v]) => [AT[0] + u * c - v * s, AT[2] + u * s + v * c], Y = AT[1];
  const loc = (x, z) => k.local(x, z), mid = o => { let u = 0, v = 0; for (let i = 0; i < o.r.length; i += 2) { const p = loc(o.r[i] / 10, o.r[i + 1] / 10); u += p[0]; v += p[1]; } return [u, v].map(q => q / o.r.length * 2); };
  const shed = o => { const [u, v] = mid(o); return u > 16 && u < 39 && v > -74 && v < -52 && o.h < 9; }, own = o => { const [u, v] = mid(o); return inside(MAIN, u, v) || inside(STREET, u, v) || inside(CRESCENT, u, v) || (u > -19 && u < -12 && v > 45 && v < 54); };
  if (!world.buildings.some(o => own(o) && o.h > 10)) { console.warn('landmark not in the map data: library'); return; }
  const lib = world.library = { sheds: world.buildings.filter(shed).map(o => k.ring(o)) }; for (const o of world.buildings) if (shed(o)) o.hide = 'buw'; world.buildings = world.buildings.filter(o => !own(o));
  const over = (x, z) => { const [u, v] = loc(x, z); return inside(MAIN, u, v) || inside(CRESCENT, u, v) || inside(STREET, u, v) || (u > RAMP[0] && u < RAMP[1] && v > RAMP[2] && v < RAMP[3]); };
  // the map has the footbridges on the roof at street level, and its trees too
  world.bridges = world.bridges.filter(b => { let n = 0; for (let i = 0; i < b.p.length; i += 3) n += over(b.p[i] / 10, b.p[i + 2] / 10); return n < b.p.length / 6; });
  const T = world.pts.tree, keep = []; for (let i = 0; i < T.length; i += 2) if (!over(T[i] / 10, T[i + 1] / 10)) keep.push(T[i], T[i + 1]); world.pts.tree = keep;
  const solid = (r, y0, y1, more = {}) => world.buildings.push({ r: r.flatMap(p => out(p).map(q => Math.round(q * 10))), h: y1 - y0, y: Y + y0, g: -1, hide: -1, m: .01, abs: true, ...more }), over_ = (r, y0, y1, thin = true) => solid(r, y0, y1, { from: Y + y0, thin });
  const deck = (r, y) => world.decks.add(r.map(out), typeof y === 'function' ? (x, z) => Y + y(...loc(x, z)) : Y + y), top = H - .15;
  solid(BODY, -2, top, { o: [YARD.flatMap(p => out(p).map(q => Math.round(q * 10)))] }); solid(CRESCENT, -2, top); deck(MAIN, H); deck(CRESCENT, H); deck(STREET, H);
  world.decks.zones.push(...[MAIN, CRESCENT, STREET, [[RAMP[0], RAMP[2]], [RAMP[1], RAMP[2]], [RAMP[1], RAMP[3]], [RAMP[0], RAMP[3]]]].map(r => r.map(out)));
  // the stairs from the lower garden
  const foot = world.land(...out([53, RAMP[2]])) - Y + .05, slope = lib.slope = (u, v) => mix(foot, H, Math.max(0, Math.min(1, (v - RAMP[2]) / (RAMP[3] - RAMP[2])))), box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]]; deck(box(RAMP[0], RAMP[1], RAMP[2] - .4, RAMP[3]), slope);
  for (const [a, b] of cut([RAMP[2]], [RAMP[3]], 3)) { const lo = slope(0, a[0]), hi = slope(0, b[0]); solid(box(RAMP[0], RAMP[1], a[0], b[0]), -2, lo - .15); over_(box(50.4, 55.6, a[0], b[0]), lo - .4, hi + .5); for (const u of [RAMP[0] + .15, RAMP[1] - .15]) over_(box(u - .15, u + .15, a[0], b[0]), lo - .4, hi + 1.1); }
  // the street and the stairs in the hall
  let lift = 0; const g0 = world.land(...out([-15, -45.5])) - Y, g1 = world.land(...out([-15, 28])) - Y, base = v => mix(g0, g1, (v + 45.5) / 73.5); for (let v = -45; v <= 28; v += 1.5) for (let u = inner(v); u < (v > HALL[0] && v < HALL[1] ? HALL[2] : WALL); u += 1.5) lift = Math.max(lift, world.land(...out([u, v])) - Y - base(v));
  const floor = lib.floor = v => base(v) + lift + .05, stair = lib.stair = (u, v) => mix(floor(v), UP, Math.max(0, Math.min(1, (u + 9.5) / 9))); deck(STREET, (u, v) => floor(v)); deck(box(WALL - .1, HALL[2], HALL[0], HALL[1]), stair);
  lib.saints = [-4.6, -2.2, .2, 2.6]; for (const v of lib.saints) over_(box(1.3, 2.3, v - .5, v + .5), UP - .4, H - .5, false);
  // what stands on the roof
  for (const r of RAILS) edges(r, (a, b) => over_(strip(a, b, .25), H - .4, H + 1.1)); over_(box(GLASS[0], GLASS[2], GLASS[1], GLASS[3]), H - .4, H + 1.2); over_(STREET, H - .4, H + .9);
  over_(ring(POOL, 3.9), H - .4, H + .6); over_(ring(DOME, 6.6), H - .4, H + 1.1); over_(box(50.2, 56.2, 14.5, 20.4), H - .4, H + 2); over_(box(63, 80, -13, 5), H - .4, H + 1.3);
  for (const b of BRIDGES) edges(b, (p, q) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), at = (u, v) => H + mix(p[2], q[2], Math.max(0, Math.min(1, ((u - p[0]) * (q[0] - p[0]) + (v - p[1]) * (q[1] - p[1])) / L / L))); deck(strip(p, q, BW), at); for (const [a, d] of cut(p, q, 2)) { const r = strip(a, d, BW), hi = H + Math.max(a[2], d[2]) + 1.1; over_(strip(r[0], r[1], .08), H - .4, hi); over_(strip(r[3], r[2], .08), H - .4, hi); } });
  for (const b of BRIDGES) for (const p of b.slice(1, -1)) deck(circle(BW, 12, p[0], p[1]), H + p[2]);
  deck(ring(LOOK, 3.5), H + 2.8); edges(platform(), (a, b) => over_(strip(a, b, .08), H + 2.4, H + 3.9));
  over_(box(-18, -12.8, 46.3, 52.6), -1, 4.6, false);
}
// the railing of the platform over the river, open where the footbridge comes in
const platform = () => { const a0 = Math.atan2(47.4 - LOOK[1], 98.6 - LOOK[0]); return Array.from({ length: 25 }, (_, i) => { const a = a0 + .36 + i / 24 * (Math.PI * 2 - .72); return [LOOK[0] + Math.cos(a) * 3.4, LOOK[1] + Math.sin(a) * 3.4]; }); };

// ---------- the copper pages ----------
// Short passages by the authors on the real plates, or in the same languages; music and formulas on the other two
const PAGES = [
  ['pl', 'Służmy poczciwej sprawie, a jako kto może, niech ku pożytku dobra spólnego pomoże.'], ['el', 'Ἤκουσα τοίνυν περὶ Ναύκρατιν τῆς Αἰγύπτου γενέσθαι τῶν ἐκεῖ παλαιῶν τινα θεῶν'], ['ar', 'والكتاب هو الجليس الذي لا يطريك، والصديق الذي لا يغريك', true], ['music'],
  ['maths', '∇·E = ρ/ε₀|∇·B = 0|∇×E = −∂B/∂t|E = mc²|e^{iπ} + 1 = 0|iħ ∂ψ/∂t = Ĥψ|F = G m₁m₂/r²|∑ 1/n² = π²/6'], ['he', 'ואראה והנה יד שלוחה אלי והנה בו מגלת ספר', true], ['cu', 'велика бо бываеть полза от ученья книжного'], ['sa', 'अग्निमीळे पुरोहितं यज्ञस्य देवमृत्विजम् । होतारं रत्नधातमम् ॥'],
];
function page([lang, text, rtl], seed) {
  return picture(512, 896, (g, w, h) => {
    g.fillStyle = '#6c9a86'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { g.fillStyle = ['rgba(150,190,170,.10)', 'rgba(40,70,58,.10)', 'rgba(110,84,58,.08)'][i % 3]; const x = rnd(i + seed * 91) * w, y = rnd(i * 3.3 + seed) * h, r = 8 + rnd(i * 1.7) * 50; g.fillRect(x - r / 2, y - r, r * .6, r * 3); }
    g.strokeStyle = 'rgba(28,48,40,.55)'; g.lineWidth = 3; for (let y = 0; y <= h; y += 224) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    const ink = (f) => { g.fillStyle = g.strokeStyle = 'rgba(200,232,214,.7)'; f(2); g.fillStyle = g.strokeStyle = '#0f2019'; f(0); };
    if (lang === 'music') { ink(o => { g.lineWidth = 2; for (let r = 0; r < 6; r++) { const y = 80 + r * 138; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(30, y + i * 15 + o); g.lineTo(w - 30, y + i * 15 + o); g.stroke(); } g.font = '86px serif'; g.fillText('𝄞', 34, y + 62 + o); for (let i = 0; i < 9; i++) { const x = 118 + i * 41 + o, n = y + 60 - Math.floor(rnd(r * 9.7 + i * 3.1) * 9) * 7.5 + o; g.beginPath(); g.ellipse(x, n, 9, 6.5, -.4, 0, 7); g.fill(); g.fillRect(x + 7, n - 46, 2.5, 46); if (i % 2 === 0 && i < 8) g.fillRect(x + 7, n - 46, 41, 6); } } }); return; }
    if (lang === 'maths') { ink(o => { g.font = 'italic 50px Georgia, "Times New Roman", serif'; text.split('|').forEach((l, i) => { const [a, b, c] = l.split(/\{|\}/); g.fillText(a.replace('^', ''), 44 + o, 110 + i * 104 + o); if (b) { const x = 44 + g.measureText(a.replace('^', '')).width; g.save(); g.font = 'italic 32px Georgia, serif'; g.fillText(b, x + o, 86 + i * 104 + o); const e = g.measureText(b).width; g.restore(); g.fillText(c, x + e + 6 + o, 110 + i * 104 + o); } }); }); return; }
    // the passage is set again and again until the plate is full, like a page of a book
    const size = lang === 'sa' ? 46 : 46, line = 62; g.font = `600 ${size}px Georgia, "Times New Roman", serif`; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = rtl ? 'right' : 'left'; const words = text.split(' '), rows = []; let row = '', i = 0;
    while (rows.length < 13) { const t = row ? row + ' ' + words[i % words.length] : words[i % words.length]; if (row && g.measureText(t).width > w - 76) { rows.push(row); row = ''; } else { row = t; i++; } } ink(o => rows.forEach((r, j) => g.fillText(r, (rtl ? w - 38 : 38) + o, 78 + j * line + o)));
  });
}
const letters = (text, w, h, size, col, back) => picture(w, h, g => { if (back) { g.fillStyle = back; g.fillRect(0, 0, w, h); } g.fillStyle = col; g.font = `600 ${size}px Barlow, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + size * .04); });

export function* library(world) {
  const lib = world.library, k = new Kit(...AT, DEG), d = new Kit(...AT, DEG), top = y => y + H; // d: small things, not drawn from far away
  const glazing = [], pane = (...pts) => { for (let i = 1; i + 1 < pts.length; i++) glazing.push(...pts[0], ...pts[i], ...pts[i + 1]); };
  // a side whose outside is towards `to`
  const side = (a, b, to) => { const w = k.side(a, b); return w.n[0] * to[0] + w.n[1] * to[1] < 0 ? k.side(b, a) : w; }, box = (a, b, c, e) => [[a, c], [b, c], [b, e], [a, e]];
  const railing = (a, b, ya, yb, post = 2) => { cut([...a, ya], [...b, yb], post).forEach(([p, q]) => { for (const h of [.4, .75, 1.1]) d.bar('metal', STEEL, [p[0], p[2] + h, p[1]], [q[0], q[2] + h, q[1]], h > 1 ? .045 : .02, h > 1 ? .045 : .02, 4); d.bar('metal', STEEL, [p[0], p[2], p[1]], [p[0], p[2] + 1.1, p[1]], .035, .035, 4); }); };

  yield;
  // ---- the front on Dobra
  const len = [0]; edges(FRONT, (a, b) => len.push(len.at(-1) + Math.hypot(b[0] - a[0], b[1] - a[1]))); const L = len.at(-1), along = s => { let i = 0; while (i + 2 < len.length && len[i + 1] < s) i++; const t = (s - len[i]) / (len[i + 1] - len[i]); return FRONT[i].map((q, j) => mix(q, FRONT[i + 1][j], t)); };
  edges(FRONT, (a, b) => { const w = side(a, b, [-1, 0]); k.wall(w, -1.5, 8.7, [{ y: .1, h: 3, w: 3, deep: .35, frame: DARK, fw: .05 }, { y: 3.9, h: 4.2, w: 3, deep: .35, frame: DARK, fw: .05 }], { mat: 'stone', col: STONE, bay: 3.4, glass: ['#2c3a3a', '#354645', '#40524f'], pier: [.36, .3], pierCol: COPPER }); k.panel('metal', DARK, w, 0, w.L, 8.7, H + .6, .1); k.block('metal', COPPER, w, 0, w.L, H + .6, H + .8, .35, -.3); k.block('metal', COPPER, w, 0, w.L, 8.55, 8.75, .3); });
  PAGES.forEach((p, i) => { const s = (i + .5) / 8 * (L - 6) + 1.5, a = along(s - 2), b = along(s + 2), w = side(a, b, [-1, 0]), c = w.p(w.L / 2, 5, .75); k.block('metal', DARK, w, -.12, w.L + .12, 1.35, 8.65, .72, 0); k.sign(page(p, i), ...c, 4, 7, w.n); });
  { const n = 'BIBLIOTEKA UNIWERSYTECKA'.split(''), step = 2.55, s0 = L / 2 - (n.length - 1) / 2 * step; n.forEach((ch, i) => { if (ch === ' ') return; const s = s0 + i * step, w = side(along(s - .8), along(s + .8), [-1, 0]); k.sign(letters(ch, 128, 128, 150, '#dbe6da'), ...w.p(w.L / 2, 9.65, .16), 1.35, 1.35, w.n); }); }
  yield;
  // ---- the other walls: concrete with a green tinge, copper trellises for the vines
  const vines = lib.vines = [], outer = (a, b, to, o = {}) => {
    const w = side(a, b, to); if (w.L < 5) { k.panel('stone', STONE, w, 0, w.L, -2, H); } else k.wall(w, -2, H, o.blank ? [] : [{ y: .8, h: 2.3, w: 3.2, frame: DARK, fw: .05 }, { y: 4.3, h: 2.1, w: 3.2, frame: DARK, fw: .05 }, { y: 7.3, h: 1.6, w: 3.2, frame: DARK, fw: .05 }], { mat: 'stone', col: STONE, bay: 5.2, glass: ['#2c3a3a', '#37484a', '#465a58'], pier: [.4, .35], pierCol: COPPER });
    k.block('metal', COPPER, w, 0, w.L, H - .1, H + .35, .25, -.3); if (w.L < 5 || o.bare) return;
    for (let y = 1; y < H - .5; y += 1.5) k.block('metal', DARK, w, 0, w.L, y, y + .05, .5, .44); const n = Math.round(w.L / 5.2); for (let i = 0; i <= n; i++) { const s = i / n * w.L, up = 3 + rnd(i * 3.7 + w.L) * 7; for (let y = 0; y < up; y += .95) { const p = w.p(Math.max(.3, Math.min(w.L - .3, s + (rnd(i * 9 + y) - .5) * 1.5)), y + .4, .3); vines.push([p[0], p[1], p[2], .6 + rnd(i + y * 3) * .5]); } }
  };
  outer([WALL, -52.7], [45.9, -52.7], [0, -1]); outer([WALL, -52.7], [WALL, -45.5], [-1, 0]); outer([45.9, -52.7], [45.9, -16.7], [1, 0], { blank: true }); edges(EAST, (a, b) => outer(a, b, [b[1] - a[1] || 0, a[0] - b[0]])); outer([100.8, 53.4], [WALL, 53.5], [0, 1]); outer([WALL, 53.5], [WALL, 28.3], [-1, 0], { bare: true }); outer([-20.4, -51.9], [-44.9, -47.8], [0, -1]);
  outer(INNER.at(-1), [-22.2, 39.5], [1, .2], { bare: true }); k.panel('stone', STONE, side([-22.2, 39.5], FRONT.at(-1), [0, 1]), 0, .98, -2, H); outer(INNER[0], [-20.4, -51.9], [1, 0]);
  edges(closed(YARD), (a, b) => { const w = side(a, b, [20.4 - (a[0] + b[0]) / 2, 33 - (a[1] + b[1]) / 2]); k.wall(w, -1, H, [{ y: .4, h: 2.8, w: 3.6 }, { y: 4.2, h: 2.4, w: 3.6 }, { y: 7.4, h: 1.7, w: 3.6 }], { mat: 'plaster', col: '#b3b7a8', bay: 4.4, min: 4 }); });
  yield;
  // ---- the ramp from the lower garden
  const S = lib.slope; for (const [u, e] of [[RAMP[0], -1], [RAMP[1], 1]]) for (const [a, b] of cut([RAMP[2]], [RAMP[3]], 4)) { k.face('stone', STONE, [[u, -2, a[0]], [u, -2, b[0]], [u, S(0, b[0]) + .3, b[0]], [u, S(0, a[0]) + .3, a[0]]], [e, 0, 0]); railing([u - e * .15, a[0]], [u - e * .15, b[0]], S(0, a[0]), S(0, b[0])); }
  { const n = 60, dv = (RAMP[3] - RAMP[2]) / n; for (let i = 0; i < n; i++) { const v = RAMP[2] + i * dv, y = S(0, v + dv * .5), lo = S(0, v - dv * .5); for (const [a, b] of [[RAMP[0], 50.4], [55.6, RAMP[1]]]) { k.face('stone', '#b6ad9a', [[a, y, v], [b, y, v], [b, y, v + dv], [a, y, v + dv]], [0, 1, 0]); k.face('stone', '#958d7d', [[a, lo - .02, v], [b, lo - .02, v], [b, y, v], [a, y, v]], [0, 0, -1]); } }
    const m = 14, D = (RAMP[3] - RAMP[2]) / m; k.walls('stone', STONE, box(RAMP[0], RAMP[1], RAMP[2], RAMP[2] + .3), -2, S(0, RAMP[2])); for (let i = 0; i < m; i++) { const v = RAMP[2] + i * D, y = S(0, v + D) + .15; k.box('stone', '#8f9384', 53, y - 1.4, v + D / 2, 5.2, 1.5, D); k.box('glass', '#4a6a72', 53, y + .06, v + D / 2 + .15, 4.4, .1, D - .5); k.face('glass', '#7f9ca2', [[51.2, y + .15, v - .03], [54.8, y + .15, v - .03], [54.8, y - .8, v - .03], [51.2, y - .8, v - .03]], [0, 0, -1]); } }

  yield;
  // ---- the roof
  const lawn = '#75874a'; k.cap('plaster', lawn, MAIN, H, 1, [YARD, box(...[GLASS[0] + .01, GLASS[2], GLASS[1], GLASS[3]])]); k.cap('plaster', '#6f8547', CRESCENT, H); k.cap('stone', PAVE, box(62.4, 81, -16.5, 8), H + .05);
  for (const [w, ...p] of PATHS) { edges(p, (a, b) => d.cap('stone', PAVE, strip(a, b, w / 2), H + .09)); p.forEach(q => d.cap('stone', PAVE, circle(w / 2, 10, ...q), H + .09)); }
  for (const r of RAILS) edges(r, (a, b) => railing(a, b, H, H));
  // the glass roofs: panes, their steel, and the kerb they stand on
  const [g0, g1, g2, g3] = GLASS, eave = top(.55), peak = top(2.7), beam = (a, b, r = .07) => k.bar('metal', STEEL, a, b, r, r, 4); k.walls('metal', COPPER, box(g0, g2, g1, g3), H - .2, eave); pane([g0, eave, g1], [g2, eave, g1], [g2, peak, RIDGE], [g0, peak, RIDGE]); pane([g0, eave, g3], [g2, eave, g3], [g2, peak, RIDGE], [g0, peak, RIDGE]); pane([g2, eave, g1], [g2, eave, g3], [g2, peak, RIDGE]); pane([g0, eave, g1], [g0, eave, g3], [g0, peak, RIDGE]);
  for (let i = 0; i <= 24; i++) { const u = mix(g0, g2, i / 24); beam([u, eave, g1], [u, peak, RIDGE]); beam([u, eave, g3], [u, peak, RIDGE]); } for (const t of [0, .33, .66, 1]) for (const v of [g1, g3]) beam([g0, mix(eave, peak, t), mix(v, RIDGE, t)], [g2, mix(eave, peak, t), mix(v, RIDGE, t)], t === 1 ? .12 : .05);
  { const N = 24, at = i => { const v = mix(-45.5, 27.6, i / N), a = inner(v); return [[a, top(.3), v], [(a + WALL) / 2, top(1), v], [WALL, top(.3), v]]; }; for (let i = 0; i <= N; i++) { const A = at(i); beam(A[0], A[1], .09); beam(A[1], A[2], .09); beam([A[0][0], top(-.25), A[0][2]], [A[2][0], top(-.25), A[2][2]], .06); if (i === N) break; const B = at(i + 1); pane(A[0], B[0], B[1], A[1]); pane(A[1], B[1], B[2], A[2]); beam(A[1], B[1], .09); for (const j of [0, 2]) k.face('metal', COPPER, [[A[j][0], H - .3, A[j][2]], [B[j][0], H - .3, B[j][2]], B[j], A[j]], [j ? 1 : -1, 0, 0]); } }
  { const [u, v] = DOME, n = 20, P = (r, y, i) => [u + Math.cos(i / n * 6.2832) * r, y, v + Math.sin(i / n * 6.2832) * r]; k.lathe('stone', '#b5ab98', u, v, [[6.6, H], [6.6, top(.6)], [6, top(.6)]], n); for (let i = 0; i < n; i++) { k.face('glass', ['#4f6d6c', '#5d7d7a'][i % 2], [P(6, top(.6), i), P(6, top(.6), i + 1), P(0, top(2.4), 0)], P(1, .6, i + .5).map((q, j) => q - [u, 0, v][j])); if (i % 2 === 0) { beam(P(6.3, H, i), P(5.8, top(4.4), i), .08); beam(P(5.8, top(4.4), i), P(1.2, top(6), i), .06); vines.push([...P(6.1, top(1.2 + rnd(i) * 2.4), i), .8]); } for (const [r, y] of [[5.8, 4.4], [3.4, 5.25], [1.2, 6]]) beam(P(r, top(y), i), P(r, top(y), i + 1), .05); } }
  k.hip('glass', '#506f6e', box(50.4, 56, 14.7, 20.2), top(.6), top(3), .02); k.walls('stone', '#b5ab98', box(50.2, 56.2, 14.5, 20.4), H, top(.6));
  for (let i = 0; i < 4; i++) { const v = -12.6 + i * 4.6; k.prism('stone', '#b5ab98', box(63.4, 79.6, v, v + 3.4), H, top(.5)); k.gable('glass', '#506f6e', [63.6, v + 1.7], [79.4, v + 1.7], 1.5, top(.5), top(1.5), 'glass', '#506f6e', 0); }
  { const [u, v] = POOL; d.lathe('stone', '#b8ae9b', u, v, [[3.9, H], [3.9, top(.55)], [3.4, top(.55)], [3.4, top(.3)]], 28); d.cap('glass', '#4a6a72', circle(3.4, 28, u, v), top(.36)); d.lathe('stone', '#8d8779', u, v, [[.9, top(.3)], [.7, top(1)], [.95, top(1.3)], [0, top(1.4)]], 7, 0, false); }
  // footbridges and the platform over the river
  for (const b of BRIDGES) edges(b, (p, q) => { const n = strip(p, q, BW), Y = i => top(i === 0 || i === 3 ? p[2] : q[2]) + .02; k.face('stone', '#9c8f78', n.map((c, i) => [c[0], Y(i), c[1]]), [0, 1, 0]); k.face('metal', DARK, n.map((c, i) => [c[0], Y(i) - .3, c[1]]), [0, -1, 0]); for (const [i, j] of [[0, 1], [3, 2]]) { k.face('metal', COPPER, [[n[i][0], Y(i) - .3, n[i][1]], [n[j][0], Y(j) - .3, n[j][1]], [n[j][0], Y(j), n[j][1]], [n[i][0], Y(i), n[i][1]]], [n[i][0] - n[3 - i][0], 0, n[i][1] - n[3 - i][1]]); railing(n[i], n[j], Y(i), Y(j)); } });
  for (const b of BRIDGES) for (const p of b.slice(1, -1)) k.cap('stone', '#9c8f78', circle(BW, 12, p[0], p[1]), top(p[2]) + .01);
  k.lathe('metal', COPPER, ...LOOK, [[.35, H], [.35, top(1.9)], [3.3, top(2.45)], [3.5, top(2.5)], [3.5, top(2.8)]], 24); k.cap('stone', '#9c8f78', circle(3.5, 24, ...LOOK), top(2.8)); edges(platform(), (a, b) => railing(a, b, top(2.8), top(2.8), 1.5));
  // pergolas over the squares of the northern garden
  for (const v of [-41.5, -34.3, -27]) for (const e of [-1.25, 1.25]) { d.bar('metal', STEEL, [12, top(2.9), v + e], [38.6, top(2.9), v + e], .06, .06, 4); for (let u = 12; u < 39; u += 3.8) { d.bar('metal', STEEL, [u, H, v + e], [u, top(2.9), v + e], .05, .05, 4); if (e < 0) d.bar('metal', STEEL, [u, top(2.95), v - 1.6], [u, top(2.95), v + 1.6], .04, .04, 4); } }
  for (const v of [-41.5, -34.3, -27]) for (let i = 0; i < 16; i++) if (rnd(i * 3 + v) > .3) vines.push([12.6 + i * 1.65, top(3.05), v + (rnd(i + v * 2) - .5) * 2.4, .62]);
  for (const [u, v, a] of [[34.8, -18.4, 0], [27.4, -18.4, 0], [20.4, -18.4, 0], [13.2, -18.4, 0], [38, 23.6, 0], [71.3, 21, 0], [84.5, 33.5, 0], [-26.5, 6, 1.5], [41.8, 36, 1.57]]) { d.box('stone', '#a99572', u, top(.42), v, 1.9, .07, .5, a); for (const e of [-.7, .7]) d.box('metal', DARK, u + Math.cos(a) * e, H, v + Math.sin(a) * e, .08, .42, .44, a); }

  yield;
  // ---- the glazed street
  const F = lib.floor, W = '#aeb3a3'; for (const [a, b] of cut([-45.5], [28], 3)) k.face('indoor', '#a49b8b', [[inner(a[0]), F(a[0]), a[0]], [WALL + .1, F(a[0]), a[0]], [WALL + .1, F(b[0]), b[0]], [inner(b[0]), F(b[0]), b[0]]], [0, 1, 0]);
  for (const v of [-45.5, 28]) k.face('indoor', '#8f8778', [[inner(v), F(v), v], [WALL, F(v), v], [WALL, F(v) - 1, v], [inner(v), F(v) - 1, v]], [0, 0, v]);
  const shops = [{ y: .7, h: 2.7, w: 3, deep: .2, lit: true, frame: DARK, fw: .05 }, { y: 4.7, h: 1.9, w: 2.6, deep: .3, lit: true, frame: DARK, fw: .05 }, { y: 7.5, h: 1.6, w: 2.6, deep: .3, frame: DARK, fw: .05 }], look = { mat: 'indoor', col: W, bay: 3.8, min: 2.5 };
  edges(INNER, (a, b) => k.wall(side(a, b, [1, 0]), -1, H, shops, look)); for (const [a, b] of [[-45.5, HALL[0]], [HALL[1], 28.3]]) k.wall(side([WALL, a], [WALL, b], [-1, 0]), -1, H, shops, look);
  for (let v = -43; v < 27; v += 5.2) for (const u of [inner(v) + .55, ...(v > HALL[0] - .6 && v < HALL[1] + .6 ? [] : [WALL - .55])]) { k.lathe('indoor', '#8fa694', u, v, [[.32, F(v)], [.32, H - .3]], 12); k.lathe('metal', COPPER, u, v, [[.42, H - 1], [.42, H - .3]], 12); }
  // the way in: a copper gate with an open book, and the words "Hinc omnia"
  for (const [v, e] of [[28, 1], [-45.5, -1]]) { const a = inner(v), w = side([a, v], [WALL, v], [0, e]); k.block('metal', COPPER, w, 0, w.L, 5.6, H + .4, .3, -.3); for (const s of [0, w.L - .6]) k.block('metal', DARK, w, s, s + .6, -1, 5.6, .35, -.3); if (e < 0) { k.sign(letters('BUW', 512, 200, 170, '#e4ece2'), ...w.p(w.L / 2, 7.8, .33), 3.6, 1.4, w.n); continue; }
    const c = w.L / 2, P = (s, y, o) => w.p(c + s, y, o); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) { const f = t => .55 + Math.sin(t * Math.PI * .8) * .5, t0 = i / 6, t1 = (i + 1) / 6; k.face('bronze', '#7e9a80', [P(s * t0 * 2.3, 6.9 + t0 * .25, f(t0)), P(s * t1 * 2.3, 6.9 + t1 * .25, f(t1)), P(s * t1 * 2.3, 9.7 + t1 * .25, f(t1)), P(s * t0 * 2.3, 9.7 + t0 * .25, f(t0))], w.N); } k.block('bronze', '#5d6f55', w, c + Math.min(0, s * 2.35), c + Math.max(0, s * 2.35), 6.8, 9.85, .5, .3); }
    k.sign(letters('HINC  OMNIA', 768, 128, 104, '#e4ece2'), ...P(0, 6.2, .33), 4.6, .77, w.n); for (const [s, t] of [[1, 'HINC'], [-1, 'OMNIA']]) k.sign(letters(t, 256, 128, 78, '#24382d'), ...P(s * 1.15, 8.5, 1.12), 1.5, .75, w.n); }
  yield;
  // ---- the hall: stairs up to four columns with philosophers of the Lwów–Warsaw school, and the reading rooms under the glass
  const [h0, h1, h2] = HALL, n = 24; for (let i = 0; i < n; i++) { const u = -9.5 + i * 9 / n, y = lib.stair(u + 9 / n * .5, -1), lo = i ? lib.stair(u - 9 / n * .5, -1) : F(-1); k.face('indoor', '#b9b2a2', [[u, y, h0], [u + 9 / n, y, h0], [u + 9 / n, y, h1], [u, y, h1]], [0, 1, 0]); k.face('indoor', '#8f897b', [[u, lo - .02, h0], [u, lo - .02, h1], [u, y, h1], [u, y, h0]], [-1, 0, 0]); }
  k.face('indoor', '#a49b8b', [[WALL, F(h0), h0], [-9.5, F(h0), h0], [-9.5, F(h1), h1], [WALL, F(h1), h1]], [0, 1, 0]); k.cap('indoor', '#b9b2a2', box(-.5, h2, h0, h1), UP); for (const [v, e] of [[h0, 1], [h1, -1]]) { k.panel('indoor', W, side([WALL, v], [h2, v], [0, e]), 0, h2 - WALL, -1, UP); railing([WALL, v], [h2, v], UP, UP); } railing([h2, h0], [h2, h1], UP, UP);
  k.cap('indoor', '#9a8f7c', box(g0, g2, g1, g3), UP - .02, 1, [box(WALL + .02, h2, h0, h1)]); for (const [a, b, to] of [[[g0, g1], [g2, g1], [0, 1]], [[g0, g3], [g2, g3], [0, -1]], [[g2, g1], [g2, g3], [-1, 0]]]) k.wall(side(a, b, to), UP, H, [{ y: UP + .9, h: 2.9, w: 2.8, lit: true, deep: .3, frame: DARK, fw: .04 }], { mat: 'indoor', col: W, bay: 4 });
  const BOOKS = ['#5a3029', '#343f4b', '#6b5c3c', '#434c3d', '#4f424f', '#857658']; for (let u = 10; u < 43; u += 3) for (const [a, b] of [[g1 + 1.5, -5], [-1.5, g3 - 1.5]]) { d.box('indoor', '#c5bda9', u, UP, (a + b) / 2, .7, 2.3, b - a); for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { let v = a + .1; while (v < b - .5) { const l = .4 + rnd(u + v * 3 + i) * .9; d.face('indoor', BOOKS[Math.floor(rnd(v * 7 + i * 3 + u) * 6)], [[u + e * .36, UP + .12 + i * .44, v], [u + e * .36, UP + .12 + i * .44, Math.min(b - .1, v + l)], [u + e * .36, UP + .45 + i * .44, Math.min(b - .1, v + l)], [u + e * .36, UP + .45 + i * .44, v]], [e, 0, 0]); v += l + .04; } } }
  lib.saints.forEach((v, i) => { const y = UP + 2.7, b = '#a9ab9d'; k.box('indoor', b, 1.8, UP, v, 1, .3, 1); k.lathe('indoor', b, 1.8, v, [[.4, UP + .3], [.36, y - .15], [.5, y]], 12); d.lathe('indoor', '#8d9385', 1.8, v, [[.34, y], [.3, y + .7], [.36, y + 1.25], [.12, y + 1.45]], 8); d.ball('indoor', '#8d9385', 1.8, y + 1.62, v, .14, .19, .14, 8); d.box('indoor', '#c9c3b0', 1.5, y + .95, v + (i % 2 ? .12 : -.12), .06, .3, .24); k.sign(letters(['TWARDOWSKI', 'ŁUKASIEWICZ', 'TARSKI', 'LEŚNIEWSKI'][i], 512, 96, 62, '#3b4238'), 1.29, UP + .15, v, .98, .18, [-1, 0]); });

  yield;
  // ---- at the entrance: a piece of the iron book stacks of the old library, painted fuchsia
  { const c = '#c2387f', y = world.land(660 - 7, -512) - AT[1]; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const u = -17.9 + i * 1.25, v = 46.4 + j * 1.52; k.box('metal', c, u, y - .5, v, .1, 5, .1); } for (const h of [0, 2.2, 4.4]) for (let i = 0; i <= 4; i++) { k.box('metal', c, -15.4, y + h, 46.4 + i * 1.52, 5.1, .1, .07); k.box('metal', c, -17.9 + i * 1.25, y + h, 49.44, .07, .1, 6.2); } for (let i = 0; i < 16; i++) k.box('metal', c, -17.7 + i * .31, y + 2.24, 49.44, .05, .05, 6.1); }
  // four overgrown steel frames by the pond
  for (const r of lib.sheds) { const y = world.land(...[0, 1].map(j => { const c = Math.cos(k.t), s = Math.sin(k.t), [u, v] = r[0]; return j ? AT[2] + u * s + v * c : AT[0] + u * c - v * s; })) - AT[1]; r.forEach((a, i) => { const b = r[(i + 1) % r.length], w = k.side(a, b); k.panel('metal', DARK, w, 0, w.L, y - 1, y + 5.4, -.3); for (let s = 0; s <= w.L; s += w.L / 4) k.block('metal', COPPER, w, Math.max(0, s - .06), s + .06, y - 1, y + 5.8, .06, -.1); for (let h = .8; h < 6; h += 1.2) k.block('metal', COPPER, w, 0, w.L, y + h, y + h + .06, .05); for (let j = 0; j < w.L * 1.6; j++) { const p = w.p(rnd(j * 3.1 + i) * w.L, y + rnd(j * 7.7 + i) * 5.2, .1); vines.push([...p, .7 + rnd(j) * .4]); } }); k.cap('metal', DARK, r, y + 5.4); }

  // the panes let light through and throw no shadow
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(glazing, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#a9c4c0', roughness: .15, metalness: .2, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })); k.extra.push(m);
  yield; k.build(world.group); yield; d.build(world.group); world.props.push([d.group, 650, 690, -575]); k.tris += d.tris; return k;
}

// ---------- plants, with the same leaves as the trees of the city ----------
// The garden has four parts, each with its own colour: gold in the north, silver in the east, crimson in the south, green in the west
const TINT = { gold: ['#d9b23a', '#b9a23c', '#8f9a3e', '#e6c65a'], silver: ['#aebfae', '#8fa694', '#c3cdbd', '#7e9a78'], crimson: ['#a8344a', '#7f3a3e', '#c25a72', '#6f7f45'], green: ['#6f8f45', '#5b7f3e', '#86a052', '#7b9a4a'] };
const BLOOM = { gold: ['#ffd23c', '#f5b21e', '#fff0a0'], silver: ['#f2f4ee', '#cfd8ea', '#a9b8e0'], crimson: ['#e0305a', '#f07a9c', '#a01c48'], green: ['#8a7fd0', '#e8ecd8', '#6f9fd8'] };
export function plantLibrary(world) {
  const lib = world.library; if (!lib) return; const list = [], trunks = [], near = (u, v) => PATHS.some(([w, ...p]) => p.slice(1).some((b, i) => { const a = p[i], dx = b[0] - a[0], dv = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dv) / (dx * dx + dv * dv || 1))); return Math.hypot(u - a[0] - dx * t, v - a[1] - dv * t) < w / 2 + .75; }));
  const bridge = (u, v) => BRIDGES.some(b => b.slice(1).some((q, i) => inside(strip(b[i], q, 2.2), u, v))), free = (u, v) => !near(u, v) && !bridge(u, v) && !inside(YARD, u, v) && !(u > GLASS[0] - 1 && u < GLASS[2] + 1 && v > GLASS[1] - 1 && v < GLASS[3] + 1) && !(u > 44.5 && u < 62 && v < -14) && !(u > 61.8 && u < 81.5 && v < 8.5) && Math.hypot(u - DOME[0], v - DOME[1]) > 10.5 && Math.hypot(u - POOL[0], v - POOL[1]) > 6.8 && !(u > 49 && u < 57.5 && v > 13.3 && v < 21.6) && Math.hypot(u - LOOK[0], v - LOOK[1]) > 5;
  const zone = (u, v) => u < -12 ? 'green' : u > 46 ? 'silver' : v < -12 ? 'gold' : 'crimson', grown = (r, u, v) => inside(r, u, v) && [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([a, b]) => inside(r, u + a, v + b));
  for (let i = 0; i < 2600 && list.length < 900; i++) { const u = -45 + rnd(i * 1.31) * 150, v = -52 + rnd(i * 2.17 + 5) * 105, r = rnd(i * 3.7 + 1); if (!(grown(MAIN, u, v) || grown(CRESCENT, u, v)) || !free(u, v)) continue; const T = TINT[zone(u, v)], s = .28 + r * r * r * 1.15, tree = r > .93; list.push([u, H + (tree ? 2.6 : s * .45), v, tree ? 1.5 : s, T[Math.floor(rnd(i * 5.9) * 4)]]); if (tree) trunks.push([u, H, v, 2.2]); }
  for (const [u, y, v, s] of lib.vines) list.push([u, y, v, s, TINT.green[Math.floor(rnd(u * 3 + y) * 4)], .55]);
  for (let i = 0; i < 26; i++) { const u = 5 + rnd(i * 2.3) * 30, v = 28.5 + rnd(i * 4.1) * 8.5; list.push([u, .8, v, .6 + rnd(i) * .7, TINT.green[i % 4]]); } // the inner yard
  for (let i = 0; i < 900; i++) { const c = Math.floor(i / 6), u = -45 + rnd(c * 4.3 + 2) * 150 + rnd(i * 1.9) * 2.4, v = -52 + rnd(c * 6.1 + 9) * 105 + rnd(i * 2.9) * 2.4; if ((grown(MAIN, u, v) || grown(CRESCENT, u, v)) && free(u, v)) list.push([u, H + .14, v, .2 + rnd(i) * .14, BLOOM[zone(u, v)][c % 3]]); } // beds of flowers
  const g = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), C = new THREE.Color(); g.position.set(...AT); g.rotation.y = -DEG * Math.PI / 180;
  const a = new THREE.InstancedMesh(world.kit.far, world.kit.leaf, list.length), b = new THREE.InstancedMesh(world.kit.trunkG, world.kit.trunkM, trunks.length); list.forEach(([u, y, v, s, c, k = .85], i) => { q.setFromAxisAngle(up, rnd(i) * 6.3); a.setMatrixAt(i, M.compose(new THREE.Vector3(u, y, v), q, new THREE.Vector3(s, s * k * (k < .6 ? 1.6 : 1), s))); a.setColorAt(i, C.set(c)); }); trunks.forEach(([u, y, v, h], i) => b.setMatrixAt(i, M.compose(new THREE.Vector3(u, y, v), q.identity(), new THREE.Vector3(.6, h, .6))));
  a.castShadow = a.receiveShadow = b.castShadow = true; g.add(a, b); world.group.add(g); g.updateMatrixWorld(true); world.props.push([g, 650, 690, -575]);
}
