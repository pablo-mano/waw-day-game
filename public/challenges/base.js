// What the challenges have in common: the person who hands one out, and people and things that stand about in the city.
import * as THREE from '../lib/three.module.min.js';
import { Person } from '../actors.js';
import { merge } from '../world.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const stars = (v, two, three) => v >= three ? 3 : v >= two ? 2 : 1;

export class Someone { // stands in one place and turns to the player who comes close
  // tint: a colour over the clothes, so that people who share a model are not twins
  constructor(g, model, [x, z], yaw, tint) { this.g = g; this.p = V(x, g.world.height(x, z), z); this.yaw = yaw; this.q = new Person(g.src[model]); this.q.root.position.copy(this.p); this.q.root.rotation.y = yaw; this.q.root.visible = false; this.dyed = !!tint; if (tint) this.q.root.traverse(o => { if (o.isMesh) { const dye = m => { if (m.userData.part !== 'body') return m; const c = m.clone(); c.color.set(tint); return c; }; o.material = Array.isArray(o.material) ? o.material.map(dye) : dye(o.material); } }); g.world.group.add(this.q.root); this.solid = [this.p, .55]; g.place.solid.push(this.solid); }
  tick(dt, p) {
    const d = far(this.p, p), r = this.q.root; r.visible = d < 120; if (!r.visible) return;
    const a = (d < 7 ? Math.atan2(p.x - this.p.x, p.z - this.p.z) : this.yaw) - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 4); this.q.tick(dt, 0, this.g.talking(this) ? 'talk' : '');
  }
  remove() { this.q.root.removeFromParent(); this.q.root.traverse(o => { if (o.isSkinnedMesh) { o.skeleton.dispose(); if (this.dyed) [o.material].flat().forEach(m => m.dispose()); } }); const s = this.g.place.solid, i = s.indexOf(this.solid); if (i >= 0) s.splice(i, 1); }
}

// the way with the most room in front of a spot
export function openWay(world, [x, z]) {
  let best = 0, far = -1; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; let d = 1; while (d < 22 && !world.inside(x + Math.sin(a) * d, z + Math.cos(a) * d)) d += 1; if (d > far) { far = d; best = a; } } return best;
}

export class Challenge {
  constructor(g, id, x, spot, model, tint, clear = 2.4) {
    this.g = g; this.id = id; this.x = x; this.spot = g.openSpot(spot, clear); this.yaw = openWay(g.world, this.spot); this.giver = typeof model === 'function' ? model(g, this.spot, this.yaw) : new Someone(g, model, this.spot, this.yaw, tint);
    this.front = V(this.spot[0] + Math.sin(this.yaw) * 2.3, 0, this.spot[1] + Math.cos(this.yaw) * 2.3); this.look = this.yaw + Math.PI; // where a player who comes from the menu stands
  }
  idle(dt, p) { this.giver.tick(dt, p); }
  begin() { } end() { } tick() { } can() { return null; } dots() { return []; }
}

// a market stand with somebody behind it; sign: two lines of text
export function stand(g, [x, z], yaw, { col, sign, who, tint }) {
  const list = [], cols = [], bx = (w, h, d, X, Y, Z, c) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(X, Y, Z); list.push(q); cols.push(c); }, o = new THREE.Group(), s = Math.sin(yaw), c = Math.cos(yaw), y = g.world.height(x, z);
  bx(1.9, .08, .75, 0, .92, 0, '#b58a5c'); bx(1.8, .85, .05, 0, .46, .3, '#8a6442'); for (const a of [-1, 1]) { bx(.06, 2.2, .06, a * .92, 1.1, -.32, '#6e4e34'); bx(.06, 2.05, .06, a * .92, 1.02, .34, '#6e4e34'); }
  for (let i = 0; i < 8; i++) { const q = new THREE.BoxGeometry(.25, .05, 1.25); q.rotateX(.16); q.translate(-.875 + i * .25, 2.2, 0); list.push(q); cols.push(i % 2 ? '#efe7d6' : col); } for (let i = 0; i < 5; i++) { bx(.24, .13 + (i % 3) * .05, .24, -.7 + i * .35, 1.02 + (i % 3) * .025, -.05, i % 2 ? col : '#e0d2b4'); }
  const m = new THREE.Mesh(merge(list, cols), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); m.castShadow = m.receiveShadow = true;
  const tex = g.canvasTex(512, 200, (k, w, h) => { k.fillStyle = '#fbf6e6'; k.fillRect(0, 0, w, h); k.textAlign = 'center'; k.fillStyle = '#2b2720'; k.font = '700 70px Barlow, sans-serif'; k.fillText(sign[0], w / 2, 84, w - 40); k.fillStyle = '#b07a00'; k.beginPath(); k.arc(w / 2 - 50, 142, 28, 0, 7); k.fill(); k.font = '700 72px Barlow, sans-serif'; k.fillText(sign[1], w / 2 + 34, 168); }), face = new THREE.Mesh(new THREE.PlaneGeometry(1.45, .57), new THREE.MeshStandardMaterial({ map: tex, roughness: .9 })); face.position.set(0, .5, .33); o.add(m, face); o.position.set(x, y, z); o.rotation.y = yaw; g.world.group.add(o);
  const p = new Someone(g, who, [x - s * .75, z - c * .75], yaw, tint), solid = [V(x, y, z), 1]; g.place.solid.push(solid);
  return { tick(dt, q) { o.visible = far(q, solid[0]) < 420; p.tick(dt, q); }, remove() { p.remove(); o.removeFromParent(); m.geometry.dispose(); m.material.dispose(); face.geometry.dispose(); face.material.dispose(); tex.dispose(); const i = g.place.solid.indexOf(solid); if (i >= 0) g.place.solid.splice(i, 1); } };
}

// walkable places around a point: from lo to hi metres away, at least gap metres apart, with room around them and off the road
export function places(world, [x, z], lo, hi, n, gap, clear = 1.6) {
  const w = world, all = []; for (let i = 0; i < w.nx.length; i++) {
    const a = w.nx[i], b = w.nz[i], d = Math.hypot(a - x, b - z); if (d < lo || d > hi || w.streets.onRoad(a, b, 1.5) || w.streets.onRail(a, b) || w.land(a, b) < .5 || w.node(a, b) !== i) continue;
    let ok = !w.solid.some(([c, r]) => Math.hypot(c.x - a, c.z - b) < r + clear); for (let k = 0; k < 6.28 && ok; k += .7) if (w.inside(a + Math.cos(k) * clear, b + Math.sin(k) * clear)) ok = false; if (ok) all.push([a, b]);
  }
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const out = []; for (; gap > 1 && out.length < n; gap *= .8) for (const p of all) { if (out.length >= n) break; if (out.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) >= gap)) out.push(p); } return out;
}

// builds one mesh out of simple coloured shapes
export class Kit {
  constructor() { this.list = []; this.cols = []; }
  put(q, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { if (rx) q.rotateX(rx); if (ry) q.rotateY(ry); if (rz) q.rotateZ(rz); q.translate(x, y, z); this.list.push(q); this.cols.push(col); return this; }
  box(w, h, d, col, ...at) { return this.put(new THREE.BoxGeometry(w, h, d), col, ...at); }
  tube(a, b, h, col, ...at) { return this.put(new THREE.CylinderGeometry(a, b, h, 14), col, ...at); }
  ball(a, b, c, col, ...at) { const q = new THREE.SphereGeometry(1, 12, 8); q.scale(a, b, c); return this.put(q, col, ...at); }
  geometry() { return merge(this.list, this.cols); }
  mesh(rough = .75) { const m = new THREE.Mesh(this.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough })); m.castShadow = m.receiveShadow = true; return m; }
}
export const drop = m => { m?.removeFromParent(); m?.traverse?.(o => { o.geometry?.dispose(); if (o.material) [o.material].flat().forEach(q => q.dispose()); }); }; // takes a mesh out of the city for good
export const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
export const clock = t => { t = Math.max(0, Math.ceil(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
