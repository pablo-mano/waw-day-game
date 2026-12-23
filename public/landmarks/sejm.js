// The Sejm at Wiejska: the round chamber with its colonnade and frieze, Pniewski's low pavilions on legs, and the old deputies' house.
import { Kit, circle, grow } from './kit.js';
import { win } from './route.js';

const LIME = '#ddd6c6', TRIM = '#ebe5d8', SHADE = '#c3bbaa', CREAM = '#e4dac4', PALE = '#efe8d8', ROOF = '#7f8785', GLASS = '#2b3840', RELIEF = '#c5b595', HOLLOW = '#cfc6b3';
// where the round chamber stands, the angle of the whole group to the map, and the level its floors are measured from
const AT = [890.6, 1362.8], TURN = -6.53, Y = 36;
const NAMES = ['sejm', 'sejmEast', 'sejmSenate', 'sejmPass1', 'sejmPass2', 'sejmLink', 'sejmHouse'];

const pip = (r, u, v) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > v) !== (r[j][1] > v) && u < (r[j][0] - r[i][0]) * (v - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const parts = world => { const out = {}; for (const n of NAMES) out[n] = world.buildings.filter(o => o.hide === n); return out; };
const upper = o => o.m === 4.4; // the storey that stands on legs where nothing is under it
// the legs, as [x, z, name of their building]: along the edges of the raised storeys, but not on a road or path that runs through
function legs(world) {
  if (world.sejmLegs) return world.sejmLegs; const all = parts(world), k = new Kit(AT[0], 0, AT[1], TURN), out = [];
  const lines = world.roads.filter(o => o.p.some((v, i) => i % 2 === 0 && Math.hypot(v / 10 - 930, o.p[i + 1] / 10 - 1310) < 170)).map(o => [o.c < 9 ? 4.2 : 1.7, o.p]);
  const blocked = (x, z) => lines.some(([w, p]) => { for (let i = 0; i + 3 < p.length; i += 2) { const a = p[i] / 10, b = p[i + 1] / 10, c = p[i + 2] / 10 - a, d = p[i + 3] / 10 - b, t = Math.max(0, Math.min(1, ((x - a) * c + (z - b) * d) / (c * c + d * d || 1))); if (Math.hypot(a + c * t - x, b + d * t - z) < w) return true; } return false; });
  const back = (u, v) => { const c = Math.cos(k.t), s = Math.sin(k.t); return [AT[0] + u * c - v * s, AT[1] + u * s + v * c]; };
  for (const n of ['sejm', 'sejmEast', 'sejmSenate']) {
    const low = Object.values(all).flat().filter(o => !o.m).map(o => grow(k.ring(o), .5));
    for (const o of all[n].filter(upper)) { const r = k.ring(o); r.forEach((a, i) => { const w = k.side(a, r[(i + 1) % r.length]), m = Math.round(w.L / 4); if (w.L < 5) return;
      for (let j = 0; j <= m; j++) { const s = Math.max(.7, Math.min(w.L - .7, j / m * w.L)), p = w.p(s, 0, -.7), q = [p[0], p[2]]; if (low.some(l => pip(l, ...q))) continue; const [x, z] = back(...q); if (!blocked(x, z) && !out.some(e => Math.hypot(e[0] - x, e[1] - z) < 1.8)) out.push([x, z, n]); } }); }
  }
  return world.sejmLegs = out;
}
export const sejmBlocks = world => legs(world).map(([x, z]) => ({ r: [[-.4, -.4], [.4, -.4], [.4, .4], [-.4, .4]].flatMap(([a, b]) => [Math.round((x + a) * 10), Math.round((z + b) * 10)]), h: 4.4, y: world.land(x, z), g: -1, hide: -1 }));

// a shallow carving: s across and h up from the middle of the plate, both from -1 to 1
const MOTIFS = [
  c => { c.man(-.45, 1); c.man(.45, 1); c.bar(-.45, .3, .45, .75, .07); }, // two people with a banner
  c => { c.man(-.55, .9); c.bar(-.3, -.1, .7, -.55, .09); c.bar(.1, -.3, .3, .3, .06); c.ox(.55); }, // ploughing
  c => { c.wheel(.35, 0, .62); c.man(-.5, 1); c.bar(-.4, .2, .1, .5, .07); }, // industry
  c => { c.bar(-.8, -.5, .8, -.5, .16); c.bar(0, -.4, 0, .85, .05); c.sail(); }, // the navy
  c => { c.book(); c.man(-.75, .8); c.man(.75, .8); }, // learning
  c => { for (const s of [-.6, 0, .6]) { c.man(s, .95); c.bar(s + .18, -.7, s + .18, .95, .035); } }, // the Legions
  c => { c.man(0, 1); c.bar(-.7, .5, .7, .5, .05); for (const e of [-.7, .7]) { c.bar(e, .5, e, 0, .025); c.blob(e, -.08, .2, .1); } }, // justice
  c => { for (let i = -3; i <= 3; i++) { c.bar(i * .12, -.8, i * .26, .5, .035); c.blob(i * .27, .6, .06, .17); } c.bar(-.4, -.2, .4, -.2, .07); }, // the harvest
  c => { c.man(-.3, 1); c.bar(-.2, .3, .35, .8, .06); c.wheel(.6, .35, .3); c.bar(.1, -.75, .85, -.75, .1); }, // sport
];
function carve(k, w, s, y, hw, hh, i) { // the plate itself and one of the motifs on it
  const out = .12, D = .1, C = RELIEF, P = (a, b, o = out) => w.p(s + a * hw, y + b * hh, o); k.block('stone', TRIM, w, s - hw - .12, s + hw + .12, y - hh - .1, y + hh + .1, out); k.panel('plaster', HOLLOW, w, s - hw, s + hw, y - hh, y + hh, out + .01);
  const blob = (a, b, r, q) => { const p = P(a, b), N = 10; for (let j = 0; j < N; j++) { const f = j / N * 6.2832, g = (j + 1) / N * 6.2832, e = x => w.p(s + a * hw + Math.cos(x) * r * hh, y + b * hh + Math.sin(x) * q * hh, out), t = w.p(s + a * hw, y + b * hh, out + D * 1.5), m = (f + g) / 2; k.face('stone', C, [e(f), e(g), t], [w.n[0] + w.d[0] * Math.cos(m), Math.sin(m), w.n[1] + w.d[1] * Math.cos(m)]); } return p; };
  const bar = (a, b, c, d, r) => { const p = P(a, b), q = P(c, d); k.bar('stone', C, p, q, r * hh, r * hh * .85, 6); };
  MOTIFS[i % MOTIFS.length]({ blob, bar, man(a, h) { blob(a, .74 * h, .19, .22); blob(a, .2 * h, .38, .42); const e = hh / hw, q = (b, c, o) => P(a + b * e, c, out + o); for (const i of [-1, 1]) k.face('stone', C, [q(0, .2, D * 1.5), q(i * .32, .1, .02), q(i * .44, -.95, .02), q(0, -.95, D * 1.3)], [w.n[0] + w.d[0] * i * .4, 0, w.n[1] + w.d[1] * i * .4]); bar(a - .28 * e, .45 * h, a - .5 * e, -.05, .1); bar(a + .28 * e, .45 * h, a + .42 * e, 0, .1); },
    ox(a) { blob(a, 0, .42, .26); blob(a + .3, .18, .17, .15); for (const e of [-.14, .12]) bar(a + e, -.1, a + e, -.8, .08); }, wheel(a, b, r) { const q = hh / hw; for (let j = 0; j < 12; j++) { const f = j / 12 * 6.2832, g = (j + 1) / 12 * 6.2832; bar(a + Math.cos(f) * r * q, b + Math.sin(f) * r, a + Math.cos(g) * r * q, b + Math.sin(g) * r, .08); if (j % 3 === 0) bar(a, b, a + Math.cos(f) * r * q, b + Math.sin(f) * r, .05); } },
    sail() { for (const e of [-1, 1]) k.face('stone', C, [P(e * .08, .8, out + D), P(e * .08, -.25, out + D), P(e * .62, -.25, out + D)], w.N); bar(-.8, -.8, .8, -.8, .06); }, book() { for (const e of [-1, 1]) k.face('stone', C, [P(e * .02, -.35, out + .02), P(e * .5, -.2, out + D * 1.6), P(e * .5, .5, out + D * 1.6), P(e * .02, .35, out + .02)], w.N); } });
}

export function* sejm(world) {
  const k = new Kit(AT[0], Y, AT[1], TURN), all = parts(world), at = (n, h, m) => all[n].find(o => Math.abs(o.h - h) < .3 && (o.m || 0) === (m || 0)), list = Object.values(all).flat();
  const inOther = (o, w, y) => { const p = w.p(w.L / 2, 0, .6); return list.some(q => q !== o && (q.m || 0) <= y && q.h > y + 1 && pip(k.ring(q), p[0], p[2])); };
  // ---- the pavilions: a ground floor set back under a taller storey, both in pale limestone
  const lift = { sejm: 0, sejmEast: -2.1, sejmSenate: -2.1, sejmPass1: -1, sejmPass2: -2.1 }, low = win(.7, 2.7, 1.45, { trim: SHADE, tw: .12 }), high = win(1.1, 3, 1.5, { trim: TRIM, tw: .2, deep: .4 });
  const storey = (o, y0, y1) => { const r = k.ring(o); k.facade(r, y0, y1, [{ ...high, y: y0 + 1.15 }], { mat: 'stone', col: LIME, bay: 3.6, pad: .7, min: 3, not: w => inOther(o, w, 5) });
    r.forEach((a, i) => { const w = k.side(a, r[(i + 1) % r.length]); if (w.L < 3 || inOther(o, w, 5)) return; const n = Math.max(1, Math.round((w.L - 1.4) / 3.6)), B = (w.L - 1.4) / n; for (let j = 0; j < n; j++) { const c = .7 + (j + .5) * B; k.block('stone', TRIM, w, c - .75, c + .75, y0 + .25, y0 + .85, .05); if (j) k.block('stone', TRIM, w, c - B / 2 - .28, c - B / 2 + .28, y0 + .3, y1 - .7, .07); } k.block('stone', TRIM, w, 0, w.L, y1 - .55, y1 - .2, .22); k.block('stone', TRIM, w, 0, w.L, y1 - .2, y1 + .35, .4, -.3); k.block('stone', TRIM, w, 0, w.L, y0 - .05, y0 + .2, .1); });
    k.cap('metal', ROOF, r, y1 + .1); };
  for (const n of ['sejm', 'sejmEast', 'sejmSenate', 'sejmPass1', 'sejmPass2']) for (const o of all[n]) {
    const r = k.ring(o), d = lift[n]; if (o.h > 14.5) continue;
    if (upper(o)) { storey(o, d + 4.4, d + 9.6); k.cap('plaster', SHADE, r, d + 4.38, -1); }
    else if (o.h === 9.8) { if (n === 'sejm' && o.r.length > 12) continue; k.facade(r, -4.5, d + 4.4, [{ ...low, y: d + .7 }], { mat: 'stone', col: SHADE, bay: 3.6, pad: .7, min: 3, not: w => inOther(o, w, 0) }); storey(o, d + 4.4, d + 9.6); }
    else if (n === 'sejmSenate') { k.facade(r, -5, 2.3, [{ ...low, y: -1.4 }], { mat: 'stone', col: SHADE, bay: 3.6, pad: .7, min: 3 }); const t = grow(r, -2.5); k.facade(t, 7.5, 11.6, [win(8.4, 2, 1.4, { trim: TRIM })], { mat: 'stone', col: LIME, bay: 3.6, pad: .7 }); k.cornice('stone', TRIM, t, [[.35, 11.2, 11.7]]); k.cap('metal', ROOF, t, 11.65); }
    else k.facade(r, -5, d + 4.4, [{ ...low, y: d + .7 }], { mat: 'stone', col: SHADE, bay: 3.6, pad: .7, min: 3, not: w => inOther(o, w, 0) });
  }
  for (const [x, z, n] of legs(world)) { const [u, v] = k.local(x, z), g = world.land(x, z) - Y, top = lift[n] + 4.4; k.box('stone', SHADE, u, g - .4, v, .8, .55, .8); k.lathe('plaster', TRIM, u, v, [[.27, g + .15], [.33, top - .35], [.46, top - .15]], 12); k.box('stone', TRIM, u, top - .15, v, 1, .15, 1); }

  yield;
  // ---- the block behind the chamber, as high as its roof
  { const o = at('sejm', 21.5), wide = k.ring(all.sejm.find(q => q.h === 21.5 && q.r.length === 16)), opt = { mat: 'plaster', col: CREAM, bay: 4, pad: 1, min: 3.4 };
    k.facade(wide, -4, 20.6, [win(.9, 2.6, 1.4, { trim: PALE }), win(5.6, 3, 1.5, { trim: PALE }), win(11.4, 4.6, 1.5, { trim: PALE, cross: .72 })], { ...opt, not: w => w.n[1] > .5 && inOther(o, w, 12) }); k.cornice('stone', PALE, wide, [[.12, 9.9, 10.3], [.3, 17.9, 18.4], [.7, 20.2, 20.7], [.45, 20.7, 21.3]]); k.cap('metal', ROOF, wide, 20.8); }

  yield;
  // ---- the round chamber
  {
    const R0 = 20.35, R1 = 22.05, arc = (r, a) => [Math.cos(a) * r, Math.sin(a) * r], a0 = -.17, a1 = Math.PI + .17, N = 18, G = 3, A = i => a0 + (a1 - a0) * i / (N * G);
    // straight pieces join the curve to the block behind
    const ring = r => [[r, Math.sin(a0) * r - 6], ...Array.from({ length: N * G + 1 }, (_, i) => arc(r, A(i))), [-r, Math.sin(a0) * r - 6]];
    const body = ring(R0), brow = ring(R1);
    k.walls('plaster', CREAM, body, -4, 17.6); k.cornice('stone', PALE, body, [[.35, -4, 1], [.5, 1, 1.25]]);
    for (let i = 0; i < N; i++) { // a bay: a door or window below, a tall window above, a carved plate over the columns
      const p = arc(R0 * Math.cos((A(1) - A(0)) / 2) , A(i * G + 1)), q = arc(R0 * Math.cos((A(1) - A(0)) / 2), A(i * G + 2)), W = k.side(p, q), m = W.L / 2; const link = Math.abs(i + .5 - N / 2) < 3;
      if (!link) { k.block('stone', PALE, W, m - .85, m + .85, 1.6, 5.2, .16); k.panel('glass', GLASS, W, m - .62, m + .62, 1.85, 4.95, .18); k.block('plaster', PALE, W, m - .04, m + .04, 1.85, 4.95, .22); k.block('plaster', PALE, W, m - .62, m + .62, 3.8, 3.9, .22); }
      k.block('stone', PALE, W, m - .85, m + .85, 7, 13.4, .16); k.panel('glass', GLASS, W, m - .62, m + .62, 7.25, 13.15, .18); k.block('plaster', PALE, W, m - .04, m + .04, 7.25, 13.15, .22); for (const y of [9.2, 11.2]) k.block('plaster', PALE, W, m - .62, m + .62, y, y + .1, .22); k.block('stone', PALE, W, m - 1, m + 1, 6.75, 7, .32);
      const f = k.side(arc(R1, A(i * G + .35)), arc(R1, A(i * G + 2.65))); carve(k, f, f.L / 2, 16.35, f.L / 2 - .3, .72, i);
    }
    for (let i = 0; i <= N; i++) { const a = A(i * G), [u, v] = arc(R0 + .55, a); k.lathe('plaster', PALE, u, v, [[.95, -4], [.95, 1.1], [.8, 1.3], [.8, 1.6], [.68, 1.8], [.66, 6], [.58, 14.2], [.58, 14.35], [.72, 14.5], [.66, 14.7], [.9, 15.1], [.95, 15.4]], 18); }
    // the band with the carvings, its cornice, and a low metal roof up to the glazed top
    k.walls('stone', PALE, brow, 15.4, 17.5); brow.forEach((p, i) => { const j = i + 1; if (j >= brow.length) return; const q = brow[j], c = body[j], d = body[i]; k.face('stone', PALE, [[p[0], 15.4, p[1]], [q[0], 15.4, q[1]], [c[0], 15.4, c[1]], [d[0], 15.4, d[1]]], [0, -1, 0]); });
    k.cornice('stone', PALE, brow, [[.12, 15.4, 15.6], [.25, 17.15, 17.3], [.6, 17.3, 17.65], [.75, 17.65, 17.85]]); k.cap('stone', PALE, brow, 17.8);
    const eave = ring(R0 - .2), r2 = 8, seg = N * G, T = i => arc(r2, A(i)); k.walls('plaster', CREAM, eave, 17.8, 18.5); k.cornice('metal', ROOF, eave, [[.2, 18.4, 18.6]]);
    for (let i = 0; i < seg; i++) { const p = arc(R0, A(i)), q = arc(R0, A(i + 1)), b = T(i), c = T(i + 1); k.face('metal', i % 2 ? '#7a8583' : '#828d8a', [[p[0], 18.6, p[1]], [q[0], 18.6, q[1]], [c[0], 21.2, c[1]], [b[0], 21.2, b[1]]], [0, 1, 0]); k.bar('metal', '#8f9a97', [p[0], 18.62, p[1]], [b[0], 21.22, b[1]], .05, .05, 4); }
    // the part of the roof behind the glazed top, level with its foot
    { const p = arc(R0, a0), q = arc(R0, a1), b = arc(r2, a0), c = arc(r2, a1), y = Math.sin(a0) * R0 - 6; k.face('metal', ROOF, [[R0, 18.6, p[1]], [R0, 18.6, y], [b[0], 21.2, y], [b[0], 21.2, b[1]]], [0, 1, 0]); k.face('metal', ROOF, [[-R0, 18.6, q[1]], [-R0, 18.6, y], [c[0], 21.2, y], [c[0], 21.2, c[1]]], [0, 1, 0]); k.cap('metal', ROOF, [[c[0], y], [b[0], y], [b[0], b[1]], [c[0], c[1]]], 21.2); }
    const top = circle(r2, 36); k.walls('plaster', CREAM, top, 19.5, 21.9); k.cornice('metal', '#8f9a97', top, [[.25, 21.8, 22.05]]);
    for (let i = 0; i < 36; i++) { const p = top[i], q = top[(i + 1) % 36], H = 24.9, s = .14; k.face('glass', ['#5d7078', '#667a82', '#55686f'][i % 3], [[p[0], 22.05, p[1]], [q[0], 22.05, q[1]], [q[0] * s, H, q[1] * s], [p[0] * s, H, p[1] * s]], [p[0], 9, p[1]]); if (i % 2) k.bar('metal', '#c5cac8', [p[0], 22.07, p[1]], [p[0] * s, H + .02, p[1] * s], .06, .05, 4); }
    for (const t of [.4, .7]) for (let i = 0; i < 36; i++) { const f = 1 + (.14 - 1) * t, y = 22.09 + 2.85 * t, p = top[i], q = top[(i + 1) % 36]; k.bar('metal', '#c5cac8', [p[0] * f, y, p[1] * f], [q[0] * f, y, q[1] * f], .04, .04, 4); } k.lathe('metal', '#c5cac8', 0, 0, [[1.25, 24.8], [1.25, 25.1], [0, 25.6]], 18);
  }

  yield;
  // ---- the main entrance, in the court that the drive runs into: glazed doors, and a carved panel of leaves and animals above
  { const [a, b] = [k.local(880.2, 1332.35), k.local(893.6, 1330.8)], w = k.side(a, b), W = w.n[1] < 0 ? w : k.side(b, a), m = W.L / 2; k.block('stone', TRIM, W, 0, W.L, -1.2, 4.3, .3); k.block('stone', TRIM, W, -.4, W.L + .4, 4.2, 4.6, 2.6); for (const s of [.5, W.L - .5]) k.block('stone', TRIM, W, s - .3, s + .3, -1.2, 4.2, 2.4, 1.9);
    for (const s of [-3.9, 0, 3.9]) { k.panel('glass', GLASS, W, m + s - 1.35, m + s + 1.35, -.2, 3.4, .33); for (const e of [-1.35, 0, 1.35]) k.block('bronze', '#7d6238', W, m + s + e - .06, m + s + e + .06, -.2, 3.4, .4); k.block('bronze', '#7d6238', W, m + s - 1.35, m + s + 1.35, 2.5, 2.6, .4); }
    k.block('stone', TRIM, W, m - 5.4, m + 5.4, 5.1, 8.7, .12); k.panel('plaster', HOLLOW, W, m - 5.1, m + 5.1, 5.4, 8.4, .13);
    // a stem that winds along the panel, a leaf at every turn, and birds between them
    const wave = i => [m - 4.8 + i * .4, 6.9 + Math.sin(i * .75) * .55], leaf = (s, y, a, l) => { const c = Math.cos(a), n = Math.sin(a), q = (f, g, o) => W.p(s + (f * c - g * n) * l, y + (f * n + g * c) * l, o); for (const e of [-1, 1]) k.face('stone', RELIEF, [q(0, 0, .16), q(.45, e * .32, .15), q(1, 0, .16), q(.45, 0, .28)], [W.n[0], .4 * e, W.n[1]]); };
    for (let i = 0; i < 24; i++) { const [a, b] = wave(i), [c, d] = wave(i + 1); k.bar('stone', RELIEF, W.p(a, b, .15), W.p(c, d, .15), .07, .07, 5); if (i % 2) for (const e of [-1, 1]) leaf(a, b, e * (1.1 + (i % 3) * .2), .85); if (i % 8 === 4) { const y = b + (b > 6.9 ? -1 : 1) * .95; k.ball('stone', RELIEF, ...W.p(a, y, .15), .34, .2, .12, 8); k.ball('stone', RELIEF, ...W.p(a + .34, y + .2, .15), .13, .13, .1, 6); leaf(a - .25, y, 3, .5); } } }

  yield;
  // ---- the passage to the deputies' house, and the house: five floors, with a round tower at the corner
  { for (const o of all.sejmLink) { const r = k.ring(o); k.facade(r, -4, 8.6, [win(.8, 2.8, 1.6, { trim: PALE }), win(4.9, 2.4, 1.5, { trim: PALE })], { mat: 'plaster', col: CREAM, bay: 3.5, pad: .6, min: 3, not: w => Math.abs(w.n[1]) > .6 }); k.cornice('stone', PALE, r, [[.3, 8.2, 8.7]]); k.cap('metal', ROOF, r, 8.65); }
    const o = all.sejmHouse.find(q => q.h === 22.5); if (o) { const r = k.ring(o), rows = [win(.7, 2.5, 1.5, { trim: PALE }), ...[4.9, 8.7, 12.5, 16.3].map(y => win(y, 2.1, 1.4, { sill: PALE }))]; k.facade(r, -4, 20.4, rows, { mat: 'plaster', col: CREAM, bay: 3.5, pad: .5, min: 2.4 }); k.cornice('stone', PALE, r, [[.12, 3.9, 4.3], [.3, 19.4, 19.8], [.65, 19.8, 20.4]]); k.cap('metal', ROOF, r, 20.3); r.forEach((a, i) => k.block('plaster', CREAM, k.side(a, r[(i + 1) % r.length]), 0, k.side(a, r[(i + 1) % r.length]).L, 20.4, 21.2, 0, -.3)); }
    const t = all.sejmHouse.find(q => q.h === 24.5); if (t) { const r = k.ring(t), c = r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]), d = circle(5.9, 24, ...c); k.walls('plaster', CREAM, d, 20.2, 23); d.forEach((a, i) => { if (i % 2) return; const w = k.side(a, d[(i + 1) % 24]); k.panel('glass', GLASS, w, .25, w.L - .25, 20.9, 22.4, .03); }); k.cornice('stone', PALE, d, [[.4, 22.8, 23.3]]); k.cap('metal', ROOF, d, 23.25); } }

  // ---- flags over the chamber and at the entrance court
  const flag = (u, v, y, h) => { k.bar('metal', '#d5d8d6', [u, y, v], [u, y + h, v], .08, .05); const w = 2.8, n = 6; for (let i = 0; i < n; i++) { const f = j => [u + j / n * w, v + Math.sin(j * 1.1) * .16 * (j / n + .2)], [a, b] = f(i), [c, d] = f(i + 1); for (const [q, col] of [[.9, '#eeeeea'], [1.8, '#c2293c']]) for (const s of [-1, 1]) k.face('plaster', col, [[a, y + h - q, b], [c, y + h - q, d], [c, y + h - q + .9, d], [a, y + h - q + .9, b]], [0, 0, s]); } k.ball('bronze', '#c9a64c', u, y + h, v, .12, .12, .12, 6); };
  flag(0, -13.5, 20.7, 9);
  return k.build(world.group), k;
}
