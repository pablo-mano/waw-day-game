// What the challenges have in common: the person who hands one out, and people and things that stand about in the city.
import * as THREE from '../lib/three.module.min.js';
import { Person } from '../actors.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const stars = (v, two, three) => v >= three ? 3 : v >= two ? 2 : 1;

export class Someone { // stands in one place and turns to the player who comes close
  // tint: a colour over the clothes, so that people who share a model are not twins
  constructor(g, model, [x, z], yaw, tint) { this.g = g; this.p = V(x, g.world.height(x, z), z); this.yaw = yaw; this.q = new Person(g.src[model]); this.q.root.position.copy(this.p); this.q.root.rotation.y = yaw; this.q.root.visible = false; if (tint) this.q.root.traverse(o => { if (o.isMesh) { const dye = m => { if (m.userData.part !== 'body') return m; const c = m.clone(); c.color.set(tint); return c; }; o.material = Array.isArray(o.material) ? o.material.map(dye) : dye(o.material); } }); g.world.group.add(this.q.root); this.solid = [this.p, .55]; g.place.solid.push(this.solid); }
  tick(dt, p) {
    const d = far(this.p, p), r = this.q.root; r.visible = d < 120; if (!r.visible) return;
    const a = (d < 7 ? Math.atan2(p.x - this.p.x, p.z - this.p.z) : this.yaw) - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 4); this.q.tick(dt, 0, this.g.talking(this) ? 'talk' : '');
  }
  remove() { this.q.root.removeFromParent(); const s = this.g.place.solid, i = s.indexOf(this.solid); if (i >= 0) s.splice(i, 1); }
}

// the way with the most room in front of a spot
export function openWay(world, [x, z]) {
  let best = 0, far = -1; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; let d = 1; while (d < 22 && !world.inside(x + Math.sin(a) * d, z + Math.cos(a) * d)) d += 1; if (d > far) { far = d; best = a; } } return best;
}

export class Challenge {
  constructor(g, id, x, spot, model, tint, clear = 2.4) {
    this.g = g; this.id = id; this.x = x; this.spot = g.openSpot(spot, clear); this.yaw = openWay(g.world, this.spot); this.giver = new Someone(g, model, this.spot, this.yaw, tint);
    this.front = V(this.spot[0] + Math.sin(this.yaw) * 2.3, 0, this.spot[1] + Math.cos(this.yaw) * 2.3); this.look = this.yaw + Math.PI; // where a player who comes from the menu stands
  }
  idle(dt, p) { this.giver.tick(dt, p); }
  begin() { } end() { } tick() { } can() { return null; } dots() { return []; }
}
