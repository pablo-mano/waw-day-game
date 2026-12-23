// What is seen before the game starts: a short film of a day in Warsaw, from first light to 16:20, when the story begins,
// and the scenes that go on behind the menu.
import * as THREE from './lib/three.module.min.js';
import { Person, makeScooter } from './actors.js';
import { merge } from './world.js';
import { dove } from './challenges/doves.js';
import { Daylight, END } from './light.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = (t, a = 0, b = 1) => THREE.MathUtils.smootherstep(t, a, b), rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const PALACE = [-601, 638], MARKET = [-196, -1364], DIP = .3; // DIP: seconds of dark on each side of a cut
// where the shots of the film are (the last is the Palace of Culture), built before the start; the menu shows two places more
export const SPOTS = [[975, -850], [-188, -1355], [1560, -270], PALACE];
const MORE = [[30, -550], [-112, -1085]];
const NAMES = { river: ['The Vistula', 'Wisła'], market: ['Old Town Market Square', 'Rynek Starego Miasta'], train: ['Średnicowy Bridge', 'Most Średnicowy'], palace: ['Palace of Culture', 'Pałac Kultury i Nauki'], ride: ['Krakowskie Przedmieście', 'Krakowskie Przedmieście'], organ: ['Castle Square', 'Plac Zamkowy'] };

// ---------- pigeons: pecking on the ground, startled, or circling in the air ----------
class Flock {
  constructor(world, n = 44) {
    this.w = world; this.time = { value: 0 }; const mat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 }), air = mat();
    air.onBeforeCompile = s => { s.uniforms.beat = this.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float beat;attribute vec2 wing;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{float o=max(0.,abs(position.x)-.05);transformed.y+=o*sin(beat*wing.y+wing.x)*1.5;transformed.x*=1.-.12*abs(sin(beat*wing.y+wing.x));}'); };
    const [a, b] = [false, true].map(f => { const m = new THREE.InstancedMesh(dove(f), f ? air : mat(), n); m.frustumCulled = false; m.castShadow = true; world.group.add(m); return m; }); this.sit = a; this.fly = b;
    this.p = Array.from({ length: n }, () => ({ a: V(), b: V(), v: V(), yaw: 0, f: [rnd(0, 6.3), rnd(0, 6.3), rnd(0, 6.3)], s: rnd(.8, 1.2) }));
    b.geometry.setAttribute('wing', new THREE.InstancedBufferAttribute(new Float32Array(this.p.flatMap(q => [q.f[0], 15 + q.s * 4])), 2)); this.O = new THREE.Object3D(); this.show(false);
  }
  show(on) { this.sit.visible = this.fly.visible = on; }
  // on the ground around a spot; they leave at time at, one after another, those nearest to `from` first
  land(x, z, r, at, from) {
    this.show(true); this.mode = 'ground'; this.t = 0;
    for (const q of this.p) { const a = rnd(0, 6.3), d = Math.sqrt(rnd()) * r; q.a.set(x + Math.cos(a) * d, 0, z + Math.sin(a) * d); q.a.y = this.w.height(q.a.x, q.a.z); q.yaw = rnd(0, 6.3); const u = V(q.a.x - from.x, 0, q.a.z - from.z), l = u.length(); q.go = at + l * .035 + rnd(0, .25); q.v.copy(u.divideScalar(l || 1)).multiplyScalar(rnd(4.5, 7)).add(V(rnd(-1.5, 1.5), rnd(3, 5), rnd(-1.5, 1.5))); }
  }
  // follows a moving point, spread out by size
  soar(path, size) { this.show(true); this.mode = 'air'; this.t = 0; this.path = path; this.size = size; }
  spot(q, t, o) { const s = this.size, c = this.path(t - q.f[1] * .12); return o.copy(c).add(V(Math.sin(t * .55 * q.s + q.f[0]) * s, Math.sin(t * .8 * q.s + q.f[1]) * s * .35, Math.cos(t * .5 * q.s + q.f[2]) * s)); }
  tick(dt, now, big) {
    if (!this.mode) return; const t = this.t += dt, O = this.O; this.time.value = now;
    this.p.forEach((q, i) => {
      let up = this.mode === 'air'; O.rotation.set(0, 0, 0); O.scale.setScalar(big);
      if (up) { this.spot(q, t, O.position); this.spot(q, t + .15, q.b); const x = q.b.x - O.position.x, z = q.b.z - O.position.z; O.rotation.set(-Math.atan2(q.b.y - O.position.y, Math.hypot(x, z)) * .6, Math.atan2(x, z), 0, 'YXZ'); }
      else { const k = t - q.go; if (k > 0) { up = true; O.position.copy(q.a).addScaledVector(q.v, k * Math.min(1, .35 + k * .5)); O.position.y = Math.max(q.a.y, O.position.y); O.rotation.set(-.25, Math.atan2(q.v.x, q.v.z), 0, 'YXZ'); } else { O.position.copy(q.a); O.rotation.set(Math.max(0, Math.sin(t * 5 + q.f[0])) * .5, q.yaw, 0, 'YXZ'); } }
      O.updateMatrix(); (up ? this.fly : this.sit).setMatrixAt(i, O.matrix); O.scale.setScalar(0); O.updateMatrix(); (up ? this.sit : this.fly).setMatrixAt(i, O.matrix);
    });
    this.sit.instanceMatrix.needsUpdate = this.fly.instanceMatrix.needsUpdate = true;
  }
}

// ---------- a passenger boat on the Vistula ----------
function boat() {
  const g = new THREE.Group(), bx = (a, b, c, x, y, z) => { const q = new THREE.BoxGeometry(a, b, c); q.translate(x, y, z); return q; }, hull = new THREE.Shape([[-10, 0], [8, 0], [11.5, 1.9], [-10.4, 1.7]].map(p => new THREE.Vector2(...p))), h = new THREE.ExtrudeGeometry(hull, { depth: 4.4, bevelEnabled: false }); h.translate(0, -.5, -2.2); h.rotateY(-Math.PI / 2);
  const rail = []; for (const s of [-1, 1]) { rail.push(bx(.05, .05, 16, s * 2, 4.75, -1)); for (let i = 0; i < 9; i++) rail.push(bx(.05, .8, .05, s * 2, 4.35, -9 + i * 2)); }
  const parts = [[h, '#f1efe8'], [bx(4.44, .3, 18, 0, .55, -1), '#b3231f'], [bx(3.7, 1.9, 13.5, 0, 2.2, -2), '#f4f2ec'], [bx(3.76, .95, 12.6, 0, 2.45, -2), '#1d2a31'], [bx(4.3, .14, 16.4, 0, 3.9, -1), '#e6e3da'], [bx(2.6, 1.3, 2.2, 0, 3.2, 5.6), '#f4f2ec'], [bx(2.66, .6, 2.26, 0, 3.4, 5.6), '#1d2a31'], ...rail.map(r => [r, '#d9d6cc']), [bx(.05, 2, .05, 0, 5, -9.4), '#d9d6cc'], [bx(.03, .32, .9, 0, 5.75, -9.9), '#f4f2ec'], [bx(.03, .32, .9, 0, 5.43, -9.9), '#d42027'], ...[-6, -4, -2, 0, 2].flatMap(z => [-1, 1].map(s => [bx(1.2, .5, .6, s, 4.2, z), '#2f5f9e']))];
  const m = new THREE.Mesh(merge(parts.map(p => p[0]), parts.map(p => p[1])), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5 })); m.castShadow = true; g.add(m);
  // the wake: two arms that fade behind the boat
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 256 }), x = c.getContext('2d'), im = x.createImageData(64, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 64; i++) { const u = Math.abs(i / 31.5 - 1), k = j / 255, arm = Math.exp(-(((u - .12 - k * .8) / .09) ** 2)), mid = Math.exp(-((u / .22) ** 2)) * (1 - k) ** 2; im.data.set([235, 238, 236, 255 * Math.min(1, (arm * .5 + mid * .7) * (1 - k) * (.65 + .35 * Math.random()))], (j * 64 + i) * 4); } x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const w = new THREE.Mesh(new THREE.PlaneGeometry(26, 62), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: .9 })); w.rotation.x = -Math.PI / 2; w.position.set(0, .1, -24); g.add(w); return g;
}

export class Intro {
  // o: scene, world, cam, SUN, sun, hemi, crowd, traffic, scooters, src, place, pages, plate(name, hour), dark(0..1), done()
  constructor(o) {
    Object.assign(this, o); this.day = new Daylight(o); this.focus = V(0, 0, 0); this.look = V(0, 0, 0); this.on = this.film = false; this.i = 0; this.t = 0; this.shift = 0; this.wide = 85; this.clouds = 0; this.still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const g = this.g = new THREE.Group(); this.world.group.add(g); this.flock = new Flock(this.world); this.boat = boat(); this.rider = new Person(this.src.m013); this.scooter = makeScooter(); this.scooter.visible = true; g.add(this.boat, this.rider.root, this.scooter);
    this.sheets = Array.from({ length: 18 }, (_, i) => { const q = this.pages.list[i % this.pages.list.length].m, m = new THREE.Mesh(q.geometry, q.material); g.add(m); return { m, a: rnd(0, 6.3), b: rnd(0, 6.3), u: i / 18, h: rnd(.4, 4.6), s: rnd(-3.5, 3.5) }; });
    const path = this.world.route(121, -243, -54, -861), road = []; for (let i = 0; i + 1 < path.length; i++) { const [a, b] = path[i], [c, d] = path[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / 2)); for (let k = 0; k < n; k++) road.push([a + (c - a) * k / n, b + (d - b) * k / n]); }
    this.road = road.map((_, i) => { let x = 0, z = 0, n = 0; for (let k = Math.max(0, i - 3); k <= Math.min(road.length - 1, i + 3); k++) { x += road[k][0]; z += road[k][1]; n++; } return [x / n, z / n]; }); // two metres apart, with the corners rounded off
    this.crows = t => V(-655 + Math.cos(t * .3 + 2) * 55, 132 + Math.sin(t * .4) * 8, 430 + Math.sin(t * .3 + 2) * 45); this.film_ = this.filmed(); this.loop = this.scenes(); this.hide();
  }
  hide() { this.scooters.mesh.visible = true; this.flock.show(false); this.flock.mode = ''; for (const o of [this.boat, this.rider.root, this.scooter, ...this.sheets.map(s => s.m)]) o.visible = false; }
  at(x, up, z) { return V(x, this.world.land(x, z) + up, z); }

  // ---------- the shots ----------
  // each has: name, d (seconds), near (how far around focus the passers-by keep to the pavements), walk ([x, z, r]: they stroll about a square instead), start(), tick(t, dt), which places the camera and this.look, fov, focus (where people, cars and shadows are), wide (half the size of the area with shadows)
  // The high circle around the Palace is the last shot of the film and the first scene behind the menu
  circle(t) { const a = -2.02 + .021 * (t - 2 * (1 - Math.exp(-t / 2))); return V(PALACE[0] + Math.cos(a) * 400, 172 + Math.sin(t * .1) * 6, PALACE[1] + Math.sin(a) * 400); }
  sail(t) { const P = [[1478, -190], [1350, -400], [1110, -600], [950, -800], [740, -1000]]; let d = t * 5; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, e] = P[i + 1], l = Math.hypot(c - a, e - b); if (d < l || i === P.length - 2) { const k = Math.min(1, d / l); this.boat.position.set(a + (c - a) * k, Math.sin(t * .9) * .05, b + (e - b) * k); const y = Math.atan2(c - a, e - b), q = P[i + 2] ? Math.atan2(P[i + 2][0] - c, P[i + 2][1] - e) : y; this.boat.rotation.set(Math.sin(t * .7) * .006, y + (q - y) * ease(k, .7, 1.3), Math.sin(t * .8) * .012); return; } d -= l; } }
  // sets the timetable so that the train to Praga is d metres along its line now
  call(d) { const T = this.world.trains; if (!T) return; const r = T.runs[0]; for (let s = 0; s < r.every; s += .5) { const h = T.head(r, this.now + s), k = T.head(r, this.now + s + 1); if (Math.abs(h - d) < 9 && k > h + 8) { T.shift = s; return; } } }
  filmed() {
    const pos = this.cam.position, look = this.look;
    return [
      { name: 'river', d: 5.6, h: [4.75, 6.5], fov: 34, wide: 85, start: () => { this.boat.visible = true; this.flock.soar(t => V(925 - t * 9, 14 + t * 1.5, -822 + t * 5), 7); },
        tick: t => { const e = t / 5.6; pos.set(975 - e * 30, 5 + e * e * 9, -850 + e * 14); look.set(-560, 190 + e * 10, 470); this.boat.position.set(898 - t * 3.2, 0, -757 - t * 3.8); this.boat.rotation.set(0, Math.atan2(-.65, -.76), Math.sin(t) * .01); this.focus.set(900, 0, -780); } },
      { name: 'market', d: 3.7, h: [7.1, 8.7], fov: 58, wide: 60, walk: [-188, -1355, 19], start: () => { this.flock.land(-177, -1343, 5, .7, V(-196, 0, -1366)); },
        tick: t => { const e = ease(t / 3.7) * .4 + t / 3.7 * .6; pos.copy(this.at(-164 - e * 5, 1.5 + e * 1.5, -1330 - e * 5)); look.copy(this.at(-215, 6 + e * 2, -1383)); this.focus.copy(this.at(-186, 0, -1354)); } },
      { name: 'train', d: 3.9, h: [10.6, 12.2], fov: 44, wide: 110, start: () => { this.call(985); this.boat.visible = true; this.flock.soar(t => V(1530 - t * 12, 25, -225 + t * 6), 7); },
        tick: t => { const e = t / 3.9; pos.set(1590 - e * 22, 30 - e * 4, -300 + e * 36); look.set(1420 - e * 20, 27, -80); this.sail(6 + t); this.focus.set(1500, 10, -190); } },
      { name: 'palace', d: 6, h: [13.2, END], fov: 58, wide: 260, start: () => this.flock.soar(this.crows, 15),
        tick: t => { const e = ease(t / 6), a = this.at(-520, 15, 330), b = this.circle(0); pos.lerpVectors(a, b, e); pos.y = a.y + (b.y - a.y) * ease(t / 6, .02, .95); look.set(PALACE[0], 135 - 27 * e, PALACE[1]); this.focus.set(PALACE[0], 40, PALACE[1]); } },
    ];
  }
  scenes() {
    const pos = this.cam.position, look = this.look;
    return [
      { name: 'palace', d: 22, fov: 58, wide: 260, start: () => { if (this.flock.path !== this.crows || !this.flock.mode) this.flock.soar(this.crows, 15); },
        tick: t => { pos.copy(this.circle(t)); look.set(PALACE[0], 108, PALACE[1]); this.focus.set(PALACE[0], 40, PALACE[1]); } },
      { name: 'ride', d: 26, fov: 55, wide: 45, near: 60, start: () => { this.gone = 12; this.rider.root.visible = this.scooter.visible = true; this.yaw = null; }, tick: (t, dt) => this.follow(t, dt) },
      { name: 'market', d: 20, fov: 55, wide: 60, walk: [-188, -1355, 19], start: () => this.flock.land(-182, -1350, 6, 7, V(-200, 0, -1368)),
        tick: t => { const a = .72 + t * .012; pos.copy(this.at(MARKET[0] + Math.cos(a) * 37, 2.1 + t * .09, MARKET[1] + Math.sin(a) * 41)); look.copy(this.at(MARKET[0] - 6, 5.5, MARKET[1] - 6)); this.focus.copy(this.at(-188, 0, -1356)); } },
      { name: 'train', d: 24, fov: 46, wide: 110, start: () => { this.call(760); this.boat.visible = true; this.flock.soar(t => V(1455 + t * 3, 27 + Math.sin(t * .3) * 3, -205 + t), 9); },
        tick: t => { pos.set(1378 + t * .8, 19 + t * .15, -240 + t * .5); look.set(1700, 24, -165); this.sail(3 + t * .55); this.focus.set(1480, 10, -180); } },
      { name: 'organ', d: 22, fov: 48, wide: 40, watch: 5, start: () => { this.scooters.mesh.visible = false; /* two stand right in front of the camera */ for (const s of this.sheets) s.m.visible = true; }, tick: t => this.square(t) },
    ];
  }
  // ---- people in a square: there are no pavements to keep to, so they walk from one free place to another
  free(x, z) { return !this.world.inside(x, z) && !this.place.solid.some(([c, r]) => Math.hypot(x - c.x, z - c.z) < r + .5) && !this.world.streets.onRoad(x, z) && !this.world.cafes.some(o => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < o.r.length; i += 2) { a = Math.min(a, o.r[i]); c = Math.max(c, o.r[i]); b = Math.min(b, o.r[i + 1]); d = Math.max(d, o.r[i + 1]); } return x * 10 > a - 5 && x * 10 < c + 5 && z * 10 > b - 5 && z * 10 < d + 5; }); }
  aim(q, [cx, cz, r]) { // a new place to walk to, with nothing in the way
    const p = q.root.position; for (let k = 0; k < 30; k++) { const a = rnd(0, 6.3), d = Math.sqrt(rnd()) * r, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, l = Math.hypot(x - p.x, z - p.z); if (l < 5) continue; let ok = true; for (let i = 0; i <= l && ok; i += .5) ok = this.free(p.x + (x - p.x) * i / l, p.z + (z - p.z) * i / l); if (ok) { q.goal = [x, z]; return; } } q.goal = null; q.rest = 3;
  }
  gather(s) {
    const k = this.place.kazimierzAt, f = this.place.kazimierz, l = Math.hypot(f.x - k.x, f.z - k.z), ux = (f.x - k.x) / l, uz = (f.z - k.z) / l, area = this.area = s.walk || [k.x + ux * 4 - uz * 9, k.z + uz * 4 + ux * 9, 12];
    this.crowd.p.forEach((q, i) => { q.n = undefined; q.goal = null; q.rest = rnd(0, 1); q.root.visible = true; const p = q.root.position;
      if (s.watch && i < s.watch) { const a = [-1.05, .8, 1.15, -.72, 1.5][i], c = Math.cos(a), n = Math.sin(a), r = 3 + (i % 2) * .7; p.set(k.x + (ux * c - uz * n) * r, 0, k.z + (ux * n + uz * c) * r); q.rest = 1e9; q.root.rotation.y = Math.atan2(k.x - p.x, k.z - p.z); }
      else { for (let j = 0; j < 40; j++) { const a = rnd(0, 6.3), d = Math.sqrt(rnd()) * area[2]; p.set(area[0] + Math.cos(a) * d, 0, area[1] + Math.sin(a) * d); if (this.free(p.x, p.z)) break; } this.aim(q, area); }
      p.y = this.world.height(p.x, p.z); });
  }
  stroll(dt) {
    for (const q of this.crowd.p) {
      const p = q.root.position; let v = 0; if (q.goal) { const x = q.goal[0] - p.x, z = q.goal[1] - p.z, l = Math.hypot(x, z); if (l < .3) { q.goal = null; q.rest = rnd(.5, 4); } else { v = q.max; let a = Math.atan2(x, z); for (const o of this.crowd.p) { if (o === q) continue; const dx = o.root.position.x - p.x, dz = o.root.position.z - p.z, d = Math.hypot(dx, dz); if (d < 1.6 && dx * x + dz * z > 0) a += (dx * z - dz * x > 0 ? 1 : -1) * (1.6 - d) * -.7; } // steps aside
        p.x += Math.sin(a) * v * dt; p.z += Math.cos(a) * v * dt; p.y = this.world.height(p.x, p.z, p.y + .5); a -= q.root.rotation.y; q.root.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 6); } }
      else if ((q.rest -= dt) <= 0) this.aim(q, this.area);
      q.tick(dt, v);
    }
  }

  follow(t, dt) { // on a scooter down Krakowskie Przedmieście
    const R = this.road, v = 4.6, at = d => { const f = Math.max(0, Math.min(R.length - 1.001, d / 2)), i = Math.floor(f), k = f - i; return [R[i][0] + (R[i + 1][0] - R[i][0]) * k, R[i][1] + (R[i + 1][1] - R[i][1]) * k]; };
    this.gone += v * dt; const [x, z] = at(this.gone), [a, b] = at(this.gone + 2.5), to = Math.atan2(a - x, b - z), turn = q => Math.atan2(Math.sin(q), Math.cos(q)); this.yaw ??= to; const d = turn(to - this.yaw); this.yaw += d * Math.min(1, dt * 3); this.back = this.back === undefined || t < .1 ? this.yaw : this.back + turn(this.yaw - this.back) * Math.min(1, dt * 1.2);
    const y = this.world.height(x, z), s = this.scooter, r = this.rider.root; s.position.set(x, y, z); s.rotation.set(0, this.yaw, -d * .22, 'YXZ'); r.position.set(x, y + .17, z); r.rotation.copy(s.rotation); this.rider.tick(dt, 0, 'ride');
    const q = this.back + .42 + Math.sin(t * .22) * .2; let far = 5.2; for (let k = 1; k <= far; k += .3) if (this.world.inside(x - Math.sin(q) * (k + .5), z - Math.cos(q) * (k + .5))) { far = Math.max(1.6, k - .3); break; } this.far = t < .1 ? far : this.far + (far - this.far) * Math.min(1, dt * 2);
    this.cam.position.set(x - Math.sin(q) * this.far, y + 1.75, z - Math.cos(q) * this.far); this.look.set(x + Math.sin(this.back) * 2, y + 1.35, z + Math.cos(this.back) * 2); this.focus.set(x, y, z);
  }
  square(t) { // Mr Kazimierz plays, and the pages of the recipe book go by on the wind
    const k = this.place.kazimierzAt, f = this.place.kazimierz, dx = f.x - k.x, dz = f.z - k.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, a = -.5 + t * .02, c = Math.cos(a), s = Math.sin(a), X = ux * c - uz * s, Z = ux * s + uz * c;
    this.cam.position.set(k.x + X * 7.6, k.y + 1.7, k.z + Z * 7.6); this.look.set(k.x, k.y + 1.75, k.z); this.focus.set(k.x + X * 3, k.y, k.z + Z * 3);
    for (const p of this.sheets) { const u = (p.u + t * .045) % 1 * 26 - 13, w = p.s, n = this.now, x = k.x + ux * (2.5 + w) - uz * u, z = k.z + uz * (2.5 + w) + ux * u; p.m.position.set(x, k.y + p.h + Math.sin(n * 1.1 + p.a) * .5 + Math.sin(n * .5 + p.b) * .4, z); p.m.rotation.set(n * 1.3 + p.a, n * .9 + p.b, Math.sin(n * 1.7 + p.a)); }
  }

  // ---------- running them ----------
  start(film) { this.on = true; this.world.stream.ahead = [...SPOTS, ...MORE]; this.film = film && !this.still; this.i = 0; this.go(); }
  get shot() { return (this.film ? this.film_ : this.loop)[this.i]; }
  go(cut = true) { // cut: the picture jumps to another place, and stays dark until the ground and trees there are ready
    const s = this.shot; this.t = 0; this.first = !cut; if (cut) { this.hide(); if (this.world.trains) this.world.trains.shift = 0; this.hold = 2; this.late = performance.now() + 700; for (const q of this.traffic.cars) q.x = undefined; for (const q of this.traffic.trams) q.x = undefined; for (const q of this.crowd.p) { q.n = undefined; q.root.visible = false; } this.crowd.warm = this.traffic.warm = false; }
    this.wide = s.wide; this.crowd.reach = s.near; s.start(); if (cut && (s.walk || s.watch)) this.gather(s); this.plate(s.name && NAMES[s.name], this.film ? s.h[0] : null);
  }
  next() {
    if (!this.film) { this.i = (this.i + 1) % this.loop.length; return this.go(); }
    if (++this.i < this.film_.length) return this.go(); this.stopFilm(false);
  }
  stopFilm(cut) { this.film = false; this.i = 0; this.day.reset(); this.go(cut); this.done(cut); }
  skip() { if (this.film) this.stopFilm(true); }
  // before the first picture: the ground and trees around the camera, which otherwise appear one by one
  prepare(range) { this.range = range; this.now = 0; this.shot.tick(0, 0); this.settle(2500); }
  settle(ms) { const p = this.cam.position, end = performance.now() + ms; do this.world.tick(this.now, p.x, p.z, this.range); while (this.world.busy && performance.now() < end); }
  tick(dt, now, size, range) {
    this.range = range;
    this.now = now; const s = this.shot, wait = this.hold > 0; if (wait) this.hold = this.world.busy && performance.now() < this.late ? 1 : this.hold - 1; else this.t += dt; const t = Math.min(this.t, s.d);
    if (this.film) { const h = s.h[0] + (s.h[1] - s.h[0]) * (s.name === 'palace' ? ease(t / s.d, -.35, .92) : t / s.d); this.day.set(h); this.clouds += dt * 26; this.plate(null, h); }
    if (s.walk || s.watch) this.stroll(wait ? 0 : dt, s);
    s.tick(this.still ? s.d / 2 : t, wait ? 0 : dt); this.flock.tick(wait ? 0 : dt, now, s.name === 'palace' ? 2.4 : s.walk ? 1.15 : 1.4);
    // the menu covers the left side, so the middle of the picture moves to the middle of what is left free
    const to = !this.film && size.x > 900 ? Math.max(.14, Math.min(.34, size.left / size.x / 2)) : 0; this.shift += (to - this.shift) * Math.min(1, this.hold ? 1 : dt * 1.6); if (Math.abs(to - this.shift) < .0005) this.shift = to;
    const c = this.cam, [w, h] = [size.x, size.y]; c.fov = s.fov; if (this.shift) c.setViewOffset(w, h, -this.shift * w, 0, w, h); else { c.clearViewOffset(); c.updateProjectionMatrix(); } c.lookAt(this.look);
    const last = this.film && this.i === this.film_.length - 1; if (wait) this.settle(12); this.dark(wait ? 1 : Math.max(this.first ? 0 : 1 - t / DIP, last ? 0 : 1 - (s.d - t) / DIP, 0)); if (this.t > DIP) this.first = false;
    if (this.t >= s.d) this.next();
  }
  // the game or the headset takes over
  leave() { if (!this.on) return; if (this.film) this.day.reset(); this.on = this.film = false; this.world.stream.ahead = []; this.hide(); this.dark(0); this.crowd.reach = undefined; this.cam.fov = 58; this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); this.shift = 0; if (this.world.trains) this.world.trains.shift = 0; this.crowd.warm = this.traffic.warm = false; for (const q of this.crowd.p) { q.n = undefined; q.root.visible = false; } }
}
