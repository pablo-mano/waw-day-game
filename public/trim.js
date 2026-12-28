// What sticks out of ordinary houses near the player: cornices, ledges and balconies. The windows themselves are sunk into the wall by the
// shader in world.js; this is only what has to throw a shadow. Built in small squares and only close by.
import * as THREE from './lib/three.module.min.js';
import { light, small } from './stream.js';
import { lamplit } from './light.js';

const CELL = 160, NEAR = 230, WINDOW = [2.7, 3.1, 1.6, 3], FLOOR = [3.4, 2.9, 3.7, 3.9]; // the width of a window's place and the height of a floor, as in world.js
const rnd = s => { const x = Math.sin(s * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };

function material() { // left half of the picture: plain; right half: an iron railing with gaps
  const c = Object.assign(document.createElement('canvas'), { width: 256, height: 128 }), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  g.fillRect(128, 0, 128, 9); g.fillRect(128, 112, 128, 9); for (let i = 0; i < 8; i++) g.fillRect(133 + i * 16, 0, 5, 118);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: .85, alphaTest: .35, side: THREE.DoubleSide }); m.onBeforeCompile = lamplit; return m;
}

export function trims(world, colour) { // colour(o, C): the colour of a house's wall
  const cells = new Map(), mat = material();
  for (const o of world.buildings) {
    if (o.hide || o.m || o.k > 1 && o.k !== 3 || o.h < 7) continue; const i = Math.floor((o.box[0] + o.box[2]) / 2 / CELL), j = Math.floor((o.box[1] + o.box[3]) / 2 / CELL), k = i + ',' + j; if (!cells.has(k)) cells.set(k, []); cells.get(k).push(o);
  }
  for (const [name, list] of cells) {
    const b = list.reduce((b, o) => [Math.min(b[0], o.box[0]), Math.min(b[1], o.box[1]), Math.max(b[2], o.box[2]), Math.max(b[3], o.box[3])], [1e9, 1e9, -1e9, -1e9]);
    world.stream.add({ name: 'trim ' + name, box: b, far: NEAR, make: function* () { yield* build(world, list, mat, colour); } });
  }
}

function* build(world, list, mat, colour) {
  const p = [], n = [], c = [], u = [], ix = [], C = new THREE.Color(), D = new THREE.Color(); let started = performance.now();
  for (const o of list) {
    if (performance.now() - started > 4) { yield; started = performance.now(); }
    const k = o.k || 0, r = o.r, N = r.length, seed = colour(o, C); let turn = 0; for (let i = 0; i < N; i += 2) turn += r[i] * r[(i + 3) % N] - r[(i + 2) % N] * r[i + 1];
    const top = o.y + o.h - (o.i || o.s ? Math.min(o.q, o.h - .1) : 0), old = k === 0, slab = !old && k === 1, H = top - o.y;
    for (let i = 0; i < N; i += 2) {
      let ax = r[i] / 10, az = r[i + 1] / 10, bx = r[(i + 2) % N] / 10, bz = r[(i + 3) % N] / 10; if (turn > 0) [ax, az, bx, bz] = [bx, bz, ax, az];
      const L = Math.hypot(bx - ax, bz - az); if (L < 1.8) continue; const tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx;
      if (world.inside((ax + bx) / 2 + nx * .8, (az + bz) / 2 + nz * .8)) continue; // another house stands against this wall
      const at = (s, out, y) => [ax + tx * s + nx * out, y, az + tz * s + nz * out];
      const quad = (q, m, col, rail) => { const v = p.length / 3; q.forEach((e, j) => { p.push(...e); n.push(...m); c.push(col.r, col.g, col.b); u.push(rail ? .5 + (j === 1 || j === 2 ? .5 : 0) : .25, rail ? (j > 1 ? 1 : .06) : .5); }); ix.push(v, v + 1, v + 2, v, v + 2, v + 3); };
      const F = [nx, 0, nz], A = [-tx, 0, -tz], B = [tx, 0, tz], UP = [0, 1, 0], DOWN = [0, -1, 0];
      // a bar along the wall from s0 to s1, that sticks out by d
      const bar = (s0, s1, y0, y1, d, col, ends = true) => { quad([at(s0, d, y0), at(s1, d, y0), at(s1, d, y1), at(s0, d, y1)], F, col); quad([at(s0, 0, y1), at(s0, d, y1), at(s1, d, y1), at(s1, 0, y1)], UP, col); quad([at(s0, 0, y0), at(s1, 0, y0), at(s1, d, y0), at(s0, d, y0)], DOWN, col); if (ends) { quad([at(s0, 0, y0), at(s0, d, y0), at(s0, d, y1), at(s0, 0, y1)], A, col); quad([at(s1, 0, y0), at(s1, d, y0), at(s1, d, y1), at(s1, 0, y1)], B, col); } };
      if (old) {
        D.copy(C).lerp(new THREE.Color('#d8d0c0'), .5); const d = seed < .7 ? .38 : .22; bar(-d, L + d, top - .34, top + .04, d, D); if (seed < .7) bar(-d * .5, L + d * .5, top - .58, top - .34, d * .5, D);
        if (seed > .35 && H > 9) bar(-.12, L + .12, o.y + 4.12, o.y + 4.34, .13, D);
      } else if (slab) { D.set('#8d8f90'); bar(-.08, L + .08, top - .2, top + .06, .09, D); }
      const cells = Math.max(1, Math.round(L / WINDOW[k])), w = L / cells; if (cells < 3 || k === 3) continue;
      const shop = old && H > 9, ground = shop ? 4.2 : .9, f = FLOOR[k], floors = Math.floor((H + .2 - ground) / f);
      for (let e = old ? 1 : 0; e < cells - (old ? 1 : 0); e++) {
        if (rnd(o.g * 3.1 + e * 7.7 + i) < (old ? .86 : .62)) continue; const s0 = (e + (old ? .12 : .04)) * w, s1 = (e + (old ? .88 : .96)) * w, out = old ? .85 : 1.15, full = !old && seed > .4;
        const mid = at((s0 + s1) / 2, out + .5, 0); if (world.inside(mid[0], mid[2])) continue;
        for (let q = 1; q < floors; q++) {
          if (old && q > 3) break; const y = o.y + ground + q * f + (old ? .04 : .02); D.set(old ? '#b9b2a4' : '#a6a6a2'); bar(s0, s1, y - .16, y, out, D);
          if (full) { D.setHSL(rnd(o.g) < .5 ? .09 : .56, .12 + .2 * rnd(o.g + 1), .5); quad([at(s0, out, y), at(s1, out, y), at(s1, out, y + 1.02), at(s0, out, y + 1.02)], F, D); for (const [s, m] of [[s0, A], [s1, B]]) quad([at(s, 0, y), at(s, out, y), at(s, out, y + 1.02), at(s, 0, y + 1.02)], m, D); }
          else { D.set('#23272a'); const half = (s0 + s1) / 2; for (const [a, b] of [[s0, half], [half, s1]]) quad([at(a, out - .03, y), at(b, out - .03, y), at(b, out - .03, y + 1.02), at(a, out - .03, y + 1.02)], F, D, true); for (const [s, m] of [[s0 + .02, A], [s1 - .02, B]]) quad([at(s, 0, y), at(s, out, y), at(s, out, y + 1.02), at(s, 0, y + 1.02)], m, D, true); }
        }
      }
    }
  }
  if (!ix.length) return; const g = new THREE.BufferGeometry(); g.setIndex(new THREE.BufferAttribute(new Uint32Array(ix), 1)); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s));
  const m = new THREE.Mesh(light(small(g)), mat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; world.group.add(m);
}
