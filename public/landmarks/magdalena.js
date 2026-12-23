// The Orthodox cathedral of St Mary Magdalene in Praga: a Greek cross with barrel roofs, a drum with a big onion dome and four bell turrets.
// The frame runs along the church: u from the main door (south-west) to the apse (north-east), v to the south-east.
import { Kit, rect, circle } from './kit.js';
import { arch } from './route.js';

const AT = [1244.3, -1925.5], TURN = -33;
const WALL = '#cfa350', TRIM = '#dcbc78', SHADE = '#b88f45', LEAD = '#5d5c55', DOME = '#5a675f', GOLD = '#d3a83f', GLASS = '#27313d', DARK = '#1b1815', SILL = '#4b4740';

// ---- parts; w is a stretch of wall from Kit.side
const at = (w, s, y, r, a, out) => w.p(s + Math.cos(a) * r, y + Math.sin(a) * r, out);
// a flat half-ring; with depth it also gets an outer edge back to the wall
function band(k, col, w, s, y, r0, r1, out, edge = 0, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, m = (a + b) / 2; k.face('plaster', col, [at(w, s, y, r0, a, out), at(w, s, y, r1, a, out), at(w, s, y, r1, b, out), at(w, s, y, r0, b, out)], w.N);
    if (edge) for (const [r, q] of [[r1, 1], [r0, -1]]) k.face('plaster', col, [at(w, s, y, r, a, out), at(w, s, y, r, b, out), at(w, s, y, r, b, out - edge), at(w, s, y, r, a, out - edge)], [w.d[0] * Math.cos(m) * q, Math.sin(m) * q, w.d[1] * Math.cos(m) * q]);
  }
}
const half = (k, col, w, s, y, r, out, n = 16) => k.face('plaster', col, Array.from({ length: n + 1 }, (_, i) => at(w, s, y, r, i / n * Math.PI, out)), w.N);
const hoop = (k, col, w, s, y, r0, r1, out, n = 20) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, b = (i + 1) / n * 2 * Math.PI; k.face('plaster', col, [at(w, s, y, r0, a, out), at(w, s, y, r1, a, out), at(w, s, y, r1, b, out), at(w, s, y, r0, b, out)], w.N); } };
// a round-topped window with its frame, bars and sill
function pane(k, w, s, y0, y1, wide, out = .02) {
  const r = wide / 2, y = y1 - r; band(k, TRIM, w, s, y, r, r + .26, out + .14, .16, 10); for (const q of [-1, 1]) k.block('plaster', TRIM, w, s + q * (r + .13) - .13, s + q * (r + .13) + .13, y0, y, out + .14);
  arch(k, 'glass', GLASS, w, s, y0, y1, wide, out + .02); k.panel('plaster', SILL, w, s - .04, s + .04, y0, y1 - .05, out + .05); for (let h = y0 + .8; h < y; h += .8) k.panel('plaster', SILL, w, s - r, s + r, h - .025, h + .025, out + .05); k.block('stone', SILL, w, s - r - .35, s + r + .35, y0 - .22, y0, out + .3);
}
function shaft(k, w, s, y0, y1, r, out) { // a half-column
  const p = w.p(s, 0, out), a = Math.atan2(w.d[1], w.d[0]); k.box('plaster', TRIM, p[0], y0, p[2], r * 2.6, r * .7, r * 2.6, a); k.lathe('plaster', TRIM, p[0], p[2], [[r * 1.2, y0 + r * .7], [r * 1.2, y0 + r], [r, y0 + r * 1.3], [r * .9, y1 - r * 2.4], [r * 1.1, y1 - r * 2.2], [r * .95, y1 - r * 1.9], [r * 1.35, y1 - r * .5]], 12); k.box('plaster', TRIM, p[0], y1 - r * .5, p[2], r * 2.8, r * .5, r * 2.8, a);
}
// half-cylinder roof between two points
function vault(k, a, b, r, y, n = 18) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], P = (p, t) => [p[0] - d[1] * Math.cos(t) * r, y + Math.sin(t) * r, p[1] + d[0] * Math.cos(t) * r];
  for (let i = 0; i < n; i++) { const s = i / n * Math.PI, t = (i + 1) / n * Math.PI, m = (s + t) / 2; k.face('metal', LEAD, [P(a, s), P(b, s), P(b, t), P(a, t)], [-d[1] * Math.cos(m), Math.sin(m), d[0] * Math.cos(m)]); }
}
function gable(k, w, s, y, r, rich) { // the half-round gable at the end of a barrel roof
  half(k, WALL, w, s, y, r, 0); band(k, TRIM, w, s, y, r - .5, r + .22, .34, .6); band(k, SHADE, w, s, y, r * .74, r * .78, .08);
  if (!rich) { hoop(k, TRIM, w, s, y + r * .38, r * .2, r * .3, .08, 14); return; }
  for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * Math.PI, R = r * .8; hoop(k, TRIM, w, s + Math.cos(a) * R, y + Math.sin(a) * R, .2, .36, .08, 8); }
  hoop(k, TRIM, w, s, y + 1.75, .95, 1.3, .12); hoop(k, SHADE, w, s, y + 1.75, .72, .8, .08); for (const q of [-1, 1]) for (const [a, b, c] of [[2.1, 1, .42], [2.75, .85, .3], [2.2, 1.9, .3]]) hoop(k, TRIM, w, s + q * a, y + b, c * .55, c, .08, 10);
  k.block('plaster', TRIM, w, s - r, s + r, y, y + .28, .3);
}
function cross(k, u, y, v, h, mat = 'bronze', col = GOLD) { // with three bars, the lowest one slanting
  const t = h * .035; k.box(mat, col, u, y, v, t * 2, h, t * 2); for (const [f, l] of [[.62, .27], [.82, .13]]) { k.box(mat, col, u, y + h * f, v, t * 2, t * 2, h * l * 2); for (const q of [-1, 1]) k.ball(mat, col, u, y + h * f + t, v + q * h * l, t * 1.7, t * 1.7, t * 1.7, 6); }
  k.bar(mat, col, [u, y + h * .38, v - h * .14], [u, y + h * .26, v + h * .14], t, t, 4); k.ball(mat, col, u, y + h, v, t * 1.7, t * 1.7, t * 1.7, 6);
}
function onion(k, u, v, y, r, h, n) {
const P = [[.82, 0], [.94, .07], [1, .17], [.985, .27], [.91, .38], [.76, .49], [.56, .59], [.36, .69], [.21, .79], [.12, .89], [.07, 1]], m = n > 30 ? 4 : 2, out = [];
  // a smooth curve through the points, so that the light does not break into rings
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < m; j++) { const [a, b, c, d] = [P[Math.max(0, i - 1)], P[i], P[i + 1], P[Math.min(P.length - 1, i + 2)]], t = j / m; out.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
  k.lathe('bronze', DOME, u, v, [...out, P[P.length - 1]].map(([a, b]) => [a * r, y + b * h]), n);
  k.lathe('metal', SILL, u, v, [[r * .87, y - .18], [r * .87, y + .02]], n); k.ball('bronze', GOLD, u, y + h + r * .1, v, r * .125, r * .125, r * .125, 10); cross(k, u, y + h + r * .2, v, r * .72);
}
// an eight-sided storey with an arch on each side, scalloped gables over them, a round neck and an onion dome
function drum(k, u, v, r, y0, y1, neck, dome, domeH, big) {
  const ring = circle(r, 8, u, v, Math.PI / 8), H = y1 - y0; k.walls('plaster', WALL, ring, y0, y1); k.cap('metal', LEAD, ring, y1); k.cornice('plaster', TRIM, ring, [[r * .05, y0, y0 + H * .04], [r * .035, y0 + H * .1, y0 + H * .13]]);
  ring.forEach((a, i) => {
    const w = k.side(a, ring[(i + 1) % 8]), m = w.L / 2, R = w.L * .4, spring = y1 - R - H * .02;
    band(k, TRIM, w, m, spring, R * .74, R * 1.16, r * .05, r * .05, 10); half(k, WALL, w, m, spring, R * 1.16, r * .02, 10); if (big) pane(k, w, m, y0 + H * .16, spring + .55, 1.25); else { arch(k, 'plaster', DARK, w, m, y0 + H * .16, spring + R * .62, R * 1.2, .05); }
    const p = [a[0], a[1]], t = r * .062; k.lathe('plaster', TRIM, p[0], p[1], [[t * 1.6, y0 + H * .13], [t * 1.6, y0 + H * .17], [t, y0 + H * .2], [t, spring - t * 2], [t * 1.7, spring - t * .5], [t * 1.7, spring]], 8);
  });
  k.lathe('plaster', WALL, u, v, [[r * .87, y1 - .05], [r * .87, neck - .1]], big ? 32 : 16); k.lathe('plaster', TRIM, u, v, [[r * .87, neck - r * .09], [r * .94, neck - r * .03], [r * .94, neck]], big ? 32 : 16);
  // two rows of little round gables, the upper ones over the gaps of the lower
  const rows = big ? [[16, 0, 0, 1], [16, .5, .62, .94]] : [[8, .5, 0, 1]];
  for (const [n, shift, up, out] of rows) { const ro = circle(r * out / Math.cos(Math.PI / n) * .94, n, u, v, (shift + .5) / n * 2 * Math.PI + Math.PI / 8); ro.forEach((a, i) => { const w = k.side(a, ro[(i + 1) % n]), R = w.L * .47, y = y1 - .12 + up * R * 1.35; half(k, WALL, w, w.L / 2, y, R, 0, 8); band(k, TRIM, w, w.L / 2, y, R * .72, R, .08, .3, 8); }); }
  onion(k, u, v, neck, dome, domeH, big ? 40 : 22);
}

const CORN = 13.7, LOW = 11.8; // cornices of the arms and of the corners
function front(k, w, door) { // the end of an arm: a portal with twin columns, two windows, a half-round gable
  const L = w.L, m = L / 2, col = 'plaster'; k.panel(col, WALL, w, 0, L, -3, CORN);
  k.block(col, WALL, w, -.12, L + .12, -3, 3.4, .32); k.block('stone', SILL, w, -.2, L + .2, 3.4, 3.58, .46); k.block('stone', '#b7a57c', w, -.2, L + .2, -3, .8, .45);
  for (const q of [-1, 1]) {
    const e = m + q * (m - 1.25); k.block(col, WALL, w, e - 1.3, e + 1.3, 3.5, 11.4, .16); for (const x of [-.62, .62]) shaft(k, w, e + x, 3.6, 11.4, .42, .4);
    k.block(col, TRIM, w, e - 1.42, e + 1.42, 11.4, 11.75, .95); k.block(col, WALL, w, e - 1.32, e + 1.32, 11.75, 12.9, .82); k.block(col, TRIM, w, e - 1.6, e + 1.6, 12.9, 13.25, 1.1); k.block('metal', LEAD, w, e - 1.7, e + 1.7, 13.25, 13.45, 1.2);
  }
  k.block(col, TRIM, w, 0, L, 11.5, 11.8, .22); k.block(col, TRIM, w, -.2, L + .2, 12.9, 13.35, .5); k.block('metal', LEAD, w, -.25, L + .25, 13.35, CORN, .6);
  for (const q of [-1, 1]) pane(k, w, m + q * 1.2, 8.75, 12.3, 1.35, .04); for (const q of [-2.35, 0, 2.35]) shaft(k, w, m + q, 8.7, 11.5, .2, .24); k.block(col, TRIM, w, m - 2.7, m + 2.7, 8.4, 8.6, .4);
  // the portal
  k.block(col, WALL, w, m - 2.9, m + 2.9, -3, 5, .5); k.block('stone', SILL, w, m - 3, m + 3, 5, 5.15, .72); half(k, SHADE, w, m, 5.15, 2.6, .12); band(k, TRIM, w, m, 5.15, 2.25, 2.75, .5, .5); band(k, TRIM, w, m, 5.15, 1.62, 1.95, .26, .14); hoop(k, TRIM, w, m, 6.1, .5, .72, .2); for (const q of [-1, 1]) hoop(k, TRIM, w, m + q * 1.05, 5.85, .16, .3, .2, 10);
  for (const q of [-1, 1]) for (const x of [1.45, 2.15]) shaft(k, w, m + q * x, 1.7, 5, .2, .66);
  k.block('bronze', DARK, w, m - 1.15, m + 1.15, .55, 4.4, .56); for (const q of [-1, 1]) { k.panel('bronze', '#3a2a1e', w, m + q * .56 - .5, m + q * .56 + .5, .7, 4.25, .6); if (door) { k.panel('bronze', GOLD, w, m + q * .56 - .04, m + q * .56 + .04, 2, 3.6, .63); k.panel('bronze', GOLD, w, m + q * .56 - .26, m + q * .56 + .26, 3, 3.08, .63); } }
  for (let i = 0; i < 4; i++) k.block('stone', '#9c988c', w, m - 2.4, m + 2.4, -3, .52 - i * .15, .85 + i * .35);
  gable(k, w, m, CORN, m - .45, true);
}

export function magdalena(world) {
  const k = new Kit(AT[0], world.land(...AT), AT[1], TURN), E = 11.25, A = 5.75;
  // ---- the four corners, each with two round gables and a bell turret
  for (const p of [-1, 1]) for (const q of [-1, 1]) {
    const c = p * 8.1, d = q * 8.1, U = [Math.min(p * 4, p * E), Math.max(p * 4, p * E)], V = [Math.min(q * 4, q * E), Math.max(q * 4, q * E)], box = rect(U[0], V[0], U[1], V[1]);
    k.walls('plaster', WALL, box, -3, LOW); k.cornice('plaster', TRIM, box, [[.3, -3, 3.4], [.16, 10.3, 10.55], [.3, 11.1, 11.4]]); k.cornice('metal', LEAD, box, [[.5, 11.4, LOW]]); k.cornice('stone', SILL, box, [[.4, 3.4, 3.55]]);
    for (const w of [p > 0 ? k.side([E, V[0]], [E, V[1]]) : k.side([-E, V[1]], [-E, V[0]]), q > 0 ? k.side([U[1], E], [U[0], E]) : k.side([U[0], -E], [U[1], -E])]) {
      const mid = w.n[0] ? Math.abs(w.p(0, 0)[2]) > 5 ? w.L - 0 : 0 : Math.abs(w.p(0, 0)[0]) > 5 ? w.L : 0, s = mid ? 2.9 : w.L - 2.9; // the middle of the part that shows beside the arm
      pane(k, w, s, 4.7, 8.6, 1.3); band(k, TRIM, w, s, 8.1, 1.15, 1.4, .3, .3, 12); for (const x of [-1.28, 1.28]) k.block('plaster', TRIM, w, s + x - .22, s + x + .22, 7.8, 8.1, .32); for (const x of [-2.35, 2.35]) shaft(k, w, s + x, 3.6, 10.3, .3, .2);
      gable(k, w, s, LOW, 2.35); const a = w.p(s, 0, 0), b = w.p(s, 0, -4); vault(k, [a[0], a[2]], [b[0], b[2]], 2.4, LOW, 10);
    }
    k.prism('plaster', WALL, circle(2.35, 8, c, d, Math.PI / 8), LOW, 15); k.cornice('metal', LEAD, circle(2.35, 8, c, d, Math.PI / 8), [[.16, 14.85, 15.05]]); drum(k, c, d, 1.95, 15, 19.7, 21.1, 2.12, 3.5, false);
  }
  // ---- the arms; the eastern one ends in the apse
  const R = A - .45; for (const [a, b] of [[[-15.6, 0], [0, 0]], [[0, 0], [11.9, 0]], [[0, -13.1], [0, 13.1]]]) vault(k, a, b, R, CORN - .05); k.cap('metal', LEAD, rect(-E, -E, E, E), LOW - .1);
  k.walls('plaster', WALL, rect(-15.6, -A, 0, A), -3, CORN); k.walls('plaster', WALL, rect(-A, -13.1, A, 13.1), -3, CORN); k.walls('plaster', WALL, rect(0, -A, 11.9, A), -3, CORN);
  for (const r of [rect(-15.6, -A, 11.9, A), rect(-A, -13.1, A, 13.1)]) k.cap('metal', LEAD, r, CORN - .02);
  for (const v of [-A, A]) { const w = v > 0 ? k.side([-E, v], [-15.6, v]) : k.side([-15.6, v], [-E, v]); k.block('plaster', WALL, w, 0, w.L, -3, 3.4, .3); k.block('plaster', TRIM, w, 0, w.L, 12.9, 13.35, .4); k.block('metal', LEAD, w, 0, w.L, 13.35, CORN, .5); pane(k, w, w.L / 2, 5, 8.6, 1); }
  front(k, k.side([-15.6, A], [-15.6, -A]), true); front(k, k.side([-A, -13.1], [A, -13.1])); front(k, k.side([A, 13.1], [-A, 13.1])); cross(k, -15.5, CORN + R + .2, 0, 1.6, 'bronze', '#2c2a27');
  const e = k.side([11.9, -A], [11.9, A]); gable(k, e, A, CORN, R); k.block('metal', LEAD, e, 0, e.L, 13.4, CORN, .3);
  const C = 11.6, apse = Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * Math.PI; return [C + Math.cos(a) * 4.9, Math.sin(a) * 5.2]; });
  for (let i = 0; i < 12; i++) { const w = k.side(apse[i], apse[i + 1]); k.panel('plaster', WALL, w, 0, w.L, -3, 11.2); k.block('plaster', WALL, w, -.05, w.L + .05, -3, 3.4, .3); k.block('stone', SILL, w, -.06, w.L + .06, 3.4, 3.55, .42); k.block('plaster', TRIM, w, -.05, w.L + .05, 9.7, 9.95, .2); k.block('plaster', TRIM, w, -.08, w.L + .08, 10.6, 11, .4); k.block('metal', LEAD, w, -.1, w.L + .1, 11, 11.2, .55); if (i % 2) pane(k, w, w.L / 2, 5, 8.7, .72); else shaft(k, w, w.L / 2, 3.6, 9.7, .24, .12); }
  for (let j = 0; j < 7; j++) for (let i = 0; i < 12; i++) { const f = j / 7 * Math.PI / 2, g = (j + 1) / 7 * Math.PI / 2, P = (p, t) => [C + (p[0] - C) * 1.1 * Math.cos(t), 11.2 + 5 * Math.sin(t), p[1] * 1.1 * Math.cos(t)], a = apse[i], b = apse[i + 1]; k.face('metal', LEAD, [P(a, f), P(b, f), P(b, g), P(a, g)], [a[0] + b[0] - 2 * C, 2 + j * 2, a[1] + b[1]]); }
  // ---- the drum with the big dome
  k.prism('plaster', WALL, circle(5.75, 8, 0, 0, Math.PI / 8), CORN, 18.6); k.cornice('metal', LEAD, circle(5.75, 8, 0, 0, Math.PI / 8), [[.2, 18.4, 18.65]]); drum(k, 0, 0, 5.15, 18.6, 26.6, 29.2, 5.35, 8.6, true);
  return k.build(world.group), k;
}
