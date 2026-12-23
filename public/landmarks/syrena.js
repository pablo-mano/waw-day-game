// The mermaid by the Vistula (Ludwika Nitschowa, 1939), beside Świętokrzyski Bridge: bronze on three sandstone blocks in a long basin.
// Place, basin and size of the plinth are from the map (OpenStreetMap). Published: the figure is 2.75 m, the whole about 6 m, she looks north along the river.
import * as THREE from '../lib/three.module.min.js';
import { Kit, picture, rect } from './kit.js';

const AT = [1164.3, -307], TURN = Math.atan2(-.755, -.656), FAR = 900; // u runs along the basin, downstream, the way she looks; v towards the river
const BASIN = [5.05, 2.4], RIM = .42, EDGE = .32, WATER = .2; // half the length and width, width of the edge, its height, height of the water
const BLOCKS = [[0, 4.6, 2.9, 0, .8], [-.12, 3.7, 2.1, .8, 1.6], [.02, 2.95, 1.35, 1.6, 2.4]]; // middle, length, width, from, to
const FOOT = [.42, 2.4], SIZE = 1.12, BRONZE = '#6f7f70', HAIR = '#3f4c43', DARK = '#56655a';

const world2 = (u, v) => [AT[0] + u * Math.cos(TURN) - v * Math.sin(TURN), AT[1] + u * Math.sin(TURN) + v * Math.cos(TURN)];
const corners = (a, b) => [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => world2(u, v));
const level = world => Math.max(...corners(...BASIN).map(p => world.land(...p))), lowest = world => Math.min(...corners(...BASIN).map(p => world.land(...p)));
// what has to be walked round: the basin and the plinth in it
export const syrenaBlocks = world => [[...BASIN, .6], [2.3, 1.45, 5]].map(([a, b, h]) => ({ r: corners(a, b).flat().map(v => Math.round(v * 10)), h: h + level(world) - lowest(world), y: lowest(world), g: -1, hide: -1 }));

// A smooth body along a line of [u, y, v, half width, half depth]. `side` is roughly the direction of the width.
function body(k, line, col, { n = 18, step = 4, side = [0, 0, 1], skin } = {}) {
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), at = i => line[Math.max(0, Math.min(line.length - 1, i))], L = [];
  for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < step; j++) L.push(line[0].map((_, q) => cr(at(i - 1)[q], at(i)[q], at(i + 1)[q], at(i + 2)[q], j / step))); L.push(line[line.length - 1]);
  const V = (...a) => new THREE.Vector3(...a), rings = L.map((p, i) => {
    const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], T = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), S = V(...side); S.addScaledVector(T, -S.dot(T)).normalize(); const B = V().crossVectors(T, S);
    return Array.from({ length: n + 1 }, (_, j) => { const f = j / n * Math.PI * 2; return V(p[0], p[1], p[2]).addScaledVector(S, Math.cos(f) * Math.max(.004, p[3])).addScaledVector(B, Math.sin(f) * Math.max(.004, p[4])); });
  });
  const s = skin ? { p: [], n: [], c: [], i: [] } : k.sets.bronze ??= { p: [], n: [], c: [], i: [] }, C = new THREE.Color(), W = q => [(q.x * SIZE) + FOOT[0], q.y * SIZE + FOOT[1], q.z * SIZE];
  const normal = (i, j) => { const x = rings[Math.min(rings.length - 1, i + 1)][j].clone().sub(rings[Math.max(0, i - 1)][j]), y = rings[i][(j + 1) % n].clone().sub(rings[i][(j + n - 1) % n]); return y.cross(x).normalize(); };
  const flip = normal(rings.length >> 1, 0).dot(rings[rings.length >> 1][0].clone().sub(V(...L[rings.length >> 1].slice(0, 3)))) < 0 ? -1 : 1, v0 = s.p.length / 3;
  rings.forEach((r, i) => r.forEach((q, j) => { const m = normal(i, j % n).multiplyScalar(flip); C.set(typeof col === 'function' ? col(i, j % n, q) : col); s.p.push(...W(q)); s.n.push(m.x, m.y, m.z); s.c.push(C.r, C.g, C.b); }));
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < n; j++) { const a = v0 + i * (n + 1) + j, b = a + n + 1; flip > 0 ? s.i.push(a, a + 1, b, a + 1, b + 1, b) : s.i.push(a, b, a + 1, a + 1, b, b + 1); }
  if (!skin) return;
  // with a picture of its own: x goes round the body, y along it
  let run = 0; const long = L.map((p, i) => run += i ? Math.hypot(...[0, 1, 2].map(q => p[q] - L[i - 1][q])) : 0), t = picture(512, 2048, (g, w, h) => skin(g, w, h, run)); t.wrapS = THREE.RepeatWrapping;
  const o = new THREE.BufferGeometry(); o.setIndex(s.i); o.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(rings.flatMap((_, i) => Array.from({ length: n + 1 }, (_, j) => [j / n, 1 - long[i] / run])).flat(), 2));
  const m = new THREE.Mesh(o, new THREE.MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 2, roughness: .5, metalness: .4 })); m.castShadow = m.receiveShadow = true; k.extra.push(m);
}
// smooth skin down to the hips, then rows of scales that shrink with the tail
function tailSkin(g, w, h, run) {
  g.fillStyle = BRONZE; g.fillRect(0, 0, w, h); const from = 1.02 / run * h, N = 16, d = w / N;
  for (let y = h + d, i = 0; y > from; y -= d * .42, i++) for (let j = -1; j <= N; j++) { const x = (j + (i % 2) / 2 + .5) * d, a = Math.min(1, (y - from) / 90); g.globalAlpha = a; const f = g.createRadialGradient(x, y - d * .3, d * .1, x, y - d * .1, d * .62); f.addColorStop(0, '#5d6c60'); f.addColorStop(.75, '#7c8d7d'); f.addColorStop(1, '#2f3a33'); g.fillStyle = f; g.beginPath(); g.ellipse(x, y - d * .1, d * .54, d * .6, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}

export function* syrena(world) {
  const Y = level(world), low = lowest(world) - Y - .5, k = new Kit(AT[0], Y, AT[1], TURN * 180 / Math.PI), sand = '#cbb994', edge = '#b9ae98', [A, B] = BASIN;
  // the basin
  const outer = rect(-A, -B, A, B), inner = rect(-A + RIM, -B + RIM, A - RIM, B - RIM); k.walls('stone', edge, outer, low, EDGE); k.cap('stone', '#c6bca6', outer, EDGE, 1, [inner]);
  for (const [a, b, to] of [[inner[0], inner[1], [0, 0, 1]], [inner[1], inner[2], [-1, 0, 0]], [inner[2], inner[3], [0, 0, -1]], [inner[3], inner[0], [1, 0, 0]]]) k.face('stone', '#8f8876', [[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], EDGE, b[1]], [a[0], EDGE, a[1]]], to);
  k.cap('glass', '#39565c', inner, WATER);
  for (const [u, l, w, a, b] of BLOCKS) { const r = rect(u - l / 2, -w / 2, u + l / 2, w / 2), t = rect(u - l / 2 + .05, -w / 2 + .05, u + l / 2 - .05, w / 2 - .05); k.walls('stone', sand, r, a, b - .05); k.hip('stone', '#d6c6a4', r, b - .05, b, 1 - .1 / w); k.cap('stone', '#d6c6a4', t, b); }

  yield;
  // from the neck down to the bent tail, which folds back under her as if she knelt
  body(k, [[.03, 2.12, 0, .07, .075], [.02, 2.04, 0, .078, .08], [.005, 1.985, 0, .115, .095], [-.01, 1.94, 0, .2, .11], [-.02, 1.875, 0, .285, .135], [0, 1.73, 0, .29, .185], [0, 1.52, 0, .225, .16], [-.02, 1.34, 0, .19, .135], [-.02, 1.16, 0, .235, .165], [.02, .95, 0, .29, .215], [.2, .66, 0, .28, .22], [.44, .4, 0, .25, .2], [.42, .21, 0, .235, .19], [.12, .17, 0, .235, .175], [-.25, .17, 0, .215, .17], [-.65, .17, .03, .18, .155], [-1, .2, .08, .14, .13], [-1.28, .36, .1, .105, .1], [-1.44, .64, .08, .07, .07], [-1.5, .84, .06, .06, .045]], BRONZE, { n: 28, step: 5, skin: tailSkin });
  for (const e of [-1, 1]) body(k, [[-1.47, .74, .06, .05, .035], [-1.54, .92, .06 + e * .09, .15, .03], [-1.66, 1.08, .06 + e * .26, .21, .022], [-1.8, 1.2, .06 + e * .44, .14, .014], [-1.9, 1.26, .06 + e * .6, .005, .004]], (i, j) => j % 2 ? DARK : '#7c8d7d', { n: 16, side: [-.6, .8, 0] }); // the fin
  body(k, [[-.02, .98, .29, .02, .02], [-.1, .84, .38, .11, .02], [-.2, .72, .43, .005, .004]], '#7c8d7d', { n: 8, side: [1, 0, 0] }); body(k, [[-.02, .98, -.29, .02, .02], [-.1, .84, -.38, .11, .02], [-.2, .72, -.43, .005, .004]], '#7c8d7d', { n: 8, side: [1, 0, 0] });

  // head: face to the north, hair drawn back into a knot at the nape
  body(k, [[.055, 2.09, 0, .02, .02], [.06, 2.12, 0, .07, .08], [.045, 2.2, 0, .1, .118], [.035, 2.29, 0, .11, .128], [.02, 2.38, 0, .1, .118], [0, 2.44, 0, .06, .07], [0, 2.455, 0, .004, .004]], BRONZE, { n: 18 });
  const ball = (u, y, v, a, b, c, col = BRONZE, n = 12) => k.ball('bronze', col, u * SIZE + FOOT[0], y * SIZE + FOOT[1], v * SIZE, a * SIZE, b * SIZE, c * SIZE, n);
  ball(-.025, 2.335, 0, .14, .15, .132, HAIR, 18); ball(-.125, 2.17, 0, .085, .08, .095, HAIR); ball(.168, 2.235, 0, .02, .035, .016); for (const e of [-1, 1]) ball(.146, 2.275, e * .042, .012, .01, .02, '#333e36', 8); ball(.158, 2.17, 0, .01, .01, .03, HAIR, 8);

  yield;
  // right arm with the sword held high
  body(k, [[-.02, 1.84, .2, .08, .08], [-.01, 1.87, .29, .092, .09], [.03, 2.02, .43, .075, .075], [.08, 2.18, .53, .062, .062], [.12, 2.38, .5, .058, .055], [.14, 2.56, .45, .036, .036], [.15, 2.62, .44, .04, .045], [.155, 2.68, .435, .02, .02]], BRONZE, { n: 14, side: [1, 0, 0] });
  const bar = (col, a, b, r0, r1, n = 8) => k.bar('bronze', col, ...[a, b].map(p => [p[0] * SIZE + FOOT[0], p[1] * SIZE + FOOT[1], p[2] * SIZE]), r0, r1, n), steel = '#8b988a';
  ball(.115, 2.5, .455, .034, .034, .034, steel); bar(steel, [.12, 2.52, .454], [.165, 2.72, .43], .022, .022); bar(steel, [.05, 2.735, .44], [.29, 2.705, .418], .024, .024);
  body(k, [[.165, 2.72, .43, .042, .014], [.2, 2.9, .41, .04, .013], [.26, 3.2, .375, .034, .011], [.29, 3.35, .357, .003, .003]], steel, { n: 8, side: [1, 0, 0] });

  yield;
  // left arm behind the shield
  body(k, [[-.02, 1.84, -.2, .08, .08], [-.01, 1.86, -.29, .092, .09], [.05, 1.7, -.42, .076, .076], [.12, 1.52, -.5, .064, .064], [.28, 1.5, -.5, .058, .056], [.42, 1.54, -.46, .038, .038], [.48, 1.56, -.44, .04, .045], [.52, 1.57, -.43, .02, .02]], BRONZE, { n: 14, side: [0, 1, 0] });
  const R = .47 * SIZE, cap = new THREE.SphereGeometry(R * 2.2, 40, 10, 0, Math.PI * 2, 0, Math.asin(1 / 2.2)), p = cap.attributes.position, uv = cap.attributes.uv, drop = R * 2.2 * Math.cos(Math.asin(1 / 2.2)); cap.translate(0, -drop, 0); for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / R / 2, .5 - p.getZ(i) / R / 2); cap.rotateX(Math.PI / 2);
  const at = [.5 * SIZE + FOOT[0], 1.5 * SIZE + FOOT[1], -.47 * SIZE], n = [.82, 0, -.572], shield = new THREE.Mesh(cap, new THREE.MeshStandardMaterial({ map: picture(512, 512, emblem), roughness: .5, metalness: .4 })); shield.position.set(...at); shield.rotation.y = Math.atan2(n[0], n[2]); shield.castShadow = shield.receiveShadow = true; k.extra.push(shield);
  const back = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshStandardMaterial({ color: '#56655a', roughness: .5, metalness: .4 })); back.position.set(...at); back.rotation.y = shield.rotation.y + Math.PI; k.extra.push(back);

  k.build(world.group); world.props.push([k.group, FAR, ...AT]); return k;
}

// the shield: a crowned eagle with WARSZAWA round it
function emblem(g, w) {
  const c = w / 2; g.fillStyle = DARK; g.fillRect(0, 0, w, w); g.translate(c, c);
  const both = f => { for (const [d, col] of [[3, '#333e36'], [0, '#98a897']]) { g.save(); g.translate(d, d); g.fillStyle = g.strokeStyle = col; f(); g.restore(); } };
  both(() => { g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 243, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 172, 0, 7); g.stroke(); });
  both(() => { g.font = 'bold 50px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'WARSZAWA'].forEach((l, i) => { g.save(); g.rotate((i - 3.5) * .33); g.fillText(l, 0, -207); g.restore(); }); });
  both(() => {
    for (const e of [-1, 1]) { g.save(); g.scale(e, 1); g.beginPath(); g.moveTo(14, -52); g.quadraticCurveTo(60, -120, 118, -104); g.quadraticCurveTo(146, -40, 118, 44); g.lineTo(104, 8); g.lineTo(94, 58); g.lineTo(80, 14); g.lineTo(68, 58); g.lineTo(56, 12); g.lineTo(34, 34); g.fill(); g.beginPath(); g.moveTo(16, 60); g.lineTo(58, 104); g.lineTo(40, 110); g.lineTo(8, 78); g.fill(); g.restore(); }
    g.beginPath(); g.ellipse(0, 6, 34, 66, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-14, 60); g.lineTo(-34, 138); g.lineTo(0, 150); g.lineTo(34, 138); g.lineTo(14, 60); g.fill(); g.beginPath(); g.arc(-2, -78, 21, 0, 7); g.fill(); g.beginPath(); g.moveTo(-18, -88); g.lineTo(-44, -72); g.lineTo(-16, -68); g.fill();
    g.beginPath(); g.moveTo(-22, -104); g.lineTo(-28, -134); g.lineTo(-12, -120); g.lineTo(0, -142); g.lineTo(12, -120); g.lineTo(28, -134); g.lineTo(22, -104); g.fill();
  });
}
