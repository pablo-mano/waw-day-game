// Drawing for phones: less far, fewer shadows, fewer dots. Used with the graphics on "Low", and it steps down by itself when pictures come late.
// dots: at most this many of the screen's dots for each point of the page; far and haze: how far one sees; range: trees and everything built near the player; shadow: every how many pictures the shadows are drawn again, 0 for none
const LEVELS = [{ dots: 1.4, far: 2300, haze: .0008, range: 300, shadow: 3 }, { dots: 1.15, far: 1500, haze: .0012, range: 260, shadow: 4 }, { dots: .95, far: 1050, haze: .0017, range: 220, shadow: 0 }];
const LATE = 1 / 27, DROP = 1 / 40, LOOK = 240; // slower than this is late, or than DROP once it has run smoothly; how many pictures are counted before it decides

export class Lite {
  // g: { renderer, scene, cam, sun, G, store }; apply(): sets the graphics again
  constructor(g, apply) { this.g = g; this.apply = apply; this.level = Math.min(LEVELS.length - 1, g.store.get('lite', 0)); this.n = this.count = this.late = this.slow = 0; this.smooth = false; this.p = g.sun.position.clone().setScalar(1e9); this.t = this.p.clone(); }
  get now() { return LEVELS[this.level]; }
  again() { this.level = 0; this.g.store.put('lite', 0); } // the player has chosen the graphics anew
  render(dt) {
    const { renderer, scene, cam, sun, G } = this.g, l = this.now, fog = scene.fog.density, far = cam.far, s = renderer.shadowMap, cast = sun.castShadow;
    if (fog > 0) scene.fog.density = Math.max(fog, l.haze); cam.far = l.far; cam.updateProjectionMatrix(); s.autoUpdate = false; if (cast !== !!l.shadow) sun.castShadow = !!l.shadow;
    // between two drawings of the shadows the sun stays where it was, or they would slide along with the player
    const moved = sun.position.distanceTo(this.p); if (!l.shadow || moved > 20 || ++this.n % l.shadow === 0) { this.p.copy(sun.position); this.t.copy(sun.target.position); s.needsUpdate = true; } else if (moved) { sun.position.copy(this.p); sun.target.position.copy(this.t); }
    renderer.info.render.frame++; // three.js poses people once for each number of this counter, and a picture without shadows after one with them has the same number: they would be drawn where they were before
    renderer.render(scene, cam); scene.fog.density = fog; cam.far = far; cam.updateProjectionMatrix(); s.autoUpdate = true; this.pace(dt, G);
  }
  pace(dt, G) {
    if (G.mode !== 'play' || G.busy || this.level === LEVELS.length - 1) { this.count = this.late = this.slow = 0; return; } this.count++; if (dt > LATE) this.late++; if (dt > DROP) this.slow++; if (this.count < LOOK) return;
    if (this.late > LOOK / 2) { this.level++; this.g.store.put('lite', this.level); this.apply(); }
    // it ran smoothly and does not any more, as when a phone gets warm: one step down, for this visit only. A browser that never gives more than 30 pictures a second, as when the battery is saved, keeps its level
    else if (this.slow > LOOK / 2 && this.smooth && !this.level) { this.level = 1; this.smooth = false; this.apply(); }
    else if (this.slow < LOOK / 10) this.smooth = true; this.count = this.late = this.slow = 0;
  }
}
