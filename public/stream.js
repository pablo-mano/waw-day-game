// The city comes in pieces: hand-made places and city blocks are built when the player gets near them and taken away
// again when the player is far. Until then a plain mass stands there, made of the same outlines from the map.
import * as THREE from './lib/three.module.min.js';

const AGAIN = 1.3, REST = 3; // how much further away than it was built a piece is dropped; frames' rest after a step, as a multiple of the time it took

// the computer's own copy of a mesh is not needed once the graphics card has it
const drop = function () { this.array = null; };
export function light(geo) {
  geo.computeBoundingSphere(); geo.computeBoundingBox();
  for (const a of [...Object.values(geo.attributes), geo.index]) if (a && !a.isInstancedBufferAttribute) a.onUpload(drop); return geo;
}
export function small(geo) { // normals in four bytes instead of twelve, and short indices where they are enough
  const n = geo.attributes.normal; if (n && n.array instanceof Float32Array) { const q = new Int8Array(n.count * 4); for (let i = 0; i < n.count; i++) for (let k = 0; k < 3; k++) q[i * 4 + k] = Math.round(n.array[i * 3 + k] * 127); geo.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); }
  const x = geo.index; if (x && x.array instanceof Uint32Array && geo.attributes.position.count < 65536) geo.setIndex(new THREE.BufferAttribute(new Uint16Array(x.array), 1)); return geo;
}

export class Stream {
  constructor(world) { this.w = world; this.items = []; this.ahead = []; this.scale = 1; this.wait = 0; this.now = null; this.built = 0; }
  // box: [x0, z0, x1, z1]; far: from how far away it is worth building; make(): builds it into world.group, all at once or, as a generator,
  // in steps; plain: the mass that stands there before; tall: seen from everywhere, so its mass is never hidden by the haze
  add(o) { const q = { far: 700, plain: null, tall: false, on: false, run: null, g: null, props: [], ...o }; this.items.push(q); return q; }
  away(o, x, z) { const [a, b, c, d] = o.box; return Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)); }
  near(o, x, z) { let d = this.away(o, x, z); for (const [a, b] of this.ahead) d = Math.min(d, this.away(o, a, b)); return d; }

  // one step of building; true when the piece is finished
  step(o) {
    const w = this.w, group = w.group, n = w.props.length; o.g ??= new THREE.Group(); let end = true; w.group = o.g;
    try { if (!o.run) { const r = o.make(); if (typeof r?.next === 'function') o.run = r; } if (o.run) end = !!o.run.next().done; }
    catch (e) { console.error(o.name, e); o.failed = end = true; } // the plain mass stays
    finally { w.group = group; }
    o.props.push(...w.props.splice(n)); if (!end) return false;
    o.run = null; if (o.failed) { this.clear(o); return true; }
    o.on = true; this.built++; group.add(o.g); w.props.push(...o.props); w.cf = null; if (o.plain) o.plain.visible = false; return true;
  }
  clear(o) {
    this.built++;     const keep = this.w.kit || {}; o.run?.return?.(); o.run = null;
    o.g?.traverse(m => {
      if (m.isInstancedMesh) m.dispose(); if (m.geometry && !Object.values(keep).includes(m.geometry)) m.geometry.dispose();
      for (const t of [m.material].flat()) if (t && !t.vertexColors && !Object.values(keep).includes(t)) for (const k of ['map', 'emissiveMap', 'bumpMap']) t[k]?.dispose(); // pictures come back by themselves if something else still uses them
    });
    o.g?.removeFromParent(); if (o.props.length) this.w.props = this.w.props.filter(p => !o.props.includes(p)); Object.assign(o, { g: null, props: [], on: false }); this.w.cf = null; if (o.plain) o.plain.visible = true;
  }

  // builds what is close at once: before the start, and when the player suddenly stands somewhere else
  *rushing(x, z, r = 260) {
    for (const o of this.items) if (!o.on && !o.failed && this.away(o, x, z) < Math.min(o.far * this.scale, r + (o.tall ? 8 * o.tall : 0))) { if (this.now === o) this.now = null; while (!this.step(o)) yield; yield; }
  }
  rush(x, z, r) { for (const _ of this.rushing(x, z, r)); }

  // called every frame: a little at a time, the closest first
  tick(x, z, scale) {
    this.scale = scale; if (this.wait > performance.now()) return false;
    if (!this.now) {
      let b = null, bd = 0; for (const o of this.items) {
        const d = this.near(o, x, z), far = o.far * scale; if (o.on) { if (d > far * AGAIN + 60) this.clear(o); }
        else if (!o.failed && d < far) { const k = d / far; if (!b || k < bd) { b = o; bd = k; } }
      }
      this.now = b; if (!b) { this.wait = performance.now() + 250; return false; }
    }
    const o = this.now, t = performance.now(); if (this.step(o)) this.now = null; else if (this.near(o, x, z) > o.far * scale * AGAIN + 60) { this.clear(o); this.now = null; }
    const e = performance.now(); this.wait = e + (e - t) * REST; return true;
  }
}
