// The 4th floor of the Snowflake office at Kasprzaka 4, where the coffee side quest takes place.
// The room stands at its true height inside the landmark. The landmark's glass is drawn from outside only,
// so from in here the windows look out on the real city.
import * as THREE from './lib/three.module.min.js';
import { merge } from './world.js';
import { Person, texture } from './actors.js';
import { picture } from './landmarks/kit.js';

const HX = 8, HZ = 5.6, H = 3.05, FLOOR = 14.2; // half width, half depth and height of the room; the 4th floor above the ground
const MID = [-13.2, 50]; // the middle of the room in the landmark's own frame: the corner of the building on Kasprzaka
const TABLE = [-4.2, 3.1], SEAT = .8, MACHINE = [7.55, 0], LIFT = [5.2, -HZ];
export const COFFEES = [ // [colour in the cup, height of the cup, radius]
  ['#3a2013', .06, .032], ['#c79a6b', .075, .045], ['#2a170d', .1, .042],
];
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Paweł is put together from two Rocketbox avatars that share a skeleton: the head and legs of m013, the short-sleeved top and arms of m002.
// The textures are made by tools/make_pawel.py; here come a fuller face and figure, a smile and round glasses.
function makePawel(src, topSrc, frame) {
  const q = new Person(src), one = V(1, 1, 1), bell = (v, m, w) => Math.exp(-(((v - m) / w) ** 2));
  const cloth = (part, side) => new THREE.MeshStandardMaterial({ map: texture(`./models/pawel_${part}.webp`), roughness: .8, side });
  q.root.updateMatrixWorld(true);
  const neckline = a => 148.2 + 7 * ((1 - Math.cos(a)) / 2) ** .8; // its height at an angle from the front
  // the height of the shoulders r cm from the middle of the neck
  const SLOPE = [[0, 1.25, 45, 1], [45, 1, 75, .55], [75, .55, 90, .55], [90, .55, 180, 1.1]], slope = a => { a = Math.abs(a) * 180 / Math.PI; const [a0, k0, a1, k1] = SLOPE.find(s => a <= s[2]) ?? SLOPE[3]; return THREE.MathUtils.lerp(k0, k1, (a - a0) / (a1 - a0)); }, shoulder = (a, r) => neckline(a) - slope(a) * (r - 7.3);
  // a copy of a model's triangles for which keep(part, u, v, height) holds, reshaped. Coordinates are the model's own centimetres: x to the side, z up, -y to the front
  const pick = (mesh, part, keep) => {
    const from = mesh.geometry, mats = [mesh.material].flat(), at = from.attributes, no = i => from.index ? from.index.getX(i) : i, ids = []; for (const r of from.groups) if (mats[r.materialIndex].userData.part === part) for (let i = r.start; i < r.start + r.count; i += 3) { const [A, B, C] = [no(i), no(i + 1), no(i + 2)], mean = (a, k) => (a.getComponent(A, k) + a.getComponent(B, k) + a.getComponent(C, k)) / 3; if (keep(mean(at.uv, 0) * 1024, (1 - mean(at.uv, 1)) * 1024, mean(at.position, 2))) ids.push(A, B, C); }
    const geo = new THREE.BufferGeometry(); for (const [name, a] of Object.entries(at)) { const n = a.itemSize, out = new a.array.constructor(ids.length * n); ids.forEach((id, i) => { for (let k = 0; k < n; k++) out[i * n + k] = a.array[id * n + k]; }); geo.setAttribute(name, new THREE.BufferAttribute(out, n, a.normalized)); }
    const p = geo.attributes.position, smooth = THREE.MathUtils.smoothstep;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (part === 'head') {
        const neck = smooth((1 - geo.attributes.uv.getY(i)) * 1024, 455, 540), side = Math.min(1, Math.abs(x) / 5); // the texture runs down from the jaw to the neck
        x *= 1 + (.27 * bell(z, 162, 7.5) * side + .07 * bell(z, 172, 9)) * (1 - neck) + .2 * smooth(z, 173, 181); // full cheeks, and a crown that is not pointed
        if (z < 163 && y < -2) { const c = bell(z, 156.5, 4) * bell(x, 0, 7); y -= 1.1 * c; z -= .9 * c; } // chin
        const slim = 1 - .1 * neck * (1 - smooth(z, 151, 160)); x *= slim; y *= slim; // so that the collar goes round the neck
      }
      else if (part === 'body' && z > 84 && Math.abs(x) < 25) { const t = bell(z, 106, 17) * (1 - THREE.MathUtils.smoothstep(Math.abs(x), 17, 25)); x *= 1 + .12 * t; y = y < 0 ? y - 4.5 * t * bell(x, 0, 15) : y * (1 + .06 * t); } // round the middle
      if (part === 'body' && z > 142) { // the folded collar of the shirt is pressed flat, because Paweł wears another one, turned up
        const r = Math.hypot(x, y - .3), a = Math.atan2(x, .3 - y), k = slope(a), flat = shoulder(a, r) - .35, t = 1 - smooth(r, 12, 14);
        if (r > 6 && z > flat && t > 0) { z += (flat - z) * t; const n = V(x / r * k, (y - .3) / r * k, 1).normalize().lerp(V(0, 0, 0).fromBufferAttribute(geo.attributes.normal, i), 1 - t).normalize(); geo.attributes.normal.setXYZ(i, n.x, n.y, n.z); }
      }
      p.setXYZ(i, x, y, z);
    }
    return geo;
  };
  const find = r => { let m; r.traverse(o => { if (o.isSkinnedMesh) m ??= o; }); return m; }, base = find(q.root), top = find(topSrc), bones = {}; q.root.traverse(o => { if (o.isBone) bones[o.name] ??= o; });
  const legs = (u, v, z) => z < 110 && v < 471 && (u < 311 || u > 713), add = (mesh, geo, mat) => { const m = new THREE.SkinnedMesh(geo, mat); m.position.copy(mesh.position); m.quaternion.copy(mesh.quaternion); m.scale.copy(mesh.scale); base.parent.add(m); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(mesh.skeleton.bones.map(b => bones[b.name]), mesh.skeleton.boneInverses), mesh.bindMatrix); m.castShadow = true; m.frustumCulled = false; };
  add(base, pick(base, 'head', () => true), cloth('head', THREE.FrontSide));
  add(base, pick(base, 'body', (u, v, z) => legs(u, v, z) || z < 15), cloth('legs', THREE.DoubleSide)); // trousers and shoes
  add(top, pick(top, 'body', (u, v, z) => !legs(u, v, z) && z > 20 && !(v > 885 && z > 140)), cloth('top', THREE.DoubleSide)); base.removeFromParent();
  // the collar is turned up: it rises from the neckline, leans outwards and leaves the front open, with a point on each side
  const sheet = (N, W, at, color) => { // a cloth of N by W squares; at gives the place in the model's centimetres and the shade
    const pos = [], col = [], idx = []; for (let i = 0; i <= N; i++) for (let k = 0; k <= W; k++) { const [x, y, z, c] = at(i / N, k); pos.push(...V(x, y, z).applyMatrix4(base.matrixWorld).toArray()); col.push(c, c, c); if (i < N && k < W) { const j = i * (W + 1) + k; idx.push(j, j + W + 1, j + 1, j + 1, j + W + 1, j + W + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, vertexColors: true, roughness: .8, side: THREE.DoubleSide })); m.castShadow = true; q.bones.Spine2.b.attach(m);
  }, round = (a, r, z, c) => [Math.sin(a) * r, .3 - Math.cos(a) * r, z, c], { lerp: mix, smoothstep } = THREE.MathUtils;
  sheet(56, 13, (u, k) => { // up the outside, over the edge and down the inside
    const out = k < 7, t = (out ? k : 13 - k) / 6, open = mix(.12, .62, t), a = open + (Math.PI * 2 - open * 2) * u, back = (1 - Math.cos(a)) / 2;
    return round(a, mix(mix(7.7, 7.1, back), mix(11.6, 9.4, back), t ** 1.3) - (out ? 0 : .3), neckline(a) - 1.2 + mix(8.8, 7.6, back) * t, out ? .87 : .7);
  }, '#62b0e9');
  sheet(56, 6, (u, k) => { const a = (u * 2 - 1) * Math.PI, r = 7 + k * mix(.38, .9, smoothstep(Math.abs(a), .15, 1)); return round(a, r, shoulder(a, r) - .7 * (k / 6) ** 3, 1); }, '#63b1ea'); // the cloth between the collar and the shoulders
  // The models stand at a slight angle to their own feet, so the face looks past the front of the figure. From here on x runs along the line of the eyes and z is where the face looks
  const at = n => q.bones[n].b.getWorldPosition(V(0, 0, 0)), L = at('LEye'), R = at('REye'), g = new THREE.Group(); g.position.copy(L).add(R).multiplyScalar(.5); g.rotation.y = Math.atan2(R.z - L.z, L.x - R.x); g.updateMatrixWorld(true);
  const cm = q.bones.Head.b.getWorldScale(one).x, move = (n, x, y, z) => { const e = q.bones[n]; if (!e) return; const w = at(n).add(V(x, y, z).multiplyScalar(cm).applyQuaternion(g.quaternion)); e.b.position.copy(e.b.parent.worldToLocal(w)); e.b.updateMatrixWorld(true); };
  for (const [s, d] of [['L', 1], ['R', -1]]) { move(s + 'MouthCorner', d * 1.15, 1.2, -.5); move(s + 'Cheek', d * .3, .6, .3); move(s + 'Upperlip', d * .1, .22, 0); move(s + 'MouthBottom', d * .1, -.12, 0); move(s + 'EyeBlinkTop', 0, .26, 0); move(s + 'InnerEyebrow', 0, .3, 0); move(s + 'OuterEyebrow', 0, .25, 0); } move('MUpperLip', 0, .2, 0); move('MBottomLip', 0, -.4, 0);
  // the glasses, in metres from the middle between the eyes: the rims rest on the nose, the arms follow the temples and end behind the ears
  const half = L.distanceTo(R) / 2, rad = .029, wrap = .12, tube = (r, ...p) => g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(c => V(...c))), 24, r, 8), frame));
  for (const d of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(rad, .0027, 8, 40), frame); rim.position.set(d * half, -.002, .039); rim.rotation.y = d * wrap; g.add(rim);
    tube(.0023, [d * (half + rad - .001), .005, .0355], [d * .0715, .006, .026], [d * .08, .006, 0], [d * .0885, .005, -.02], [d * .097, .004, -.045], [d * .1, .002, -.072], [d * .097, -.012, -.092]);
  }
  tube(.0026, [-half + rad - .001, .004, .0425], [0, .008, .0445], [half - rad + .001, .004, .0425]); q.bones.Head.b.attach(g);
  return q;
}

export class Office {
  // at: { t, at, door, yaw } from the landmark; logo: its two sign textures, or null
  constructor(scene, renderer, spot, src, logo) {
    const g = this.g = new THREE.Group(), c = Math.cos(spot.t), s = Math.sin(spot.t); g.position.set(spot.at[0] + MID[0] * c - MID[1] * s, spot.at[1] + FLOOR, spot.at[2] + MID[0] * s + MID[1] * c); g.rotation.y = -spot.t; g.visible = false; scene.add(g); g.updateMatrixWorld(true);
    this.turn = -spot.t; this.y = g.position.y; this.env = this.light(renderer); this.solid = []; this.sets = {}; this.steam = [];
    this.shell(logo); this.kitchen(); this.furniture(); this.build();
    this.pawel = makePawel(src.m013, src.m002, this.mat('#121214', .25)); g.add(this.pawel.root);
    this.mate = new Person(src.f001); this.mate.root.position.set(-3.4, 0, -3.35); g.add(this.mate.root);
    this.cups = [0, 1].map(() => { const cup = new THREE.Group(), white = this.mat('#f4f3ef', .3); const body = new THREE.Mesh(new THREE.CylinderGeometry(1, .78, 1, 20, 1, true), white); white.side = THREE.DoubleSide; const base = new THREE.Mesh(new THREE.CircleGeometry(.78, 20), white); base.rotation.x = Math.PI / 2; base.position.y = -.5; const top = new THREE.Mesh(new THREE.CircleGeometry(.95, 20), this.mat('#3a2013', .25)); top.rotation.x = -Math.PI / 2; const ear = new THREE.Mesh(new THREE.TorusGeometry(.38, .1, 6, 14), white); ear.position.set(1.15, 0, 0); cup.add(body, base, top, ear); cup.userData = { top }; body.castShadow = true; cup.visible = false; g.add(cup); return cup; });
    this.streams = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.005, .004, 1, 6), this.mat('#3a2013', .3)); m.visible = false; g.add(m); return m; });
    this.kind = 0; this.reset();
  }
  // soft light from the ceiling and the windows, for the things in this room only
  light(renderer) {
    const s = new THREE.Scene(), b = (w, h, d, x, y, z, col, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); s.add(m); };
    b(16, .1, 12, 0, -1.6, 0, '#a98a68', .55); b(16, .1, 12, 0, 1.6, 0, '#fff6ea', .8); for (const z of [-3, 0, 3]) b(13, .06, .4, 0, 1.5, z, '#fff3df', 5); b(16, 3.2, .1, 0, 0, -6, '#d9d6cf', .6); b(.1, 3.2, 12, 8, 0, 0, '#d9d6cf', .6); b(16, 3.2, .1, 0, 0, 6, '#ffdcae', 1.5); b(.1, 3.2, 12, -8, 0, 0, '#ffd09a', 2);
    const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
  }
  mat(color, roughness = .7, more = {}) { return new THREE.MeshStandardMaterial({ color, roughness, envMap: this.env, envMapIntensity: .62, envMapRotation: new THREE.Euler(0, -this.turn, 0), ...more }); }
  put(geo, col, set = 'matt') { const s = this.sets[set] ??= [[], []]; s[0].push(geo); s[1].push(col); }
  box(w, h, d, x, y, z, col, set, a = 0) { const q = new THREE.BoxGeometry(w, h, d); if (a) q.rotateY(a); q.translate(x, y, z); this.put(q, col, set); }
  tube(r0, r1, h, x, y, z, col, set, n = 18) { const q = new THREE.CylinderGeometry(r0, r1, h, n); q.translate(x, y, z); this.put(q, col, set); }
  flat(tex, w, h, x, y, z, a, more = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.mat('#fff', .7, { map: tex, transparent: true, ...more })); m.position.set(x, y, z); m.rotation.y = a; this.g.add(m); return m; }
  shade(w, d, x, z, k = .5) { // a soft dark patch where something stands on the floor
    this.soft ??= picture(128, 128, (c, n) => { const r = c.createRadialGradient(n / 2, n / 2, 4, n / 2, n / 2, n / 2); r.addColorStop(0, '#000'); r.addColorStop(.55, '#000a'); r.addColorStop(1, '#0000'); c.fillStyle = r; c.fillRect(0, 0, n, n); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: this.soft, transparent: true, opacity: k, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); m.renderOrder = 1; this.g.add(m);
  }
  block(x, z, w, d) { this.solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); }
  build() {
    const M = { matt: this.mat('#fff', .75, { vertexColors: true, shadowSide: THREE.DoubleSide }), gloss: this.mat('#fff', .28, { vertexColors: true }), metal: this.mat('#fff', .3, { vertexColors: true, metalness: .75, envMapIntensity: .9 }) };
    for (const [k, [geo, col]] of Object.entries(this.sets)) { const m = new THREE.Mesh(merge(geo, col), M[k]); m.castShadow = m.receiveShadow = true; this.g.add(m); } this.sets = {};
  }

  shell(logo) {
    const wood = picture(1024, 1024, (c, w) => { for (let i = 0; i < 8; i++) for (let j = -1; j < 3; j++) { const x = i * 128, y = j * 420 + (i * 173) % 420, k = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43.7) % 1; c.fillStyle = `hsl(${30 + k * 5},${30 + k * 8}%,${54 + k * 10}%)`; c.fillRect(x, y, 128, 420); c.strokeStyle = '#6b4a2c26'; for (let q = 0; q < 7; q++) { c.beginPath(); c.moveTo(x + 9 + q * 17, y); c.bezierCurveTo(x + 2 + q * 17 + k * 14, y + 140, x + 20 + q * 17 - k * 14, y + 280, x + 9 + q * 17, y + 420); c.stroke(); } c.strokeStyle = '#4a321c66'; c.lineWidth = 2; c.strokeRect(x, y, 128, 420); c.lineWidth = 1.4; } });
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(HX * 2 / 1.6, HZ * 2 / 1.6);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(HX * 2 + .7, HZ * 2 + .5), this.mat('#fff', .42, { map: wood })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; this.g.add(f);
    const white = '#e9e7e2', frame = '#3a3a41', blue = '#11567f';
    this.box(HX * 2 + 1, .24, HZ * 2 + 1, 0, H + .12, 0, '#efede8'); this.box(HX * 2 + .4, H, .15, 0, H / 2, -HZ - .075, white); this.box(.15, H, HZ * 2 + .4, HX + .075, H / 2, 0, white); // ceiling, north and east walls
    this.box(6.6, H, .04, -.6, H / 2, -HZ + .02, blue); // the wall with the logo
    if (logo) this.flat(logo.wide, 5.2, 1.016, -.35, 1.95, -HZ + .06, 0, { emissive: '#fff', emissiveMap: logo.wide, emissiveIntensity: .45 });
    this.box(.04, .09, HZ * 2, HX - .02, .045, 0, '#d5d2cb'); this.box(HX * 2, .09, .04, 0, .045, -HZ + .04, '#d5d2cb');
    // windows on Kasprzaka and on the west side; the frames stand behind the fins on the outside
    this.box(HX * 2 + .6, .42, .16, 0, .21, HZ + .12, frame); this.box(HX * 2 + .6, .05, .34, 0, .44, HZ + .03, '#cfccc4'); this.box(HX * 2 + .6, .26, .16, 0, H - .13, HZ + .12, frame);
    this.box(.16, .42, HZ * 2 + .6, -HX - .12, .21, 0, frame); this.box(.34, .05, HZ * 2 + .6, -HX - .03, .44, 0, '#cfccc4'); this.box(.16, .26, HZ * 2 + .6, -HX - .12, H - .13, 0, frame);
    for (const x of [-5.55, -2.9, -.25, 2.39, 5.04, 7.7]) this.box(.09, H, .14, x, H / 2, HZ + .12, frame); for (const z of [3.4, .7, -2, -4.7]) this.box(.14, H, .09, -HX - .12, H / 2, z, frame); this.box(.34, H, .34, -HX - .06, H / 2, HZ + .06, frame);
    // lights
    const lamp = new THREE.MeshBasicMaterial({ color: '#fff4e2' }); for (const z of [-3, 0, 3]) { this.box(13, .1, .16, 0, H - .1, z, '#d8d6d0'); const m = new THREE.Mesh(new THREE.PlaneGeometry(12.9, .1), lamp); m.rotation.x = Math.PI / 2; m.position.set(0, H - .155, z); this.g.add(m); }
    // the lift
    const [x, z] = LIFT; this.box(1.7, 2.45, .1, x, 1.225, z + .03, '#55565d', 'metal'); for (const k of [-1, 1]) this.box(.62, 2.15, .06, x + k * .315, 1.08, z + .08, '#a9adb0', 'metal'); this.box(.012, 2.15, .07, x, 1.08, z + .082, '#1c1d20'); this.box(.11, .22, .05, x + 1.08, 1.15, z + .03, '#2b2c31'); this.box(.035, .035, .06, x + 1.08, 1.18, z + .035, '#29b5e8');
    const four = picture(256, 256, (c, w) => { c.fillStyle = '#11567f'; c.font = '700 220px Barlow, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('4', w / 2, w / 2 + 12); }); this.flat(four, .8, .8, x + 1.75, 1.75, z + .02, 0);
    this.lift = V(x, 0, z + 1.1);
  }

  kitchen() {
    const [x, z] = MACHINE, oak = '#b48a5e', dark = '#2f3036', top = '#e2dfd8';
    this.box(.68, .88, 5, x + .1, .46, z, '#23465c'); this.box(.74, .05, 5.1, x + .07, .92, z, top, 'gloss'); this.box(.6, .1, 4.9, x + .12, .05, z, dark); for (let i = 0; i < 6; i++) { this.box(.01, .74, .008, x - .243, .5, z - 2.5 + i, '#0f2430'); if (i < 5) this.box(.02, .02, .3, x - .25, .82, z - 2 + i, '#c9ccce', 'metal'); }
    this.box(.02, .62, 5, HX - .01, 1.26, z, '#dfe6e8', 'gloss'); this.box(.28, .04, 3.4, HX - .15, 1.72, z + .5, oak); this.box(.28, .04, 3.4, HX - .15, 2.12, z + .5, oak);
    for (let i = 0; i < 9; i++) this.tube(.045, .036, .09, HX - .15, 1.785, z - .95 + i * .19, ['#f4f3ef', '#29b5e8', '#f4f3ef', '#11567f'][i % 4], 'gloss', 14); for (let i = 0; i < 4; i++) this.tube(.06, .06, .2, HX - .15, 2.24, z - .7 + i * .24, ['#8f6a45', '#d8cdb8', '#6e4e34', '#b9c4ba'][i], 'gloss', 14); this.tube(.1, .075, .16, HX - .15, 1.82, z + 1.7, '#a8552f'); for (let i = 0; i < 9; i++) { const q = new THREE.ConeGeometry(.03, .3, 4); q.translate(0, .15, 0); q.rotateZ(.35 + (i % 3) * .3); q.rotateY(i * 2.4); q.translate(HX - .15, 1.88, z + 1.7); this.put(q, i % 2 ? '#4d6b35' : '#5f7f42'); }
    // the coffee machine: body, two spouts, drip tray, buttons
    this.box(.44, .1, .74, x, 1, z, '#1d1e22', 'metal'); this.box(.2, .5, .74, x + .14, 1.24, z, '#c7cacc', 'metal'); this.box(.42, .17, .74, x + .02, 1.46, z, '#c7cacc', 'metal'); this.box(.01, .09, .5, x - .195, 1.47, z, '#121317', 'gloss'); this.box(.3, .012, .6, x - .04, 1.055, z, '#8d9194', 'metal');
    for (const k of [-1, 1]) { this.tube(.035, .03, .07, x - .06, 1.345, z + k * .16, '#1d1e22', 'metal'); this.tube(.014, .012, .04, x - .06, 1.295, z + k * .16, '#c7cacc', 'metal', 10); this.box(.17, .022, .026, x - .16, 1.35, z + k * .16, '#1d1e22'); } for (let i = 0; i < 4; i++) this.box(.012, .026, .026, x - .2, 1.47, z - .15 + i * .1, i === 1 ? '#29b5e8' : '#e8e8e8', 'gloss');
    this.tube(.09, .07, .26, x + .02, 1.68, z - .22, '#3b2a1e', 'gloss'); this.box(.2, .3, .24, x + .02, 1.1, z - .66, '#23242a', 'gloss'); this.tube(.1, .06, .2, x + .02, 1.35, z - .66, '#5a4230', 'gloss');
    this.box(.4, .03, .5, x + .05, .945, z + 1.4, '#9ba0a3', 'metal'); this.tube(.014, .014, .3, x + .24, 1.08, z + 1.4, '#c7cacc', 'metal', 10); this.box(.2, .022, .022, x + .15, 1.23, z + 1.4, '#c7cacc', 'metal');
    this.box(.72, 2, .78, x + .08, 1, z + 3.05, '#c3c7c9', 'metal'); this.box(.03, .5, .03, x - .3, 1.15, z + 2.78, '#55585c', 'metal'); this.block(x + .1, z + .4, .76, 6.1); this.shade(1.5, 7, x - .1, z + .4, .4);
    this.brewAt = V(x - 1, 0, z); this.spouts = [-1, 1].map(k => V(x - .06, 1.062, z + k * .16));
  }

  chair(x, z, a, col = '#d9d4c8') { // a chair that looks towards angle a
    const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c + v * s, z - u * s + v * c], b = (w, h, d, u, y, v, k, set) => { const [X, Z] = P(u, v); this.box(w, h, d, X, y, Z, k, set, a); };
    b(.46, .06, .44, 0, .45, 0, col); b(.44, .4, .05, 0, .72, -.22, col); for (const u of [-.19, .19]) { b(.03, .43, .03, u, .215, .18, '#8a6442'); b(.03, .5, .03, u, .25, -.2, '#8a6442'); } this.shade(.9, .9, x, z, .45);
  }
  plant(x, z, k = 1) {
    this.tube(.2 * k, .15 * k, .4 * k, x, .2 * k, z, '#e2dfd8', 'gloss'); this.tube(.18 * k, .18 * k, .02, x, .39 * k, z, '#3a2c20'); for (let i = 0; i < 14; i++) { const q = new THREE.SphereGeometry(1, 8, 5); q.scale(.085 * k, .012, .27 * k); q.translate(0, 0, .3 * k); q.rotateX(-.35 - (i % 4) * .28); q.rotateY(i * 2.4); q.translate(x, (.62 + (i % 5) * .16) * k, z); this.put(q, ['#3f6b3a', '#4f7f45', '#35592f'][i % 3]); } this.tube(.012 * k, .016 * k, 1 * k, x, .8 * k, z, '#5b4a30', 'matt', 6); this.block(x, z, .4 * k, .4 * k); this.shade(.9 * k, .9 * k, x, z, .6);
  }
  furniture() {
    // the table by the window, for two
    const [x, z] = TABLE; this.tube(.42, .42, .035, x, .735, z, '#c39a6c', 'gloss', 36); this.tube(.03, .03, .7, x, .37, z, '#2f3036', 'metal'); this.tube(.25, .26, .025, x, .015, z, '#2f3036', 'metal', 28); this.shade(1.3, 1.3, x, z, .5); this.chair(x - SEAT, z, Math.PI / 2, '#2a6f97'); this.chair(x + SEAT, z, -Math.PI / 2, '#2a6f97'); this.block(x, z, 2.2, .7);
    this.stand = V(x + 2, 0, z - .9); this.sitAt = V(x - .5, 0, z - 1.1); this.serveAt = V(x + .75, 0, z - .95); // where the guest sits down, and where Paweł puts the cups down
    // desks with a colleague at work
    const code = (rows, bars) => picture(640, 360, (c, w, h) => { c.fillStyle = '#0f1b26'; c.fillRect(0, 0, w, h); c.fillStyle = '#16293a'; c.fillRect(0, 0, w, 30); c.fillStyle = '#29b5e8'; c.fillRect(12, 9, 60, 12); c.font = '600 21px Barlow, sans-serif'; rows.forEach((r, i) => { c.fillStyle = /^(SELECT|FROM|GROUP|JOIN|ORDER)/.test(r) ? '#7fd4f2' : '#dfe7ec'; c.fillText(r, 24, 64 + i * 27); }); bars.forEach((b, i) => { c.fillStyle = i % 2 ? '#29b5e8' : '#7fd4f2'; c.fillRect(380 + i * 34, 330 - b * 2.3, 24, b * 2.3); }); });
    const screens = [code(['SELECT soup, city,', '       COUNT(*) AS bowls', 'FROM grandparents', 'GROUP BY soup, city', 'ORDER BY argument DESC;'], [50, 78, 40, 92, 66, 84, 100]), code(['SELECT line, station', 'FROM metro', 'JOIN scooters', '  USING (street);'], [90, 72, 84, 55, 61, 38, 47])];
    this.box(4.6, .04, .8, -4.5, .74, -2.6, '#d9c3a3', 'gloss'); for (const u of [-6.7, -4.5, -2.3]) this.box(.05, .72, .7, u, .36, -2.6, '#e2dfd8'); this.block(-4.5, -2.75, 4.7, 1.3); this.shade(5.6, 1.7, -4.5, -2.7, .5);
    [-5.6, -3.4].forEach((u, i) => { this.box(.78, .46, .03, u, 1.17, -2.42, '#17181b', 'gloss'); this.box(.05, .3, .04, u, .9, -2.39, '#9a9da0', 'metal'); this.box(.26, .015, .18, u, .765, -2.4, '#9a9da0', 'metal'); this.flat(screens[i], .74, .42, u, 1.17, -2.437, Math.PI, { emissive: '#fff', emissiveMap: screens[i], emissiveIntensity: .8 }); this.box(.42, .015, .14, u, .77, -2.75, '#dfe1e2'); this.chair(u, -3.35, 0, '#4a4d55'); }); this.box(.24, .012, .33, -4.5, .768, -2.6, '#fffbe9', 'matt', .2); this.tube(.042, .034, .09, -2.95, .805, -2.6, '#29b5e8', 'gloss', 14);
    // whiteboard: the whole family feud as a data model
    const plan = picture(1024, 640, (c, w, h) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.lineWidth = 6; c.lineCap = 'round'; c.textAlign = 'center'; c.font = '600 italic 46px Barlow, sans-serif'; const bub = (x, y, t, k) => { c.strokeStyle = c.fillStyle = k; c.strokeRect(x - 130, y - 46, 260, 92); c.fillText(t, x, y + 15); }; bub(210, 150, 'Radom', '#1d5fb8'); bub(210, 430, 'Opoczno', '#c8451f'); bub(780, 290, 'ZUPA', '#2f6b3c'); c.strokeStyle = '#333'; for (const [y, k] of [[150, 255], [430, 325]]) { c.beginPath(); c.moveTo(350, y); c.lineTo(635, k); c.stroke(); c.beginPath(); c.arc(635, k, 7, 0, 7); c.stroke(); } c.fillStyle = '#333'; c.font = '600 italic 38px Barlow, sans-serif'; c.fillText('1 : 1 ???', 500, 420); c.fillText('żur: FIRST or LAST?', 720, 550); });
    this.box(2, 1.3, .03, -6, 1.65, -HZ + .03, '#c9ccce', 'metal'); this.flat(plan, 1.9, 1.19, -6, 1.65, -HZ + .055, 0, { roughness: .35 });
    // sofa, low table, rug
    const rug = picture(256, 256, (c, w) => { c.fillStyle = '#2c4d61'; c.fillRect(0, 0, w, w); c.strokeStyle = '#7fb9d1'; c.lineWidth = 5; c.strokeRect(14, 14, w - 28, w - 28); c.lineWidth = 3; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, x = 44 + i * 42, y = 44 + j * 42; c.beginPath(); c.moveTo(x - Math.cos(a) * 10, y - Math.sin(a) * 10); c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.stroke(); } });
    const r = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), this.mat('#fff', .95, { map: rug, polygonOffset: true, polygonOffsetFactor: -1 })); r.rotation.x = -Math.PI / 2; r.position.set(3.1, .008, 3.3); r.receiveShadow = true; this.g.add(r);
    const S = '#77828a'; this.box(2.1, .3, .85, 3.1, .3, 4.65, S); this.box(2.1, .5, .22, 3.1, .62, 4.98, S); for (const k of [-1, 1]) { this.box(.2, .42, .85, 3.1 + k * 1.1, .42, 4.65, S); this.box(.92, .12, .66, 3.1 + k * .48, .5, 4.56, '#89949b'); this.box(.42, .36, .12, 3.1 + k * .72, .72, 4.76, k > 0 ? '#29b5e8' : '#e9e4d6', 'matt', k * -.25); } this.block(3.1, 4.7, 2.5, .95); this.shade(3, 1.5, 3.1, 4.6, .5);
    this.tube(.45, .45, .03, 3.1, .4, 3.1, '#c39a6c', 'gloss', 32); for (let i = 0; i < 3; i++) this.tube(.016, .016, .4, 3.1 + Math.cos(i * 2.1) * .3, .2, 3.1 + Math.sin(i * 2.1) * .3, '#2f3036', 'metal', 8); this.block(3.1, 3.1, .8, .8); this.box(.3, .02, .22, 3.05, .425, 3.05, '#c8451f', 'gloss', .4);
    this.plant(-7.3, 5, 1.15); this.plant(6.9, 5, 1); this.plant(3.4, -5.1, 1.2); this.plant(-7.4, -4.9, .9);
  }

  // ---- where things are ----
  world(p) { return this.g.localToWorld(p.clone()); }
  local(p) { return this.g.worldToLocal(V(p.x, p.y, p.z)); }
  yaw(a) { return a + this.turn; }
  keep(p, r = .28) { // keeps the player in the room and out of the furniture
    const q = this.local(p); q.x = Math.max(-HX + .32, Math.min(HX - .32, q.x)); q.z = Math.max(-HZ + .4, Math.min(HZ - .35, q.z));
    for (const [a, b, c, d] of this.solid) if (q.x > a - r && q.x < c + r && q.z > b - r && q.z < d + r) { // out by the nearest side that is not in a wall
      const e = [a - r < -HX + .3 ? 9 : q.x - a + r, c + r > HX - .3 ? 9 : c + r - q.x, b - r < -HZ + .38 ? 9 : q.z - b + r, d + r > HZ - .33 ? 9 : d + r - q.z], m = e.indexOf(Math.min(...e)); if (m === 0) q.x = a - r; if (m === 1) q.x = c + r; if (m === 2) q.z = b - r; if (m === 3) q.z = d + r; }
    if (this.state !== 'sit') { const t = this.pawel.root.position, dx = q.x - t.x, dz = q.z - t.z, l = Math.hypot(dx, dz); if (l < .6 && l > .001) { q.x = t.x + dx / l * .6; q.z = t.z + dz / l * .6; } }
    this.g.localToWorld(q); p.x = q.x; p.z = q.z;
  }
  outside(x, y, z) { const q = this.local({ x, y, z }); return Math.abs(q.x) > HX - .18 || Math.abs(q.z) > HZ - .18 || q.y > H - .2 || q.y < .12; }

  // ---- the quest: meet, brew (choosing), make (Paweł walks to the machine), pour, carry, ready, sit, done ----
  reset() { this.state = 'meet'; this.t = 0; this.cups.forEach(c => c.visible = false); this.streams.forEach(s => s.visible = false); this.pawel.root.position.copy(this.stand); this.pawel.root.rotation.y = Math.atan2(LIFT[0] - this.stand.x, LIFT[1] - this.stand.z); }
  stop() { // where the player can do something now: [point in the room, reach, what]
    const p = this.pawel.root.position; return { meet: [p, 2, 'pawel'], brew: [p, 2, 'order'], ready: [this.sitAt, 1.9, 'sit'], done: [p, 1.7, 'again'] }[this.state];
  }
  order(kind) { this.kind = kind; this.state = 'make'; }
  pour() { this.state = 'pour'; this.t = 0; const kind = this.kind; const [col, h, r] = COFFEES[kind]; this.cups.forEach((c, i) => { c.scale.set(r, h, r); c.userData.top.material.color.set(col); c.position.copy(this.spouts[i]).y += h / 2; c.rotation.set(0, Math.PI / 2, 0); c.visible = true; this.streams[i].material.color.set(col); }); }
  walk(dt, to, mode) { // Paweł walks to a place in the room; true when there
    const r = this.pawel.root, dx = to.x - r.position.x, dz = to.z - r.position.z, l = Math.hypot(dx, dz), v = Math.min(1.5, .35 + l * 2), m = Math.min(l, v * dt); if (l > .02) { r.position.x += dx / l * m; r.position.z += dz / l * m; const a = Math.atan2(dx, dz) - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); }
    this.pawel.tick(dt, l > .02 ? v : 0, mode); return l < .03;
  }
  setCups() { const h = COFFEES[this.kind][1]; this.cups.forEach((c, i) => { c.position.set(TABLE[0] + (i ? 1 : -1) * .2, .7525 + h / 2, TABLE[1] + (i ? -1 : 1) * .12); c.rotation.set(0, (i ? -1 : 1) * Math.PI / 2, 0); }); }
  sit() { this.state = 'sit'; this.t = 0; this.sip = [9, 4]; }
  finish() { this.state = 'done'; this.setCups(); this.pawel.root.position.set(TABLE[0] + 1.75, 0, TABLE[1] - 1); }
  // the picture while the two are sitting at the table
  view(cam) { const k = Math.sin(this.t * .12) * .35; cam.position.copy(this.world(V(TABLE[0] + .25 + k, 1.42, TABLE[1] - 2.55))); cam.lookAt(this.world(V(TABLE[0] + k * .25, 1.02, TABLE[1] + .2))); }

  tick(dt, me, pos, talking) {
    this.t += dt; const h = COFFEES[this.kind][1], P = this.pawel, table = .7525;
    this.mate.tick(dt, 0, 'type'); this.mate.root.position.y = 0;
    if (this.state === 'sit') { // both sit; each lifts the cup now and then
      [[me, 1, 0], [P, -1, 1]].forEach(([q, side, i]) => {
        const seat = V(TABLE[0] - side * SEAT, 0, TABLE[1]), a = side * Math.PI / 2; if (q === me) { const w = this.world(seat); pos.copy(w); me.root.position.copy(w); me.root.rotation.set(0, this.yaw(a), 0); me.root.visible = true; } else { q.root.position.copy(seat); q.root.rotation.y = a; }
        let s = (this.t - this.sip[i]) / 3.2; if (s > 1) { this.sip[i] = this.t + 5 + Math.random() * 5; s = 0; } const up = s > 0 ? THREE.MathUtils.smoothstep(s, 0, .3) * (1 - THREE.MathUtils.smoothstep(s, .68, 1)) : 0; q.sip = up; q.tick(dt, 0, q === P && talking && !up ? 'sit talk' : 'sit');
        const c = this.cups[i], rest = V(TABLE[0] - side * .2, table + h / 2, TABLE[1] + side * .12), hand = this.hold(q, V(0, .015, .035)); c.position.lerpVectors(rest, hand, THREE.MathUtils.smoothstep(up, 0, .25)); c.rotation.set(0, a, 0); c.rotateX(-.75 * THREE.MathUtils.smoothstep(up, .8, 1)); c.visible = true;
      }); return;
    }
    if (this.state === 'make') { if (this.walk(dt, this.brewAt, '')) { this.pour(); return 'pour'; } return; }
    if (this.state === 'carry') {
      const there = this.walk(dt, this.serveAt, 'carry'); P.root.updateMatrixWorld(true); this.cups.forEach((c, i) => { c.position.copy(this.hold(P, V(0, .03, .05), i ? 'R' : 'L')); c.rotation.set(0, P.root.rotation.y, 0); });
      if (there) { this.state = 'ready'; this.setCups(); return 'served'; } return;
    }
    if (this.state === 'pour') { const r = P.root; r.rotation.y += Math.atan2(Math.sin(Math.PI / 2 - r.rotation.y), Math.cos(Math.PI / 2 - r.rotation.y)) * Math.min(1, dt * 7); P.tick(dt, 0, ''); } else {
    P.tick(dt, 0, talking ? 'talk' : ''); const to = this.local(pos), d = Math.hypot(to.x - P.root.position.x, to.z - P.root.position.z); if (d < 4.5) { const a = Math.atan2(to.x - P.root.position.x, to.z - P.root.position.z) - P.root.rotation.y; P.root.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 4); } }
    if (this.state === 'pour') { const k = Math.min(1, this.t / 3); this.streams.forEach((s, i) => { s.visible = k < 1; const c = this.spouts[i], y = c.y + h * (.12 + .7 * k), top = 1.28; s.scale.y = top - y; s.position.set(c.x, (top + y) / 2, c.z); }); this.cups.forEach(c => c.userData.top.position.y = -.4 + .75 * k); if (this.t > 3.5) { this.state = 'carry'; return 'poured'; } }
  }
  // the place in front of a hand, in the room's own frame
  hold(q, off, side = 'R') { const b = q.bones[side + 'Finger1'] || q.bones[side + 'Hand'], p = b.b.getWorldPosition(V(0, 0, 0)), r = q.root.getWorldQuaternion(new THREE.Quaternion()); return this.g.worldToLocal(p.add(off.clone().applyQuaternion(r))); }
}
