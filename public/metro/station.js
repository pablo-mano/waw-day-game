// One underground station: its shape for walking and for the camera, and its meshes.
import * as THREE from '../lib/three.module.min.js';
import { Mesher, V, cut, sign, badge, nameWall, POSTERS, ADVERT } from './mesher.js';
import { Trains } from './trains.js';

const DIR = { '+u': [1, 0], '-u': [-1, 0], '+v': [0, 1], '-v': [0, -1] };
const BODY = .33; // how far the middle of a person stays from a wall
const PITCH = .4, SPEED = .62; // the length of an escalator's step, and metres a second
const LOOKS = {
  m1: { wall: 'cream', floor: 'grey', ceil: 'panel', shaft: 'cream', trim: 'navy', bench: 'violet' },
  m2: { wall: 'basalt', floor: 'granite', ceil: 'panel', shaft: 'milk', trim: 'accent', bench: 'concrete' },
};

export class Station {
  constructor(id, plan, world, name) {
    this.id = id; this.name = name; this.plan = plan; [this.x, this.z] = plan.o; this.c = Math.cos(plan.a); this.s = Math.sin(plan.a); this.y = world.land(this.x, this.z); this.world = world;
    this.rooms = plan.rooms.map(([n, u0, v0, u1, v1, y, h, look]) => ({ n, u0, v0, u1, v1, y, h, look }));
    this.halls = plan.platforms.map(p => {
      const w = p.w || p.half + 3.25, lo = -(p.side > 0 ? p.half : w), hi = p.side < 0 ? p.half : w, on = (a, b, c, d) => p.axis === 'u' ? { u0: a, v0: b, u1: c, v1: d } : { u0: b, v0: a, u1: d, v1: c };
      const room = { n: p.line, ...on(p.from, p.c - p.half, p.to, p.c + p.half), y: p.y, h: p.h, look: p.look, hall: true }; this.rooms.push(room); return { ...p, w, lo, hi, room, box: on(p.from, p.c + lo, p.to, p.c + hi) }; // side: a platform with one track only, open to the one opposite
    });
    this.flights = plan.flights.map(f => this.flight(f)); this.blocks = []; this.posts = []; this.obstacles();
  }
  // from the city to the plan and back
  local(x, z) { const a = x - this.x, b = z - this.z; return [a * this.c - b * this.s, a * this.s + b * this.c]; }
  city(u, v, y = 0) { return V(this.x + u * this.c + v * this.s, this.y + y, this.z - u * this.s + v * this.c); }

  flight(f) {
    const [du, dv] = DIR[f.dir], street = f.from === 'street', q = this.city(f.u - du * .5, f.v - dv * .5), top = street ? this.world.land(q.x, q.z) - this.y : f.from, k = (top - f.to) / f.run, o = { ...f, du, dv, street, y0: top, y1: f.to, k, look: f.look || 'm2' };
    // t runs to the right as one goes down; escalators go down on the right
    o.lanes = { ese: street ? [['e', -1.85, .55, -1], ['s', 0, 1.1], ['e', 1.85, .55, 1]] : [['e', -1.95, .6, -1], ['s', 0, 1.15], ['e', 1.95, .6, 1]], s: [['s', 0, 1.75]] }[f.lanes].map(([kind, t, half, down]) => ({ kind, t, half, down, f: o }));
    o.w = f.lanes === 's' ? 2 : street ? 2.5 : 2.7; o.clear = 2.95; o.arch = !street && o.look === 'm2'; o.open = street ? (o.clear + .35) / k : 0;
    const hall = this.halls.find(h => h.y === f.to && inside(h.box, f.u + du * f.run * .7, f.v + dv * f.run * .7)); if (hall) { o.hall = hall; o.yc = hall.y + hall.h; o.s1 = (top - o.yc) / k; o.s2 = (top + o.clear - o.yc) / k; } // where it comes through the ceiling
    return o;
  }
  at(f, s, t) { return [f.u + f.du * s - f.dv * t, f.v + f.dv * s + f.du * t]; }
  on(f, u, v) { const a = u - f.u, b = v - f.v; return [a * f.du + b * f.dv, b * f.du - a * f.dv]; }
  drop(f, s) { return f.y0 - f.k * Math.max(0, Math.min(f.run, s)); }
  P(f, s, t, h = 0) { const [u, v] = this.at(f, s, t); return V(u, f.y0 - f.k * s + h, v); }

  // ---------- walking ----------
  obstacles() {
    for (const [u, v, a, b, y] of this.gates()) this.blocks.push({ y, u0: u - a, v0: v - b, u1: u + a, v1: v + b }); for (const [u0, v0, u1, v1] of this.plan.fences || []) this.blocks.push({ y: this.plan.rooms[0][5], u0, v0, u1, v1 }); for (const [u, v] of this.plan.machines || []) this.blocks.push({ y: this.plan.rooms[0][5], u0: u - .5, v0: v - .35, u1: u + .5, v1: v + .35 });
    for (const f of this.flights) if (f.hall) { const s = Math.min(f.run - 1, (f.y0 - f.y1 - 2.6) / f.k), a = this.at(f, s, -f.w), b = this.at(f, f.run - BODY - .05, f.w); this.blocks.push({ y: f.y1, u0: Math.min(a[0], b[0]), v0: Math.min(a[1], b[1]), u1: Math.max(a[0], b[0]), v1: Math.max(a[1], b[1]) }); }
    for (const h of this.halls) {
      const put = (a, b) => h.axis === 'u' ? [a, h.c + b] : [h.c + b, a], busy = a => this.flights.some(f => f.hall === h && a > Math.min(...[0, f.run].map(s => this.at(f, s, 0)[h.axis === 'u' ? 0 : 1])) - (h.look === 'm2' ? 2.2 : 4.2) && a < Math.max(...[0, f.run].map(s => this.at(f, s, 0)[h.axis === 'u' ? 0 : 1])) + (h.look === 'm2' ? 2.2 : 4.2));
      h.cols = []; h.seats = []; if (h.look === 'm2') { const n = 17, d = (h.to - h.from) / n; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const [u, v] = put(h.from + (i + .5) * d, s * 3.75), ring = !busy(h.from + (i + .5) * d) && i % 2 === 0; h.cols.push({ u, v, ring }); this.posts.push({ y: h.y, u, v, r: ring ? .95 : .42 }); } h.moons = Array.from({ length: n - 1 }, (_, i) => h.from + (i + 1) * d).filter(a => !busy(a)); }
      else for (let a = h.from + 8; a < h.to - 6; a += 9) if (!busy(a)) { const [u, v] = put(a, 0), l = h.axis === 'u'; h.seats.push([u, v]); this.blocks.push({ y: h.y, u0: u - (l ? 1.5 : .55), v0: v - (l ? .55 : 1.5), u1: u + (l ? 1.5 : .55), v1: v + (l ? .55 : 1.5) }); }
    }
  }
  gates() { // [u, v, half length along u, half length along v, floor] of every gate
    const out = []; for (const [axis, at, a, b] of this.plan.gates || []) { const n = Math.round((b - a) / 1.38), y = this.plan.rooms[0][5]; for (let i = 0; i <= n; i++) { const c = a + (b - a) * i / n; out.push(axis === 'u' ? [at, c, .75, .13, y] : [c, at, .13, .75, y]); } } return out;
  }
  floorAt(u, v, y) { // is this spot part of a floor at that height, or the mouth of a lane
    for (const r of this.rooms) if (Math.abs(r.y - y) < .3 && u >= r.u0 && u <= r.u1 && v >= r.v0 && v <= r.v1) return true;
    for (const f of this.flights) for (const [end, h] of [[0, f.y0], [f.run, f.y1]]) { if (Math.abs(h - y) > .3 || (f.street && !end)) continue; const [s, t] = this.on(f, u, v); if (Math.abs(s - end) < .7 && Math.abs(t) < f.w) return true; }
    return false;
  }
  free(u, v, y) { return [[0, 0], [BODY, 0], [-BODY, 0], [0, BODY], [0, -BODY]].every(([a, b]) => this.floorAt(u + a, v + b, y)) && !this.blocks.some(b => Math.abs(b.y - y) < .3 && u > b.u0 - BODY && u < b.u1 + BODY && v > b.v0 - BODY && v < b.v1 + BODY); }
  // enters a lane when the step from (u, v) to (U, W) crosses one of its ends at the height y
  lane(u, v, U, W, y) {
    for (const f of this.flights) {
      const [s, t] = this.on(f, U, W), [s0] = this.on(f, u, v); if (Math.abs(t) > f.w - .02) continue;
      const down = Math.abs(f.y0 - y) < (f.street ? 1.2 : .3) && s0 <= .001 && s > 0 && s < 1.5, up = Math.abs(f.y1 - y) < .3 && s0 >= f.run - .001 && s < f.run && s > f.run - 1.5; if (!down && !up) continue;
      let b = f.lanes[0]; for (const l of f.lanes) if (Math.abs(l.t - t) - l.half < Math.abs(b.t - t) - b.half) b = l; return b;
    }
    return null;
  }
  // one step of the player. w: {u, v, y, lane}; returns false when it has come out on the street
  step(w, U, W) {
    if (w.lane) {
      const l = w.lane, f = l.f; let [s, t] = this.on(f, U, W); const m = Math.max(.05, l.half - .28); t = Math.max(l.t - m, Math.min(l.t + m, t));
      if (s <= 0) { if (f.street) { [w.u, w.v] = this.at(f, -.02, t); w.lane = null; return false; } const p = this.at(f, -.02, t); w.lane = null; w.y = f.y0;[w.u, w.v] = p; return true; }
      if (s >= f.run) { [w.u, w.v] = this.at(f, f.run + .02, t); w.y = f.y1; w.lane = null; return true; }
      [w.u, w.v] = this.at(f, s, t); w.y = this.drop(f, s); return true;
    }
    const l = this.lane(w.u, w.v, U, W, w.y); if (l) { w.lane = l; return this.step(w, U, W); }
    for (const p of this.posts) if (Math.abs(p.y - w.y) < .3) { const a = U - p.u, b = W - p.v, d = Math.hypot(a, b), r = p.r + BODY; if (d < r && d > 1e-4) { U = p.u + a / d * r; W = p.v + b / d * r; } }
    if (this.free(U, W, w.y)) { w.u = U; w.v = W; } else if (this.free(U, w.v, w.y)) w.u = U; else if (this.free(w.u, W, w.y)) w.v = W; return true;
  }
  // on the street: keeps the player out of the stairwells. Returns the lane they have stepped on, if any
  street(u, v, p, shut) {
    for (const f of this.flights) if (f.street) {
      const [s, t] = this.on(f, p.u, p.v), [s0, t0] = this.on(f, u, v), W = f.w + .2 + BODY, E = f.open + .2 + BODY; if (s <= -BODY * .3 && !(s0 <= 0 && s > 0) || s > E || Math.abs(t) > W) continue;
      if (s0 <= .001 && Math.abs(t0) < f.w + .1) { if (s <= 0) continue; const l = !shut && Math.abs(t) < f.w - .02 && this.lane(u, v, p.u, p.v, f.y0); if (l) return l; [p.u, p.v] = this.at(f, -.01, t); continue; }
      const d = [W - Math.abs(t), E - s, s + BODY * .3], m = d.indexOf(Math.min(...d)); [p.u, p.v] = m === 0 ? this.at(f, s, W * Math.sign(t || 1)) : m === 1 ? this.at(f, E, t) : this.at(f, -BODY * .3, t);
    }
    return null;
  }
  // can the camera be at this point
  air(x, y, z) {
    const [u, v] = this.local(x, z), h = y - this.y;
    for (const r of this.rooms) { const b = r.hall ? this.halls.find(q => q.room === r).box : r; if (h > r.y + .15 && h < r.y + r.h - .15 && u > b.u0 + .15 && u < b.u1 - .15 && v > b.v0 + .15 && v < b.v1 - .15) return !this.posts.some(p => p.y === r.y && Math.hypot(p.u - u, p.v - v) < .5) && !(r.hall && this.flights.some(f => { if (!f.hall || f.hall.room !== r) return false; const [s, t] = this.on(f, u, v), d = this.drop(f, s); return s > 0 && s < f.run && Math.abs(t) < f.w + .1 && h < d + .2 && h > d - .8; })); }
    for (const f of this.flights) { const [s, t] = this.on(f, u, v); if (s < -.2 || s > f.run + .2 || Math.abs(t) > f.w - .15) continue; const d = this.drop(f, s), top = f.arch ? d + arch(f, t) : d + f.clear; if (h > d + .15 && (h < top - .15 || (f.street && s < f.open))) return true; }
    return this.flights.some(f => f.street) && y > this.world.land(x, z) + .3;
  }
  depth(y) { return this.y - y; }

  // ---------- building ----------
  build(scene, mats, tools) {
    const all = this.group = new THREE.Group(), deep = this.deep = new THREE.Group(), mid = this.mid = new THREE.Group(), top = this.top = new THREE.Group(); all.position.set(this.x, this.y, this.z); all.rotation.y = this.plan.a; all.add(deep, mid, top); scene.add(all);
    this.mats = mats; this.tools = tools; this.belts = []; this.adverts = []; this.sheet = mats.poster; const m = new Mesher(), d = new Mesher(), t = new Mesher();
    for (const r of this.rooms) if (!r.hall) this.room(r.y === this.plan.rooms[0][5] ? m : d, r);
    for (const h of this.halls) this.hall(d, h);
    this.furnish(m);
    for (const f of this.flights) { this.shaft(f.street || !f.hall && f.y0 > -8 ? m : f.hall ? d : d, f); if (f.street) this.entrance(t, f); }
    d.build(deep, mats, { cast: ['concrete', 'violet', 'rubber', 'steel', 'wood'] }); m.build(mid, mats, { cast: ['rubber', 'steel'] }); t.build(top, mats, { cast: true });
    this.trains = this.halls.map(h => new Trains(this, h, deep, mats));
  }
  hang(group, texture, w, h, p, a, lit = .55) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: texture, emissive: '#fff', emissiveMap: texture, emissiveIntensity: lit, roughness: .5 })); m.position.copy(p); m.rotation.y = a; group.add(m); (this.signs ??= []).push(m); return m; }

  // what opens in the wall of a room between a and b: [from, to, height above the floor, flight]
  doors(r, side) {
    const [axis, at] = { w: ['u', r.u0], e: ['u', r.u1], n: ['v', r.v0], s: ['v', r.v1] }[side], cross = axis === 'u' ? 'v' : 'u', out = [];
    for (const q of this.rooms) if (q !== r && Math.abs(q.y - r.y) < .05 && (Math.abs(q[axis + 0] - at) < .06 || Math.abs(q[axis + 1] - at) < .06)) { const a = Math.max(q[cross + 0], r[cross + 0]), b = Math.min(q[cross + 1], r[cross + 1]); if (b - a > .2) out.push([a, b, Math.min(q.h, r.h)]); }
    for (const f of this.flights) for (const [s, y] of [[0, f.y0], [f.run, f.y1]]) { if (Math.abs(y - r.y) > .05 || (f.street && !s) || (f.hall && s)) continue; const [u, v] = this.at(f, s, 0); if ((axis === 'u') !== !!f.du || Math.abs((axis === 'u' ? u : v) - at) > .06) continue; const c = axis === 'u' ? v : u; if (c > r[cross + 0] && c < r[cross + 1]) out.push([c - f.w, c + f.w, f.clear, f]); }
    return out.sort((a, b) => a[0] - b[0]);
  }
  walls(m, r, y0, y1, mat, look, trim = true) {
    const L = LOOKS[look], eye = V((r.u0 + r.u1) / 2, y0 + 1, (r.v0 + r.v1) / 2), room = this.rooms.find(q => q === r) || r.room;
    for (const side of 'wens') {
      const u = side === 'w' || side === 'e', at = { w: r.u0, e: r.u1, n: r.v0, s: r.v1 }[side], [lo, hi] = u ? [r.v0, r.v1] : [r.u0, r.u1], P = (a, y) => u ? V(at, y, a) : V(a, y, at), list = this.doors(room, side), inn = u ? (side === 'w' ? 1 : -1) : (side === 'n' ? 1 : -1);
      const run = (a, b) => {
        if (b - a < .02) return; m.face([P(a, y0), P(b, y0), P(b, y1), P(a, y1)], mat, eye); if (!trim) return; const E = (p, k) => { p[u ? 'x' : 'z'] += inn * k; return p; };
        m.face([E(P(a, y0), .03), E(P(b, y0), .03), E(P(b, y0 + .14), .03), E(P(a, y0 + .14), .03)], 'dark', eye); m.face([E(P(a, y1 - .32), .02), E(P(b, y1 - .32), .02), E(P(b, y1 - .24), .02), E(P(a, y1 - .24), .02)], L.trim, eye);
        // pictures and light boxes, where there is room for them
        const n = Math.floor((b - a) / 7.5); for (let i = 0; i < n; i++) { const c = a + (i + .5) * (b - a) / n, nth = this.nth = (this.nth || 0) + 1, k = (nth >> 1) % POSTERS, H = 1.75, W = 1.24, q = [E(P(c - W / 2, y0 + .75), .05), E(P(c + W / 2, y0 + .75), .05), E(P(c + W / 2, y0 + .75 + H), .05), E(P(c - W / 2, y0 + .75 + H), .05)], turn = (side === 'n' || side === 'e') ? 0 : 1; // the picture must not be seen in a mirror
          if (look === 'm2' && nth % 2) { m.face([E(P(c - 1.9, y0 + .45), .04), E(P(c + 1.9, y0 + .45), .04), E(P(c + 1.9, y1 - .55), .04), E(P(c - 1.9, y1 - .55), .04)], 'box', eye); continue; } // a sheet of lit glass
          if (k === ADVERT) this.adverts.push({ u: q[0].x / 2 + q[1].x / 2, v: q[0].z / 2 + q[1].z / 2, y: y0 });
          m.face(q, 'poster', eye, false, p => { let f = ((u ? p.z : p.x) - c + W / 2) / W; if (turn !== 0) f = 1 - f; return [(k + f) / POSTERS, (p.y - y0 - .75) / H]; }); }
      };
      let a = lo; for (const [p, q, h, f] of list) {
        run(a, p); a = Math.max(a, q); if (!f?.arch) { if (y0 + h < y1 - .01) m.face([P(p, y0 + h), P(q, y0 + h), P(q, y1), P(p, y1)], mat, eye); }
        else { const N = 24; for (let i = 0; i < N; i++) { const t0 = -f.w + 2 * f.w * i / N, t1 = -f.w + 2 * f.w * (i + 1) / N, c = (p + q) / 2, h0 = y0 + arch(f, t0), h1 = y0 + arch(f, t1); m.face([P(c + t0, h0), P(c + t1, h1), P(c + t1, y1), P(c + t0, y1)], mat, eye); const E = (v, k) => { v[u ? 'x' : 'z'] += inn * k; return v; }; m.face([E(P(c + t0, h0), .05), E(P(c + t1, h1), .05), E(P(c + t1, h1 + .16), .05), E(P(c + t0, h0 + .16), .05)], L.trim, eye); } }
      } run(a, hi);
    }
  }
  room(m, r) {
    const L = LOOKS[r.look], eye = V((r.u0 + r.u1) / 2, r.y + 1, (r.v0 + r.v1) / 2), flat = (y, mat, u0 = r.u0, v0 = r.v0, u1 = r.u1, v1 = r.v1) => m.face([V(u0, y, v0), V(u1, y, v0), V(u1, y, v1), V(u0, y, v1)], mat, eye);
    flat(r.y, L.floor); flat(r.y + r.h, L.ceil); this.walls(m, r, r.y, r.y + r.h, L.wall, r.look);
    // lamps in rows along the longer side
    const U = r.u1 - r.u0, W = r.v1 - r.v0, long = U >= W, n = Math.max(1, Math.round((long ? W : U) / 4)), a = long ? r.u0 : r.v0, b = long ? r.u1 : r.v1, c0 = long ? r.v0 : r.u0, w = (long ? W : U) / n;
    for (let i = 0; i < n; i++) for (let s = a + .8; s < b - 1; s += 3.2) { const c = c0 + (i + .5) * w, e = Math.min(s + 2.4, b - .3); long ? flat(r.y + r.h - .02, 'lamp', s, c - .09, e, c + .09) : flat(r.y + r.h - .02, 'lamp', c - .09, s, c + .09, e); }
    // big halls get round columns
    if (U > 15 && W > 15) for (const x of [.3, .7]) for (const z of [.25, .5, .75]) { const u = r.u0 + U * x, v = r.v0 + W * z; this.posts.push({ y: r.y, u, v, r: .45 }); this.tube(m, u, r.y, v, .42, .42, r.h, 'concrete'); this.tube(m, u, r.y, v, .44, .44, .3, 'steel'); }
  }
  furnish(m) { // ticket gates and machines
    for (const [u, v, a, b, y] of this.gates()) { m.box(u - a, y, v - b, u + a, y + .96, v + b, 'steel'); m.box(u - a - .01, y + .96, v - b - .01, u + a + .01, y + 1.02, v + b + .01, 'rubber'); const l = a > b; for (const e of [-1, 1]) { l ? m.box(u + e * (a - .22) - .07, y + 1.02, v - .07, u + e * (a - .22) + .07, y + 1.12, v + .07, 'yellow') : m.box(u - .07, y + 1.02, v + e * (b - .22) - .07, u + .07, y + 1.12, v + e * (b - .22) + .07, 'yellow'); l ? m.box(u - .02, y + .25, v + e * b, u + .02, y + 1.45, v + e * (b + .1), 'glass') : m.box(u + e * a, y + .25, v - .02, u + e * (a + .1), y + 1.45, v + .02, 'glass'); } }
    for (const [u0, v0, u1, v1] of this.plan.fences || []) { const y = this.plan.rooms[0][5]; m.box(u0, y + .1, v0, u1, y + 1.3, v1, 'glass'); m.box(u0, y + 1.3, v0, u1, y + 1.36, v1, 'steel'); m.box(u0, y, v0, u1, y + .1, v1, 'steel'); }
    for (const [u, v, a] of this.plan.machines || []) { const y = this.plan.rooms[0][5], f = Math.cos(a); m.box(u - .46, y, v - .24, u + .46, y + 1.9, v + .24, 'red'); const F = (x0, x1, y0, y1, k, mat) => m.face([V(u + x0, y + y0, v + f * k), V(u + x1, y + y0, v + f * k), V(u + x1, y + y1, v + f * k), V(u + x0, y + y1, v + f * k)], mat, V(u, y + 1, v + f * 5)); F(-.46, .46, 1.62, 1.86, .245, 'yellow'); F(-.36, .2, 1.05, 1.5, .245, 'glow'); F(.26, .4, 1.1, 1.45, .245, 'rubber'); F(-.36, .36, .45, .72, .245, 'dark'); }
  }
  tube(m, u, y, v, r0, r1, h, mat, n = 20, eye = V(u, y + h / 2, v), out = true) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, p = (q, r, k) => V(u + Math.cos(q) * r, y + k, v + Math.sin(q) * r); m.face([p(a, r0, 0), p(b, r0, 0), p(b, r1, h), p(a, r1, h)], mat, eye, out); } }

  hall(m, h) {
    const b = h.box, r = h.room, L = LOOKS[h.look], y = h.y, Y = h.y + h.h, u = h.axis === 'u', P = (a, c, Yy) => u ? V(a, Yy, h.c + c) : V(h.c + c, Yy, a), eye = P((h.from + h.to) / 2, 0, y + 1.5), flat = (a0, a1, c0, c1, yy, mat, e = eye) => m.face([P(a0, c0, yy), P(a1, c0, yy), P(a1, c1, yy), P(a0, c1, yy)], mat, e);
    flat(h.from, h.to, -h.half, h.half, y, L.floor);
    for (const s of [-1, 1]) {
      if (h.side && s !== h.side) { // the back of a platform beside the tracks
        let a = h.from; const wall = 'wall' + h.line, low = y + .5, high = y + 2.9, len = (high - low) * 8, flip = (u ? s > 0 : s < 0) ? -1 : 1, W = s * h.half, run = (p, q, y0, y1, mat, uv = null) => q - p > .02 && m.face([P(p, W, y0), P(q, W, y0), P(q, W, y1), P(p, W, y1)], mat, eye, false, uv);
        const full = (p, q) => { run(p, q, y, low, L.wall); run(p, q, low, high, wall, o => [flip * (u ? o.x : o.z) / len, (o.y - low) / (high - low)]); run(p, q, high, Y, L.wall); };
        for (const [p, q, H] of this.doors(r, u ? (s > 0 ? 's' : 'n') : s > 0 ? 'e' : 'w')) { full(a, p); run(p, q, y + H, Y, L.wall); a = q; } full(a, h.to); continue;
      }
      const c = k => s * k; flat(h.from, h.to, c(h.half - .1), c(h.half), y + .006, 'stripe'); flat(h.from, h.to, c(h.half - .95), c(h.half - .55), y + .006, 'tactile');
      m.face([P(h.from, c(h.half), y), P(h.to, c(h.half), y), P(h.to, c(h.half), y - 1.15), P(h.from, c(h.half), y - 1.15)], 'concrete', P((h.from + h.to) / 2, c(h.w), y)); flat(h.from, h.to, c(h.half), c(h.w), y - 1.15, 'ballast');
      for (const k of [h.half + .84, h.half + 2.27]) { const q = s > 0 ? [k - .04, k + .04] : [-k - .04, -k + .04], e = [P(h.from, q[0], y - 1.15), P(h.to, q[0], y - 1.15), P(h.to, q[1], y - 1.15), P(h.from, q[1], y - 1.15)]; m.hull([...e, ...e.map(p => p.clone().setY(y - .98))], 'rail'); }
      for (let a = h.from + .4; a < h.to; a += .75) { const q = s > 0 ? [h.half + .35, h.half + 2.75] : [-h.half - 2.75, -h.half - .35], e = [P(a, q[0], y - 1.15), P(a + .26, q[0], y - 1.15), P(a + .26, q[1], y - 1.15), P(a, q[1], y - 1.15)]; m.hull([...e, ...e.map(p => p.clone().setY(y - 1.1))], 'concrete', 'b'); }
      // the wall behind the track, with the name; the picture must read from left to right for somebody on the platform
      if (h.side) continue;
      const W = c(h.w), low = y + .1, high = Y - .9, flip = (u ? s > 0 : s < 0) ? -1 : 1, len = (high - low) * 8, wall = 'wall' + h.line; m.face([P(h.from, W, low), P(h.to, W, low), P(h.to, W, high), P(h.from, W, high)], wall, eye, false, p => [flip * (u ? p.x : p.z) / len, (p.y - low) / (high - low)]);
      m.face([P(h.from, W, y - 1.15), P(h.to, W, y - 1.15), P(h.to, W, low), P(h.from, W, low)], 'dark', eye); m.face([P(h.from, W, high), P(h.to, W, high), P(h.to, W, Y), P(h.from, W, Y)], h.look === 'm2' ? 'dark' : 'cream', eye); flat(h.from, h.to, c(h.w - .5), c(h.w - .3), high + .25, 'lamp', P(0, 0, y));
    }
    this.mats['wall' + h.line] ??= (() => { const t = nameWall(this.name, h.col, h.name, h.look); t.wrapS = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: .28, envMap: this.mats.steel.envMap, emissive: '#fff', emissiveMap: t, emissiveIntensity: .1 }); })();
    // end walls: doors in the middle, tunnels at the sides
    for (const [at, side] of [[h.from, u ? 'w' : 'n'], [h.to, u ? 'e' : 's']]) {
      const F = (c0, c1, y0, y1, mat, k = 0) => { const a = at + (at === h.from ? k : -k); m.face([P(a, c0, y0), P(a, c1, y0), P(a, c1, y1), P(a, c0, y1)], mat, eye); }; let a = -h.half; for (const [p, q, H] of this.doors(r, side)) { const x = p - h.c, z = q - h.c; F(a, x, y, Y, L.wall); F(x, z, y + H, Y, L.wall); a = z; } F(a, h.half, y, Y, L.wall);
      for (const s of h.side ? [h.side] : [-1, 1]) { const lo = s > 0 ? h.half : -h.w, hi = s > 0 ? h.w : -h.half; F(lo, hi, y + 2.95, Y, L.wall); F(lo, hi, y - 1.15, y + 2.95, 'black'); for (const c of [lo, hi - .1]) F(c, c + .1, y - 1.15, y + 2.95, L.trim, .02); F(lo, hi, y + 2.95, y + 3.07, L.trim, .02); }
    }
    // the ceiling, open where stairs come through it
    const holes = this.flights.filter(f => f.hall === h).map(f => { const p = this.at(f, f.s1, -f.w), q = this.at(f, f.s2, f.w); return { u0: Math.min(p[0], q[0]), u1: Math.max(p[0], q[0]), v0: Math.min(p[1], q[1]), v1: Math.max(p[1], q[1]) }; }).sort((p, q) => p[u ? 'u0' : 'v0'] - q[u ? 'u0' : 'v0']);
    let a = h.from; const ceil = h.look === 'm2' ? 'black' : 'slats'; for (const q of holes) { const [p0, p1, c0, c1] = u ? [q.u0, q.u1, q.v0 - h.c, q.v1 - h.c] : [q.v0, q.v1, q.u0 - h.c, q.u1 - h.c]; flat(a, p0, h.lo, h.hi, Y, ceil); flat(p0, p1, h.lo, c0, Y, ceil); flat(p0, p1, c1, h.hi, Y, ceil); a = p1; } flat(a, h.to, h.lo, h.hi, Y, ceil);
    if (h.look === 'm2') this.cubes(h, holes, P);
    else for (const c of [-h.half + 1.3, 0, h.half - 1.3]) for (let s = h.from + 1; s < h.to - 2; s += 3.4) { const o = P(s + 1.3, c, 0); if (!holes.some(q => o.x > q.u0 - 1.6 && o.x < q.u1 + 1.6 && o.z > q.v0 - 1.6 && o.z < q.v1 + 1.6)) { const e = [P(s, c - .12, Y - .1), P(s + 2.6, c - .12, Y - .1), P(s + 2.6, c + .12, Y - .1), P(s, c + .12, Y - .1)]; m.face(e, 'lamp', eye); m.hull([...e.map(p => p.clone().setY(Y - .095)), ...e.map(p => p.clone().setY(Y))], 'steel', 'bt'); } }
    // columns like chalices, some with a round bench
    for (const q of h.cols) { const n = 24, prof = [[.42, 0], [.36, .5], [.34, 1.9], [.4, 2.9], [.62, 3.6], [1.05, 4.15], [1.5, 4.42], [1.5, 4.5]]; for (let i = 0; i + 1 < prof.length; i++) this.tube(m, q.u, y + prof[i][1], q.v, prof[i][0], prof[i + 1][0], prof[i + 1][1] - prof[i][1], 'pale', n); if (q.ring) { this.tube(m, q.u, y + .1, q.v, .8, .9, .3, 'concrete'); this.tube(m, q.u, y + .4, q.v, .9, .9, .06, 'wood'); this.tube(m, q.u, y + .46, q.v, .9, .4, .001, 'wood', 20, V(q.u, y - 9, q.v)); } }
    for (const a of h.moons || []) { const o = P(a, 0, Y - .42); this.tube(m, o.x, o.y, o.z, 1.55, 1.55, .42, L.trim, 32, o, false); this.tube(m, o.x, o.y, o.z, 1.75, 1.75, .42, L.trim, 32); this.tube(m, o.x, o.y, o.z, 1.55, 1.75, .001, L.trim, 32, V(o.x, y, o.z), false); this.tube(m, o.x, Y - .06, o.z, 1.55, .01, .001, 'glow', 32, V(o.x, y, o.z), false); }
    for (const [a, c] of h.seats) { const U = u ? 1.4 : .42, W = u ? .42 : 1.4; m.box(a - U, y + .42, c - W, a + U, y + .5, c + W, L.bench); u ? m.box(a - U, y + .5, c - .04, a + U, y + .95, c + .04, L.bench) : m.box(a - .04, y + .5, c - W, a + .04, y + .95, c + W, L.bench); for (const k of [-.8, .8]) m.box(a - (u ? .05 : .3) + (u ? k * 1.2 : 0), y, c - (u ? .3 : .05) + (u ? 0 : k * 1.2), a + (u ? .05 : .3) + (u ? k * 1.2 : 0), y + .42, c + (u ? .3 : .05) + (u ? 0 : k * 1.2), 'steel'); }
  }
  cubes(h, holes, P) { // aluminium cubes hung in waves under the ceiling
    const D = [.95, .66, .56][this.tools.quality], S = D * .5, g = new THREE.BoxGeometry(S, S, S), list = []; for (let a = h.from + D; a < h.to - D / 2; a += D) for (let c = -h.w + D; c < h.w - D / 2; c += D) { const o = P(a, c, 0); if (holes.some(q => o.x > q.u0 - .5 && o.x < q.u1 + .5 && o.z > q.v0 - .5 && o.z < q.v1 + .5) || (Math.abs(c) < 1.9 && h.moons.some(m => Math.hypot(a - m, c) < 1.9))) continue; o.y = h.y + h.h - .28 + Math.sin(a * .32 + Math.sin(c * .4) * 1.3) * .13 + Math.cos(c * .75) * .05; list.push(o); }
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#c9ccce', roughness: .42, metalness: .55, envMap: this.mats.steel.envMap }), list.length), M = new THREE.Matrix4(); list.forEach((o, i) => m.setMatrixAt(i, M.setPosition(o))); m.frustumCulled = false; this.deep.add(m);
  }

  // stairs and escalators with the shaft round them
  shaft(m, f) {
    const L = LOOKS[f.look], P = (s, t, h) => this.P(f, s, t, h), at = s => P(s, 0, 1.4), group = m, seg = f.hall ? f.s2 : f.run;
    const ring = f.arch ? Array.from({ length: 29 }, (_, i) => { const t = i === 0 ? -f.w : i === 28 ? f.w : -f.w * Math.cos((i - 1) / 26 * Math.PI); return [t, i === 0 || i === 28 ? 0 : arch(f, t)]; }) : [[-f.w, 0], [-f.w, f.clear], [f.w, f.clear], [f.w, 0]];
    const keep = f.hall ? p => p.y - f.yc : null;
    for (let i = 0; i + 1 < ring.length; i++) { const [t0, h0] = ring[i], [t1, h1] = ring[i + 1], roof = !f.arch && i === 1, s0 = f.street && roof ? f.open : 0; let q = [P(s0, t0, h0), P(seg, t0, h0), P(seg, t1, h1), P(s0, t1, h1)]; if (f.street && !roof) q = [P(f.open, t0, h0), P(seg, t0, h0), P(seg, t1, h1), P(f.open, t1, h1)]; if (keep) q = cut(q, keep); m.face(q, roof ? L.ceil : L.shaft, at((s0 + seg) / 2), false, f.arch ? p => { const [s] = this.on(f, p.x, p.z); return [s, p.y]; } : null); }
    // light along the shaft
    const lamps = f.arch ? [-.62, .62] : [0]; for (const t of lamps) for (let s = Math.max(1, f.open + .6); s < seg - 1.4; s += 2.2) { const T = t * f.w, h = (f.arch ? arch(f, T) : f.clear) - .06, k = .09; let q = [P(s, T - k, h), P(s + 1.6, T - k, h), P(s + 1.6, T + k, h), P(s, T + k, h)]; if (f.arch) q = [P(s, T - k, arch(f, T - k) - .05), P(s + 1.6, T - k, arch(f, T - k) - .05), P(s + 1.6, T + k, arch(f, T + k) - .05), P(s, T + k, arch(f, T + k) - .05)]; if (keep) q = cut(q, p => p.y - f.yc - .1); m.face(q, 'lamp', at(s)); }
    if (f.hall) { // an oval opening in the ceiling of the platform, framed in the colour of the station
      if (f.arch) { const N = 30, half = s => { const y = f.yc - (f.y0 - f.k * s); return y <= 1 ? f.w : y >= f.clear ? 0 : f.w * Math.sqrt(1 - ((y - 1) / (f.clear - 1)) ** 2); }; for (let i = 0; i < N; i++) { const a = f.s1 + (f.s2 - f.s1) * i / N, b = f.s1 + (f.s2 - f.s1) * (i + 1) / N; for (const d of [-1, 1]) { const q = [[a, half(a)], [b, half(b)], [b, f.w], [a, f.w]].map(([s, t]) => P(s, d * t, 0).setY(f.yc - .01)); m.face(q, L.trim, P(a, 0, 0).setY(f.yc - 5)); } } }
      const F = f.k, d = .55; for (const e of [-1, 1]) { const t = e * f.w, T = e * (f.w - .12), a = Math.max(0, f.s1 - 1); // the stair as a slanted slab, with a parapet on both sides
        m.hull([P(a, T, -d), P(f.run, T, -d), P(f.run, t, -d), P(a, t, -d), P(a, T, .98), P(f.run, T, .98), P(f.run, t, .98), P(a, t, .98)], 'white', ''); m.hull([P(a, T - e * .02, .98), P(f.run + .15, T - e * .02, .98), P(f.run + .15, t + e * .02, .98), P(a, t + e * .02, .98), P(a, T - e * .02, 1.05), P(f.run + .15, T - e * .02, 1.05), P(f.run + .15, t + e * .02, 1.05), P(a, t + e * .02, 1.05)], 'steel'); }
      const b0 = Math.min(f.run - 1, (f.y0 - f.y1 - 2.6) / F); m.face([P(f.s1 - 1, -f.w, -d), P(f.run, -f.w, -d), P(f.run, f.w, -d), P(f.s1 - 1, f.w, -d)], 'white', P(f.run * .6, 0, -9));
      const low = s => P(s, 0, 0).setY(f.y1), Q = (s, t, y) => { const p = P(s, t, 0); p.y = y; return p; }; for (const e of [-1, 1]) m.face([Q(b0, e * f.w, f.y1), Q(f.run, e * f.w, f.y1), Q(f.run, e * f.w, f.y0 - F * f.run - .0), Q(b0, e * f.w, f.y0 - F * b0 - d)], 'white', Q(b0, e * 9, f.y1 + 1)); m.face([Q(b0, -f.w, f.y1), Q(b0, f.w, f.y1), Q(b0, f.w, f.y0 - F * b0 - d), Q(b0, -f.w, f.y0 - F * b0 - d)], 'white', Q(b0 - 5, 0, f.y1 + 1)); }
    // the lanes
    for (const l of f.lanes) {
      const [a, b] = [l.t - l.half, l.t + l.half];
      if (l.kind === 's') { const n = Math.round((f.y0 - f.y1) / .163), ds = f.run / n, h = (f.y0 - f.y1) / n; for (let i = 0; i < n; i++) { const y = f.y0 - i * h, s = i * ds, Q = (S, t, Y) => P(S, t, 0).setY(Y), up = P(s, 0, 9); if (i) m.face([Q(s, a, y), Q(s + ds, a, y), Q(s + ds, b, y), Q(s, b, y)], 'granite', up); else m.face([Q(0, a, y), Q(ds, a, y), Q(ds, b, y), Q(0, b, y)], 'granite', up); m.face([Q(s + ds, a, y), Q(s + ds, b, y), Q(s + ds, b, y - h), Q(s + ds, a, y - h)], 'granite', P(s + 5, 0, 1)); if (i === 0 || i === n - 1) m.face([Q(s + ds - .06, a, y + .004), Q(s + ds, a, y + .004), Q(s + ds, b, y + .004), Q(s + ds - .06, b, y + .004)], 'yellow', up); }
        for (const e of f.lanes.length > 1 ? [] : [a, b]) this.bar(m, f, 0, f.run, e + (e < 0 ? .08 : -.08), .9, .045, 'steel'); }
      else this.escalator(m, f, l, a, b);
    }
    // what lies between the lanes: steel, up to the handrails
    const edge = [-f.w, ...f.lanes.flatMap(l => [l.t - l.half, l.t + l.half]), f.w]; for (let i = 0; i < edge.length; i += 2) { const [a, b] = [edge[i], edge[i + 1]]; if (b - a < .03) continue; const solo = f.lanes.length === 1, h = solo ? .02 : .42; const s0 = 0; m.hull([P(s0, a, -.3), P(f.run, a, -.3), P(f.run, b, -.3), P(s0, b, -.3), P(s0, a, h), P(f.run, a, h), P(f.run, b, h), P(s0, b, h)], solo ? 'granite' : 'steel', 'b'); }
    this.words(f);
  }
  bar(m, f, s0, s1, t, h, r, mat) { const c = (H) => [this.P(f, s0, t - r, H), this.P(f, s1, t - r, H), this.P(f, s1, t + r, H), this.P(f, s0, t + r, H)]; m.hull([...c(h - r), ...c(h + r)], mat); }
  escalator(m, f, l, a, b) {
    const P = (s, t, h) => this.P(f, s, t, h), dh = f.k * PITCH, mv = new Mesher(), n = Math.floor(f.run / PITCH) - 1; // moving part: step i rests between i and i + 1
    for (let i = 1; i < n; i++) { const s = i * PITCH, y = f.y0 - i * dh, low = i === n - 1 ? dh * 3 : dh, Q = (S, t, Y) => P(S, t, 0).setY(Y); mv.face([Q(s, a, y), Q(s + PITCH, a, y), Q(s + PITCH, b, y), Q(s, b, y)], 'step', P(s, l.t, 9), false, p => { const [S, T] = this.on(f, p.x, p.z); return [T, S]; }); mv.face([Q(s + PITCH, a, y), Q(s + PITCH, b, y), Q(s + PITCH, b, y - low), Q(s + PITCH, a, y - low)], 'comb', P(s + 5, l.t, 1)); mv.face([Q(s + PITCH - .045, a, y + .004), Q(s + PITCH, a, y + .004), Q(s + PITCH, b, y + .004), Q(s + PITCH - .045, b, y + .004)], 'yellow', P(s, l.t, 9)); }
    const g = new THREE.Group(); mv.build(g, this.mats); (f.street || (!f.hall && f.y0 > -8) ? this.mid : this.deep).add(g); this.belts.push({ g, l, du: f.du * PITCH, dv: f.dv * PITCH, dh });
    for (const [s0, s1, y] of [[0, PITCH + .1, f.y0 + .004], [f.run - 1.2, f.run, f.y1 + .012]]) { const Q = (S, t, Y) => P(S, t, 0).setY(Y); if (s0 > 0) { m.face([Q(s0 + .35, a, y), Q(s1, a, y), Q(s1, b, y), Q(s0 + .35, b, y)], 'comb', P(s0, l.t, 9)); } else { m.face([Q(s0, a, y), Q(s1, a, y), Q(s1, b, y), Q(s0, b, y)], 'comb', P(s0, l.t, 9)); m.face([Q(s1, a, y), Q(s1, b, y), Q(s1, b, y - dh * 1.3), Q(s1, a, y - dh * 1.3)], 'comb', P(9, l.t, 0)); } }
    for (const e of [a, b]) { const t = e + (e < l.t ? -.07 : .07); m.face([P(.1, t, .42), P(f.run - .1, t, .42), P(f.run - .1, t, .92), P(.1, t, .92)], 'glass', P(1, l.t, 1)); this.bar(m, f, -.25, f.run + .25, t, .95, .04, 'rubber');
      // a green or red light says which way it goes
    }
  }
  words(f) {
    const [a, b] = f.say || [], dirs = { M1: ['M1', 'Kabaty', '·', 'Młociny'], M2: ['M2', 'Bemowo', '·', 'Bródno'] }, turn = Math.atan2(-f.du, -f.dv), group = f.street || f.y0 > -8 ? this.mid : this.deep;
    if (a && dirs[a]) this.hang(group, sign(dirs[a]), 3.4, .425, this.P(f, -.35, 0, 0).setY(f.y0 + 2.68), turn);
    if (b) { const p = f.street ? ['exit', b] : b === 'exit' ? ['exit', 'Wyjście', ...(f.hall ? new Set(this.halls.map(h => h.line).filter(l => l !== f.hall.line)) : [])] : dirs[b] || [b]; const up = f.hall ? 3.05 : 2.68, s = f.hall ? f.run + .1 : f.run + .3; this.hang(f.street ? this.mid : this.deep, sign(p), f.street ? 3.2 : 3.4, f.street ? .4 : .425, this.P(f, s, 0, 0).setY(f.y1 + up), turn + Math.PI); }
  }

  // the way in on the street: parapets round the stairwell and a roof
  entrance(m, f) {
    const P = (s, t, y) => { const p = this.P(f, s, t, 0); p.y = y; return p; }, y = f.y0, o = f.open, W = f.w, k = .2, rim = y + 1, B = (s0, t0, s1, t1, a, b, mat) => m.hull([P(s0, t0, a), P(s1, t0, a), P(s1, t1, a), P(s0, t1, a), P(s0, t0, b), P(s1, t0, b), P(s1, t1, b), P(s0, t1, b)], mat);
    for (const e of [-1, 1]) { m.face([P(0, e * (W - .015), y - .3), P(o, e * (W - .015), y - f.k * o - .02), P(o, e * (W - .015), rim), P(0, e * (W - .015), rim)], LOOKS[f.look].wall, P(o / 2, 0, y)); B(0, e * W, o + k, e * (W + k), y - .9, rim, 'pale'); B(-.02, e * (W - .03), o + k + .03, e * (W + k + .03), rim, rim + .06, 'steel'); }
    m.face([P(o, -W, y - f.k * o + f.clear - .02), P(o, W, y - f.k * o + f.clear - .02), P(o, W, rim), P(o, -W, rim)], 'pale', P(0, 0, y)); B(o, -W, o + k, W, y - .9, rim, 'pale'); B(o - .03, -W, o + k + .03, W, rim, rim + .06, 'steel');
    const L = o + .9, st = -.7, post = (s, t, h) => B(s - .07, t - .07, s + .07, t + .07, y - .3, y + h, 'steel');
    if (f.roof === 'flat') { for (const s of [0, o]) for (const e of [-1, 1]) post(s, e * (W + .1), 2.9); B(st, -W - .5, L, W + .5, y + 2.9, y + 3.1, 'dark'); B(st - .02, -W - .5, st + .04, W + .5, y + 2.75, y + 3.25, 'navy'); for (const e of [-1, 1]) m.face([P(.1, e * (W + .1), rim), P(o, e * (W + .1), rim), P(o, e * (W + .1), y + 2.9), P(.1, e * (W + .1), y + 2.9)], 'glass', P(1, 0, y)); }
    else { // two wings of coloured glass that meet low in the middle: a letter M when one stands before it
      const lo = 3.05, hi = f.lanes.length > 1 ? 4.9 : 4.2, out = W + .55, fan = 7; for (const e of [-1, 1]) {
        const T = e * out; for (const s of [st + .5, o + .2]) { post(s, e * (W + .1), hi - .35); }
        m.face([P(st, 0, y + lo), P(L, 0, y + lo), P(L, T, y + hi), P(st, T, y + hi)], 'tint', P(0, 0, y + 9)); m.face([P(st, T, y + hi), P(L, T, y + hi), P(L, T, y + 2.4), P(st, T, y + 2.4)], 'tint', P(0, 0, y));
        for (let i = 0; i < fan; i++) { const s = st + (L - st) * i / (fan - 1), r = .035; m.hull([P(s - r, 0, y + lo - .1), P(s + r, 0, y + lo - .1), P(s + r, T, y + hi - .1), P(s - r, T, y + hi - .1), P(s - r, 0, y + lo - .02), P(s + r, 0, y + lo - .02), P(s + r, T, y + hi - .02), P(s - r, T, y + hi - .02)], 'steel'); m.hull([P(s - r, T, y + 2.4), P(s + r, T, y + 2.4), P(s + r, T - e * .06, y + 2.4), P(s - r, T - e * .06, y + 2.4), P(s - r, T, y + hi), P(s + r, T, y + hi), P(s + r, T - e * .06, y + hi), P(s - r, T - e * .06, y + hi)], 'steel'); }
        B(st, T - .04, L, T + .04, y + hi - .04, y + hi + .05, 'accent');
      } B(st, -.09, L, .09, y + lo - .16, y + lo + .02, 'steel'); for (const s of [st + .5, o + .2]) for (const e of [-1, 1]) m.hull([P(s - .05, e * (W + .1), y + hi - .75), P(s + .05, e * (W + .1), y + hi - .75), P(s + .05, e * (W + .1), y + hi - .6), P(s - .05, e * (W + .1), y + hi - .6), P(s - .05, 0, y + lo - .25), P(s + .05, 0, y + lo - .25), P(s + .05, 0, y + lo - .1), P(s - .05, 0, y + lo - .1)], 'steel');
    }
    // the red M and the name
    const T = W + .75, q = P(-.2, -T, y); m.box(q.x - .07, y - .3, q.z - .07, q.x + .07, y + 3.6, q.z + .07, 'steel'); this.cubeM ??= new THREE.MeshStandardMaterial({ map: badge(), emissive: '#fff', emissiveIntensity: .4 }); this.cubeM.emissiveMap = this.cubeM.map; const c = new THREE.Mesh(new THREE.BoxGeometry(.95, .95, .2), this.cubeM); c.position.set(q.x, y + 4, q.z); c.rotation.y = Math.atan2(-f.du, -f.dv); c.castShadow = true; this.top.add(c);
    this.boards ??= sign([...new Set(this.halls.map(h => h.line)), this.name]); this.hang(this.top, this.boards, Math.min(3.6, W * 1.5), Math.min(3.6, W * 1.5) / 8, P(st - .06, 0, y + (f.roof === 'flat' ? 3 : 2.72)), Math.atan2(-f.du, -f.dv), .3); if (f.roof !== 'flat') B(st - .05, -Math.min(1.8, W * .75) - .06, st, Math.min(1.8, W * .75) + .06, y + 2.44, y + 3, 'dark');
  }

  tick(dt, belts, eye) {
    if (!belts) return; for (const m of this.signs) { const [u, v] = this.local(eye.x, eye.z); m.visible = Math.hypot(u - m.position.x, v - m.position.z) > 2.6 || Math.abs(eye.y - this.y - m.position.y) > 2; } // not in front of the camera
    this.t = ((this.t || 0) + dt * SPEED / PITCH) % 1; for (const b of this.belts) { const k = b.l.down > 0 ? this.t : 1 - this.t; b.g.position.set(b.du * k, -b.dh * k, b.dv * k); } }
  // how fast an escalator carries somebody down the slope
  carry(l) { return l?.kind === 'e' ? l.down * SPEED : 0; }
}
const inside = (r, u, v) => u > r.u0 && u < r.u1 && v > r.v0 && v < r.v1;
function arch(f, t) { return 1 + (f.clear - 1) * Math.sqrt(Math.max(0, 1 - (t / f.w) ** 2)); }
