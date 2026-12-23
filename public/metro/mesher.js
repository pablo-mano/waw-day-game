// Turns the plan of a station into meshes: flat faces are collected by material, so that a whole level is a handful of meshes.
import * as THREE from '../lib/three.module.min.js';
import { advert, bober } from '../ads.js';
import { picture } from '../landmarks/kit.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const A = V(0, 0, 0), B = V(0, 0, 0), N = V(0, 0, 0), M = V(0, 0, 0);

export class Mesher {
  constructor() { this.b = {}; }
  // a flat convex face, turned towards the point eye, or away from it. uv(p): its own place in the picture, else metres
  face(pts, mat, eye, away = false, uv = null) {
    if (pts.length < 3) return; N.set(0, 0, 0); M.set(0, 0, 0); for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; N.x += (p.y - q.y) * (p.z + q.z); N.y += (p.z - q.z) * (p.x + q.x); N.z += (p.x - q.x) * (p.y + q.y); M.add(p); }
    if (N.lengthSq() < 1e-8) return; N.normalize(); M.divideScalar(pts.length); A.copy(eye).sub(M); if ((N.dot(A) < 0) !== away) { N.negate(); pts = [...pts].reverse(); }
    const o = this.b[mat] ??= { p: [], n: [], u: [] }, flat = Math.abs(N.y) > .75; if (!flat) B.set(-N.z, 0, N.x).normalize();
    const put = p => { o.p.push(p.x, p.y, p.z); o.n.push(N.x, N.y, N.z); const t = uv ? uv(p) : flat ? [p.x, p.z] : [p.x * B.x + p.z * B.z, p.y]; o.u.push(t[0], t[1]); };
    for (let i = 1; i + 1 < pts.length; i++) { put(pts[0]); put(pts[i]); put(pts[i + 1]); }
  }
  // eight corners: four below, then the four above them, both the same way round
  hull(c, mat, skip = '') {
    const m = c.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(8); if (!skip.includes('b')) this.face(c.slice(0, 4), mat, m, true); if (!skip.includes('t')) this.face(c.slice(4), mat, m, true);
    for (let i = 0; i < 4; i++) if (!skip.includes(i)) { const j = (i + 1) % 4; this.face([c[i], c[j], c[j + 4], c[i + 4]], mat, m, true); }
  }
  box(x0, y0, z0, x1, y1, z1, mat, skip) { const r = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; this.hull([...r.map(([x, z]) => V(x, y0, z)), ...r.map(([x, z]) => V(x, y1, z))], mat, skip); }
  build(group, mats, { cast = [], receive = true } = {}) {
    for (const [k, o] of Object.entries(this.b)) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.u, 2));
      const m = new THREE.Mesh(g, mats[k]); if (!mats[k]) throw new Error('no material ' + k); m.castShadow = cast === true || cast.includes(k); m.receiveShadow = receive; m.name = k; group.add(m);
    }
    this.b = {}; return group;
  }
}
// what is left of a convex face on the side where f(point) >= 0
export function cut(pts, f) {
  const out = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], a = f(p), b = f(q); if (a >= 0) out.push(p); if ((a >= 0) !== (b >= 0)) out.push(p.clone().lerp(q, a / (a - b))); } return out;
}

// ---------- materials ----------
const rand = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
// size: how many metres the picture covers
function tex(px, py, size, draw) { const t = picture(px, py, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / size[0], 1 / size[1]); return t; }
const speck = (c, w, h, n, cols, r = 1.3) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; const s = .5 + rand(i, 3) * r; c.fillRect(rand(i) * w, rand(i, 1) * h, s, s); } };
const slabs = (base, spread, joint, cols, nx, ny) => (c, w, h) => { const a = w / nx, b = h / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { c.fillStyle = `hsl(${base[0]},${base[1]}%,${base[2] + (rand(i, j) - .5) * spread}%)`; c.fillRect(i * a, j * b, a, b); } speck(c, w, h, 5200, cols); c.strokeStyle = joint; c.lineWidth = 1.6; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) c.strokeRect(i * a, j * b, a, b); };

export function materials(env) {
  const std = (color, roughness, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, envMap: env, envMapIntensity: 1, ...more }), lamp = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), fog: false });
  return {
    granite: std('#fff', .34, { map: tex(512, 512, [2.4, 2.4], slabs([40, 4, 63], 5, '#0003', ['#fff5', '#0003', '#7a6a5a40', '#0002'], 4, 4)) }),
    grey: std('#fff', .4, { map: tex(512, 512, [2.4, 2.4], slabs([210, 4, 47], 6, '#0004', ['#fff3', '#0004', '#fff2'], 6, 6)) }),
    basalt: std('#fff', .26, { map: tex(512, 512, [3.6, 2.4], slabs([220, 6, 13], 3, '#0008', ['#ffffff1c', '#0005', '#ffffff12'], 3, 2)) }),
    cream: std('#fff', .38, { map: tex(512, 512, [2.4, 2.4], slabs([42, 16, 76], 4, '#5a4f3c55', ['#ffffff30', '#6b5a4018'], 2, 4)) }),
    concrete: std('#bdbab3', .82), pale: std('#dcdad4', .7), white: std('#eceae5', .5), dark: std('#1c1e22', .8), black: std('#0c0d0f', .95), navy: std('#1b2a56', .6), violet: std('#5d3a86', .55), rubber: std('#131416', .55), ballast: std('#4b4640', 1),
    steel: std('#a9adb0', .3, { metalness: .85 }), comb: std('#8e9296', .42, { metalness: .7 }), rail: std('#8b8580', .35, { metalness: .9 }), yellow: std('#f3c300', .35), red: std('#c9242b', .4), stripe: std('#f2f0e8', .6), wood: std('#a9825a', .6),
    tactile: std('#e9e2cd', .7, { map: tex(128, 128, [.4, .4], (c, w) => { c.fillStyle = '#e7dfc6'; c.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = '#b9b09a'; c.beginPath(); c.arc(16 + i * 32, 18 + j * 32, 9, 0, 7); c.fill(); c.fillStyle = '#fbf6e4'; c.beginPath(); c.arc(16 + i * 32, 15 + j * 32, 8, 0, 7); c.fill(); } }) }),
    milk: std('#e8ecec', .3, { emissive: '#cfe0e2', emissiveIntensity: .28, map: tex(256, 64, [2, 2], (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#9fb0b3'; c.fillRect(0, 0, 3, h); c.fillRect(w / 2, 0, 3, h); }) }),
    box: std('#fff', .25, { emissive: '#fff4d6', emissiveIntensity: .62, map: tex(256, 64, [.95, 2], (c, w, h) => { c.fillStyle = '#f4f1e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#8d8a80'; c.fillRect(0, 0, 4, h); }) }),
    panel: std('#fff', .5, { emissive: '#d9d4c8', emissiveIntensity: .12, map: tex(256, 256, [1.2, 1.2], (c, w) => { c.fillStyle = '#d5d6d5'; c.fillRect(0, 0, w, w); c.strokeStyle = '#8d9192'; c.lineWidth = 5; c.strokeRect(0, 0, w, w); }) }),
    slats: std('#fff', .55, { map: tex(128, 128, [.6, .6], (c, w) => { for (let i = 0; i < 4; i++) { c.fillStyle = '#26376b'; c.fillRect(0, i * 32, w, 26); c.fillStyle = '#0c1228'; c.fillRect(0, i * 32 + 26, w, 6); } }) }),
    step: std('#fff', .45, { metalness: .5, map: tex(64, 64, [.12, .12], (c, w) => { c.fillStyle = '#7e8387'; c.fillRect(0, 0, w, w); c.fillStyle = '#3a3e42'; for (let i = 0; i < 4; i++) c.fillRect(i * 16, 0, 7, w); }) }),
    glass: std('#cfe3e6', .05, { transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false }),
    lamp: lamp('#fff8ea', 1.25), glow: lamp('#fff3d8', .95), tail: lamp('#e02020', 1),
  };
}
// soft light from lamps in the ceiling, for everything under the ground
export function light(renderer) {
  const s = new THREE.Scene(), b = (w, h, d, x, y, z, col, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
  b(20, .1, 40, 0, -1.7, 0, '#8f8c86', .42); b(20, .1, 40, 0, 3, 0, '#dcdcd8', .5); b(.1, 5, 40, -10, .6, 0, '#cfc9b4', .5); b(.1, 5, 40, 10, .6, 0, '#cfc9b4', .5); b(20, 5, .1, 0, .6, -20, '#c5c5c5', .5); b(20, 5, .1, 0, .6, 20, '#c5c5c5', .5);
  for (const x of [-4, 0, 4]) for (let z = -18; z <= 18; z += 4) b(.8, .06, 2.4, x, 2.8, z, '#fff6e6', 7);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}

// ---------- pictures on the walls ----------
const font = (c, w, s, it = '') => c.font = `${it}${w} ${s}px Barlow, sans-serif`;
// the wall behind the tracks: the name of the station in big slanted letters on the colour of the station
export const nameWall = (name, bg, ink, style) => picture(4096, 512, (c, w, h) => {
  if (style === 'm1') { c.fillStyle = '#d9d7d0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 28; i++) { c.fillStyle = `rgba(0,0,0,${.02 + rand(i) * .04})`; c.fillRect(i * w / 28, 0, w / 28 - 3, h); c.fillStyle = '#00000030'; c.fillRect(i * w / 28 - 3, 0, 3, h); } c.fillStyle = bg || '#1b2a56'; c.fillRect(0, 170, w, 150); font(c, 600, 112); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'center'; for (const x of [.25, .75]) c.fillText(name, w * x, 250); return; }
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.save(); c.transform(1, 0, -.22, 1, 90, 0); const cols = ['#d5232a', '#fff', ink, '#d5232a', '#fff'];
  for (let i = 0; i < 9; i++) { c.fillStyle = cols[i % 5]; const x = 60 + i * 470 + rand(i) * 120, W = 50 + rand(i, 2) * 190; c.fillRect(x, i % 2 ? 0 : h * .52, W, h * (.32 + rand(i, 4) * .16)); }
  font(c, 700, 430, 'italic '); c.textBaseline = 'alphabetic'; const W = c.measureText(name).width, k = (w - 560) / W; c.translate(200, 408); c.scale(Math.min(1.5, k), 1); c.fillStyle = '#d5232a'; c.fillText(name, 26, 22); c.fillStyle = '#fff'; c.fillText(name, 10, 9); c.fillStyle = ink; c.fillText(name, 0, 0); c.restore();
  c.strokeStyle = '#00000022'; c.lineWidth = 3; for (let i = 0; i < 18; i++) c.strokeRect(i * w / 18, 0, w / 18, h);
});
export const LINE = { M1: '#1d5fb8', M2: '#d42027' };
// a hanging sign: parts are 'M1', 'M2', 'exit' for the badges, '<' or '>' for arrows, or words
export const sign = parts => picture(1024, 128, (c, w, h) => {
  c.fillStyle = '#17191d'; c.fillRect(0, 0, w, h); c.textBaseline = 'middle'; let x = 24;
  for (const p of parts) {
    if (LINE[p]) { c.fillStyle = LINE[p]; c.fillRect(x, 18, 118, 92); font(c, 700, 70); c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(p, x + 59, 68); x += 142; }
    else if (p === 'exit') { c.fillStyle = '#1f8a46'; c.fillRect(x, 18, 92, 92); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 46, 30); c.lineTo(x + 76, 64); c.lineTo(x + 57, 64); c.lineTo(x + 57, 98); c.lineTo(x + 35, 98); c.lineTo(x + 35, 64); c.lineTo(x + 16, 64); c.closePath(); c.fill(); x += 116; }
    else if (p === '<' || p === '>') { const d = p === '<' ? -1 : 1, X = x + 40; c.strokeStyle = '#fff'; c.lineWidth = 13; c.beginPath(); c.moveTo(X - d * 34, 64); c.lineTo(X + d * 30, 64); c.moveTo(X + d * 2, 34); c.lineTo(X + d * 32, 64); c.lineTo(X + d * 2, 94); c.stroke(); x += 98; }
    else { font(c, 600, 62); c.fillStyle = '#fff'; c.textAlign = 'left'; c.fillText(p, x, 67, w - x - 20); x += Math.min(w, c.measureText(p).width) + 34; }
  }
});
export const badge = () => picture(256, 256, (c, w) => { c.fillStyle = '#d42027'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffd21f'; font(c, 700, 210); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', w / 2, w / 2 + 12); });
// posters side by side: the map of the metro, the clockmaker, the ride app, the river and the advertised event
export const POSTERS = 5, ADVERT = 4;
export const posters = (lines, names) => picture(512 * POSTERS, 720, (c, w, h) => {
  const W = w / POSTERS, at = i => { c.save(); c.beginPath(); c.rect(i * W + 6, 6, W - 12, h - 12); c.clip(); c.translate(i * W, 0); }; c.fillStyle = '#c9ccce'; c.fillRect(0, 0, w, h);
  at(0); c.fillStyle = '#f8f6ef'; c.fillRect(0, 0, W, h); c.fillStyle = '#1d2830'; font(c, 700, 44); c.fillText('Schemat metra', 34, 66); lines.forEach((l, i) => { const x = 60 + i * 235, n = l.stops.length, d = Math.min(62, 560 / n); c.strokeStyle = l.col; c.lineWidth = 12; c.beginPath(); c.moveTo(x, 130); c.lineTo(x, 130 + (n - 1) * d); c.stroke(); l.stops.forEach((s, j) => { c.fillStyle = '#fff'; c.strokeStyle = '#1d2830'; c.lineWidth = 4; c.beginPath(); c.arc(x, 130 + j * d, 9, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1d2830'; font(c, 500, 23); c.fillText(names[s], x + 22, 138 + j * d, 190); }); }); c.restore();
  at(1); c.fillStyle = '#1f3b30'; c.fillRect(0, 0, W, h); c.fillStyle = '#c79a4b'; c.beginPath(); c.arc(W / 2, 400, 194, 0, 7); c.fill(); c.fillStyle = '#fbf5e2'; c.beginPath(); c.arc(W / 2, 400, 178, 0, 7); c.fill(); c.strokeStyle = '#1d2830'; c.lineCap = 'round'; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; c.lineWidth = i ? 9 : 18; c.beginPath(); c.moveTo(W / 2 + Math.sin(a) * 158, 400 - Math.cos(a) * 158); c.lineTo(W / 2 + Math.sin(a) * 132, 400 - Math.cos(a) * 132); c.stroke(); } for (const [a, l, q] of [[.42, 78, 17], [2.4, 122, 11]]) { c.lineWidth = q; c.beginPath(); c.moveTo(W / 2, 400); c.lineTo(W / 2 + Math.sin(a) * l, 400 - Math.cos(a) * l); c.stroke(); } c.fillStyle = '#ffd98a'; font(c, 700, 74, 'italic '); c.textAlign = 'center'; c.fillText('Zegarmistrz', W / 2, 130, W - 60); c.fillStyle = '#fff'; font(c, 500, 40); c.fillText('Powiśle. Naprawia cierpliwie.', W / 2, 670, W - 60); c.restore();
  at(2); bober(c, W, h); c.restore();
  at(3); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f2b35c'); g.addColorStop(.6, '#e27f52'); g.addColorStop(.61, '#35608a'); g.addColorStop(1, '#1c3857'); c.fillStyle = g; c.fillRect(0, 0, W, h); c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 440); c.lineTo(W, 440); c.moveTo(300, 440); c.lineTo(330, 170); c.lineTo(360, 440); for (let i = 0; i < 7; i++) { c.moveTo(330, 190 + i * 12); c.lineTo(330 - 45 * (i + 1), 440); c.moveTo(330, 190 + i * 12); c.lineTo(330 + 26 * (i + 1), 440); } c.stroke(); c.fillStyle = '#fff'; font(c, 700, 62, 'italic '); c.textAlign = 'left'; c.fillText('Wisła jest blisko', 34, 90, W - 60); c.restore();
  at(ADVERT); advert(c, W, h); c.restore();
});
