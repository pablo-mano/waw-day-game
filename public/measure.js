// How smoothly the game runs here: opened with ?pomiar in the address, it adds an item to the menu. It stands in four busy places
// by day and by night, and at last in the first one again, turns round, and shows how many pictures a second there were. In a headset the player only stands and looks.
const PLACES = [['Centrum', 'metro'], ['Rynek', { x: -194, z: -1362 }], ['Nowy Świat', 'halina'], ['Praga', 'praga']], HOURS = [['dzień', 13], ['noc', 23]];
const ALL = [...HOURS.flatMap(h => PLACES.map(p => [...p, ...h])), [...PLACES[0], 'dzień, znów', 13]]; // the first place again: if it is slower than at the start, the device has got warm
const SETTLE = 4, TIME = 5; // seconds: until the houses stand, and then counted

export class Measure {
  constructor(g) { this.g = g; this.run = null; } // g: { G, place, metro, renderer, leave, paper, hint, touch, level(), quality() }
  spot(k) { const { place, metro } = this.g, at = n => Object.values(metro.at).find(s => n.test(s.name)).p; return k === 'metro' ? at(/^Centrum$/) : k === 'praga' ? at(/Wile/) : place[k] || k; }
  async start() {
    const { G } = this.g; this.back = [G.pos.clone(), G.yaw]; this.lock = null; try { this.lock = await navigator.wakeLock?.request('screen'); } catch { } // or a phone goes to sleep
    this.run = { i: -1, t: 0, rows: [] }; this.next();
  }
  next() {
    const r = this.run, n = ALL.length, { G, leave, hint } = this.g; if (r.now) r.rows.push(r.now); if (++r.i >= n) return this.done();
    const [name, k, when, hour] = ALL[r.i], p = this.spot(k); G.test = hour; leave({ x: p.x + 2, y: 0, z: p.z + 2 }); G.pitch = .12; r.t = 0; r.last = 0; r.now = { name: `${name}, ${when}`, level: 0, ms: [], js: 0, calls: 0, tris: 0 };
    hint([`Measuring ${r.i + 1} / ${n}. Please do not touch anything.`, `Pomiar ${r.i + 1} / ${n}. Niczego nie dotykaj.`], 20000);
  }
  before() { // at the start of every picture
    const r = this.run; if (!r) return; const { G, touch } = this.g, t = performance.now(), ms = r.last ? t - r.last : 0; r.last = r.from = t; if (G.mode !== 'play') { if (!G.busy) this.stop(); return; }
    r.t += ms / 1000; if (!G.vr) { touch.f = 1; G.yaw += Math.min(.1, ms / 1000) * Math.PI * 2 / TIME; G.moved = G.time; } if (r.t > SETTLE && ms) { r.now.ms.push(ms); r.now.level = this.g.level(); if (r.t > SETTLE + TIME) this.next(); }
  }
  after() { // when it is drawn
    const r = this.run; if (!r?.now || r.t <= SETTLE) return; const i = this.g.renderer.info.render; r.now.js += performance.now() - r.from; r.now.calls = Math.max(r.now.calls, i.calls); r.now.tris = Math.max(r.now.tris, i.triangles);
  }
  stop(quiet) { const { G, touch } = this.g; this.run = null; G.test = undefined; touch.f = 0; this.lock?.release?.().catch(() => { }); if (!quiet) this.g.hint(['The measurement was stopped.', 'Pomiar przerwany.'], 3000); }
  done() {
    const { rows } = this.run, { G, renderer, leave, paper } = this.g; this.stop(true); document.getElementById('hint').classList.remove('on'); leave(this.back[0]); G.yaw = this.back[1]; let gpu = ''; try { const c = renderer.getContext(), x = c.getExtension('WEBGL_debug_renderer_info'); gpu = c.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : c.RENDERER); } catch { }
    // pictures a second, in the first and in the second half of the time; how long 95 in 100 of them took at most, and the longest; the part of the script; the most draw calls and millions of triangles
    const line = r => { const s = [...r.ms].sort((a, b) => a - b), n = s.length || 1, mean = s.reduce((a, b) => a + b, 0) / n; const half = a => Math.round(1000 * a.length / (a.reduce((x, y) => x + y, 0) || 1)), h = n >> 1; return `${r.name}: ${Math.round(1000 / mean)} fps (${half(r.ms.slice(0, h))}, ${half(r.ms.slice(h))}), ${Math.round(s[Math.floor(n * .95)] || 0)} / ${Math.round(s[n - 1] || 0)} ms, ${(r.js / n).toFixed(1)}, ${r.calls} / ${(r.tris / 1e6).toFixed(1)}${r.level > 0 ? `, poziom ${r.level}` : ''}`; };
    const text = `${rows.map(line).join('\n')}\n\n${G.vr ? 'VR' : 'ekran'} · grafika ${this.g.quality()} · poziom ${this.g.level()} · ${renderer.domElement.width}×${renderer.domElement.height}\n${gpu}\n${/(iPhone|iPad|Macintosh|Quest[^;)]*|Android|Windows|Linux)/.exec(navigator.userAgent)?.[0] || ''} ${/(Version|Chrome|Firefox|OculusBrowser)\/[\d.]+/.exec(navigator.userAgent)?.[0] || ''}`;
    this.last = text; const e = document.getElementById('pB'); e.style.cssText = 'font-size:14px;line-height:1.35'; paper([['How smoothly it runs', 'Płynność gry'], [text, text]], () => { e.style.cssText = ''; }); // small, so that one screenshot holds it all
  }
}
