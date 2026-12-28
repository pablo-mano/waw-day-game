// People (Microsoft Rocketbox avatars, walked by code), cars, trams and the scooter.
import * as THREE from './lib/three.module.min.js';
import { FBXLoader } from './lib/FBXLoader.js';
import { clone } from './lib/SkeletonUtils.js';
import { merge, X0, Z0, W, D } from './world.js';
import { shining, beam, LAMPS } from './light.js';

const tl = new THREE.TextureLoader();
export const texture = u => { const t = tl.load(u); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// The files list every corner of every triangle, and jump between the materials up to 14 times. Here each corner is kept once and each
// material is drawn in one go, which spares a headset and a phone most of the work.
function pack(from, count) {
  const at = ['position', 'normal', 'uv', 'skinIndex', 'skinWeight'].map(k => [k, from.attributes[k]]), n = from.attributes.position.count, raw = at.map(([, a]) => a.array.BYTES_PER_ELEMENT === 4 ? new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length) : a.array);
  const first = [], same = new Uint32Array(n), size = 1 << 17, slot = new Int32Array(size).fill(-1), next = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    let h = 0; at.forEach(([, a], q) => { for (let k = 0, s = a.itemSize; k < s; k++) h = Math.imul(h ^ raw[q][i * s + k], 0x9e3779b1) ^ (h >>> 15); }); h &= size - 1;
    let j = slot[h]; for (; j >= 0; j = next[j]) if (at.every(([, a], q) => { for (let k = 0, s = a.itemSize; k < s; k++) if (raw[q][i * s + k] !== raw[q][first[j] * s + k]) return false; return true; })) break;
    if (j < 0) { j = first.length; first.push(i); next[j] = slot[h]; slot[h] = j; } same[i] = j;
  }
  const g = new THREE.BufferGeometry(), ix = []; for (const [k, a] of at) { const s = a.itemSize, out = new a.array.constructor(first.length * s); first.forEach((i, j) => { for (let q = 0; q < s; q++) out[j * s + q] = a.array[i * s + q]; }); g.setAttribute(k, new THREE.BufferAttribute(out, s, a.normalized)); }
  for (let m = 0; m < count; m++) { const start = ix.length; for (const r of from.groups) if (r.materialIndex === m) for (let i = r.start; i < r.start + r.count; i++) ix.push(same[i]); if (ix.length > start) g.addGroup(start, ix.length - start, m); }
  g.setIndex(ix); return g;
}

export async function loadPerson(id) {
  const man = new THREE.LoadingManager(); man.setURLModifier(u => /\.(tga|png|jpg|bmp)$/i.test(u) ? 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' : u);
  const f = await new FBXLoader(man).loadAsync(`./models/${id}.fbx`);
  const mats = {}; for (const k of ['body', 'head', 'opacity']) mats[k] = Object.assign(new THREE.MeshStandardMaterial({ map: texture(`./models/${id}_${k}.webp`), roughness: .8, ...(k === 'opacity' ? { alphaTest: .4, side: THREE.DoubleSide } : {}) }), { userData: { part: k } });
  const drop = [];
  f.traverse(o => {
    if (o.isLight) drop.push(o); // each file brings a lamp of its own, which would light the whole city
    if (!o.isMesh) return;
    const pick = m => mats[/opac/i.test(m.name) ? 'opacity' : /head/i.test(m.name) ? 'head' : 'body'];
    o.material = Array.isArray(o.material) ? o.material.map(pick) : pick(o.material); o.castShadow = true; o.frustumCulled = false;
    if (!o.isSkinnedMesh) drop.push(o);
  });
  drop.forEach(o => o.removeFromParent()); f.updateMatrixWorld(true);
  f.traverse(o => { // whoever is out of sight is not drawn: a ball round the whole person, wide enough for every pose
    if (!o.isSkinnedMesh) return; if (Array.isArray(o.material) && !o.geometry.index) o.geometry = pack(o.geometry, o.material.length);
    o.computeBoundingSphere(); o.boundingSphere.radius *= 1.7; o.frustumCulled = true;
  });
  return f;
}

// One stride of a run at 5.6 m/s, in degrees, from the moment the foot lands until the same foot lands again. While the foot is
// on the ground (the first quarter) the angles are worked out so that it stays in one spot. Then the heel comes up and the knee swings through.
const RUN = {
  thigh: [28, 30, 21, 8, -7, -19, -28, -27, -20, -11, -3, 6, 15, 24, 34, 42, 48, 53, 55, 55, 54, 49, 41, 31], // forward of straight down
  knee: [23, 47, 51, 46, 35, 24, 12, 23, 46, 70, 85, 96, 103, 107, 108, 104, 97, 87, 75, 62, 50, 36, 22, 14],
  foot: [-3, 0, 0, 3, 13, 35, 67, 86, 96, 102, 107, 108, 103, 94, 81, 66, 50, 34, 18, 3, -10, -19, -19, -11], // toes down
};
const curve = (c, f) => { const n = c.length, x = (f - Math.floor(f)) * n, i = Math.floor(x), u = x - i, [a, b, d, e] = [c[(i + n - 1) % n], c[i % n], c[(i + 1) % n], c[(i + 2) % n]]; return (b + u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a))) / 2) * Math.PI / 180; };
const FINGERS = ['Finger1', 'Finger2', 'Finger3', 'Finger4'], LOOSE = ['Spine2', ...['L', 'R'].flatMap(n => ['Toe0', ...FINGERS].map(k => n + k))]; // bones that only the run moves
const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0), AHEAD = new THREE.Vector3(0, 0, 1), LEFT = new THREE.Vector3(1, 0, 0);
const about = (axis, a) => new THREE.Quaternion().setFromAxisAngle(axis, a);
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
    // For the run: the rest pose turned to face +z (the models stand at a slight angle to their own feet), and the turn that makes each limb hang straight down
    const yaw = Math.atan2(side.z, side.x), face = about(UP, yaw); this.face = this.body.rotation.y; this.turn = Math.atan2(Math.sin(yaw - this.face), Math.cos(yaw - this.face));
    // (this.body is already turned by this.face, so only this.turn is missing)
    for (const k in this.bones) { const e = this.bones[k]; e.par = about(UP, this.turn).multiply(e.b.parent.getWorldQuaternion(new THREE.Quaternion())); e.inv = e.par.clone().invert(); }
    const hang = (n, to) => { this.bones[n].hang = new THREE.Quaternion().setFromUnitVectors(y(to).sub(y(n)).applyQuaternion(face).normalize(), DOWN); };
    for (const n of ['L', 'R']) {
      hang(n + 'Thigh', n + 'Calf'); hang(n + 'Calf', n + 'Foot'); hang(n + 'UpperArm', n + 'Forearm'); hang(n + 'Forearm', n + 'Hand');
      const t = y(n + 'Toe0').sub(y(n + 'Foot')).applyQuaternion(face); this.bones[n + 'Foot'].hang = this.bones[n + 'Toe0'].hang = about(UP, -Math.atan2(t.x, t.z));
      for (const k of FINGERS) { const e = this.bones[n + k]; if (e) e.curl = y(n + 'Finger1').sub(y(n + 'Finger4')).normalize().applyQuaternion(e.b.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); }
    }
    this.leg = (y('LThigh').y - y('LFoot').y) / .842; // against the leg the run was worked out for
    // how far the arms have to come down from the pose they were modelled in
    const down = n => { const a = y(n + 'UpperArm'), h = y(n + 'Forearm'); return Math.atan2(a.y - h.y, Math.hypot(h.x - a.x, h.z - a.z)); };
    this.drop = Math.PI / 2 - .13 - down('L'); this.ph = Math.random() * 6; this.sp = 0;
  }
  set(n, lat = 0, fwd = 0, up = 0) {
    const e = this.bones[n]; if (!e) return;
    qb.copy(e.rest); if (fwd) qb.premultiply(qa.setFromAxisAngle(e.fwd, fwd)); if (up) qb.premultiply(qa.setFromAxisAngle(e.up, up)); if (lat) qb.premultiply(qa.setFromAxisAngle(e.lat, lat)); e.b.quaternion.copy(qb);
  }
  // turns a bone so that, seen from the front of the body, it ends up turned by q; from: what its parent is turned by; w: how much of it, from 0 to 1
  aim(n, w, from, q) { const e = this.bones[n]; if (!e) return; qb.copy(e.inv).multiply(qa.copy(from).invert()).multiply(q).multiply(e.par).multiply(e.rest); e.b.quaternion.slerp(qb, w); }
  rested() { if (this.ran) { this.ran = false; for (const n of LOOSE) this.set(n); } }
  // lays a run over the pose that is already there
  stride(w, arms) {
    const f = (this.ph - Math.PI / 2) / (2 * Math.PI), c = a => Math.cos((f - a) * 2 * Math.PI), none = new THREE.Quaternion(), turn = (n, k, a) => about(LEFT, a).multiply(this.bones[n].hang).premultiply(k);
    for (const n of LOOSE) this.set(n);
    const hips = about(UP, -.12 * c(0)).multiply(about(AHEAD, .05 * c(.13))), waist = about(UP, .05 * c(0)).multiply(about(LEFT, .1)), chest = about(UP, .17 * c(0)).multiply(about(LEFT, .19));
    this.aim('Pelvis', w, none, hips); this.aim('Spine1', w, hips, waist); this.aim('Spine2', w, waist, chest); this.aim('Head', w, chest, about(LEFT, .05));
    for (const [n, d, g] of [['L', 1, f], ['R', -1, f + .5]]) {
      const th = curve(RUN.thigh, g), kn = curve(RUN.knee, g), ft = curve(RUN.foot, g), k = about(AHEAD, -d * .07), a = turn(n + 'Thigh', k, -th), b = turn(n + 'Calf', k, kn - th), e = turn(n + 'Foot', none, ft), u = (g - Math.floor(g));
      this.aim(n + 'Thigh', w, hips, a); this.aim(n + 'Calf', w, a, b); this.aim(n + 'Foot', w, b, e); this.aim(n + 'Toe0', w, e, turn(n + 'Toe0', none, ft - .7 * Math.max(0, 1 - ((u - .235) / .12) ** 2) ** 2));
      if (!arms) continue;
      // each arm goes with the other leg, the elbow stays bent
      const s = d * c(.31), up = -.22 + .62 * s, bend = 1.62 + .22 * s, o = about(AHEAD, d * .16).premultiply(chest), i = about(UP, -d * (.3 + .12 * s)).premultiply(chest), p = turn(n + 'UpperArm', o, -up), q = turn(n + 'Forearm', i, -up - bend);
      this.aim(n + 'UpperArm', w, chest, p); this.aim(n + 'Forearm', w, p, q); for (const m of FINGERS) { const e = this.bones[n + m]; if (e) e.b.quaternion.premultiply(qa.setFromAxisAngle(e.curl, -d * 1.1 * w)); }
    }
    const P = this.body.position; P.y += ((-.06 - .026 * Math.cos((f - .125) * 4 * Math.PI)) * this.leg - P.y) * w;
  }
  // sitting on a chair, .47 m high. this.sip from 0 to 1 lifts the right hand to the mouth
  seated(mode) {
    this.rested(); const t = performance.now() / 1000, u = this.sip || 0, chat = /talk/.test(mode), type = mode === 'type';
    for (const [n, d] of [['L', 1], ['R', -1]]) {
      this.set(n + 'Thigh', -1.5, d * .07); this.set(n + 'Calf', 1.45); this.set(n + 'Foot', .04); const g = chat && d > 0 ? Math.sin(t * 2.1) * .16 - .12 : 0, k = d < 0 ? u : 0;
      const w = type ? Math.sin(t * 9 + d * 2) * .03 : 0; // the hands lie on the table, or type
      // the two arms were not modelled in the same pose, so they need different angles to end up alike
      if (d > 0) { this.set('LUpperArm', -.15 + g * .5, -this.drop - .3); this.set('LForearm', -.6 + g + w, 0, -.3); }
      else { this.set('RUpperArm', -1 - k * .25, this.drop + .25 - k * .05); this.set('RForearm', -.8 + k * .05 + w, 0, .1 + k * 1.7); }
    }
    this.set('Spine1', .05 + Math.sin(t * 1.6) * .01); this.set('Pelvis'); this.set('Head', u * -.1 + (chat ? Math.sin(t * 2.7) * .05 : 0) + (type ? .1 : 0), 0, chat ? Math.sin(t * .9) * .1 : Math.sin(t * .35 + this.drop) * .07);
    this.body.position.set(0, -.41, 0); this.body.rotation.y = this.face; this.sp = 0; this.low = true;
  }
  // positive about the left axis swings a hanging limb backwards
  tick(dt, speed, mode) {
    if (/sit|type/.test(mode)) return this.seated(mode); if (this.low) { this.low = false; this.set('LFoot'); this.set('RFoot'); }
    this.sp += (speed - this.sp) * Math.min(1, dt * 9); const s = this.sp, run = THREE.MathUtils.smoothstep(s, 2.2, 5), k = Math.min(1, s / 1.3), t = performance.now() / 1000;
    this.ph += dt * (s < .05 ? 0 : (4.2 + s * 1.55) * (1 - run) + (6.44 + s * .6) * run); const p = this.ph, sw = Math.sin(p), A = k * (.44 + run * .42);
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
    this.body.rotation.y = this.face + (ride ? 0 : run * this.turn);
    if (run && !ride) { this.stride(run, !mode); this.ran = true; } else this.rested();
  }
}

// ---------- trams follow the rails of the map ----------
class Tram {
  constructor(w) { this.w = w; this.trail = []; }
  place(o, rev, at) { this.o = o; this.rev = rev; this.d = at; this.trail.length = 0; this.measure(); }
  measure() { const p = this.o.p, n = p.length / 2; this.pt = Array.from({ length: n }, (_, i) => { const k = (this.rev ? n - 1 - i : i) * 2; return [p[k] / 10, p[k + 1] / 10]; }); this.len = 0; this.at = [0]; for (let i = 1; i < n; i++) this.at.push(this.len += Math.hypot(this.pt[i][0] - this.pt[i - 1][0], this.pt[i][1] - this.pt[i - 1][1])); }
  step(ds) {
    this.d += ds;
    for (let g = 0; this.d > this.len && g < 8; g++) {
      const n = this.pt.length, e = this.pt[n - 1], b = this.pt[n - 2], k = `${Math.round(e[0] * 10)},${Math.round(e[1] * 10)}`, dir = Math.atan2(e[1] - b[1], e[0] - b[0]);
      const c = (this.w.rail.get(k) || []).filter(o => o !== this.o).map(o => { const p = o.p, rev = !(p[0] === Math.round(e[0] * 10) && p[1] === Math.round(e[1] * 10)), n = p.length, q = rev ? [p[n - 4], p[n - 3]] : [p[2], p[3]]; let a = Math.abs(Math.atan2(q[1] / 10 - e[1], q[0] / 10 - e[0]) - dir); if (a > Math.PI) a = 2 * Math.PI - a; return { o, rev, a }; }).filter(q => q.a < .9);
      if (!c.length) return false;
      c.sort((a, b) => a.a - b.a); const q = c[0]; this.d -= this.len; this.o = q.o; this.rev = q.rev; this.measure();
    }
    let i = 1; while (i < this.at.length - 1 && this.at[i] < this.d) i++;
    const a = this.pt[i - 1], b = this.pt[i], L = this.at[i] - this.at[i - 1] || 1, t = (this.d - this.at[i - 1]) / L, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
    const x = a[0] + dx * L * t, z = a[1] + dz * L * t;
    this.x = this.x === undefined || Math.hypot(x - this.x, z - this.z) > 12 ? x : this.x + (x - this.x) * .25; this.z = this.z === undefined || Math.hypot(z - this.z, x - this.x) > 12 ? z : this.z + (z - this.z) * .25;
    this.y = this.w.height(this.x, this.z, this.y ?? 60); this.trail.unshift([this.x, this.y, this.z]); if (this.trail.length > 700) this.trail.length = 700;
    return this.x > X0 + 20 && this.x < X0 + W - 20 && this.z > Z0 + 20 && this.z < Z0 + D - 20;
  }
  behind(m) { let d = 0; for (let i = 1; i < this.trail.length; i++) { const a = this.trail[i - 1], b = this.trail[i]; d += Math.hypot(a[0] - b[0], a[2] - b[2]); if (d >= m) return b; } return null; }
}

// ---------- cars keep to the lanes ----------
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
class Car {
  constructor(w) { this.w = w; this.v = 0; this.max = 8 + Math.random() * 4; this.tone = Math.random(); }
  place(e) { this.p = [[e.x - e.uz * e.off, e.z + e.ux * e.off]]; this.at = [0]; this.e = e; this.d = 4; this.i = 1; this.y = e.o.b ? undefined : this.w.land(e.x, e.z); /* a street under a bridge */ this.wait = this.honk = this.zeb = 0; this.v = this.max * .7; this.go(0); this.a = this.to; }
  // adds the next stretch of lane to the end of the line
  more() {
    const e = this.e, c = e.next, f = q => e.ux * q.ux + e.uz * q.uz, n = c.length === 1 || Math.random() < .3 ? c[Math.floor(Math.random() * c.length)] : c.reduce((a, b) => f(b) > f(a) ? b : a), k = e.ux * n.uz - e.uz * n.ux, t = f(n);
    if (t < -.3 && k < 0) { this.add(e.X - e.uz * e.off, e.Z + e.ux * e.off); this.add(n.x - n.uz * n.off, n.z + n.ux * n.off); }
    else if (Math.abs(k) < .25) { const o = (e.off + n.off) / 2, l = Math.hypot(e.ux + n.ux, e.uz + n.uz); this.add(e.X - (e.uz + n.uz) / l * o, e.Z + (e.ux + n.ux) / l * o); }
    else this.add(e.X + (n.ux * e.off - e.ux * n.off) / k, e.Z + (n.uz * e.off - e.uz * n.off) / k); // where the two lanes meet
    this.e = n;
  }
  add(x, z) { const n = this.p.length, [a, b] = this.p[n - 1], l = Math.hypot(x - a, z - b); if (l < .3 || (x - a) * this.e.ux + (z - b) * this.e.uz <= 0) return; // very short pieces must not make it double back
    this.p.push([x, z]); this.at.push(this.at[n - 1] + l); }
  point(d) { const { p, at } = this; let i = this.i; while (i > 1 && at[i - 1] > d) i--; while (i < at.length - 1 && at[i] < d) i++; const k = Math.max(0, Math.min(1, (d - at[i - 1]) / (at[i] - at[i - 1]))); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; }
  // the spot on the road, with the corners rounded off
  soft(d) { let x = 0, z = 0; for (let k = -2; k <= 2; k++) { const q = this.point(d + k * 1.65); x += q[0] / 5; z += q[1] / 5; } return [x, z]; }
  go(ds) {
    this.d += ds; for (let g = 0; (this.at.length < 2 || this.at[this.at.length - 1] < this.d + 45) && g < 90; g++) this.more();
    while (this.i < this.at.length - 1 && this.at[this.i] < this.d) this.i++;
    if (this.i > 12) { this.p.splice(0, this.i - 6); this.at.splice(0, this.i - 6); this.i = 6; }
    const [x, z] = this.soft(this.d), [u, v] = this.soft(this.d + 1.5); this.x = x; this.z = z; if (Math.hypot(u - x, v - z) > .2) this.to = Math.atan2(u - x, v - z); this.y = this.w.height(x, z, this.y ?? 60);
    // where the car will be over the next 28 metres
    this.path = []; for (let k = 0; k <= 14; k++) this.path.push(this.soft(this.d + k * 2));
  }
  // how far ahead something stands in the way, no more than r to the side; Infinity if it does not
  ahead(q, r) { if (Math.abs(q.x - this.x) > 32 || Math.abs(q.z - this.z) > 32) return Infinity; for (let k = 0; k < this.path.length; k++) if (Math.hypot(this.path[k][0] - q.x, this.path[k][1] - q.z) < r) return k * 2; return Infinity; }
}
const shape = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); return s; };
const extrude = (pts, w, bevel = .06) => { const g = new THREE.ExtrudeGeometry(shape(pts), { depth: w - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1 }); g.translate(0, 0, -w / 2 + bevel); g.rotateY(-Math.PI / 2); return g; }; // length along z

export class Traffic {
  constructor(w, scene, nCars = 34) {
    this.w = w; this.rails = w.roads.filter(o => o.c === 20 && !o.u);
    const paint = merge([extrude([[-2.15, .32], [2.12, .32], [2.17, .62], [1.95, .84], [1.05, .95], [.5, 1.36], [-1.05, 1.42], [-1.85, .98], [-2.14, .92]], 1.76)]);
    const wheel = (x, z) => { const g = new THREE.CylinderGeometry(.32, .32, .22, 14); g.rotateZ(Math.PI / 2); g.translate(x, .32, z); return g; }, bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); return g; };
    const glass = extrude([[.98, .97], [.48, 1.31], [-1.02, 1.36], [-1.68, .99]], 1.79, .02);
    const rest = merge([glass, wheel(.78, 1.32), wheel(-.78, 1.32), wheel(.78, -1.3), wheel(-.78, -1.3), bx(1.78, .16, 4.1, 0, .3, 0), bx(.34, .13, .1, .6, .68, 2.12), bx(.34, .13, .1, -.6, .68, 2.12), bx(.34, .14, .08, .6, .78, -2.18), bx(.34, .14, .08, -.6, .78, -2.18), bx(.52, .12, .06, 0, .48, 2.2), bx(.52, .12, .06, 0, .6, -2.2)], ['#0d1113', '#151515', '#151515', '#151515', '#151515', '#1c1c1c', '#f4f1e4', '#f4f1e4', '#a01a12', '#a01a12', '#e9e9e2', '#e9e9e2']);
    this.a = new THREE.InstancedMesh(paint, new THREE.MeshStandardMaterial({ roughness: .28, metalness: .35 }), nCars); this.b = new THREE.InstancedMesh(rest, shining(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), 'c.r>.87?vec3(3.2,3.,2.5):c.r>.3&&c.g<.05?vec3(1.6,.05,.02):vec3(0.)'), nCars); // the lamps are known by their colours
    this.c = new THREE.InstancedMesh(...beam(), nCars); this.c.renderOrder = 1; this.c.frustumCulled = false; scene.add(this.c);
    const cols = ['#e8e6e0', '#2a2d31', '#8b9196', '#5b6268', '#7c1f1c', '#24405f', '#c9c6bd', '#3c4a3c', '#16181a'], c = new THREE.Color();
    this.cars = Array.from({ length: nCars }, (_, i) => { this.a.setColorAt(i, c.set(cols[i % cols.length])); return new Car(w); });
    for (const m of [this.a, this.b]) { m.castShadow = true; m.frustumCulled = false; scene.add(m); }
    // trams in the city's yellow and red
    const seg = () => { const g = merge([bx(2.35, .72, 8.4, 0, .75, 0), bx(2.35, .3, 8.4, 0, 1.25, 0), bx(2.3, 1.15, 8.3, 0, 1.95, 0), bx(2.35, .5, 8.4, 0, 2.75, 0), bx(1.7, .3, 6, 0, 3.15, 0), bx(2, .35, 7.4, 0, .28, 0), ...[-3, -1, 1, 3].map(z => bx(2.36, 1.15, .14, 0, 1.95, z))], ['#c8201c', '#f3c01c', '#10171a', '#f3c01c', '#8b8b88', '#1b1b1b', '#e5b51a', '#e5b51a', '#e5b51a', '#e5b51a']); return new THREE.Mesh(g, this.tm ??= shining(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .1 }), 'c.r<.008?vec3(.85,.72,.5):vec3(0.)')); };
    this.trams = this.rails.length ? Array.from({ length: 4 }, () => { const s = [seg(), seg(), seg()]; s.forEach(m => { m.castShadow = true; scene.add(m); }); return Object.assign(new Tram(w), { s, v: 8, max: 9 }); }) : [];
    this.M = new THREE.Matrix4(); this.O = new THREE.Object3D();
  }
  spawn(f, p, lo, hi) {
    for (let k = 0; k < 60; k++) { const o = this.rails[Math.floor(Math.random() * this.rails.length)], d = Math.hypot(o.p[0] / 10 - p.x, o.p[1] / 10 - p.z); if (d < lo || d > hi) continue; f.x = f.y = undefined; f.place(o, Math.random() < .5, 0); let ok = true; for (let i = 0; i < 90 && ok; i++) ok = f.step(.35); if (ok) return true; }
    return false;
  }
  spawnCar(f, p, lo, hi) {
    const S = this.w.streets;
    for (let k = 0; k < 12; k++) {
      const a = Math.random() * 6.283, m = Math.sqrt(lo * lo + Math.random() * (hi * hi - lo * lo)), l = S.grid.get(this.w.key(p.x + Math.sin(a) * m, p.z + Math.cos(a) * m)); if (!l) continue;
      const e = l[Math.floor(Math.random() * l.length)]; if (e.o.c > 4 && Math.random() < .6) continue; // more cars on the main streets
      if (this.cars.some(q => q !== f && q.x !== undefined && Math.hypot(q.x - e.x, q.z - e.z) < 14) || Math.hypot(e.x - p.x, e.z - p.z) < 12) continue;
      f.place(e); return true;
    }
    return false;
  }
  // is a car or a tram about to pass this spot
  coming(x, z, ride) {
    for (const f of this.cars) if (f.x !== undefined && f.v > .8 && f.ahead({ x, z }, 3.4) < 6 + f.v * 1.4) return true;
    for (const f of [...this.trams, ...(ride?.state && ride.v > .8 ? [ride] : [])]) { if (f.x === undefined) continue; const dx = x - f.x, dz = z - f.z, h = f.s ? f.behind(4) : null, a = f.s ? h ? Math.atan2(f.x - h[0], f.z - h[2]) : 0 : f.a, ah = dx * Math.sin(a) + dz * Math.cos(a); if (ah > (f.s ? -27 : 0) && ah < 6 + f.v * 2 && Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) < 4) return true; }
    return false;
  }
  // p: what the game looks at; o.player: the player, when out in the street; o.folk: passers-by; o.ride: the ordered car; o.honk(x, z, tone): sounds a horn
  tick(dt, p, { player = null, folk = [], ride = null, honk = null } = {}) {
    const O = this.O, S = this.w.streets; dt = Math.min(dt, .05); this.c.visible = LAMPS.value > 0;
    const walkers = folk.filter(q => q.root.visible && (q.cross || q.asks)).map(q => ({ x: q.root.position.x, z: q.root.position.z, y: q.root.position.y, asks: q.asks }));
    const me = player && (S.onRoad(player.x, player.z) || this.w.ways.find(player.x, player.z, player.y)?.o.road) ? player : null, zebra = !!me && !!S.zebra(me.x, me.z, .8);
    this.cars.forEach((f, i) => {
      const away = f.x === undefined ? 1e9 : Math.hypot(f.x - p.x, f.z - p.z);
      if (away > 360 && !this.spawnCar(f, p, this.warm ? 130 : 12, 340)) { f.x = undefined; O.position.set(0, -99, 0); O.updateMatrix(); this.a.setMatrixAt(i, O.matrix); this.b.setMatrixAt(i, O.matrix); this.c.setMatrixAt(i, O.matrix); return; }
      const reach = 8 + f.v * .5; let stop = false;
      for (const q of this.cars) { // the car in front, or one crossing; not one coming the other way
        if (q === f || q.x === undefined || Math.abs(q.y - f.y) > 3) continue; const d = f.ahead(q, 1.9), c = Math.cos(q.a - f.a); if (d < 2 && c < .7 || d > reach || c < -.5) continue;
        if (c < .7 && i < this.cars.indexOf(q) && q.ahead(f, 1.9) < 12) continue; stop = true; break; // of two that block each other, one goes first
      }
      if (ride?.state && ride.x !== undefined && Math.cos(ride.a - f.a) > 0 && f.ahead(ride, 1.9) <= reach) stop = true;
      for (const q of walkers) { if (Math.abs(q.y - f.y) > 3) continue; const d = f.ahead(q, q.asks ? 4.5 : 3.2); if (d <= reach && d >= (q.asks ? 3 + f.v * .45 : 0)) { stop = true; break; } }
      f.honk -= dt; let block = false;
      if (me && Math.abs(me.y - f.y) < 3) { // 5.6 metres is the whole width of the roadway, also when the player stands in the other lane
        const hit = f.ahead(me, 1.9), wide = f.ahead(me, 5.6); if (hit <= reach || zebra && wide > 0 && wide <= reach) stop = true;
        block = hit < 28 || wide > 0 && wide < (zebra ? 18 : 26);
      }
      f.zeb = block && zebra ? f.zeb + dt : 0; // on a zebra crossing the driver waits a while before losing patience
      if (block && (!zebra || f.zeb > 4) && f.honk <= 0 && honk) { honk(f.x, f.z, f.tone); f.honk = 1.6 + Math.random() * 2.2; }
      let max = f.max; const bend = Math.abs(turn(Math.atan2(f.path[5][0] - f.path[3][0], f.path[5][1] - f.path[3][1]) - f.to)); max *= 1 - .6 * Math.min(1, bend);
      f.v += ((stop ? 0 : max) - f.v) * Math.min(1, dt * (stop ? 4 : max < f.v ? 2 : .8)); if (stop && f.v < .15) f.v = 0; f.wait = stop && f.v < .3 ? f.wait + dt : 0;
      if (f.wait > 12 && away > 60) { f.x = undefined; return; }
      f.go(f.v * dt); f.a += turn(f.to - f.a) * Math.min(1, dt * 12);
      if (f.x < X0 + 20 || f.x > X0 + W - 20 || f.z < Z0 + 20 || f.z > Z0 + D - 20) { f.x = undefined; return; }
      const hy = this.w.height(f.x + Math.sin(f.a) * 2, f.z + Math.cos(f.a) * 2, f.y);
      O.position.set(f.x, f.y, f.z); O.rotation.set(-Math.atan2(hy - f.y, 2) * .8, f.a, 0, 'YXZ'); O.updateMatrix(); this.a.setMatrixAt(i, O.matrix); this.b.setMatrixAt(i, O.matrix); this.c.setMatrixAt(i, O.matrix);
    });
    this.a.instanceMatrix.needsUpdate = this.b.instanceMatrix.needsUpdate = this.c.instanceMatrix.needsUpdate = true;
    for (const f of this.trams) {
      if (this.hush) { f.x = undefined; f.s.forEach(m => m.visible = false); continue; } // the player drives the tram, see tram.js
      const away = f.x === undefined ? 1e9 : Math.hypot(f.x - p.x, f.z - p.z);
      if (away > 520 && !this.spawn(f, p, this.warm ? 180 : 40, 500)) { f.s.forEach(m => m.visible = false); continue; }
      const h = f.behind(4), near = h && Math.hypot(p.x - f.x, p.z - f.z) < 9; f.v += ((near ? 0 : f.max) - f.v) * dt * 1.5;
      if (!f.step(f.v * dt)) { f.x = undefined; f.s.forEach(m => m.visible = false); continue; }
      f.s.forEach((m, i) => { const a = i ? f.behind(i * 8.9) : f.trail[0], b = f.behind(i * 8.9 + 8.4); m.visible = !!(a && b); if (!m.visible) return; m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.rotation.y = Math.atan2(a[0] - b[0], a[2] - b[2]); });
    }
    this.warm = true;
  }
}

// ---------- passers-by ----------
export class Crowd {
  constructor(w, scene, src, n = 14) { this.w = w; this.p = Array.from({ length: n }, (_, i) => { const q = new Person(src[i % src.length]); q.root.visible = false; q.root.scale.setScalar(.95 + Math.random() * .08); scene.add(q.root); q.max = 1.1 + Math.random() * .5; q.off = (Math.random() - .5) * .7; return q; }); }
  tick(dt, p, solid = [], coming = () => false) {
    const w = this.w, S = w.streets, N = S.pave, R = this.reach || 95; // how far from p they walk
    for (const q of this.p) {
      const r = q.root.position, d = q.n === undefined ? 1e9 : Math.hypot(r.x - p.x, r.z - p.z);
      if (d > R) {
        q.root.visible = false; const a = Math.random() * 6.283, m = (this.warm ? R * .47 : 8) + Math.random() * R * .47, n = w.node(p.x + Math.sin(a) * m, p.z + Math.cos(a) * m, N); if (n < 0 || S.onRoad(N.nx[n], N.nz[n], .55)) continue;
        if (Math.hypot(N.nx[n] - p.x, N.nz[n] - p.z) > R - 3) continue; q.n = n; q.from = -1; q.stuck = 0; q.cross = q.asks = false; r.set(N.nx[n] + q.off, 0, N.nz[n] + q.off); this.next(q); continue;
      }
      const tx = N.nx[q.to] + q.off, tz = N.nz[q.to] + q.off, dx = tx - r.x, dz = tz - r.z, l = Math.hypot(dx, dz), near = Math.hypot(p.x - r.x, p.z - r.z) < .9;
      if (l < .4) { q.from = q.n; q.n = q.to; this.next(q); continue; }
      let v = near && dx * (p.x - r.x) + dz * (p.z - r.z) > 0 ? .25 : q.max; const ox = r.x, oz = r.z;
      q.cross = S.onRoad(r.x, r.z) || S.onRail(r.x, r.z); // on the roadway or the tram track
      // at the kerb: look first, and wait until the cars have stopped
      const ex = r.x + dx / l * .7, ez = r.z + dz / l * .7; q.asks = false; if (!q.cross && (S.onRoad(ex, ez) || S.onRail(ex, ez))) { q.asks = true; if (coming(r.x + dx / l * 2.5, r.z + dz / l * 2.5)) v = 0; }
      if (q.cross) v = Math.max(v, 1.5);
      r.x += dx / l * v * dt; r.z += dz / l * v * dt; const sx = r.x - p.x, sz = r.z - p.z, sl = Math.hypot(sx, sz); if (sl < .7) { r.x += (sl > .01 ? sx / sl : 1) * (.7 - sl); r.z += (sl > .01 ? sz / sl : 0) * (.7 - sl); }
      for (const [c, m] of solid) { const cx = r.x - c.x, cz = r.z - c.z, cl = Math.hypot(cx, cz); if (cl < m && cl > .01) { r.x = c.x + cx / cl * m; r.z = c.z + cz / cl * m; if (l < m + .5) { q.from = q.n; q.n = q.to; this.next(q); } } }
      // nobody gets pushed off the pavement; whoever cannot go on turns round, and then leaves
      if (S.onRoad(r.x, r.z) && !S.zebra(r.x, r.z, 1.2)) { r.x = ox; r.z = oz; if (!q.stuck) { const n = q.n; q.n = q.to; q.to = n; } q.stuck += dt; if (q.stuck > 3) { q.n = undefined; q.root.visible = false; continue; } } else if (v) q.stuck = Math.max(0, q.stuck - dt * .5);
      r.y = w.height(r.x, r.z, r.y + .5); let a = Math.atan2(dx, dz) - q.root.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); q.root.rotation.y += a * Math.min(1, dt * 6);
      q.root.visible = !w.inside(r.x, r.z); if (q.root.visible) q.tick(dt, v);
    }
    this.warm = true;
  }
  next(q) { const a = this.w.streets.pave.adj[q.n], c = a.filter(n => n !== q.from); q.to = c.length ? c[Math.floor(Math.random() * c.length)] : a[0]; }
}

export function makeScooter() {
  const cyl = (r, h, x, y, z, rx = 0, rz = 0) => { const g = new THREE.CylinderGeometry(r, r, h, 12); g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; }, bx = (a, b, c, x, y, z) => { const g = new THREE.BoxGeometry(a, b, c); g.translate(x, y, z); return g; };
  const g = merge([bx(.17, .07, .8, 0, .15, 0), cyl(.11, .05, 0, .11, .52, 0, Math.PI / 2), cyl(.11, .05, 0, .11, -.5, 0, Math.PI / 2), cyl(.022, 1.02, 0, .64, .5, -.1), cyl(.017, .52, 0, 1.15, .45, 0, Math.PI / 2), bx(.06, .06, .05, 0, 1.12, .49), cyl(.026, .12, .21, 1.15, .45, 0, Math.PI / 2), cyl(.026, .12, -.21, 1.15, .45, 0, Math.PI / 2)], ['#1b5fb4', '#151515', '#151515', '#1b5fb4', '#2a2a2a', '#f1ede0', '#111', '#111']);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45 })); m.castShadow = true; return m;
}
