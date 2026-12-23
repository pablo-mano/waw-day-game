// The challenges around the city: one at a time, each with somebody who hands it out, its own rules and up to three stars.
import { Pierogi } from './pierogi.js';
import { Photos } from './photos.js';
import { Basilisk } from './basilisk.js';
import { Duck } from './duck.js';
import { Soup } from './soup.js';
import { Whistle } from './whistle.js';
import { Race } from './race.js';
import { Bench } from './bench.js';
import { Lost } from './lost.js';
import { Tour } from './tour.js';
import { Donut } from './donut.js';
import { Doves } from './doves.js';
import { Kompot } from './kompot.js';
import { Fish } from './fish.js';
import * as X from './text.js';

const FLAT = ['photos', 'basilisk', 'kompot']; // these need a window: a viewfinder, or something carried in front of the player
const NEAR = 2.9, GONE = 420; // how close one has to stand to talk, and how far away a chosen challenge is given up

export class Challenges {
  constructor(g) { this.g = g; this.all = [Pierogi, Photos, Basilisk, Duck, Soup, Tour, Donut, Race, Bench, Kompot, Doves, Whistle, Lost, Fish].map(C => new C(g)); for (const c of this.all) c.flat = FLAT.includes(c.id); this.on = null; this.going = null; this.told = new Set(); }
  get sum() { return this.all.reduce((a, c) => a + this.best(c).stars, 0); }
  best(c) { return this.g.store.get('ch', {})[c.id] || { stars: 0 }; }
  // from the menu: the player is put in front of the person who hands it out
  go(c) { this.stop(); this.going = c; return c.front; }
  take(c) { this.stop(); this.going = c; this.sure = true; } // from the phone: it leads there from anywhere in the city
  start(c) { this.stop(); this.on = c; c.begin(); this.g.objective(); }
  stop() { const c = this.on; this.on = this.going = null; this.sure = false; if (c) c.end(); this.g.gauge(null); this.g.G.hands = ''; this.g.objective(); }
  // over: stars, title, text and what else the panel shows
  finish(r) {
    const c = this.on, was = this.best(c), all = this.g.store.get('ch', {}); this.stop();
    all[c.id] = { ...was, ...r.keep, done: r.stars > 0 || !!was.done, stars: Math.max(was.stars, r.stars) }; this.g.store.set('ch', all);
    this.g.sfx(r.stars > 1 ? 'win' : 'end'); this.g.result({ ...r, again: () => { this.g.jump(c.front, c.look); this.start(c); } });
  }
  // the objective while a challenge runs or is on the way, else null: the story's own objective stands
  quest() { return this.on ? this.on.quest() : this.going ? { say: this.going.x.go, more: this.going.x.where, at: this.going.giver.p } : null; }
  get solo() { return !!this.on?.solo; } // no metro, car or office meanwhile
  can(p) { // what the E key does here
    if (this.on) return this.on.can(p);
    for (const c of this.all) if (!(this.g.G.vr && c.flat) && Math.hypot(c.giver.p.x - p.x, c.giver.p.z - p.z) < NEAR) return { label: c.x.key, run: () => this.g.talk(c.x.intro, c.giver, () => this.start(c)) };
    return null;
  }
  dots() { return this.on ? this.on.dots() : this.all.map(c => c.giver.p); }
  tick(dt, p, playing) {
    for (const c of this.all) { c.idle(dt, p); if (this.on || !playing || (this.g.G.vr && c.flat)) continue; const d = Math.hypot(c.giver.p.x - p.x, c.giver.p.z - p.z); if (d < 26 && !this.told.has(c)) { this.told.add(c); if (this.going !== c && !this.best(c).done) this.g.hint(c.x.near, 9000); } }
    if (this.going && !this.sure && Math.hypot(this.going.giver.p.x - p.x, this.going.giver.p.z - p.z) > GONE) { this.going = null; this.g.objective(); }
    if (this.on && playing) this.on.tick(dt, p);
  }
  lower() { this.on?.lens?.(false); } // puts the camera away
  zoom(d) { this.on?.zoom?.(d); }
  drawn(canvas) { this.on?.drawn?.(canvas); }
  key(code) { return !!this.on?.key?.(code); }
}
export { X as words };
