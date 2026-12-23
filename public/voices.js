// The characters speak their lines aloud. The recordings are in voices/, one file for each line, made by tools/make_voices.mjs with ElevenLabs (Polish) and OpenAI (English).
// A line without a recording stays silent and is only shown, as is every line when the sound or the voices are off.
import { key } from './voices/key.js';
const AFTER = .7, WAIT = 4; // seconds between the end of a line and the next one, and how long to wait for a slow connection

export class Voices {
  // organ: holds the audio context and whether sound is on
  constructor(organ, on = true) { this.organ = organ; this.on = on; this.at = new URL('./voices/', import.meta.url); this.has = null; this.kept = new Map(); this.line = null; document.addEventListener('visibilitychange', () => { if (document.hidden && this.line?.state === 'play') this.hold(this.line); }); }
  get live() { return this.on && this.organ.on && !!this.organ.c; }
  list() { return this.has ??= fetch(new URL('index.json', this.at)).then(r => r.ok ? r.json() : []).then(a => new Set(a)).catch(() => { this.has = null; return new Set(); }); }
  // the sound of a line, or null; the last few are kept
  async load(who, text) {
    const id = key(who, text); if (!(await this.list()).has(id)) return null; if (this.kept.has(id)) return this.kept.get(id);
    const p = fetch(new URL(`${id}.mp3`, this.at)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b => this.organ.c.decodeAudioData(b)).catch(() => { this.kept.delete(id); return null; });
    this.kept.set(id, p); if (this.kept.size > 8) this.kept.delete(this.kept.keys().next().value); return p;
  }
  soon(who, text) { if (this.live) this.load(who, text); } // the next line, so that it is there in time
  say(who, text) { this.read([[who, text]]); }
  // a few lines one after another. shown: tells whether they can still be seen, if they are not a subtitle
  read(list, shown) {
    this.stop(); if (!this.live || !list.length) return; const [[who, text], ...rest] = list, l = this.line = { state: 'load', t: 0, from: 0, rest, shown }; if (rest.length) this.soon(...rest[0]);
    this.load(who, text).then(b => { if (this.line !== l || l.state !== 'load') return; if (!b) { this.line = null; if (rest.length) this.read(rest, shown); return; } l.buffer = b; l.state = 'wait'; }); // tick starts it, if the game is not paused
  }
  // the narrator, whose recordings have no name. A text may begin with a result that changes, such as "9 of 15 stars.": then the rest of it is read
  async tell(texts, shown) {
    const has = await this.list(), out = []; for (const x of texts) for (const m of x.matchAll(/(?:^|[.!?”] )(?=\S)/g)) { const rest = x.slice(m.index + m[0].length); if (has.has(key('', rest))) { out.push(['', rest]); break; } }
    if (shown()) this.read(out, shown);
  }
  start(l) {
    const c = this.organ.c, s = l.src = c.createBufferSource(); s.buffer = l.buffer; s.connect(c.destination); l.began = c.currentTime - l.from; l.state = 'play';
    s.onended = () => { if (l.src === s) { l.src = null; l.state = 'done'; l.t = 0; } }; s.start(0, l.from);
  }
  hold(l) { const s = l.src; l.src = null; l.from = Math.min(l.buffer.duration, this.organ.c.currentTime - l.began); l.state = 'wait'; s.stop(); }
  stop() { const s = this.line?.src; if (s) { this.line.src = null; s.stop(); } this.line = null; }
  // shown: the subtitle is still on the screen; paused: the menu is open or the page is hidden
  tick(dt, shown, paused) {
    const l = this.line; if (!l) return; if (!this.live || (!(l.shown ? l.shown() : shown) && !paused)) return this.stop();
    if (paused) { if (l.state === 'play') this.hold(l); return; }
    l.t += dt; if (l.state === 'wait') this.start(l); else if (l.state === 'load' && l.t > WAIT) this.line = null; else if (l.state === 'done' && l.rest.length && l.t > AFTER) this.read(l.rest, l.shown);
  }
  // may the next line come? undefined: this line has no voice, so the time to read it decides
  get over() { const l = this.line; return l ? l.state === 'done' && l.t > AFTER : undefined; }
}
