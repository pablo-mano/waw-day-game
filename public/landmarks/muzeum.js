// The National Museum on Aleje Jerozolimskie, and the roundabout next to it with Joanna Rajkowska's palm tree
// ("Greetings from Jerusalem Avenue") on the island as it was replanted in 2026.
import * as THREE from '../lib/three.module.min.js';
import { Kit, circle, grow, picture, rect, rnd } from './kit.js';
import { DARK, win } from './route.js';

// ---- the museum. u runs along the avenue to the east, v away from it; y = 0 is the ground of the middle court
const AT = [655, 34.4, 640], TURN = -16.56, STONE = '#d3c6aa', TRIM = '#ddd2b9', PLINTH = '#aea28a', IRON = '#3a3d3c';
const OUTLINE = [[-87.9, -49.4], [-71.1, -49.4], [-71.1, 14.2], [-25.6, 14.2], [-25.4, -49.4], [-8.4, -49.4], [-8.4, 2.5], [26.4, 2.5], [26.8, -49.6], [106.1, -49.6], [106.1, 31], [-88.1, 30.6]];
const COURT = rect(43.5, -32.4, 88.5, 13.4), ANNEX = rect(-10.1, 30.8, 27.8, 46.4), TOP = 16.8, DOOR = [-3.2, 21.2], SILL = -1; // DOOR: from where to where the portal runs
const POOLS = [[8.9, -27.1, 8.2, 15.2], [-48.4, -2, 6, 14.2]];
const place = (u, v) => { const t = TURN * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [AT[0] + u * c - v * s, AT[2] + u * s + v * c]; };
const block = (world, ring, h) => ({ r: ring.flatMap(p => p.map(q => Math.round(q * 10))), h, y: Math.min(...ring.map(p => world.land(...p))), g: -1, hide: -1 });

export function muzeum(world) {
  const k = new Kit(...AT, TURN), ground = (u, v) => world.land(...place(u, v)) - AT[1];
  const pane = m => ({ frame: IRON, fw: .045, deep: .4, reveal: TRIM, ...m }), rows = [win(2, 1.9, 1.9, pane({ cross: 0 })), win(5.6, 3.9, 1.9, pane({ sill: TRIM })), win(11, 3.2, 1.9, pane({ sill: TRIM }))], under = win(-3.2, 2, 1.9, pane({ cross: 0 }));
  const wall = (a, b) => { // the flat piers and the openings between them come from the outline of the building on the map
    const w = k.side(a, b), low = Math.max(...[0, .25, .5, .75, 1].map(t => { const p = w.p(w.L * t, 0, .8); return ground(p[0], p[2]); })), list = low < -3.8 ? [under, ...rows] : rows;
    k.wall(w, -9, 15.4, list, { mat: 'stone', col: STONE, bay: 3.85, pad: .5, pier: [.95, .6, -9, 15.4], pierCol: TRIM }); k.block('stone', PLINTH, w, 0, w.L, -9, Math.max(low + .9, -8), .75); k.panel('stone', STONE, w, 0, w.L, 15.4, TOP);
  };
  const portal = k.side(OUTLINE[7], OUTLINE[6]), inner = [...COURT].reverse();
  OUTLINE.forEach((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length]; if (i !== 6) wall(a, b); }); inner.forEach((a, i) => wall(a, inner[(i + 1) % 4]));
  { // the wall with the main entrance: the usual bays on both sides, five tall openings in the middle
    const [x, z] = OUTLINE[6], [X, Z] = OUTLINE[7], at = u => [u, z + (Z - z) * (u - x) / (X - x)], [d0, d1] = DOOR; wall([x, z], at(d0)); wall(at(d1), [X, Z]);
    const w = k.side(at(d0), at(d1)), n = 5, B = w.L / n; k.panel('stone', STONE, w, 0, w.L, 10.2, TOP); k.block('stone', TRIM, w, 0, w.L, 8.6, 10.2, 1, -3); k.panel('stone', STONE, w, 0, w.L, SILL, 8.6, -3); k.block('stone', PLINTH, w, 0, w.L, -9, SILL, .2, -3);
    for (const [s, e] of [[0, 1], [w.L, -1]]) k.face('stone', STONE, [w.p(s, SILL, .05), w.p(s, SILL, -3), w.p(s, 8.6, -3), w.p(s, 8.6, .05)], [w.d[0] * e, 0, w.d[1] * e]);
    for (let i = 0; i <= n; i++) k.block('stone', TRIM, w, Math.max(0, i * B - .65), Math.min(w.L, i * B + .65), SILL, 8.6, .8, -1.2);
    for (let i = 0; i < n; i++) { const s = (i + .5) * B, door = i > 0 && i < 4; k.panel('glass', door ? DARK : '#232d33', w, s - 1.5, s + 1.5, SILL + .05, 7.4, -2.94); for (const e of [-1.5, -.02, 1.46]) k.panel('metal', IRON, w, s + e, s + e + .06, SILL, 7.4, -2.9); for (const y of door ? [2, 4.7] : [.4, 2, 4.7]) k.panel('metal', IRON, w, s - 1.5, s + 1.5, y, y + .08, -2.9); k.panel('stone', TRIM, w, s - .95, s + .95, 11.2, 14.2, .05); k.panel('glass', '#2b373d', w, s - .8, s + .8, 11.35, 14.05, .08); }
    const m = w.p(w.L / 2, 9.42, 1.05), name = picture(1024, 96, (g, W, H) => { g.fillStyle = '#4b4133'; g.font = '700 74px Barlow,"Segoe UI",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '14px'; g.fillText('MUZEUM NARODOWE', W / 2 + 7, H / 2 + 4); }); k.sign(name, ...m, 13.4, 1.26, w.n);
    for (let i = 0; i < 4; i++) k.block('stone', i % 2 ? TRIM : PLINTH, w, -.4 - i * .1, w.L + .4 + i * .1, -4, SILL - .02 - i * .2, 1.1 + i * .4);
  }
  // cornice, roof and the glass roofs over the top galleries
  k.cornice('stone', TRIM, OUTLINE, [[.7, 15.4, 15.8], [.3, TOP - .3, TOP]]); k.cap('metal', '#7d7f7b', OUTLINE, TOP - .5, 1, [COURT]); k.walls('stone', TRIM, grow(OUTLINE, -.45), TOP - .5, TOP); inner.forEach((a, i) => { const w = k.side(a, inner[(i + 1) % 4]); k.block('stone', TRIM, w, 0, w.L, 15.4, 15.8, .7); });
  OUTLINE.forEach((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length], w = k.side(a, b); k.face('stone', TRIM, [w.p(0, TOP), w.p(w.L, TOP), w.p(w.L, TOP, -.45), w.p(0, TOP, -.45)], [0, 1, 0]); });
  for (const [a, b, h] of [[[-79.5, -43], [-79.5, 8], 3.4], [[-16.9, -43], [-16.9, 8], 3.4], [[-78, 22.4], [30, 22.4], 3.4], [[36, -41], [97, -41], 3.2], [[97.3, -32], [97.3, 14], 3], [[35.2, -32], [35.2, 14], 3], [[38, 22.2], [98, 22.2], 3.4]]) { const w = k.side(a, b); k.block('stone', TRIM, w, -.4, w.L + .4, TOP - .5, TOP + .5, h + .3, -h - .3); k.gable('glass', '#7d9096', a, b, h, TOP + .5, TOP + 2.2, 'metal', '#8b8f8c', 0); }
  // the low wing added at the back around 1970: plain stone with long windows
  k.facade(ANNEX, -6, 8.6, [win(4.6, 1.7, 3.4, pane({ deep: .5 }))], { mat: 'stone', col: STONE, bay: 3.8, pad: .9, min: 6 }); k.cornice('stone', TRIM, ANNEX, [[.2, 8.2, 8.7]]); k.cap('metal', '#7d7f7b', ANNEX, 8.6);
  // banners on the ends of the two wings
  for (const [i, col] of [[0, '#9f2f2c'], [4, '#23466b']]) { const w = k.side(OUTLINE[i], OUTLINE[i + 1]), t = picture(256, 1024, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.fillStyle = '#f3ecdc'; g.fillRect(28, 28, W - 56, 5); g.translate(W / 2, H / 2); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 98px Barlow,"Segoe UI",sans-serif'; g.fillText('MUZEUM NARODOWE', 0, -22, 900); g.font = '600 46px Barlow,"Segoe UI",sans-serif'; g.fillText('W WARSZAWIE', 0, 58); }), p = w.p(w.L / 2, 10, .72); k.sign(t, ...p, 2.5, 10, w.n); }
  for (const [u, v, a, b] of POOLS) { const y = Math.min(ground(u - a / 2, v), ground(u + a / 2, v)) - .3, h = Math.max(ground(u - a / 2, v), ground(u + a / 2, v)) + .4; for (const e of [-1, 1]) { k.box('stone', TRIM, u + e * a / 2, y, v, .5, h - y, b + .5); k.box('stone', TRIM, u, y, v + e * b / 2, a, h - y, .5); } k.cap('glass', '#35555c', rect(u - a / 2, v - b / 2, u + a / 2, v + b / 2), h - .15); }
  return k.build(world.group), k;
}

// ---- the roundabout
const PALM = [399.7, 628.2], BASE = 3;
// the two halves of the island, inside the kerbs, on both sides of the tram tracks
const ISLAND = [[[378.6, 633.2], [388, 626.6], [396.9, 622.8], [404.5, 622.2], [409, 627.4], [410.3, 630], [382, 638.6]], [[386, 645.5], [411.6, 637.7], [412.2, 645.8], [404.6, 648.6], [395, 650.3], [389, 650.3]]];
const MOUNDS = [[389.5, 630.8, 3.4], [406.4, 626, 2.8], [396.5, 646.4, 3.2], [407.8, 642.6, 3]];
const hump = (x, z) => MOUNDS.reduce((h, [a, b, r]) => Math.max(h, .5 * Math.cos(Math.min(1, Math.hypot(x - a, z - b) / r) * Math.PI / 2) ** 2), 0);
const within = (r, x, z) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > z) !== (r[j][1] > z) && x < (r[j][0] - r[i][0]) * (z - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };

export function palma(world) {
  const Y = world.land(...PALM), k = new Kit(PALM[0], Y, PALM[1]), H = 11.6, two = (mat, col, pts, n) => { k.face(mat, col, pts, n); k.face(mat, col, pts, n.map(q => -q)); };
  // the eight-sided metal base, filled with earth
  const base = circle(BASE, 8, 0, 0, Math.PI / 8); k.prism('metal', '#6f7471', base, -.6, .62, false); k.cornice('metal', '#7d827e', base, [[.08, .54, .64]]); k.hip('plaster', '#6a5a41', base, .55, .95, .2);
  // the trunk: a steel pipe under rows of old leaf stubs
  const prof = [[.62, .4], [.5, .9]]; for (let y = .9; y < H - .5; y += .23) { const r = .37 + .1 * Math.max(0, 1 - y / 2.2) + .05 * Math.max(0, (y - H + 2) / 2); prof.push([r - .035, y + .01], [r + .05, y + .2]); } k.lathe('plaster', '#7c6448', 0, 0, prof, 11, 0, false);
  for (let i = 0; i < 230; i++) { const a = i * 2.39996, y = 1 + i / 230 * (H - 1.6), c = Math.cos(a), s = Math.sin(a), r = .4; two('plaster', ['#8d7455', '#6b553c', '#a08762'][i % 3], [[c * r - s * .1, y, s * r + c * .1], [c * r + s * .1, y, s * r - c * .1], [c * (r + .13), y + .3, s * (r + .13)]], [c, -.4, s]); }
  k.lathe('plaster', '#8a7350', 0, 0, [[.4, H - .6], [.56, H - .1], [.5, H + .4], [.15, H + .9]], 10);
  // the crown: resin leaves on steel ribs, the lower ones hanging
  const N = 34; for (let i = 0; i < N; i++) {
    const t = i / (N - 1), a = i * 2.39996, L = 4.5 - 1 * (1 - t) - .5 * rnd(i), up = 1.32 - 1.5 * t + .12 * (rnd(i + 9) - .5), bend = 1.15 + .35 * rnd(i + 5), c = Math.cos(a), s = Math.sin(a), M = 20, pts = []; let x = .3, y = H + .55 - .5 * t, e = up;
    for (let j = 0; j <= M; j++) { pts.push([x, y, e]); x += Math.cos(e) * L / M; y += Math.sin(e) * L / M; e -= bend / M * (.5 + j / M); }
    const P = ([x, y], w = 0) => [c * x - s * w, y, s * x + c * w], green = ['#5f7d3a', '#6c8a41', '#557236', '#7a9149'][i % 4]; for (let j = 0; j < M; j += 4) k.bar('plaster', '#87924f', P(pts[j]), P(pts[j + 4]), .05 * (1 - j / M) + .012, .05 * (1 - (j + 4) / M) + .012, 4);
    for (let j = 2; j < M * 2; j++) { const q = j / (M * 2), [x, y, e] = pts[Math.floor(j / 2)], o = j % 2 * L / M / 2, X = x + Math.cos(e) * o, Z = y + Math.sin(e) * o, l = .95 * Math.sin(Math.PI * Math.min(1, .16 + q * .8)) + .12, f = .55 + q * .5;
      for (const w of [-1, 1]) { const tip = P([X + Math.cos(e) * l * f, Z + Math.sin(e) * l * f - l * .22], w * l * .8), b = .045; two('plaster', green, [P([X - Math.cos(e) * b, Z - Math.sin(e) * b]), P([X + Math.cos(e) * b, Z + Math.sin(e) * b]), tip], [-Math.sin(e) * c, Math.cos(e), -Math.sin(e) * s]); } }
  }
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + .3, c = Math.cos(a), s = Math.sin(a); k.bar('plaster', '#b98d3e', [c * .4, H + .1, s * .4], [c * 1.05, H - .25, s * 1.05], .03); for (let j = 0; j < 12; j++) k.ball('plaster', ['#a8622a', '#8d4a22', '#c07f35'][j % 3], c * 1.05 + (rnd(i * 20 + j) - .5) * .42, H - .35 - j * .075, s * 1.05 + (rnd(i * 31 + j) - .5) * .42, .06, .09, .06, 4); }
  k.build(world.group); beds(world); return k;
}

// the planted island: kerbs, earth, feather grass on the low mounds and a sea of sage and catmint round them
function beds(world) {
  const Y = world.land(...PALM), k = new Kit(PALM[0], Y, PALM[1]), top = (x, z) => world.land(x, z) + .1 + hump(x, z), L = (x, y, z) => [x - PALM[0], y - Y, z - PALM[1]], tufts = [[], [], []];
  ISLAND.forEach((ring, n) => {
    const fine = ring.flatMap((p, i) => { const q = ring[(i + 1) % ring.length], m = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2); return Array.from({ length: m }, (_, j) => [p[0] + (q[0] - p[0]) * j / m, p[1] + (q[1] - p[1]) * j / m]); }), edge = grow(fine, .22), c = [0, 1].map(i => fine.reduce((s, p) => s + p[i], 0) / fine.length), R = 10, at = (p, t) => { const x = c[0] + (p[0] - c[0]) * t, z = c[1] + (p[1] - c[1]) * t; return L(x, top(x, z), z); };
    const run = grow(fine, 0); run.forEach((p, i) => { const j = (i + 1) % run.length, q = run[j], a = edge[i], b = edge[j], U = (e, h) => L(e[0], world.land(...e) + h, e[1]);
      k.face('stone', '#b7b1a5', [U(p, .2), U(q, .2), U(b, .2), U(a, .2)], [0, 1, 0]); k.face('stone', '#a9a398', [U(a, -.4), U(b, -.4), U(b, .2), U(a, .2)], [b[1] - a[1], 0, a[0] - b[0]]); k.face('stone', '#a9a398', [U(p, 0), U(q, 0), U(q, .2), U(p, .2)], [a[0] - b[0] ? p[1] - q[1] : 1, 0, q[0] - p[0]]);
      for (let t = 0; t < R; t++) for (const f of [[at(p, t / R), at(q, (t + 1) / R), at(p, (t + 1) / R)], [at(p, t / R), at(q, t / R), at(q, (t + 1) / R)]]) k.face('plaster', '#66583f', f, [0, 1, 0]); });
    const box = [0, 1].map(i => [Math.min(...ring.map(p => p[i])), Math.max(...ring.map(p => p[i]))]), inside = grow(ring, -.25);
    for (let i = 0; box[0][0] + i * .42 < box[0][1]; i++) for (let j = 0; box[1][0] + j * .42 < box[1][1]; j++) { const s = i * 91 + j * 7 + n * 5000, x = box[0][0] + (i + rnd(s) * .9) * .42, z = box[1][0] + (j + rnd(s + .5) * .9) * .42, palm = Math.hypot(x - PALM[0], z - PALM[1]); if (!within(inside, x, z) || palm < BASE + .3) continue; const g = hump(x, z); tufts[g > .07 ? rnd(s + .2) < .22 ? 2 : 0 : 1].push([x, top(x, z), z, s]); }
  });
  for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .7 + Math.sqrt(rnd(i + .3)) * 1.9; tufts[i % 3 ? 0 : 1].push([PALM[0] + Math.cos(a) * r, Y + .62 + .3 * (1 - r / BASE), PALM[1] + Math.sin(a) * r, i]); }
  // one plant of each kind: blades or spikes, [colour at the foot, colour at the tip, height, spread, how many, width]
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .95 }), C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  [['#7d8447', '#d6cb9f', .62, .36, 13, .022], ['#6a7d55', '#8580b4', .4, .32, 14, .026], ['#5f7546', '#a07ab0', .9, .22, 7, .024]].forEach(([foot, tip, h, spread, n, wide], kind) => {
    const p = [], q = [], c = [], col = [foot, tip].map(v => { C.set(v); return [C.r, C.g, C.b]; }); for (let i = 0; i < n; i++) { const a = i * 2.4, s = spread * (.35 + .65 * rnd(i + kind * 50)), x = Math.cos(a), z = Math.sin(a), t = h * (.75 + .4 * rnd(i + 3)), m = [x * s * .4, t * .6, z * s * .4], w = [-z * wide, x * wide]; const tri = (...v) => v.forEach(([a, b, d, e]) => { p.push(a, b, d); q.push(x * .4, .9, z * .4); c.push(...col[e]); });
      tri([x * .03 - w[0] * .4, -.05, z * .03 - w[1] * .4, 0], [x * .03 + w[0] * .4, -.05, z * .03 + w[1] * .4, 0], [m[0], m[1], m[2], 0]); tri([m[0] - w[0], m[1], m[2] - w[1], 1], [m[0] + w[0], m[1], m[2] + w[1], 1], [x * s, t, z * s, 1]); tri([m[0] - w[0], m[1], m[2] - w[1], 1], [m[0] + w[0], m[1], m[2] + w[1], 1], [m[0], m[1] - t * .3, m[2], 0]); }
    const geo = new THREE.BufferGeometry(); for (const [name, list] of [['position', p], ['normal', q], ['color', c]]) geo.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    const T = tufts[kind], mesh = new THREE.InstancedMesh(geo, mat, T.length); T.forEach(([x, y, z, s], i) => { const e = .8 + .5 * rnd(s + .7); Q.setFromAxisAngle(up, rnd(s + .9) * 6.28); mesh.setMatrixAt(i, M.compose(new THREE.Vector3(...L(x, y, z)), Q, new THREE.Vector3(e, e, e))); mesh.setColorAt(i, C.setScalar(.75 + .35 * rnd(s + .4))); }); mesh.receiveShadow = true; k.extra.push(mesh);
  });
  world.props.push([k.build(world.group), 300, ...PALM]);
}

// what has to be walked round: the base of the palm, the steps of the museum and its two pools
export function muzeumBlocks(world) {
  // the path to the entrance ends at the steps
  const door = place(9.6, 2.4), foot = place(9.6, -.4).map(q => Math.round(q * 10)); for (const o of world.roads) for (const i of [0, o.p.length - 2]) if (o.c > 8 && o.c < 16 && Math.hypot(o.p[i] / 10 - door[0], o.p[i + 1] / 10 - door[1]) < 1.5) [o.p[i], o.p[i + 1]] = foot;
  const steps = [[DOOR[0] - .7, .2], [DOOR[1] + .7, .2], [DOOR[1] + .7, 2.6], [DOOR[0] - .7, 2.6]];
  return [block(world, circle(BASE + .1, 8, ...PALM, Math.PI / 8), 1.2), block(world, steps.map(p => place(...p)), 3), ...POOLS.map(([u, v, a, b]) => block(world, grow(rect(u - a / 2, v - b / 2, u + a / 2, v + b / 2), .25).map(p => place(...p)), 1))];
}
