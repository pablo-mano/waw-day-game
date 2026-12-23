// The stations under the ground: which one is near, what of it is drawn, and how the player moves about in it.
import * as THREE from '../lib/three.module.min.js';
import { Person } from '../actors.js';
import { PLANS } from './plans.js';
import { Station } from './station.js';
import { running } from '../ads.js';
import { materials, light, posters, V } from './mesher.js';

const FAR = 320, HOLES = 12; // stairwells that can be cut out of the ground at one time

// Before the city is built: the map data has the roofs of the entrances as blocks of a few metres. They are drawn by hand here,
// but stay in the data until free() is called, so that nothing else is put where they stand.
export function prepareMetro(world) {
  world.under = Object.entries(PLANS).map(([id, p]) => new Station(id, p, world, '')); world.holes = { list: { value: Array.from({ length: HOLES }, () => new THREE.Vector4(9, 9, -9, -9)) }, at: { value: new THREE.Vector4(1e9, 1e9, 1, 0) }, far: { value: 1 } }; world.roofs = [];
  const mid = o => { let x = 0, z = 0; for (let i = 0; i < o.r.length; i += 2) { x += o.r[i]; z += o.r[i + 1]; } return [x / o.r.length / 5, z / o.r.length / 5]; };
  for (const s of world.under) for (const o of world.buildings) { if (o.h > 8.5 || o.hide) continue; const [x, z] = mid(o); if (Math.hypot(x - s.x, z - s.z) > 260) continue; const q = s.local(x, z); if (s.flights.some(f => { if (!f.street) return false; const [a, t] = s.on(f, ...q); return a > -4 && a < f.run && Math.abs(t) < 3.4; })) { o.hide = 'metro'; world.roofs.push(o); } }
  // no trees and lamps in a stairwell
  for (const k of ['tree', 'lamp']) { const p = world.pts[k], out = []; for (let i = 0; i < p.length; i += 2) { const x = p[i] / 10, z = p[i + 1] / 10; if (!world.under.some(s => Math.hypot(x - s.x, z - s.z) < 260 && s.flights.some(f => { if (!f.street) return false; const [a, t] = s.on(f, ...s.local(x, z)); return a > -2 && a < f.open + 1.5 && Math.abs(t) < f.w + 1; }))) out.push(p[i], p[i + 1]); } world.pts[k] = out; }
}

export class Under {
  // tools: { scene, renderer, world, canvas helpers, lines, names, src: people, quality }
  constructor(tools) {
    Object.assign(this, tools); this.list = this.world.under; this.on = null; this.env = light(this.renderer); this.mats = materials(this.env); this.renderer.localClippingEnabled = true;
    const t = posters(this.lines, this.names); this.mats.poster = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .75, roughness: .3 });
    for (const s of this.list) s.name = this.names[s.id]; this.w = null; // where the player is: { st, u, v, y, lane }
    this.crowd = []; this.solid = []; for (const s of this.list) for (const f of s.flights) if (f.street) for (let d = 0; d < f.open + 1; d += 2) { const [u, v] = s.at(f, d, 0); this.solid.push([s.city(u, v), f.w + .3]); } // passers-by walk round these
  }
  free() { for (const o of this.world.roofs) for (const l of this.world.bGrid.values()) { const i = l.indexOf(o); if (i >= 0) l.splice(i, 1); } }
  get(id) { return this.list.find(s => s.id === id); }
  get ways() { return this.list.flatMap(s => s.flights.filter(f => f.street).map(f => s.city(f.u, f.v))); }
  // where somebody stands who is about to go down, and which way they look when they have come up
  front(id) { const s = this.get(id), f = s.flights.find(f => f.id === s.plan.main), p = s.city(...s.at(f, -2.4, 0)); p.y = this.world.height(p.x, p.z); const a = s.city(...s.at(f, 0, 0)); return { p, yaw: Math.atan2(p.x - a.x, p.z - a.z) }; }

  make(s) { // builds a station when the player first comes near
    const col = s.plan.platforms.find(p => p.col)?.col || '#8fb4c8', m = { ...this.mats, accent: new THREE.MeshStandardMaterial({ color: col, roughness: .35, envMap: this.env }), tint: new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .5, roughness: .08, side: THREE.DoubleSide, depthWrite: false }) };
    s.build(this.scene, m, { quality: this.quality }); s.folk = this.people(s); s.group.visible = true; s.deep.visible = s.mid.visible = true; this.renderer.compile(s.group, this.cam, this.scene);
  }
  people(s) { // some wait on the platforms, some sit on the benches
    const out = [], n = [1, 3, 4][this.quality]; s.halls.forEach((h, k) => { for (let i = 0; i < n; i++) {
      const q = new Person(this.src[(i + k * 2) % this.src.length]), seat = i === 0 && (h.look === 'm2' ? h.cols.find((c, j) => c.ring && j > 8) : h.seats[3]); let u, v, a, sit = false;
      if (seat && h.look === 'm2') { a = h.axis === 'u' ? 1.57 : 0; u = seat.u + Math.sin(a) * .78; v = seat.v + Math.cos(a) * .78; sit = true; } else if (seat) { const x = h.axis === 'u'; a = x ? 0 : 1.57; u = seat[0] + (x ? .5 : .24); v = seat[1] + (x ? .24 : .5); sit = true; }
      else { const side = i % 2 ? 1 : -1, d = h.from + (h.to - h.from) * (.34 + .11 * i), c = h.c + side * (h.half - 1.35); [u, v] = h.axis === 'u' ? [d, c] : [c, d]; a = h.axis === 'u' ? (side > 0 ? 0 : Math.PI) : side * 1.57; }
      q.root.position.set(u, h.y, v); q.root.rotation.y = a; q.root.scale.setScalar(.95 + i * .02); s.deep.add(q.root); out.push({ q, sit, u, v, y: h.y }); if (!sit) s.posts.push({ y: h.y, u, v, r: .3 }); } }); return out;
  }

  // ---------- the player ----------
  // moves from (ox, oz) to p in the city; p is put where they can stand. Returns 'in' or 'out' when they cross the threshold
  walk(p, ox, oz, shut) {
    const w = this.w;
    if (w) { const s = w.st, stay = s.step(w, ...s.local(p.x, p.z)), q = s.city(w.u, w.v, w.y); p.x = q.x; p.z = q.z; if (!stay) { this.w = null; return 'out'; } return ''; }
    for (const s of this.list) { if (Math.hypot(p.x - s.x, p.z - s.z) > 260) continue; const [u, v] = s.local(ox, oz), [U, W] = s.local(p.x, p.z), o = { u: U, v: W }, l = s.street(u, v, o, shut); if (o.u !== U || o.v !== W) { const q = s.city(o.u, o.v); p.x = q.x; p.z = q.z; } if (l) { this.w = { st: s, u: o.u, v: o.v, y: l.f.y0, lane: l }; s.step(this.w, o.u, o.v); return 'in'; } }
    return '';
  }
  get floor() { return this.w.st.y + this.w.y; }
  carry(p, dt) { const l = this.w?.lane, s = this.w?.st; if (!l) return 0; const k = s.carry(l); if (!k) return 0; const f = l.f, [u, v] = s.local(p.x, p.z), d = k * dt / Math.hypot(1, f.k), q = s.city(u + f.du * d, v + f.dv * d); p.x = q.x; p.z = q.z; return k; }
  shut(x, y, z) { return !this.w.st.air(x, y, z); }
  drop() { this.w = null; }
  hide() { for (const s of this.list) if (s.group) s.group.visible = false; }
  advert() { const w = this.w; return !!w && !w.lane && running() && (w.st.adverts || []).some(a => Math.abs(a.y - w.y) < .5 && Math.hypot(a.u - w.u, a.v - w.v) < 2.2); } // is the player in front of the event's poster
  door() { const w = this.w; if (!w || w.lane) return null; for (const t of w.st.trains) if (Math.abs(t.h.y - w.y) < .3) { const k = t.door(w.u, w.v); if (k) return k; } return null; }
  // off a train of this line, coming from the station before
  arrive(id, line, from) {
    const s = this.get(id); if (!s.group) this.make(s); const l = this.lines.find(q => q.id === line), on = l.stops.indexOf(id) > l.stops.indexOf(from), [t, k] = s.trains.filter(q => q.h.line === line).flatMap(t => t.tracks.map(k => [t, k])).find(([, k]) => k.way > 0 === (line === 'M1' ? !on : on)), [u, v] = t.stand(k.side), q = s.city(u, v, t.h.y); this.w = { st: s, u, v, y: t.h.y, lane: null }; const a = s.city(...(t.h.axis === 'u' ? [u, v - k.side] : [u - k.side, v]), 0); return { p: q, yaw: Math.atan2(a.x - q.x, a.z - q.z) };
  }
  // far enough down that nothing of the city can be seen
  get deep() { const w = this.w; if (!w) return false; if (w.lane?.f.street) return false; return !w.st.flights.some(f => { if (!f.street || Math.abs(f.y1 - w.y) > .5) return false; const [s, t] = w.st.on(f, w.u, w.v); return s < f.run + 26 && s > 0 && Math.abs(t) < 9; }); }
  get depth() { return this.w ? -this.w.y : 0; }

  tick(dt, x, z, high = false) {
    let near = null, bd = FAR; for (const s of this.list) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; near = s; } if (s.group) s.group.visible = d < 900; }
    if (near && !near.group && !high) this.make(near);
    if (near !== this.on) { this.on = near; const H = this.world.holes, l = near ? near.flights.filter(f => f.street) : []; H.at.value.set(near ? near.x : 1e9, near ? near.z : 1e9, near ? near.c : 1, near ? near.s : 0); H.far.value = 260 * 260;
      H.list.value.forEach((q, i) => { const f = l[i]; if (!f) return q.set(9, 9, -9, -9); const a = near.at(f, 0, -f.w), b = near.at(f, f.open, f.w); q.set(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])); }); }
    for (const s of this.list) if (s.group) {
      const here = this.w?.st === s, near2 = here || (s === near && s.flights.some(f => { if (!f.street) return false; const [a, t] = s.on(f, ...s.local(x, z)); return Math.hypot(a, t) < 45; })); s.mid.visible = near2; s.deep.visible = here && (this.w.y < -8 || !!this.w.lane && !this.w.lane.f.street || s.flights.some(f => !f.street && Math.hypot(this.w.u - f.u, this.w.v - f.v) < 16));
      s.tick(dt, near2, this.cam.position); if (here) { for (const t of s.trains) t.tick(dt); if (s.deep.visible) for (const f of s.folk) if (Math.abs(f.y - this.w.y) < 8 && Math.hypot(f.u - this.w.u, f.v - this.w.v) < 45) f.q.tick(dt, 0, f.sit ? 'sit' : ''); }
    }
  }
  heard() { // what makes a sound close by
    const { st: s, u, v, y } = this.w, out = { v: 0, d: 1e3, open: false, stairs: 1e3, street: .5 * Math.max(0, 1 + y / 6) };
    for (const t of s.trains) if (Math.abs(t.h.y - y) < 4) for (const k of t.tracks) { if (!k.g.visible) continue; const { d, v: sp } = t.far(k, u, v); if (d < out.d) Object.assign(out, { d, v: sp, open: k.open > .05 }); }
    for (const b of s.belts) { const f = b.l.f, [a, t] = s.on(f, u, v), e = Math.max(0, Math.min(f.run, a)), d = Math.hypot(a - e, t - b.l.t, s.drop(f, e) - y); if (d < out.stairs) out.stairs = d; } return out;
  }
  // the plan of the level the player is on, for the corner of the screen; c is turned and moved to where the player is
  map(c, z) {
    const { st: s, y, u, v } = this.w, l = this.w.lane, level = l ? (Math.abs(l.f.y0 - y) < Math.abs(l.f.y1 - y) ? l.f.y0 : l.f.y1) : y; c.rotate(-s.plan.a); const R = (a, b, d, e) => c.fillRect((a - u) * z, (b - v) * z, (d - a) * z, (e - b) * z);
    for (const r of s.rooms) if (Math.abs(r.y - level) < .3) { c.fillStyle = r.hall ? '#fff' : '#f4efe2'; R(r.u0, r.v0, r.u1, r.v1); }
    for (const h of s.halls) if (Math.abs(h.y - level) < .3) { c.fillStyle = h.line === 'M1' ? '#1d5fb8' : '#d42027'; for (const d of [-1, 1]) { const a = h.c + d * (h.half + .4), b = h.c + d * (h.half + 2.6), [p, q] = a < b ? [a, b] : [b, a]; h.axis === 'u' ? R(h.from, p, h.to, q) : R(p, h.from, q, h.to); } }
    for (const f of s.flights) { const top = f.street ? -99 : f.y0; if (Math.abs(f.y1 - level) > .3 && Math.abs(top - level) > .3) continue; const a = s.at(f, 0, -f.w), b = s.at(f, f.run, f.w); c.fillStyle = f.street ? '#1f8a46' : '#e0a100'; R(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])); c.strokeStyle = '#ffffffb0'; c.lineWidth = 1.5; c.beginPath(); for (let d = 1.5; d < f.run; d += 1.5) { const p = s.at(f, d, -f.w), q = s.at(f, d, f.w); c.moveTo((p[0] - u) * z, (p[1] - v) * z); c.lineTo((q[0] - u) * z, (q[1] - v) * z); } c.stroke(); }
  }
  get where() { const y = this.w.y, h = this.w.st.halls.find(q => Math.abs(q.y - y) < .3 && this.w.u > q.room.u0 && this.w.u < q.room.u1 && this.w.v > q.room.v0 && this.w.v < q.room.v1); return this.w.st.name + (h ? ' ' + h.line : ''); }
}
