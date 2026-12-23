// Floors one can stand on above the ground, such as a roof garden, the stairs up to it and the footbridges over it.
// Blocks that belong to them have `abs`: they only stop somebody who is at their height.
import { inRing } from './ways.js';

const STEP = 1.6; // a floor this much above the feet can still be stepped on, as on the bridges
export class Decks {
  constructor(world) { this.w = world; this.list = []; this.zones = []; }
  // ring: corners [x, z]; y: its height, or a function of (x, z)
  add(ring, y) { const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of ring) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } this.list.push({ r: ring, y: typeof y === 'function' ? y : () => y, box: b }); }
  // the highest floor somebody at height y can stand on here, or null
  reach(x, z, y) {
    let best = null; for (const o of this.list) { const b = o.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3] || !inRing(o.r, x, z)) continue; const h = o.y(x, z); if (h - y < STEP && (best === null || h > best)) best = h; } return best;
  }
  // for the camera of somebody at height y0: is this point in a wall or under the floor; null outside the places with decks
  shut(x, y, z, y0) {
    if (!this.zones.some(r => inRing(r, x, z))) return null;
    for (const o of this.w.bGrid.get(this.w.key(x, z)) || []) if (o.abs && !o.thin && y > (o.from ?? o.y) && y < o.y + o.h + .2 && inFlat(o.r, x, z) && !(o.o || []).some(h => inFlat(h, x, z))) return true;
    return y < (this.reach(x, z, y0) ?? this.w.land(x, z)) + .25;
  }
}
function inFlat(r, x, z) { x *= 10; z *= 10; let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; }
