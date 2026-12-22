// Who may go where: the pavements people walk on, the lanes cars drive in, and where the roadway is.
import { RW, DRIVE } from './world.js';

const push = (g, k, v) => { const a = g.get(k); if (a) a.push(v); else g.set(k, [v]); };
// how far a spot is from a piece of line
const gap = (s, x, z) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1))), a = x - s[0] - dx * t, b = z - s[1] - dz * t; return Math.sqrt(a * a + b * b); };

export class Streets {
  constructor(w) {
    this.w = w; this.asphalt = new Map(); this.rails = new Map(); // the same pieces as in rGrid, sorted for quick lookups
    for (const [k, l] of w.rGrid) { const a = l.filter(s => DRIVE(s[4].c)), r = l.filter(s => s[4].c === 20); if (a.length) this.asphalt.set(k, a); if (r.length) this.rails.set(k, r); }
    this.zebras(); this.pavements(); this.lanes();
  }

  zebras() {
    this.zGrid = new Map(); const seen = new Set();
    for (const c of this.w.chunks) for (const z of c.x) { if (seen.has(z)) continue; seen.add(z); const r = z.w / 2 + 4; this.w.put(this.zGrid, z.x - r, z.z - r, z.x + r, z.z + r, z); }
  }
  // the crossing that this spot lies on; m widens it
  zebra(x, z, m = 0) {
    for (const o of this.zGrid.get(this.w.key(x, z)) || []) { const c = Math.cos(o.a), s = Math.sin(o.a), dx = x - o.x, dz = z - o.z; if (Math.abs(dx * c + dz * s) < 2 + m && Math.abs(dz * c - dx * s) < o.w / 2 + 1.5) return o; }
    return null;
  }
  // is this spot on the asphalt; m widens it
  onRoad(x, z, m = 0) { const l = this.asphalt.get(this.w.key(x, z)); return !!l && l.some(s => gap(s, x, z) < RW[s[4].c] / 2 + m); }
  onRail(x, z) { const l = this.rails.get(this.w.key(x, z)); return !!l && l.some(s => gap(s, x, z) < 1.4); }

  // footways, without the pieces that touch a roadway anywhere but on a zebra crossing
  pavements() {
    const id = new Map(), nx = [], nz = [], adj = [], M = .55; // M: how far people stray from the line
    const node = (x, z) => { const k = x + ',' + z; let n = id.get(k); if (n === undefined) { id.set(k, n = nx.length); nx.push(x / 10); nz.push(z / 10); adj.push([]); } return n; };
    for (const o of this.w.roads) {
      if (o.x || o.u || ![9, 10, 11, 13, 14, 15].includes(o.c)) continue;
      for (let i = 0; i + 3 < o.p.length; i += 2) {
        const [ax, az, bx, bz] = o.p.slice(i, i + 4).map(v => v / 10), L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / .8)); let ok = true, rail = 0;
        for (let k = 0; k <= n && ok; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (this.onRoad(x, z, M) && !this.zebra(x, z, .6)) ok = false; if (this.onRail(x, z)) rail += L / n; }
        if (!ok || rail > 5) continue;
        const a = node(o.p[i], o.p[i + 1]), b = node(o.p[i + 2], o.p[i + 3]); if (a !== b) { adj[a].push(b); adj[b].push(a); }
      }
    }
    // leave out the scraps that are too short for a walk
    const grid = new Map(), seen = new Uint8Array(nx.length);
    for (let s = 0; s < nx.length; s++) if (!seen[s]) {
      const list = [s]; seen[s] = 1; let len = 0;
      for (let i = 0; i < list.length; i++) for (const b of adj[list[i]]) { len += Math.hypot(nx[b] - nx[list[i]], nz[b] - nz[list[i]]) / 2; if (!seen[b]) { seen[b] = 1; list.push(b); } }
      if (len > 40) for (const n of list) this.w.put(grid, nx[n], nz[n], nx[n], nz[n], n);
    }
    this.pave = { nx, nz, adj, grid };
  }

  // one-way pieces of lane; e.next holds the pieces a car can go on to without turning on the spot
  lanes() {
    const from = new Map(), into = new Map(), all = [];
    const add = (o, i, j) => {
      const x = o.p[i] / 10, z = o.p[i + 1] / 10, X = o.p[j] / 10, Z = o.p[j + 1] / 10, l = Math.hypot(X - x, Z - z); if (l < .05) return;
      // cars keep right: of the middle line, or in the right-hand lane of a wide one-way street
      const off = !o.d || RW[o.c] > 7 ? RW[o.c] / 4 : 0, e = { a: o.p[i] + ',' + o.p[i + 1], b: o.p[j] + ',' + o.p[j + 1], x, z, X, Z, l, ux: (X - x) / l, uz: (Z - z) / l, off, o };
      all.push(e); push(from, e.a, e); push(into, e.b, e);
    };
    for (const o of this.w.roads) if (DRIVE(o.c)) for (let i = 0; i + 3 < o.p.length; i += 2) { if (o.d !== -1) add(o, i, i + 2); if (o.d !== 1) add(o, i + 2, i); }
    for (const e of all) { e.next = (from.get(e.b) || []).filter(q => q.b !== e.a && e.ux * q.ux + e.uz * q.uz > -.75); e.n = e.next.length; }
    // take out the ends that lead nowhere, one after another, so that no car runs out of road
    const dead = all.filter(e => !e.n); for (const e of dead) { e.dead = true; for (const q of into.get(e.a) || []) if (!q.dead && q.next.includes(e) && !--q.n) dead.push(q); }
    this.grid = new Map(); for (const e of all) { if (e.dead) continue; e.next = e.next.filter(q => !q.dead); if (!e.o.b && !e.o.u) push(this.grid, this.w.key(e.x, e.z), e); }
  }
}
