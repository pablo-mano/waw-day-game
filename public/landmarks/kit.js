// Building blocks for the hand-made landmarks: walls with real window openings, cornices, columns, roofs.
// A Kit works in its own frame (u, y, v), where y = 0 is the ground, and becomes one mesh for each material.
import * as THREE from '../lib/three.module.min.js';
import { NIGHT, lamplit } from '../light.js';
import { light, small } from '../stream.js';

export const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const NOISE = `
float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;

// weathering for stone and plaster; blocks > 0 also draws the joints between stone blocks of that height
function weathered(blocks, roughness = .88, glow = 0) { // glow: for rooms and tunnels, where lamps light what the sun does not reach
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness });
  m.onBeforeCompile = s => {
    lamplit(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;varying vec3 vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;vLn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLp;varying vec3 vLn;${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 p=abs(vLn.y)>.7?vLp.xz:vec2(dot(vLp.xz,vec2(-vLn.z,vLn.x)),vLp.y);
        float n=vn(p*vec2(.5,.13))*.5+vn(p*vec2(2.3,1.1))*.3+vn(p*9.)*.2; diffuseColor.rgb*=.84+.3*n;
        ${blocks ? `if(abs(vLn.y)<.4){ vec2 q=p/vec2(${(blocks * 2.1).toFixed(2)},${blocks.toFixed(2)}); q.x+=.5*mod(floor(q.y),2.); vec2 w=fwidth(q),e=abs(fract(q)-.5);
          float l=max(smoothstep(.5-.012-w.x,.5,e.x),smoothstep(.5-.025-w.y,.5,e.y))*(1.-smoothstep(.12,.45,w.y));
          diffuseColor.rgb*=(1.-.2*l)*(1.+(hh(floor(q))-.5)*.13*(1.-smoothstep(.2,.7,w.y))); }` : ''} }`); if (glow) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.93,.8)*${glow.toFixed(2)};`);
    else s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.55)*lampsOn*(.10+.42*exp(-max(vLp.y,0.)/28.))*(1.-.75*abs(vLn.y));`); // in the evening floodlights shine on the landmarks from below
  };
  m.customProgramCacheKey = () => 'landmark' + blocks + '/' + glow; return m;
}
function tiled() { // clay roof tiles
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85 });
  m.onBeforeCompile = s => {
    lamplit(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLp;varying vec3 vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;vLn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vLp;varying vec3 vLn;${NOISE}`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 h=normalize(vLn.xz+1e-4); vec2 q=vec2(dot(vLp.xz,vec2(-h.y,h.x))/.24,vLp.y/.26); vec2 w=fwidth(q); float k=1.-smoothstep(.25,.8,max(w.x,w.y));
        diffuseColor.rgb*=.8+.3*vn(vLp.xz*.7)+.16*(hh(floor(q))-.5)*k; diffuseColor.rgb*=1.-k*(.34*smoothstep(.3,0.,fract(q.y))+.2*smoothstep(.3,.5,abs(fract(q.x)-.5))); }`);
  };
  m.customProgramCacheKey = () => 'landmarkTile'; return m;
}
// window glass: what it reflects is worked out from the same sky colours as the game's sky
function mirror() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .12, metalness: .1 });
  m.onBeforeCompile = s => {
    lamplit(s); s.uniforms.night = NIGHT; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float night;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 V=normalize(vViewPosition), W=inverseTransformDirection(reflect(-V,normal),viewMatrix); float f=.16+.84*pow(1.-clamp(dot(normal,V),0.,1.),4.), y=W.y;
        vec3 sky=mix(vec3(.80,.66,.48),vec3(.36,.52,.70),smoothstep(0.,.42,y)); sky=mix(vec3(.20,.17,.14),sky,smoothstep(-.06,.05,y)); totalEmissiveRadiance+=sky*f*(.55+1.1*diffuseColor.b)*(1.-.94*night)+vec3(1.,.66,.32)*night*.5*step(.08,diffuseColor.r); }`);
  };
  m.customProgramCacheKey = () => 'landmarkGlass'; return m;
}
export const MAT = {
  stone: weathered(.95), plaster: weathered(0), brick: weathered(.16), tile: tiled(),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .45 }),
  bronze: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .4 }),
  glass: mirror(), indoor: weathered(0, .8, .3), tiles: weathered(.6, .6, .3), lamp: new THREE.MeshBasicMaterial({ vertexColors: true }),
  lit: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .2, emissive: '#ffc98c', emissiveIntensity: .1 }),
};

const C = new THREE.Color();
export const area = r => r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
// every ring runs the same way round, so that the outside of edge (du, dv) is always (dv, -du)
export const ccw = r => area(r) > 0 ? r : [...r].reverse();
export const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const circle = (r, n, u = 0, v = 0, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [u + Math.cos(a) * r, v + Math.sin(a) * r]; });
export function grow(r, d) { // moves every edge out by d
  r = ccw(r); const n = r.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = r[(i + n - 1) % n], b = r[i], c = r[(i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const n1 = [(b[1] - a[1]) / l1, -(b[0] - a[0]) / l1], n2 = [(c[1] - b[1]) / l2, -(c[0] - b[0]) / l2], k = d / Math.max(.35, 1 + n1[0] * n2[0] + n1[1] * n2[1]);
    out.push([b[0] + (n1[0] + n2[0]) * k, b[1] + (n1[1] + n2[1]) * k]);
  }
  return out;
}

export class Kit {
  constructor(x, y, z, deg = 0) { this.at = [x, y, z]; this.t = deg * Math.PI / 180; this.sets = {}; this.extra = []; }
  local(x, z) { const c = Math.cos(this.t), s = Math.sin(this.t); x -= this.at[0]; z -= this.at[2]; return [x * c + z * s, -x * s + z * c]; }
  ring(o) { const r = []; for (let i = 0; i < o.r.length; i += 2) r.push(this.local(o.r[i] / 10, o.r[i + 1] / 10)); return ccw(r); }
  // a flat convex face; `to` is any direction on its outer side
  face(mat, col, pts, to) {
    const s = this.sets[mat] ??= { p: [], n: [], c: [], i: [] }, [a, b, c] = pts;
    let e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n);
    if (l < 1e-7 && pts[3]) { f = [pts[3][0] - a[0], pts[3][1] - a[1], pts[3][2] - a[2]]; n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; l = Math.hypot(...n); }
    if (l < 1e-7) return; let k = 1 / l; const flip = to && n[0] * to[0] + n[1] * to[1] + n[2] * to[2] < 0; if (flip) k = -k;
    const v = s.p.length / 3; if (col !== this.lc) { C.set(col); this.lc = col; this.lv = [C.r, C.g, C.b]; }
    for (const q of pts) { s.p.push(q[0], q[1], q[2]); s.n.push(n[0] * k, n[1] * k, n[2] * k); s.c.push(this.lv[0], this.lv[1], this.lv[2]); }
    for (let i = 1; i + 1 < pts.length; i++) flip ? s.i.push(v, v + i + 1, v + i) : s.i.push(v, v + i, v + i + 1);
  }
  // box standing on y, turned by a
  box(mat, col, u, y, v, w, h, d, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), P = (i, j, k) => [u + i * w / 2 * c - k * d / 2 * s, y + j * h, v + i * w / 2 * s + k * d / 2 * c];
    for (const i of [-1, 1]) this.face(mat, col, [P(i, 0, -1), P(i, 0, 1), P(i, 1, 1), P(i, 1, -1)], [i * c, 0, i * s]);
    for (const k of [-1, 1]) this.face(mat, col, [P(-1, 0, k), P(1, 0, k), P(1, 1, k), P(-1, 1, k)], [-k * s, 0, k * c]);
    this.face(mat, col, [P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1)], [0, 1, 0]); this.face(mat, col, [P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1)], [0, -1, 0]);
  }
  // a turned shape: profile is [radius, y] from bottom to top; smooth sides when n is big
  lathe(mat, col, u, v, prof, n = 16, a0 = 0, smooth = n > 8) {
    const s = this.sets[mat] ??= { p: [], n: [], c: [], i: [] };
    for (let k = 0; k + 1 < prof.length; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; const l = Math.hypot(r1 - r0, y1 - y0); if (l < 1e-6) continue; const nr = (y1 - y0) / l, ny = (r0 - r1) / l;
      for (let i = 0; i < n; i++) {
        const a = a0 + i / n * Math.PI * 2, b = a0 + (i + 1) / n * Math.PI * 2, m = (a + b) / 2, P = (r, y, q) => [u + Math.cos(q) * r, y, v + Math.sin(q) * r];
        const before = s.p.length / 3; this.face(mat, col, [P(r0, y0, a), P(r1, y1, a), P(r1, y1, b), P(r0, y0, b)], [Math.cos(m) * nr, ny, Math.sin(m) * nr]);
        if (smooth && s.p.length / 3 > before) [a, a, b, b].forEach((q, j) => { const o = (before + j) * 3; s.n[o] = Math.cos(q) * nr; s.n[o + 1] = ny; s.n[o + 2] = Math.sin(q) * nr; });
      }
    }
  }
  // stretched ball, for statues and finials
  ball(mat, col, u, y, v, rx, ry, rz, n = 10) {
    const s = this.sets[mat] ??= { p: [], n: [], c: [], i: [] };
    for (let j = 0; j < n / 2; j++) for (let i = 0; i < n; i++) {
      const D = (a, b) => { const t = b / (n / 2) * Math.PI, f = a / n * Math.PI * 2; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; }, d = [D(i, j), D(i + 1, j), D(i + 1, j + 1), D(i, j + 1)];
      const before = s.p.length / 3, mid = [d[0][0] + d[2][0], d[0][1] + d[2][1], d[0][2] + d[2][2]]; this.face(mat, col, d.map(q => [u + q[0] * rx, y + q[1] * ry, v + q[2] * rz]), mid);
      if (s.p.length / 3 > before) d.forEach((q, k) => { const N = [q[0] / rx, q[1] / ry, q[2] / rz], l = Math.hypot(...N), o = (before + k) * 3; s.n[o] = N[0] / l; s.n[o + 1] = N[1] / l; s.n[o + 2] = N[2] / l; });
    }
  }
  // round bar between two points
  bar(mat, col, a, b, r0, r1 = r0, n = 6) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, w = d.map(q => q / l), h = Math.abs(w[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let x = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]]; const m = Math.hypot(...x); x = x.map(q => q / m); const y = [w[1] * x[2] - w[2] * x[1], w[2] * x[0] - w[0] * x[2], w[0] * x[1] - w[1] * x[0]];
    const P = (o, r, i) => { const c = Math.cos(i / n * Math.PI * 2) * r, s = Math.sin(i / n * Math.PI * 2) * r; return [0, 1, 2].map(k => o[k] + x[k] * c + y[k] * s); };
    for (let i = 0; i < n; i++) { const c = Math.cos((i + .5) / n * Math.PI * 2), s = Math.sin((i + .5) / n * Math.PI * 2); this.face(mat, col, [P(a, r0, i), P(a, r0, i + 1), P(b, r1, i + 1), P(b, r1, i)], [0, 1, 2].map(k => x[k] * c + y[k] * s)); }
  }
  // y can be a function of (u, v), for tops that follow the ground
  cap(mat, col, ring, y, up = 1, holes = []) {
    const V = r => r.map(p => new THREE.Vector2(p[0], p[1])), all = [ring, ...holes].flat(), Y = typeof y === 'function' ? y : () => y;
    for (const t of THREE.ShapeUtils.triangulateShape(V(ring), holes.map(V))) this.face(mat, col, t.map(i => [all[i][0], Y(all[i][0], all[i][1]), all[i][1]]), [0, up, 0]);
  }
  // a pitched roof between a and b with gable walls; w is half the width, y0 the eaves, y1 the ridge
  gable(mat, col, a, b, w, y0, y1, wall, wallCol, over = .5) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1], d[0]], drop = (y1 - y0) / w * over;
    for (const s of [-1, 1]) this.face(mat, col, [[a[0] + n[0] * s * (w + over), y0 - drop, a[1] + n[1] * s * (w + over)], [b[0] + n[0] * s * (w + over), y0 - drop, b[1] + n[1] * s * (w + over)], [b[0], y1, b[1]], [a[0], y1, a[1]]], [n[0] * s, 1, n[1] * s]);
    if (wall) for (const [p, e] of [[a, -1], [b, 1]]) this.face(wall, wallCol, [[p[0] - n[0] * w, y0, p[1] - n[1] * w], [p[0] + n[0] * w, y0, p[1] + n[1] * w], [p[0], y1, p[1]]], [d[0] * e, 0, d[1] * e]);
  }
  walls(mat, col, ring, y0, y1) { ring = ccw(ring); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; this.face(mat, col, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [b[1] - a[1], 0, a[0] - b[0]]); }); }
  prism(mat, col, ring, y0, y1, top = true) { this.walls(mat, col, ring, y0, y1); if (top) this.cap(mat, col, ring, y1); }
  // a moulding round the building: steps is a list of [how far out, from, to]
  cornice(mat, col, ring, steps) {
    ring = ccw(ring); const n = ring.length;
    for (const [d, y0, y1] of steps) {
      const g = grow(ring, d); this.walls(mat, col, g, y0, y1);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = ring[i], b = ring[j], c = g[j], e = g[i]; for (const [y, up] of [[y0, -1], [y1, 1]]) this.face(mat, col, [[a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [e[0], y, e[1]]], [0, up, 0]); }
    }
  }
  // roof rising from the ring to a point, or to a smaller copy of the ring
  hip(mat, col, ring, y0, y1, k = 0) {
    ring = ccw(ring); const n = ring.length, cu = ring.reduce((a, p) => a + p[0], 0) / n, cv = ring.reduce((a, p) => a + p[1], 0) / n, T = p => [cu + (p[0] - cu) * k, y1, cv + (p[1] - cv) * k];
    ring.forEach((a, i) => { const b = ring[(i + 1) % n]; this.face(mat, col, [[a[0], y0, a[1]], [b[0], y0, b[1]], T(b), T(a)], [b[1] - a[1], .5, a[0] - b[0]]); });
    if (k) this.cap(mat, col, ring.map(p => { const q = T(p); return [q[0], q[2]]; }), y1);
  }
  // ---- one stretch of wall: along(s, y, out) gives a point s metres along it and `out` metres in front
  side(a, b) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]];
    return { L, d, n, N: [n[0], 0, n[1]], p: (s, y, o = 0) => [a[0] + d[0] * s + n[0] * o, y, a[1] + d[1] * s + n[1] * o] };
  }
  panel(mat, col, w, s0, s1, y0, y1, o = 0) { this.face(mat, col, [w.p(s0, y0, o), w.p(s1, y0, o), w.p(s1, y1, o), w.p(s0, y1, o)], w.N); }
  block(mat, col, w, s0, s1, y0, y1, o1, o0 = 0) { // a box standing out of the wall
    const p = w.p, D = [w.d[0], 0, w.d[1]], M = D.map(q => -q); this.panel(mat, col, w, s0, s1, y0, y1, o1);
    this.face(mat, col, [p(s0, y0, o0), p(s0, y0, o1), p(s0, y1, o1), p(s0, y1, o0)], M); this.face(mat, col, [p(s1, y0, o0), p(s1, y0, o1), p(s1, y1, o1), p(s1, y1, o0)], D);
    this.face(mat, col, [p(s0, y1, o0), p(s1, y1, o0), p(s1, y1, o1), p(s0, y1, o1)], [0, 1, 0]); this.face(mat, col, [p(s0, y0, o0), p(s1, y0, o0), p(s1, y0, o1), p(s0, y0, o1)], [0, -1, 0]);
  }
  /* A wall with openings. rows: [{ y, h, w, arch, deep, frame, trim, sill, hood, lit, skip(i, n) }] from bottom to top.
     o: { mat, col, bay, min, glass, bar, pier: [width, depth, y0, y1], pierCol } */
  wall(w, y0, y1, rows, o) {
    const n = w.L < (o.min ?? o.bay * .7) ? 0 : Math.max(1, Math.round((w.L - (o.pad || 0) * 2) / o.bay)); if (!n || !rows.length) { this.panel(o.mat, o.col, w, 0, w.L, y0, y1); return; }
    const pad = o.pad || 0, B = (w.L - pad * 2) / n, D = [w.d[0], 0, w.d[1]], M = D.map(q => -q), p = w.p; if (pad) { this.panel(o.mat, o.col, w, 0, pad, y0, y1); this.panel(o.mat, o.col, w, w.L - pad, w.L, y0, y1); }
    for (let i = 0; i < n; i++) {
      const s = pad + i * B, c = s + B / 2; let y = y0; const wide = Math.max(...rows.map(r => Math.min(r.w, B * .86))), l = c - wide / 2, r = c + wide / 2;
      this.panel(o.mat, o.col, w, s, l, y0, y1); this.panel(o.mat, o.col, w, r, s + B, y0, y1);
      rows.forEach((q, qi) => {
        if (q.skip?.(i, n)) return; const hw = Math.min(q.w, B * .86) / 2, a = c - hw, b = c + hw, dp = q.deep ?? .3, t = q.y + q.h, seed = rnd(i * 7.3 + qi * 31.7 + w.L * 3 + w.n[0] * 17), col = o.glass?.[Math.floor(seed * o.glass.length)] ?? ['#1a2227', '#232d33', '#2b373d', '#3a4648', '#5b574b'][Math.floor(seed * 5)];
        if (q.y > y) { if (o.spandrel && qi) this.panel(o.mat, o.spandrel, w, l, r, y, q.y, -.12); else this.panel(o.mat, o.col, w, l, r, y, q.y); } if (a > l + .01) { this.panel(o.mat, o.col, w, l, a, q.y, t); this.panel(o.mat, o.col, w, b, r, q.y, t); }
        const gm = q.lit && seed > .3 ? 'lit' : 'glass', gc = gm === 'lit' ? '#6f6250' : col, rc = q.reveal || o.col;
        if (q.arch) { // round top
          const N = 8, R = hw, ys = t - R, A = k => { const f = Math.PI * (1 - k / N); return [c + Math.cos(f) * R, ys + Math.sin(f) * R]; };
          for (let k = 0; k < N; k++) { const [s0, h0] = A(k), [s1, h1] = A(k + 1); this.face(o.mat, o.col, [p(s0, h0), p(s1, h1), p(s1, t), p(s0, t)], w.N); this.face(o.mat, rc, [p(s0, h0), p(s1, h1), p(s1, h1, -dp), p(s0, h0, -dp)], [0, -1, 0]); this.face(gm, gc, [p(s0, ys, -dp), p(s1, ys, -dp), p(s1, h1, -dp), p(s0, h0, -dp)], w.N); }
          this.panel(gm, gc, w, a, b, q.y, ys, -dp); this.face(o.mat, rc, [p(a, q.y), p(a, ys), p(a, ys, -dp), p(a, q.y, -dp)], D); this.face(o.mat, rc, [p(b, q.y), p(b, ys), p(b, ys, -dp), p(b, q.y, -dp)], M);
          if (q.trim) { const W = .18; for (let k = 0; k < N; k++) { const f0 = Math.PI * (1 - k / N), f1 = Math.PI * (1 - (k + 1) / N), T = (f, e, u) => p(c + Math.cos(f) * (R + e), ys + Math.sin(f) * (R + e), u); this.face(o.mat, q.trim, [T(f0, 0, .07), T(f1, 0, .07), T(f1, W, .07), T(f0, W, .07)], w.N); this.face(o.mat, q.trim, [T(f0, W, .07), T(f1, W, .07), T(f1, W, 0), T(f0, W, 0)], [0, 1, 0]); } this.block(o.mat, q.trim, w, a - W, a, q.y, ys, .07); this.block(o.mat, q.trim, w, b, b + W, q.y, ys, .07); }
        } else {
          this.panel(gm, gc, w, a, b, q.y, t, -dp); this.face(o.mat, rc, [p(a, t), p(b, t), p(b, t, -dp), p(a, t, -dp)], [0, -1, 0]); this.face(o.mat, rc, [p(a, q.y), p(a, t), p(a, t, -dp), p(a, q.y, -dp)], D); this.face(o.mat, rc, [p(b, q.y), p(b, t), p(b, t, -dp), p(b, q.y, -dp)], M);
          if (q.trim) { const W = q.tw || .16; this.block(o.mat, q.trim, w, a - W, a, q.y, t + W, .06); this.block(o.mat, q.trim, w, b, b + W, q.y, t + W, .06); this.block(o.mat, q.trim, w, a, b, t, t + W, .06); }
        }
        this.face(o.mat, rc, [p(a, q.y), p(b, q.y), p(b, q.y, -dp), p(a, q.y, -dp)], [0, 1, 0]);
        if (q.sill) this.block(o.mat, q.sill, w, a - .2, b + .2, q.y - .16, q.y, .16); if (q.hood) this.block(o.mat, q.hood, w, a - .28, b + .28, t + .3, t + .48, .24);
        if (q.frame) { const f = q.frame, e = -dp + .05, k = q.fw || .06, top = q.arch ? t - hw * .1 : t; this.panel('plaster', f, w, c - k, c + k, q.y, top, e); if (!q.thin) { const h = q.cross ?? .66; if (h) this.panel('plaster', f, w, a, b, q.y + q.h * h - k, q.y + q.h * h + k, e); this.panel('plaster', f, w, a, a + k * 1.6, q.y, q.arch ? t - hw : t, e); this.panel('plaster', f, w, b - k * 1.6, b, q.y, q.arch ? t - hw : t, e); this.panel('plaster', f, w, a, b, q.y, q.y + k * 1.6, e); if (!q.arch) this.panel('plaster', f, w, a, b, t - k * 1.6, t, e); } }
        y = t;
      });
      if (y < y1) this.panel(o.mat, o.col, w, l, r, y, y1);
    }
    if (o.pier) for (let i = 0; i <= n; i++) { const [pw, pd, a, b] = o.pier, c = Math.max(pw / 2, Math.min(w.L - pw / 2, pad + i * B)); this.block(o.mat, o.pierCol || o.col, w, c - pw / 2, c + pw / 2, a ?? y0, b ?? y1, pd); }
  }
  facade(ring, y0, y1, rows, o) { ring = ccw(ring); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], w = this.side(a, b); if (w.L > .03 && !o.not?.(w, a, b)) this.wall(w, y0, y1, rows, o); }); }
  // glass tower: panes that catch the light differently, slab lines and fins. ringAt(y) lets the outline change with height
  curtain(ringAt, y0, y1, o) {
    const floors = Math.max(1, Math.round((y1 - y0) / o.floor)), H = (y1 - y0) / floors; let lo = ccw(ringAt(y0));
    for (let f = 0; f < floors; f++) {
      const a = y0 + f * H, b = a + H, hi = ccw(ringAt(b)), n = lo.length, dark = o.bands?.some(([p, q]) => a + .1 >= p && b - .1 <= q);
      for (let e = 0; e < n; e++) {
        const w = this.side(lo[e], lo[(e + 1) % n]), x = this.side(hi[e], hi[(e + 1) % n]); if (!(w.L > .03)) continue; const m = Math.max(1, Math.round(w.L / o.bay)), solid = w.L < (o.min ?? 0);
        const sp = o.slab ?? .8;
        for (let i = 0; i < m; i++) {
          const s0 = i / m, s1 = (i + 1) / m, r = rnd(i * 3.1 + f * 17.7 + e * 5.3), P = (t, y) => { const k = (y - a) / H, p = w.p(t * w.L, y), q = x.p(t * x.L, y); return [p[0] + (q[0] - p[0]) * k, y, p[2] + (q[2] - p[2]) * k]; };
          if (solid) { this.face('metal', o.corner || o.fin, [P(s0, a), P(s1, a), P(s1, b), P(s0, b)], w.N); continue; }
          this.face('glass', dark ? '#15191b' : o.glass[Math.floor((r * .5 + rnd(Math.floor(i / 3) + f * 3.3) * .5) * o.glass.length)], [P(s0, a + sp), P(s1, a + sp), P(s1, b), P(s0, b)], w.N); this.face(o.slabMat || 'metal', dark ? '#1b1f21' : o.slabCol, [P(s0, a), P(s1, a), P(s1, a + sp), P(s0, a + sp)], w.N);
        }
      }
      lo = hi;
    }
    if (o.finW) { const r = ccw(ringAt(y0)); r.forEach((a, i) => { const w = this.side(a, r[(i + 1) % r.length]); if (!(w.L > (o.min ?? 0) && w.L > .5)) return; const m = Math.max(1, Math.round(w.L / o.bay)); for (let k = 0; k <= m; k += o.finEvery || 1) this.block('metal', o.fin, w, k / m * w.L - o.finW / 2, k / m * w.L + o.finW / 2, y0, y1, o.finD || .15); }); }
  }
  column(mat, col, u, v, y, h, r, n = 14) {
    this.box(mat, col, u, y, v, r * 2.7, r * .5, r * 2.7); this.lathe(mat, col, u, v, [[r * 1.25, y + r * .5], [r * 1.25, y + r * .8], [r, y + r], [r * .98, y + h * .35], [r * .84, y + h - r * 1.3], [r * .84, y + h - r * 1.2], [r * 1.2, y + h - r * .5]], n); this.box(mat, col, u, y + h - r * .5, v, r * 2.6, r * .5, r * 2.6);
  }
  pinnacle(mat, col, u, v, y, h, w) { this.box(mat, col, u, y, v, w, h * .4, w); this.box(mat, col, u, y + h * .4, v, w * 1.25, h * .06, w * 1.25); this.lathe(mat, col, u, v, [[w * .5, y + h * .46], [w * .12, y + h * .9], [w * .24, y + h * .94], [0, y + h]], 4, Math.PI / 4); }
  along(ring, step, f, min = 0) { ring = ccw(ring); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], w = this.side(a, b); if (w.L <= min) return; const n = Math.max(1, Math.round(w.L / step)); for (let k = 0; k < n; k++) { const p = w.p(k / n * w.L, 0); f(p[0], p[2], k === 0, w); } }); }
  // a flat picture (a sign, a clock) facing direction n
  sign(tex, u, y, v, w, h, n, glow = 0) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .05, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2, ...(glow ? { emissive: '#fff', emissiveMap: tex, emissiveIntensity: glow } : {}) }));
    m.position.set(u, y, v); m.rotation.y = Math.atan2(n[0], n[1]); this.extra.push(m);
  }
  build(parent) {
    const g = new THREE.Group(); g.position.set(...this.at); g.rotation.y = -this.t;
    for (const [k, s] of Object.entries(this.sets)) {
      const o = new THREE.BufferGeometry(); o.setIndex(s.i); o.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(s.n, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(s.c, 3));
      const m = new THREE.Mesh(light(small(o)), MAT[k]); m.castShadow = m.receiveShadow = true; g.add(m); this.tris = (this.tris || 0) + s.i.length / 3;
    }
    this.extra.forEach(m => g.add(m)); this.sets = {}; g.updateMatrixWorld(true); g.traverse(o => o.matrixAutoUpdate = false); parent.add(g); this.group = g; return g;
  }
}
export const picture = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
