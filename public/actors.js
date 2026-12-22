// People (Microsoft Rocketbox avatars, walked by code), cars, trams and the scooter.
import * as THREE from './lib/three.module.min.js';
import { FBXLoader } from './lib/FBXLoader.js';
import { clone } from './lib/SkeletonUtils.js';
import { merge, X0, Z0, W, D } from './world.js';

const tl = new THREE.TextureLoader();
const tex = u => { const t = tl.load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

export async function loadPerson(id) {
  const man = new THREE.LoadingManager(); man.setURLModifier(u => /\.(tga|png|jpg|bmp)$/i.test(u) ? 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' : u);
  const f = await new FBXLoader(man).loadAsync(`./models/${id}.fbx`);
  const mats = {}; for (const k of ['body', 'head', 'opacity']) mats[k] = Object.assign(new THREE.MeshStandardMaterial({ map: tex(`./models/${id}_${k}.webp`), roughness: .8, ...(k === 'opacity' ? { alphaTest: .4, side: THREE.DoubleSide } : {}) }), { userData: { part: k } });
  const drop = [];
  f.traverse(o => {
    if (!o.isMesh) return;
    const pick = m => mats[/opac/i.test(m.name) ? 'opacity' : /head/i.test(m.name) ? 'head' : 'body'];
    o.material = Array.isArray(o.material) ? o.material.map(pick) : pick(o.material); o.castShadow = true; o.frustumCulled = false;
    if (!o.isSkinnedMesh) drop.push(o);
  });
  drop.forEach(o => o.removeFromParent());
  return f;
}

const v = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), box = new THREE.Box3();
export class Person {
  constructor(src) {
    const b = clone(src); this.root = new THREE.Group(); this.body = new THREE.Group(); this.body.add(b); this.root.add(this.body);
    b.updateMatrixWorld(true); this.bones = {};
    b.traverse(o => { if (o.isBone) { const n = o.name.replace(/[ _]/g, '').replace(/^Bip01/, ''); this.bones[n] ??= { b: o, rest: o.quaternion.clone() }; } });
    const y = n => this.bones[n].b.getWorldPosition(new THREE.Vector3());
    const head = y('Head'), foot = y('LFoot'), l = y('LThigh'), r = y('RThigh'), toe = y('LToe0');
    const s = 1.6 / (head.y - foot.y + 1e-6) * .985; b.scale.multiplyScalar(s); b.position.y -= (foot.y * s) - .09;
    const side = l.clone().sub(r).setY(0).normalize(), fwd = toe.sub(foot).setY(0).normalize();
    this.body.rotation.y = -Math.atan2(fwd.x, fwd.z); // face +z
    for (const k in this.bones) { const e = this.bones[k], w = e.b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); e.lat = side.clone().applyQuaternion(w); e.fwd = fwd.clone().applyQuaternion(w); e.up = new THREE.Vector3(0, 1, 0).applyQuaternion(w); }
    // how far the arms have to come down from the pose they were modelled in
    const down = n => { const a = y(n + 'UpperArm'), h = y(n + 'Forearm'); return Math.atan2(a.y - h.y, Math.hypot(h.x - a.x, h.z - a.z)); };
    this.drop = Math.PI / 2 - .13 - down('L'); this.ph = Math.random() * 6; this.sp = 0;
  }
  set(n, lat = 0, fwd = 0, up = 0) {
    const e = this.bones[n]; if (!e) return;
    qb.copy(e.rest); if (fwd) qb.premultiply(qa.setFromAxisAngle(e.fwd, fwd)); if (up) qb.premultiply(qa.setFromAxisAngle(e.up, up)); if (lat) qb.premultiply(qa.setFromAxisAngle(e.lat, lat)); e.b.quaternion.copy(qb);
  }
  // sitting on a chair, .47 m high. this.sip from 0 to 1 lifts the right hand to the mouth
  seated(mode) {
    const t = performance.now() / 1000, u = this.sip || 0, chat = /talk/.test(mode), type = mode === 'type';
    for (const [n, d] of [['L', 1], ['R', -1]]) {
      this.set(n + 'Thigh', -1.5, d * .07); this.set(n + 'Calf', 1.45); this.set(n + 'Foot', .04); const g = chat && d > 0 ? Math.sin(t * 2.1) * .16 - .12 : 0, k = d < 0 ? u : 0;
      const w = type ? Math.sin(t * 9 + d * 2) * .03 : 0; // the hands lie on the table, or type
      // the two arms were not modelled in the same pose, so they need different angles to end up alike
      if (d > 0) { this.set('LUpperArm', -.15 + g * .5, -this.drop - .3); this.set('LForearm', -.6 + g + w, 0, -.3); }
      else { this.set('RUpperArm', -1 - k * .25, this.drop + .25 - k * .05); this.set('RForearm', -.8 + k * .05 + w, 0, .1 + k * 1.7); }
    }
    this.set('Spine1', .05 + Math.sin(t * 1.6) * .01); this.set('Pelvis'); this.set('Head', u * -.1 + (chat ? Math.sin(t * 2.7) * .05 : 0) + (type ? .1 : 0), 0, chat ? Math.sin(t * .9) * .1 : Math.sin(t * .35 + this.drop) * .07);
    this.body.position.set(0, -.41, 0); this.sp = 0; this.low = true;
  }
  // positive about the left axis swings a hanging limb backwards
  tick(dt, speed, mode) {
    if (/sit|type/.test(mode)) return this.seated(mode); if (this.low) { this.low = false; this.set('LFoot'); this.set('RFoot'); }
    this.sp += (speed - this.sp) * Math.min(1, dt * 9); const s = this.sp, run = THREE.MathUtils.smoothstep(s, 2.2, 5), k = Math.min(1, s / 1.3), t = performance.now() / 1000;
    this.ph += dt * (s < .05 ? 0 : (4.2 + s * 1.55)); const p = this.ph, sw = Math.sin(p), A = k * (.44 + run * .42);
    const ride = mode === 'ride', talk = mode === 'talk';
    for (const [n, d] of [['L', 1], ['R', -1]]) {
      const a = sw * d, lift = Math.max(0, Math.cos(p) * d);
      if (ride) { this.set(n + 'Thigh', d > 0 ? -.16 : .1, d * .02); this.set(n + 'Calf', d > 0 ? .22 : .16); this.set(n + 'UpperArm', -.82, -d * this.drop * .93); this.set(n + 'Forearm', -.42); this.set(n + 'Foot', -.05); continue; }
      this.set(n + 'Thigh', -a * A - run * .12); this.set(n + 'Calf', k * (.1 + lift * (.75 + run * .75)) + run * .15);
      this.set(n + 'Foot', a * A * .25 - lift * k * .1);
      const g = talk && d < 0 ? -.55 + Math.sin(t * 2.1) * .2 : 0;
      this.set(n + 'UpperArm', a * A * (.75 + run * .2) + g * .5 + .05, -d * this.drop + Math.sin(t * 1.4) * .012 * d);
      this.set(n + 'Forearm', -.16 - k * .12 - run * 1.05 + g * 1.7);
      if (mode === 'carry') { this.set(n + 'UpperArm', d > 0 ? .3 : -.7, d > 0 ? -this.drop : this.drop + .15); this.set(n + 'Forearm', (d > 0 ? -.5 : -.3) + a * A * .06, 0, d > 0 ? -.9 : .5); }
    }
    this.set('Spine1', run * .13 + (ride ? .06 : 0) + Math.sin(t * 1.6) * .01, 0, sw * A * .12); this.set('Pelvis', 0, 0, -sw * A * .1); this.set('Head', -run * .08 + (talk ? Math.sin(t * 2.7) * .05 : 0), 0, talk ? Math.sin(t * .9) * .12 : Math.sin(t * .35 + this.drop) * .1 * (1 - k));
    this.body.position.y = Math.abs(Math.cos(p)) * k * (.025 + run * .045) - k * .025 - run * .03;
  }
}

// ---------- traffic: anything that follows the lines of the map ----------
class Follower {
  constructor(w, tram) { this.w = w; this.tram = tram; this.trail = []; }
  place(o, rev, at) { this.o = o; this.rev = rev; this.d = at; this.trail.length = 0; this.measure(); }
  measure() { const p = this.o.p, n = p.length / 2; this.pt = Array.from({ length: n }, (_, i) => { const k = (this.rev ? n - 1 - i : i) * 2; return [p[k] / 10, p[k + 1] / 10]; }); this.len = 0; this.at = [0]; for (let i = 1; i < n; i++) this.at.push(this.len += Math.hypot(this.pt[i][0] - this.pt[i - 1][0], this.pt[i][1] - this.pt[i - 1][1])); }
  step(ds) {
    this.d += ds;
    for (let g = 0; this.d > this.len && g < 8; g++) {
      const n = this.pt.length, e = this.pt[n - 1], b = this.pt[n - 2], k = (this.tram ? 't' : 'd') + `${Math.round(e[0] * 10)},${Math.round(e[1] * 10)}`, dir = Math.atan2(e[1] - b[1], e[0] - b[0]);
      const c = (this.w.drive.get(k) || []).filter(o => o !== this.o).map(o => { const p = o.p, rev = !(p[0] === Math.round(e[0] * 10) && p[1] === Math.round(e[1] * 10)), n = p.length, q = rev ? [p[n - 4], p[n - 3]] : [p[2], p[3]]; let a = Math.abs(Math.atan2(q[1] / 10 - e[1], q[0] / 10 - e[0]) - dir); if (a > Math.PI) a = 2 * Math.PI - a; return { o, rev, a }; }).filter(q => q.a < (this.tram ? .9 : 1.9));
      if (!c.length) return false;
      c.sort((a, b) => a.a - b.a); const q = c[!this.tram && Math.random() < .3 ? Math.floor(Math.random() * c.length) : 0]; this.d -= this.len; this.o = q.o; this.rev = q.rev; this.measure();
    }
    let i = 1; while (i < this.at.length - 1 && this.at[i] < this.d) i++;
    const a = this.pt[i - 1], b = this.pt[i], L = this.at[i] - this.at[i - 1] || 1, t = (this.d - this.at[i - 1]) / L, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, off = this.tram ? 0 : 1.9;
    const x = a[0] + dx * L * t - dz * off, z = a[1] + dz * L * t + dx * off;
    this.x = this.x === undefined || Math.hypot(x - this.x, z - this.z) > 12 ? x : this.x + (x - this.x) * .25; this.z = this.z === undefined || Math.hypot(z - this.z, x - this.x) > 12 ? z : this.z + (z - this.z) * .25;
    this.y = this.w.height(this.x, this.z, this.y ?? 60); this.trail.unshift([this.x, this.y, this.z]); if (this.trail.length > 700) this.trail.length = 700;
    return this.x > X0 + 20 && this.x < X0 + W - 20 && this.z > Z0 + 20 && this.z < Z0 + D - 20;
  }
  behind(m) { let d = 0; for (let i = 1; i < this.trail.length; i++) { const a = this.trail[i - 1], b = this.trail[i]; d += Math.hypot(a[0] - b[0], a[2] - b[2]); if (d >= m) return b; } return null; }
}
const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
const extrude = (pts, w, bevel = .06) => { const g = new THREE.ExtrudeGeometry(shape(pts), { depth: w - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -w / 2 + bevel); g.rotateY(-Math.PI / 2); return g; }; // length along z

export class Traffic {
  constructor(w, scene, nCars = 34) {
    this.w = w; this.roads = w.roads.filter(o => o.c >= 2 && o.c <= 6 && !o.b); this.rails = w.roads.filter(o => o.c === 20);
    const paint = merge([extrude([[-2.15, .32], [2.12, .32], [2.17, .62], [1.95, .84], [1.05, .95], [.5, 1.36], [-1.05, 1.42], [-1.85, .98], [-2.14, .92]], 1.76)]);
    const wheel = (x, z) => { const g = new THREE.CylinderGeometry(.32, .32, .22, 14); g.rotateZ(Math.PI / 2); g.translate(x, .32, z); return g; }, bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); return g; };
    const glass = extrude([[.98, .97], [.48, 1.31], [-1.02, 1.36], [-1.68, .99]], 1.79, .02);
    const rest = merge([glass, wheel(.78, 1.32), wheel(-.78, 1.32), wheel(.78, -1.3), wheel(-.78, -1.3), bx(1.78, .16, 4.1, 0, .3, 0), bx(.34, .13, .1, .6, .68, 2.12), bx(.34, .13, .1, -.6, .68, 2.12), bx(.34, .14, .08, .6, .78, -2.18), bx(.34, .14, .08, -.6, .78, -2.18), bx(.52, .12, .06, 0, .48, 2.2), bx(.52, .12, .06, 0, .6, -2.2)], ['#0d1113', '#151515', '#151515', '#151515', '#151515', '#1c1c1c', '#f4f1e4', '#f4f1e4', '#a01a12', '#a01a12', '#e9e9e2', '#e9e9e2']);
    this.a = new THREE.InstancedMesh(paint, new THREE.MeshStandardMaterial({ roughness: .28, metalness: .35 }), nCars); this.b = new THREE.InstancedMesh(rest, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), nCars);
    const cols = ['#e8e6e0', '#2a2d31', '#8b9196', '#5b6268', '#7c1f1c', '#24405f', '#c9c6bd', '#3c4a3c', '#16181a'], c = new THREE.Color();
    this.cars = Array.from({ length: nCars }, (_, i) => { this.a.setColorAt(i, c.set(cols[i % cols.length])); return Object.assign(new Follower(w), { v: 0, max: 8 + Math.random() * 4 }); });
    for (const m of [this.a, this.b]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
    // trams in the city's yellow and red
    const seg = () => { const g = merge([bx(2.35, .72, 8.4, 0, .75, 0), bx(2.35, .3, 8.4, 0, 1.25, 0), bx(2.3, 1.15, 8.3, 0, 1.95, 0), bx(2.35, .5, 8.4, 0, 2.75, 0), bx(1.7, .3, 6, 0, 3.15, 0), bx(2, .35, 7.4, 0, .28, 0), ...[-3, -1, 1, 3].map(z => bx(2.36, 1.15, .14, 0, 1.95, z))], ['#c8201c', '#f3c01c', '#10171a', '#f3c01c', '#8b8b88', '#1b1b1b', '#e5b51a', '#e5b51a', '#e5b51a', '#e5b51a']); return new THREE.Mesh(g, this.tm ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .1 })); };
    this.trams = this.rails.length ? Array.from({ length: 4 }, () => { const s = [seg(), seg(), seg()]; s.forEach(m => { m.castShadow = true; scene.add(m); }); return Object.assign(new Follower(w, true), { s, v: 8, max: 9 }); }) : [];
    this.M = new THREE.Matrix4(); this.O = new THREE.Object3D();
  }
  spawn(f, list, p, lo, hi) {
    for (let k = 0; k < 60; k++) { const o = list[Math.floor(Math.random() * list.length)], d = Math.hypot(o.p[0] / 10 - p.x, o.p[1] / 10 - p.z); if (d < lo || d > hi) continue; f.x = f.y = undefined; f.place(o, Math.random() < .5, 0); if (f.tram) { let ok = true; for (let i = 0; i < 90 && ok; i++) ok = f.step(.35); if (!ok) continue; } return true; }
    return false;
  }
  tick(dt, p) {
    const O = this.O; dt = Math.min(dt, .05);
    this.cars.forEach((f, i) => {
      const away = f.x === undefined ? 1e9 : Math.hypot(f.x - p.x, f.z - p.z);
      if (away > 360 && !this.spawn(f, this.roads, p, this.warm ? 130 : 12, 340)) { O.position.set(0, -99, 0); O.updateMatrix(); this.a.setMatrixAt(i, O.matrix); this.b.setMatrixAt(i, O.matrix); return; }
      let stop = false; const s = Math.sin(f.a || 0), c = Math.cos(f.a || 0);
      for (const q of [p, ...this.cars]) { if (q === f || q.x === undefined) continue; const dx = q.x - f.x, dz = q.z - f.z, ah = dx * s + dz * c, sd = Math.abs(dx * c - dz * s); if (ah > 0 && ah < 8 + f.v * .5 && sd < 1.7) stop = true; }
      f.v += ((stop ? 0 : f.max) - f.v) * Math.min(1, dt * (stop ? 4 : .8)); f.wait = stop && f.v < .3 ? (f.wait || 0) + dt : 0;
      const ox = f.x, oz = f.z; if (!f.step(f.v * dt) || (f.wait > 12 && away > 60)) { f.x = undefined; return; }
      const mx = f.x - ox, mz = f.z - oz; if (ox === undefined || f.a === undefined) f.a = Math.atan2(f.pt[1][0] - f.pt[0][0], f.pt[1][1] - f.pt[0][1]); else if (Math.hypot(mx, mz) > .01) { let d = Math.atan2(mx, mz) - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); f.a += d * Math.min(1, dt * 9); }
      const hy = this.w.height(f.x + Math.sin(f.a) * 2, f.z + Math.cos(f.a) * 2, f.y);
      O.position.set(f.x, f.y, f.z); O.rotation.set(-Math.atan2(hy - f.y, 2) * .8, f.a, 0, 'YXZ'); O.updateMatrix(); this.a.setMatrixAt(i, O.matrix); this.b.setMatrixAt(i, O.matrix);
    });
    this.a.instanceMatrix.needsUpdate = this.b.instanceMatrix.needsUpdate = true;
    for (const f of this.trams) {
      const away = f.x === undefined ? 1e9 : Math.hypot(f.x - p.x, f.z - p.z);
      if (away > 520 && !this.spawn(f, this.rails, p, this.warm ? 180 : 40, 500)) { f.s.forEach(m => m.visible = false); continue; }
      const h = f.behind(4), near = h && Math.hypot(p.x - f.x, p.z - f.z) < 9; f.v += ((near ? 0 : f.max) - f.v) * dt * 1.5;
      if (!f.step(f.v * dt)) { f.x = undefined; f.s.forEach(m => m.visible = false); continue; }
      f.s.forEach((m, i) => { const a = i ? f.behind(i * 8.9) : f.trail[0], b = f.behind(i * 8.9 + 8.4); m.visible = !!(a && b); if (!m.visible) return; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.rotation.y = Math.atan2(a[0] - b[0], a[2] - b[2]); });
    }
    this.warm = true;
  }
}

// ---------- passers-by ----------
export class Crowd {
  constructor(w, scene, src, n = 14) { this.w = w; this.p = Array.from({ length: n }, (_, i) => { const q = new Person(src[i % src.length]); q.root.visible = false; q.root.scale.setScalar(.95 + Math.random() * .08); scene.add(q.root); q.max = 1.1 + Math.random() * .5; q.off = (Math.random() - .5) * 1.1; return q; }); }
  tick(dt, p, solid = []) {
    const w = this.w;
    for (const q of this.p) {
      const r = q.root.position, d = q.n === undefined ? 1e9 : Math.hypot(r.x - p.x, r.z - p.z);
      if (d > 95) {
        q.root.visible = false; const a = Math.random() * 6.283, m = (this.warm ? 45 : 8) + Math.random() * 45, n = w.node(p.x + Math.sin(a) * m, p.z + Math.cos(a) * m); if (n < 0) continue;
        if (Math.hypot(w.nx[n] - p.x, w.nz[n] - p.z) > 92) continue; q.n = n; q.from = -1; r.set(w.nx[n], 0, w.nz[n]); this.next(q); continue;
      }
      const tx = w.nx[q.to] + q.off, tz = w.nz[q.to] + q.off, dx = tx - r.x, dz = tz - r.z, l = Math.hypot(dx, dz), near = Math.hypot(p.x - r.x, p.z - r.z) < .9;
      if (l < .4) { q.from = q.n; q.n = q.to; this.next(q); continue; }
      const v = near && dx * (p.x - r.x) + dz * (p.z - r.z) > 0 ? .25 : q.max; r.x += dx / l * v * dt; r.z += dz / l * v * dt; const sx = r.x - p.x, sz = r.z - p.z, sl = Math.hypot(sx, sz); if (sl < .7) { r.x += (sl > .01 ? sx / sl : 1) * (.7 - sl); r.z += (sl > .01 ? sz / sl : 0) * (.7 - sl); } for (const [c, m] of solid) { const cx = r.x - c.x, cz = r.z - c.z, cl = Math.hypot(cx, cz); if (cl < m && cl > .01) { r.x = c.x + cx / cl * m; r.z = c.z + cz / cl * m; if (l < m + .5) { q.from = q.n; q.n = q.to; this.next(q); } } } r.y = w.height(r.x, r.z, r.y + .5); let a = Math.atan2(dx, dz) - q.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); q.root.rotation.y += a * Math.min(1, dt * 6);
      q.root.visible = !w.inside(r.x, r.z); if (q.root.visible) q.tick(dt, v);
    }
    this.warm = true;
  }
  next(q) { const a = this.w.adj[q.n], c = []; for (let i = 0; i < a.length; i += 2) if (a[i] !== q.from) c.push(a[i]); q.to = c.length ? c[Math.floor(Math.random() * c.length)] : q.from >= 0 ? q.from : a[0]; }
}

export function makeScooter() {
  const cyl = (r, h, x, y, z, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(r, r, h, 12); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; }, bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); return g; };
  const g = merge([bx(.17, .07, .8, 0, .15, 0), cyl(.11, .05, 0, .11, .52, 0, Math.PI / 2), cyl(.11, .05, 0, .11, -.5, 0, Math.PI / 2), cyl(.022, 1.02, 0, .64, .5, -.1), cyl(.017, .52, 0, 1.15, .45, 0, Math.PI / 2), bx(.06, .06, .05, 0, 1.12, .49), cyl(.026, .12, .21, 1.15, .45, 0, Math.PI / 2), cyl(.026, .12, -.21, 1.15, .45, 0, Math.PI / 2)], ['#1b5fb4', '#151515', '#151515', '#1b5fb4', '#2a2a2a', '#f1ede0', '#111', '#111']);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 })); m.castShadow = true; return m;
}
