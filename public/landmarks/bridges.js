// Two bridges over the Vistula drawn by hand: Świętokrzyski with its pylon and cables, and Śląsko-Dąbrowski with the W-Z viaduct.
import { Kit } from './kit.js';

// Świętokrzyski, in metres along its middle line from the Warsaw bank: where the drawn deck begins and ends, the pylon, the piers.
// The spans of 180 and 140 m, the 87.5 m pylon, 48 cables and the 29.8 m deck are those of the real bridge.
const O = [1116.4, -346.5], U = [.8126, -.5830], N = [.5830, .8126], D0 = -9, D1 = 480, PYLON = 298, HALF = 14.9, RAMP = 62, PIERS = [38, 78, 118, 438, 462], ROUND = [280, 324, 21]; // ROUND: where the pavements go round the legs of the pylon, and how far out
const deck = d => { const t = Math.max(0, Math.min(1, (d - D0) / (D1 - D0))); return 10.4 - 1.4 * t + 7.6 * t * (1 - t); };
const at = (d, t = 0) => [O[0] + U[0] * d + N[0] * t, O[1] + U[1] * d + N[1] * t];
// the W-Z viaduct and Śląsko-Dąbrowski: height of the road by x, from the end of the cutting to the Praga bank
const ROAD = [[72, null], [110, 21.4], [135, 21], [161, 20.3], [202, 18.8], [232, 17.7], [262, 16.8], [312, 16.2], [400, 15.6], [535, 14.6], [620, 13.4], [695, 11.1], [754, 11], [830, 10.9], [905, 10.6], [935.5, null]], WIDE = 10.35, WALK = 8.85, SPANS = [263, 695], OPEN = [110, 161];
const dm = l => l.flat().map(v => Math.round(v * 10)), points = o => { const r = []; for (let i = 0; i < o.p.length; i += 3) r.push([o.p[i] / 10, o.p[i + 2] / 10, o.p[i + 1] / 10]); return r; };

export function prepareBridges(world) {
  const ends = (o, a, b) => { const p = points(o), e = [p[0], p[p.length - 1]], d = (q, r) => Math.hypot(q[0] - r[0], q[1] - r[1]); return (d(e[0], a) < 12 && d(e[1], b) < 12) || (d(e[0], b) < 12 && d(e[1], a) < 12); }, pick = (a, b) => world.bridges.find(o => ends(o, a, b)), out = new Set(), add = [];
  // ---- Śląsko-Dąbrowski
  const v = pick([262, -1161], [-67, -1026]), s = pick([935, -1632], [265, -1163]), foot = [pick([695, -1475], [-26, -1038]), pick([706, -1461], [-26, -1020])];
  if (v && s) {
    const asc = o => { const p = points(o); return p[0][0] < p[p.length - 1][0] ? p : p.reverse(); }, line = [...asc(v), ...asc(s)], a = line.filter(p => p[0] > 73), k = line.findIndex(p => p[0] > 73), p = line[k - 1], q = line[k], t = (72 - p[0]) / (q[0] - p[0]); a.unshift([72, p[1] + (q[1] - p[1]) * t]);
    const y = x => { let i = 1; while (i < ROAD.length - 1 && ROAD[i][0] < x) i++; const g = ([X, h], e) => h ?? world.land(...(e ? a[a.length - 1] : [X - .2, a[0][1]])) + .05, A = ROAD[i - 1], B = ROAD[i], f = Math.max(0, Math.min(1, (x - A[0]) / (B[0] - A[0]))); return g(A, 0) + (g(B, 1) - g(A, 0)) * f; };
    world.sd = a.map(p => [p[0], p[1], y(p[0])]); [v, s, ...foot].forEach(o => o && out.add(o)); add.push({ w: WIDE * 2, c: 4, hide: true, p: dm(world.sd.map(p => [p[0], p[2], p[1]])) });
    // the pavements swing out round the stairs at the river bank
    for (const o of foot) if (o) { const p = points(o).filter(q => q[0] > 72 && q[0] < 330).map(q => [q[0], y(q[0]), q[1]]), mid = p.filter(q => q[0] > 228 && q[0] < 276); add.push({ ...o, w: 3.4, hide: true, p: dm(p) }, { ...o, w: 3.4, p: dm(mid) }); }
    // the bank under the road is solid where nothing passes through
    for (const e of [-1, 1]) for (let i = 0; i + 1 < world.sd.length; i++) { const p = world.sd[i], q = world.sd[i + 1]; if (!solid(p, q)) continue; const w = offset(world.sd, i, e * (WIDE - .3)), z = offset(world.sd, i + 1, e * (WIDE - .3)), g = Math.min(world.land(...w), world.land(...z)) - 1, h = Math.min(p[2], q[2]) - 1.4 - g; if (h > 1.5) world.buildings.push({ r: strip(w, z, .4), h, y: g, g: -1, hide: -1 }); }
  }
  // ---- Świętokrzyski
  const list = world.bridges.filter(o => { const p = points(o); return o.c < 20 && p.some(q => { const [d, t] = along(q); return d > 150 && d < 350 && Math.abs(t) < HALF + 2; }) && !ends(o, [935, -1632], [265, -1163]); });
  if (list.length > 3) {
    world.sw = true; for (const o of list) {
      out.add(o); const p = points(o), low = along(p.reduce((a, b) => along(a)[0] < along(b)[0] ? a : b)), ramp = low[1] > 9 && low[0] > -20, from = ramp ? RAMP : D0, far = p.map(along).sort((a, b) => b[0] - a[0]), to = Math.abs((far.find(q => q[0] < D1) || far[0])[1]) > HALF - .6 ? D1 - 26 : D1, slope = Math.max(8, Math.min(40, far[0][0] - to)); let cur = [];
      const flush = () => { if (cur.length > 1) add.push({ ...o, p: dm(cur) }); cur = []; }, y = (d, h) => ramp && d < from ? h0 + (deck(from) - h0) * Math.max(0, (d - low[0]) / (from - low[0])) : d < from ? mix(deck(from), h, (from - d) / 40) : mix(deck(to), h, (d - to) / slope), h0 = world.land(...at(...low)) + .1;
      for (let i = 0; i < p.length; i++) { const [d] = along(p[i]); if (i) { const [e] = along(p[i - 1]), a = p[i - 1], b = p[i]; for (const c of [from, to].filter(c => (c - d) * (c - e) < 0).sort((u, v) => Math.abs(u - e) - Math.abs(v - e))) { const t = (c - e) / (d - e), q = [a[0] + (b[0] - a[0]) * t, deck(c), a[1] + (b[1] - a[1]) * t]; if (cur.length) { cur.push(q); flush(); } if ((d - e > 0) === (c === to)) cur = [q]; } } if (d < from || d > to) cur.push([p[i][0], y(d, p[i][2]), p[i][1]]); else if (cur.length && !cur.done) flush(); } flush();
    }
    const run = (a, b, t) => { const r = [], n = Math.ceil((b - a) / 16); for (let i = 0; i <= n; i++) { const d = a + (b - a) * i / n, q = at(d, t); r.push([q[0], deck(d), q[1]]); } return dm(r); }; add.push({ w: HALF + 9.3, c: 4, hide: true, p: run(D0, RAMP, (9.3 - HALF) / 2) }, { w: HALF * 2, c: 4, hide: true, p: run(RAMP, D1, 0) }, ...[-1, 1].map(e => ({ w: ROUND[2] - HALF + 1, c: 4, hide: true, p: run(ROUND[0], ROUND[1], e * (ROUND[2] + HALF - 1) / 2) })));
  }
  world.bridges = world.bridges.filter(o => !out.has(o)).concat(add);
}
const mix = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t)), along = q => [(q[0] - O[0]) * U[0] + (q[1] - O[1]) * U[1], (q[0] - O[0]) * N[0] + (q[1] - O[1]) * N[1]];
const solid = (p, q) => { const x = (p[0] + q[0]) / 2; return x < SPANS[0] - 12 && (x < OPEN[0] || x > OPEN[1]) || x > SPANS[1]; };
function offset(l, i, t) { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [l[i][0] - (b[1] - a[1]) / L * t, l[i][1] + (b[0] - a[0]) / L * t]; }
function strip(a, b, w) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l * w / 2, z = (b[1] - a[1]) / l * w / 2; return [a[0] - z, a[1] + x, b[0] - z, b[1] + x, b[0] + z, b[1] - x, a[0] + z, a[1] - x].map(v => Math.round(v * 10)); }

// a deck: `P(i, t, h)` is a point of cross-section i, t metres to the side and h above the road
const sheet = (k, P, i, mat, col, a, b, h0, h1, to) => k.face(mat, col, [P(i, a, h0), P(i + 1, a, h0), P(i + 1, b, h1), P(i, b, h1)], to);
function railing(k, P, i, t, L, h, col, n) { // posts and rails between sections i and i + 1
  const lerp = (f, h) => { const a = P(i, t, h), b = P(i + 1, t, h); return a.map((v, j) => v + (b[j] - v) * f); }; k.bar('metal', col, P(i, t, h + 1.1), P(i + 1, t, h + 1.1), .05, .05, 4); for (const y of [.35, .72]) k.bar('metal', col, P(i, t, h + y), P(i + 1, t, h + y), .02, .02, 3); for (let j = 0; j < n; j++) k.bar('metal', col, lerp(j / n, h), lerp(j / n, h + 1.08), .035, .035, 4);
}
function lamp(k, p, q, h, col) { k.bar('metal', col, p, [p[0], p[1] + h, p[2]], .09, .06, 6); const e = [p[0] + (q[0] - p[0]) * .22, p[1] + h + .35, p[2] + (q[2] - p[2]) * .22]; k.bar('metal', col, [p[0], p[1] + h, p[2]], e, .05, .04, 5); k.box('lit', '#fff2d8', e[0], e[1] - .12, e[2], .6, .12, .3, Math.atan2(q[2] - p[2], q[0] - p[0])); }

export function buildCrossings(world) { const l = []; if (world.sw) l.push(swietokrzyski(world)); if (world.sd) l.push(slasko(world)); return l; }

function swietokrzyski(world) {
  const k = new Kit(0, 0, 0), step = 9.5, n = Math.round((D1 - D0) / step), D = i => D0 + (D1 - D0) * i / n, P = (i, t, h) => { const d = D(i), q = at(d, t); return [q[0], deck(d) + h, q[1]]; }, up = [0, 1, 0], dn = [0, -1, 0], side = e => [N[0] * e, 0, N[1] * e], STEEL = '#8b979d', CON = '#c9c5bb', WHITE = '#e9e8e2';
  for (let i = 0; i < n; i++) {
    const S = (...a) => sheet(k, P, i, ...a), cut = D(i) < RAMP - 2, R = cut ? 9.3 : HALF; S('plaster', '#565656', -8.6, 8.6, .04, .04, up); S('stone', '#a7a196', -.55, .55, .16, .16, up); for (const e of [-1, 1]) S('stone', '#a7a196', e * .55, e * .55, .04, .16, side(e));
    for (const e of [-1, 1]) { const w = e > 0 ? R : HALF; S('stone', '#a7a196', e * 8.6, e * 8.6, .04, .18, side(-e)); S('stone', '#b7b1a5', e * 8.6, e * w, .18, .18, up); if (w > 10) S('plaster', '#8f5a4b', e * 10.6, e * 12.9, .19, .19, up); S('metal', STEEL, e * w, e * w, -1.1, .22, side(e)); S('metal', STEEL, e * w, e * (w - 2.6), -1.1, -2.2, [N[0] * e, -2, N[1] * e]); S('metal', '#79858b', e * (w - 2.6), e * (w - 2.7), -2.2, -.9, side(-e)); if (D(i) < ROUND[0] - 5 || D(i) > ROUND[1] - 6) railing(k, P, i, e * (w - .15), 0, .18, STEEL, 4); S('metal', '#9aa3a7', e * 8.75, e * 8.75, .55, .8, side(-e)); S('metal', '#9aa3a7', e * 8.75, e * 8.75, .8, .55, side(e)); }
    S('metal', '#6f7a80', -HALF + 2.6, R - 2.6, -.9, -.9, dn); if (i % 2 === 0) { const a = P(i, -HALF + 2.6, -2), b = P(i, R - 2.6, -2); k.bar('metal', '#79858b', a, b, .5, .5, 4); }
    if (i % 2 === 0) for (const o of [2.4, 6.6]) for (const e of [-1, 1]) { const a = P(i, e * o / 1, .05), b = P(i + 1, e * o, .05), m = a.map((v, j) => v + (b[j] - v) * .5), t = [N[0] * .07, 0, N[1] * .07]; if (o < 5) k.face('plaster', '#d8d5cc', [a.map((v, j) => v - t[j]), m.map((v, j) => v - t[j]), m.map((v, j) => v + t[j]), a.map((v, j) => v + t[j])], up); }
    if (i % 4 === 1 && Math.abs(D(i) - PYLON) > 12) for (const e of [-1, 1]) lamp(k, P(i, e * 9.1, .18), P(i, 0, .18), 9, '#9aa3a7');
  }
  // the pylon: two legs outside the deck that meet high above it
  const X = (d, t, y) => { const q = at(d, t); return [q[0], y, q[1]]; }, leg = (e, y0, t0, a0, b0, y1, t1, a1, b1) => { const c = (y, t, a, b) => [[-b, -a], [b, -a], [b, a], [-b, a]].map(([u, v]) => X(PYLON + u, t * e + v, y)), A = c(y0, t0, a0, b0), B = c(y1, t1, a1, b1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, m = [0, 2].map(q => (A[i][q] + A[j][q]) / 2 - at(PYLON, t0 * e)[q / 2]); k.face('plaster', CON, [A[i], A[j], B[j], B[i]], [m[0], 0, m[1]]); } return B; };
  const g = Math.min(world.land(...at(PYLON, 19)), world.land(...at(PYLON, -19)), 0) - 2; for (const e of [-1, 1]) { leg(e, g, 19.6, 2.3, 2.6, 7.5, 17.9, 1.8, 2.5); leg(e, 7.5, 17.9, 1.8, 2.5, 60, 2.6, 1.5, 2.5); const q = at(PYLON, e * 19.6); k.box('stone', '#a19b8f', q[0], g - 2, q[1], 9, 3.6 + Math.max(0, world.land(...q) - g), 9, Math.atan2(U[1], U[0])); }
  for (const e of [-1, 1]) { // the pavement round each leg
    const [a, b, w] = ROUND, y = d => deck(d) + .18, V = (d, t, h = 0) => { const q = at(d, e * t); return [q[0], y(d) + h, q[1]]; }, line = [[a, HALF], [a + 7, w], [b - 7, w], [b, HALF]]; for (const [p, m] of [[a, a + 7], [a + 7, b - 7], [b - 7, b]]) { const t = d => d <= a || d >= b ? HALF : w; k.face('stone', '#b7b1a5', [V(p, HALF - .1, .01), V(m, HALF - .1, .01), V(m, t(m), .01), V(p, t(p), .01)], up); k.face('metal', '#6f7a80', [V(p, HALF - .1, -.9), V(m, HALF - .1, -.9), V(m, t(m), -.9), V(p, t(p), -.9)], dn); }
    line.slice(1).forEach(([d, t], i) => { const [c, s] = line[i], n = [N[0] * e, 0, N[1] * e]; k.face('metal', STEEL, [V(c, s, -.9), V(d, t, -.9), V(d, t, .05), V(c, s, .05)], n); const m = Math.round(Math.hypot(d - c, t - s) / 2.2), f = (j, h) => V(c + (d - c) * j / m, s + (t - s) * j / m, h); k.bar('metal', STEEL, f(0, 1.1), f(m, 1.1), .05, .05, 4); for (const h of [.35, .72]) k.bar('metal', STEEL, f(0, h), f(m, h), .02, .02, 3); for (let j = 0; j <= m; j++) k.bar('metal', STEEL, f(j, 0), f(j, 1.08), .035, .035, 4); });
  }
  const top = leg(1, 60, 0, 4.1, 2.5, 84.6, 0, 2.2, 1.55); k.face('plaster', CON, top, up); const b = [X(PYLON - 2.2, -17, 6.2), X(PYLON - 2.2, 17, 6.2)]; k.bar('plaster', CON, X(PYLON, -17.6, 6.4), X(PYLON, 17.6, 6.4), 1.7, 1.7, 4); // the beam under the deck
  // 12 cables to each side of each edge
  for (const e of [-1, 1]) for (const [w, first, gapM] of [[-1, 19, 13], [1, 17, 10.7]]) for (let i = 0; i < 12; i++) { const d = PYLON + w * (first + i * gapM), y = 61.5 + i * 1.75, q = at(d, e * (HALF - .45)); k.bar('metal', WHITE, [q[0], deck(d) + .1, q[1]], X(PYLON + w * 1.6, e * (3.4 - i * .13), y), .11, .11, 5); k.bar('metal', STEEL, [q[0], deck(d) + .1, q[1]], [0, 1, 2].map(j => [q[0], deck(d) + .1, q[1]][j] + (X(PYLON, e * 3, y)[j] - [q[0], deck(d) + .1, q[1]][j]) * .018), .2, .2, 6); }
  for (const [d, t, r] of [...PIERS.map(d => [d, 8.2, 1.6]), [PYLON, 17, 3.4]]) for (const e of [-1, 1]) (world.piers ??= []).push([...at(d, e * t), ...at(d, e * t), r, 'swietokrzyski']); // what a boat runs into
  for (const d of PIERS) for (const e of [-1, 1]) { const t = e * 8.2, q = at(d, d < RAMP && e > 0 ? 5 : t), y = Math.min(world.land(...q), 0) - 1.5; k.lathe('plaster', CON, q[0], q[1], [[1.5, y], [1.35, deck(d) - 2.4]], 14); if (e < 0) { const a = at(d, -10.5), b = at(d, d < RAMP ? 7 : 10.5); k.bar('plaster', CON, [a[0], deck(d) - 2.8, a[1]], [b[0], deck(d) - 2.8, b[1]], 1.1, 1.1, 4); } }
  for (const [d, a, b] of [[D0 + .6, -HALF, 9.3], [D1 - .6, -HALF, HALF]]) { const p = at(d, a), q = at(d, b), y = Math.min(world.land(...p), world.land(...q)) - 1, w = k.side(p, q); for (const o of [-.6, .6]) k.face('stone', '#b3ada0', [w.p(0, y, o), w.p(w.L, y, o), w.p(w.L, deck(d) - .1, o), w.p(0, deck(d) - .1, o)], w.N.map(v => v * o)); }
  for (const e of [-1, 1]) { const [x, z] = at(PYLON, e * 16.95); world.solid.push([{ x, z }, 2]); } // people and routes go round the legs
  k.build(world.group); return k;
}

function slasko(world) {
  const k = new Kit(0, 0, 0), L = world.sd, P = (i, t, h) => { const q = offset(L, i, t); return [q[0], L[i][2] + h, q[1]]; }, up = [0, 1, 0], dn = [0, -1, 0], G = '#5e6b62', STONE = '#a99f8e', nrm = (i, e) => { const a = P(i, 0, 0), b = P(i, e, 0); return [b[0] - a[0], 0, b[2] - a[2]]; };
  let run = 0; for (let i = 0; i + 1 < L.length; i++) {
    const S = (...a) => sheet(k, P, i, ...a), len = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]), x = (L[i][0] + L[i + 1][0]) / 2, bank = solid(L[i], L[i + 1]), river = x > SPANS[0] && x < SPANS[1]; if (len < .5) continue; S('plaster', '#5a5958', -WALK, WALK, .04, .04, up); for (const e of [-1.05, -2.49, 1.05, 2.49]) S('metal', '#8b8782', e - .04, e + .04, .06, .06, up); for (const e of [-3.4, 3.4]) S('plaster', '#d8d5cc', e - .06, e + .06, .055, .055, up);
    for (const e of [-1, 1]) {
      const n = nrm(i, e), m = n.map(v => -v); S('stone', STONE, e * WALK, e * WALK, .04, .18, m); S('stone', '#b7b1a5', e * WALK, e * WIDE, .18, .18, up);
      if (bank) { const g = j => { const q = offset(L, j, e * WIDE); return world.land(...q) - L[j][2] - .6; }; if (Math.min(g(i), g(i + 1)) < -.8) { k.face('stone', STONE, [P(i, e * WIDE, g(i)), P(i + 1, e * WIDE, g(i + 1)), P(i + 1, e * WIDE, .18), P(i, e * WIDE, .18)], n); } }
      else if (river) { S('metal', G, e * WIDE, e * WIDE, -.5, .2, n); S('metal', G, e * WIDE, e * 8.2, -.5, -.9, [n[0], -4, n[2]]); S('metal', G, e * 8.2, e * 8.2, -3.1, -.7, n); S('metal', '#4f5b53', e * 8.2, e * 8.2, -.7, -3.1, m); S('metal', G, e * 8.5, e * 7.9, -3.1, -3.1, dn); const c = Math.round(len / 3.3); for (let j = 0; j < c; j++) { const a = P(i, e * 8.24, -3.1), b = P(i + 1, e * 8.24, -3.1), f = v => a.map((q, z) => q + (b[z] - q) * v); const q = f((j + .5) / c); k.box('metal', '#6a776e', q[0], q[1], q[2], .12, 2.4, .3, Math.atan2(n[2], n[0]) + Math.PI / 2); } }
      else { S('stone', '#b9b3a6', e * WIDE, e * WIDE, -1.5, .2, n); }
      if (world.land(...offset(L, i, e * WIDE)) < L[i][2] - .5) railing(k, P, i, e * (WIDE - .15), 0, .18, '#3f4a44', Math.max(2, Math.round(len / 2.4)));
    }
    if (!bank) S(river ? 'metal' : 'stone', river ? '#4f5b53' : '#a8a296', -(river ? 8.2 : WIDE), river ? 8.2 : WIDE, river ? -.9 : -1.5, river ? -.9 : -1.5, dn); if (river) { k.bar('metal', G, P(i, -8, -2.2), P(i, 8, -2.2), .4, .4, 4); for (const t of [-2.8, 2.8]) S('metal', G, t, t, -3, -.9, nrm(i, 1)), S('metal', G, t, t, -.9, -3, nrm(i, -1)); }
    const before = run; run += len; if (Math.floor(before / 34) !== Math.floor(run / 34)) for (const e of [-1, 1]) lamp(k, P(i, e * (WIDE - .5), .18), P(i, 0, .18), 9, '#3f4a44');
    if (x > OPEN[0] && x < OPEN[1]) for (const t of [-7.5, -2.5, 2.5, 7.5]) { const q = P(i, t, 0), g = world.land(q[0], q[2]); k.box('stone', '#b0aa9d', q[0], g - 1, q[2], .9, q[1] - .1 - g - .4, .9, Math.atan2(nrm(i, 1)[2], nrm(i, 1)[0])); }
  }
  // five stone piers with pointed ends stand in the river, as they did under the bridge before it
  const pos = x => { let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const a = L[i - 1], b = L[i], f = (x - a[0]) / (b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { p: [0, 1, 2].map(j => a[j] + (b[j] - a[j]) * f), u: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }; };
  for (let i = 0; i <= 6; i++) {
    const { p, u } = pos(SPANS[0] + (SPANS[1] - SPANS[0]) * i / 6), Q = (s, t) => [p[0] + u[0] * s - u[1] * t, p[1] + u[1] * s + u[0] * t], end = i % 6 === 0, g = Math.min(world.land(p[0], p[1]), end ? 99 : 0) - 1.5, w = end ? 1.6 : 2.1, r = f => (end ? [[-w, -10], [w, -10], [w, 10], [-w, 10]] : [[0, -14.5], [w, -10.5], [w, 10.5], [0, 14.5], [-w, 10.5], [-w, -10.5]]).map(([s, t]) => Q(s * f, t * f)), y = p[2] - 3.15;
    if (!end) (world.piers ??= []).push([...Q(0, -12), ...Q(0, 12), 2.5, 'slaski']);
    if (end) { k.prism('stone', '#a99f8e', r(1), g, p[2] - (i ? .95 : .95)); continue; } k.prism('stone', '#a0978a', r(1.12), g, 3.2); k.prism('stone', '#a99f8e', r(1), 3.2, y - .8); k.prism('stone', '#bab09d', r(1.08), y - .8, y);
  }
  k.build(world.group); return k;
}
