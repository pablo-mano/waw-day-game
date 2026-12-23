// The animals of one enclosure: they stand, graze, walk to another spot, or swim. One draw call for each kind.
import * as THREE from '../lib/three.module.min.js';
import { ANIMALS } from './animals.js';
import { skin, shade } from './shape.js';

const cache = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), K = new THREE.Vector3(), E = new THREE.Euler();
const model = kind => cache[kind] ??= (() => { const a = ANIMALS[kind](); return { ...a, geo: a.S.geometry(), S: null }; })();
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));

export class Herd {
  // pen: { spots: [[x, z]], wet: [[x, z]], free(x, z, wet), y(x, z) }. swim: how deep it lies in the water; perch: fixed places [x, y, z, angle]
  constructor(kind, n, pen, { swim = 0, size = 1, young = 0, perch = null, seed = 1 } = {}) {
    const m = this.m = model(kind); Object.assign(this, { kind, pen, swim, size, perch }); const spots = perch || (swim ? pen.wet : pen.spots); n = Math.min(n, spots.length);
    this.list = Array.from({ length: n }, (_, i) => { const s = spots[Math.floor((i + .5) / n * spots.length)], k = size * (i >= n - young ? .58 : .93 + (i * 37 + seed * 11) % 10 * .014); return { x: s[0], z: perch ? s[2] : s[1], y: perch ? s[1] : 0, a: perch ? s[3] : i * 2.4 + seed, k, ph: i * 1.7, amp: 0, head: 0, want: 0, t: (i * 2.7) % 6, v: 0, id: (i * .37 + seed * .13) % 1 }; });
    const g = m.geo.clone(); this.own = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 4), 4); this.own.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aS', this.own);
    const mesh = this.mesh = new THREE.InstancedMesh(g, skin(m.skin), Math.max(1, n)); mesh.count = n; mesh.customDepthMaterial = shade(); mesh.receiveShadow = true;
    const c = spots.length ? spots.reduce((a, s) => [a[0] + s[0] / spots.length, a[1] + (perch ? s[2] : s[1]) / spots.length], [0, 0]) : [0, 0], r = Math.max(0, ...spots.map(s => Math.hypot(s[0] - c[0], (perch ? s[2] : s[1]) - c[1])));
    this.x = c[0]; this.z = c[1]; this.r = r; mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(c[0], pen.y(...c) + 1, c[1]), r + 5); mesh.visible = false; this.speed = (m.bird ? .25 + m.H * .35 : .4 + m.H * .28) * (swim ? .7 : 1);
  }
  tick(dt, x, z, far) {
    const d = Math.hypot(x - this.x, z - this.z) - this.r, on = d < far && this.list.length > 0; this.mesh.visible = on; if (!on) return; this.mesh.castShadow = d < 70;
    this.list.forEach((q, i) => {
      if (!this.perch) this.live(q, dt); else if ((q.t -= dt) < 0) { q.t = 2 + Math.random() * 6; q.want = Math.random() < .4 ? this.m.reach : 0; }
      q.head += (q.want - q.head) * Math.min(1, dt * 1.6); q.amp += ((q.v > .05 ? .36 : 0) - q.amp) * Math.min(1, dt * 5);
      const wet = this.swim > 0, hop = this.m.hop ? Math.abs(Math.sin(q.ph)) * q.amp * 1.1 : 0, bob = wet ? Math.sin(performance.now() / 700 + i * 2) * .015 : 0;
      P.set(q.x, (this.perch ? q.y : this.pen.y(q.x, q.z) - this.swim * q.k + (wet ? .06 : 0)) + hop + bob, q.z); K.setScalar(q.k); this.mesh.setMatrixAt(i, M.compose(P, Q.setFromEuler(E.set(0, q.a, this.m.slide && !wet ? Math.sin(q.ph) * q.amp * .15 : 0)), K));
      this.own.setXYZW(i, q.ph, q.amp * (wet ? .6 : 1), q.head, q.id);
    });
    this.mesh.instanceMatrix.needsUpdate = this.own.needsUpdate = true;
  }
  live(q, dt) {
    if (!q.to) {
      q.v = Math.max(0, q.v - dt * 2); if ((q.t -= dt) > 0) return;
      const l = this.swim ? this.pen.wet : this.pen.spots;
      for (let k = 0; k < 5 && !q.to; k++) { const s = l[Math.floor(Math.random() * l.length)], d = Math.hypot(s[0] - q.x, s[1] - q.z); if (d > 1.5 && d < 32 && this.way(q, s) && !this.list.some(o => o !== q && Math.hypot((o.to || [o.x])[0] - s[0], (o.to || [0, o.z])[1] - s[1]) < this.m.long * 1.2)) q.to = s; }
      if (!q.to) { q.t = 1 + Math.random() * 3; q.want = Math.random() < .5 ? this.m.reach : 0; return; } q.want = 0; q.t = 40;
    }
    const dx = q.to[0] - q.x, dz = q.to[1] - q.z, d = Math.hypot(dx, dz), da = turn(Math.atan2(dx, dz) - q.a); q.t -= dt;
    const block = this.list.some(o => o !== q && Math.hypot(o.x - q.x - Math.sin(q.a) * this.m.long * .7, o.z - q.z - Math.cos(q.a) * this.m.long * .7) < this.m.long * .55 * q.k);
    if (d < .3 || q.t < 0 || (block && Math.random() < dt * 2)) { q.to = null; q.t = 3 + Math.random() * 9; q.want = Math.random() < .65 ? this.m.reach : 0; return; }
    q.a += Math.max(-1.3 * dt, Math.min(1.3 * dt, da)); const v = block ? 0 : this.speed * (Math.abs(da) > .7 ? .25 : 1); q.v += (v - q.v) * Math.min(1, dt * 3);
    const nx = q.x + Math.sin(q.a) * q.v * dt, nz = q.z + Math.cos(q.a) * q.v * dt; if (this.pen.free(nx, nz, !!this.swim)) { q.x = nx; q.z = nz; } else { q.x += dx / d * q.v * dt; q.z += dz / d * q.v * dt; }
    q.ph += q.v * dt / (this.m.H * (this.m.bird ? .3 : .26) * q.k) * (this.m.hop ? .8 : 1);
  }
  way(q, s) { const n = Math.ceil(Math.hypot(s[0] - q.x, s[1] - q.z) / .8); for (let i = 1; i < n; i++) if (!this.pen.free(q.x + (s[0] - q.x) * i / n, q.z + (s[1] - q.z) * i / n, !!this.swim)) return false; return true; }
}
