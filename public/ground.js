// What the ground is made of. Six pictures of 2 by 2 metres, drawn once at the start and laid over the painted ground of world.js,
// which decides by the painted colour which of them lies where. Red: lighter or darker than the paint, green and blue: the slope of the
// surface, alpha: how high the spot is, so that joints are dark and hold the water.
import * as THREE from './lib/three.module.min.js';

export const ASPHALT = 0, SLABS = 1, SETTS = 2, GRASS = 3, GRAVEL = 4, PAVERS = 5;
const N = 512, M = N - 1;
let seed = 7; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };

// noise that repeats after the whole picture; n: how many humps lie across it
function noise(n) {
  const g = Float32Array.from({ length: n * n }, rnd), f = new Float32Array(N * N), e = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = x * n / N, b = y * n / N, i = a | 0, j = b | 0, u = e(a - i), v = e(b - j), i1 = (i + 1) % n, j1 = (j + 1) % n;
    f[y * N + x] = (g[j * n + i] * (1 - u) + g[j * n + i1] * u) * (1 - v) + (g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u) * v;
  }
  return f;
}
// stones strewn or laid around the middles of n by n squares; loose: how far from the middle. Gives for every spot the distance to the joint and the number of its stone
function stones(nx, ny, loose, brick) {
  const cx = [], cy = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { cx.push(i + .5 + (brick && j % 2 ? .5 : 0) + (rnd() - .5) * loose); cy.push(j + .5 + (rnd() - .5) * loose); }
  const edge = new Float32Array(N * N), id = new Uint16Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = x * nx / N, b = y * ny / N, i0 = Math.floor(a), j0 = Math.floor(b); let d1 = 9, d2 = 9, k = 0;
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 2; i <= i0 + 1; i++) {
      const wi = (i + nx) % nx, wj = (j + ny) % ny, q = wj * nx + wi, dx = Math.abs(a - (cx[q] + i - wi)), dy = Math.abs(b - (cy[q] + j - wj)), d = (dx ** 3 + dy ** 3) ** (1 / 3); // between round and square
      if (d < d1) { d2 = d1; d1 = d; k = q; } else if (d < d2) d2 = d;
    }
    edge[y * N + x] = d2 - d1; id[y * N + x] = k;
  }
  return { edge, id };
}
const step = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

export function surfaces() {
  const out = new Uint8Array(N * N * 4 * 6), n8 = noise(8), n16 = noise(16), n32 = noise(32), n64 = noise(64), n128 = noise(128), n256 = noise(256), P = N * N;
  // tone: 1 is the painted colour; high: height in the picture; bump: how steep it looks
  const put = (layer, tone, high, bump) => {
    let sum = 0; for (let i = 0; i < P; i++) sum += tone[i]; const k = P / sum;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, o = (layer * P + i) * 4; out[o] = Math.min(255, tone[i] * k * 128);
      out[o + 1] = 128 + Math.max(-127, Math.min(127, (high[y * N + (x - 1 & M)] - high[y * N + (x + 1 & M)]) * bump * 127)); out[o + 2] = 128 + Math.max(-127, Math.min(127, (high[(y - 1 & M) * N + x] - high[(y + 1 & M) * N + x]) * bump * 127)); out[o + 3] = Math.max(0, Math.min(255, high[i] * 255));
    }
  };
  const tone = new Float32Array(P), high = new Float32Array(P);
  { const s = stones(110, 110, .9); for (let i = 0; i < P; i++) { const grit = (s.id[i] * 7919 % 101) / 101, e = step(.0, .5, s.edge[i]); high[i] = .35 + .35 * e * (.5 + grit * .5) + .2 * n64[i]; tone[i] = .7 + .42 * e * (.35 + grit * grit * 1.1) + .2 * (n16[i] - .5) + .22 * (n128[i] - .5); } put(ASPHALT, tone, high, .9); }
  { const tint = Array.from({ length: 16 }, () => .93 + rnd() * .14); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, q = 128, fx = x % q, fy = y % q, rough = (n64[i] - .5) * 1.6, d = Math.min(fx, q - fx, fy, q - fy) + rough, e = step(.6, 3.4, d); high[i] = .15 + .6 * e + .1 * n128[i] + .08 * n256[i];
    tone[i] = (.62 + .38 * e) * tint[(y / q | 0) * 4 + (x / q | 0)] * (.9 + .12 * n8[i] + .1 * n32[i] + .2 * (n256[i] - .5) - .16 * step(.72, .9, n128[i])); } put(SLABS, tone, high, .8); }
  { const s = stones(20, 22, .42, true), t = Array.from({ length: 440 }, () => .74 + rnd() * .5); for (let i = 0; i < P; i++) { const e = step(.05, .42, s.edge[i]); high[i] = .08 + .72 * Math.sqrt(e) + .14 * n64[i]; tone[i] = (.52 + .48 * step(.05, .24, s.edge[i])) * (.35 + .65 * t[s.id[i]]) * (.86 + .28 * n64[i]); } put(SETTS, tone, high, 1.6); }
  { const s = stones(56, 56, .95), t = Array.from({ length: 3136 }, () => .7 + rnd() * .6); for (let i = 0; i < P; i++) { const e = step(0, .5, s.edge[i]); high[i] = .2 + .6 * e * t[s.id[i]] * .8; tone[i] = (.66 + .34 * e) * t[s.id[i]] ** .6 * (.8 + .4 * n16[i]); } put(GRAVEL, tone, high, 1.1); }
  { const w = 51.2, h = 25.6; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // concrete blocks of 20 by 10 cm
    const i = y * N + x, row = Math.floor(y / h), a = (x + (row % 2 ? w / 2 : 0)) % N, c = Math.floor(a / w), fx = a - c * w, fy = y - row * h, d = Math.min(fx, w - fx, fy, h - fy) + (n128[i] - .5) * .8, e = step(.3, 2.4, d), k = (row * 37 + c * 101) * 7919 % 97 / 97;
    high[i] = .15 + .6 * e + .12 * n256[i]; tone[i] = (.66 + .34 * e) * (.88 + .2 * k) * (.86 + .16 * n16[i] + .24 * (n256[i] - .5)); } put(PAVERS, tone, high, .8); }
  { // blades of grass, drawn one over another from the dark ones below to the light ones on top
    const c = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#3c3c3c'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
    for (let i = 0; i < 9000; i++) {
      const x = rnd() * N, y = rnd() * N, a = rnd() * 6.283, l = 7 + rnd() * 15, v = 45 + 130 * i / 9000 + rnd() * 60 | 0, dx = Math.cos(a) * l, dy = Math.sin(a) * l, b = (rnd() - .5) * 7; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1 + rnd() * 1.7;
      for (const ox of x < 24 ? [0, N] : x > N - 24 ? [0, -N] : [0]) for (const oy of y < 24 ? [0, N] : y > N - 24 ? [0, -N] : [0]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + dx / 2 + b, y + oy + dy / 2 - b, x + ox + dx, y + oy + dy); g.stroke(); }
    }
    const d = g.getImageData(0, 0, N, N).data; for (let i = 0; i < P; i++) { const v = d[i * 4] / 255; high[i] = v; tone[i] = (.35 + 1.15 * v) * (.84 + .32 * n8[i]); } put(GRASS, tone, high, .8); c.width = c.height = 0; }
  const t = new THREE.DataArrayTexture(out, N, N, 6); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  t.onUpdate = () => { t.onUpdate = null; t.image.data = null; }; // the graphics card has it now
  return { value: t };
}

// for the shader: which surface lies under a colour of the paint (linear), old: 1 in the Old Town
export const PICK = `
float surface(vec3 c,float old){
  if(c.g>c.r*.98+.02) return ${GRASS}.;
  if(c.r-c.g>.12) return ${ASPHALT}.;
  if(old>.5) return ${SETTS}.;
  if(c.r<.27||c.r>.6) return ${ASPHALT}.;
  if(c.r-c.b>.145) return ${GRAVEL}.;
  return c.r<.46?${PAVERS}.:${SLABS}.;
}`;
