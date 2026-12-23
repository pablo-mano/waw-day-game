// The saved game. It always lives in this browser; a player who signs in with Google also gets a copy on their account, so it can go on elsewhere.
const STORY = ['step', 'pages', 'bowls', 'dials', 'who', 'at'], LATER = ['scoot', 'at']; // LATER: changes too small and too frequent to send at once
const OLD = { free: 'bronka', roam: 'zygmunt' }; // where a story goes on that had ended before the next chapter existed
const SOON = 2000, SLOW = 120000, RETRY = 60000;

// ---------- the save as data ----------
const empty = s => !s.story && !s.coffee && !s.clocks?.length && !Object.keys(s.ch).length;
export function mergeChallenges(a, b) { // the better result of each challenge; at the same stars nothing that was won is lost
  const out = { ...b };
  for (const id in a) { const p = a[id], q = b[id]; if (!q) { out[id] = p; continue; } const [hi, lo] = (q.stars || 0) > (p.stars || 0) ? [q, p] : [p, q]; out[id] = { ...lo, ...hi }; for (const k in lo) if (lo[k] === true) out[id][k] = true; }
  return out;
}
// what to do when both this browser and the account have something new. first: the step at which every story starts
export function merge(mine, theirs, first, playing) {
  const save = { v: 1, story: mine.story, coffee: mine.coffee || theirs.coffee ? 1 : 0, ch: mergeChallenges(mine.ch, theirs.ch) }, found = [...new Set([...(mine.clocks || []), ...(theirs.clocks || [])])], a = mine.story, b = theirs.story;
  if (found.length) save.clocks = found; // a clock once found stays found
  if (!b || (a && a.step === b.step && a.pages.length === b.pages.length)) return { save };
  if (!a || (a.step === first && !playing)) { save.story = b; return { save }; }
  if (b.step === first) return { save };
  return { save, ask: true }; // two different places in the story: only the player can say which one to keep
}

export class Saves {
  // steps: the ids of the story's steps. changed: something to show has changed. applied: the saved story was replaced; true means that the page starts again, and sends what is left to send then. playing: a game is running
  constructor({ store, steps, changed, applied, playing }) { Object.assign(this, { store, steps, changed, applied, playing }); this.status = ''; this.choice = null; this.busy = this.leaving = false; this.client = null; store.changed = k => this.touched(k); addEventListener('visibilitychange', () => { if (document.hidden) this.push(); }); addEventListener('online', () => this.push()); }
  get sync() { return this.store.get('sync', null); } // the account this browser belongs to: player, name, rev, at, and what was last sent
  set sync(v) { this.store.set('sync', v); }
  get signedIn() { const s = this.sync; return !!s && !s.out; }
  get works() { this.store.put('try', 1); return this.store.get('try', 0) === 1; } // false where the browser keeps nothing: then there is nothing to send either

  pack() {
    const g = (k, d) => this.store.get(k, d), n = g('step', null), step = n === null ? null : this.steps[n], story = step ? { step, pages: g('pages', []), scoot: g('scoot', {}) } : null, bowls = g('bowls', 0), dials = g('dials', []), who = g('who', null), clocks = g('clocks', []), at = g('at', null);
    if (story && at) story.at = at; if (story && bowls) story.bowls = bowls; if (story && dials.length) story.dials = dials; if (story && who !== null) story.who = who;
    return { v: 1, story, coffee: g('coffee', 0) ? 1 : 0, ch: g('ch', {}), ...(clocks.length ? { clocks } : {}) };
  }
  unpack(s) {
    const t = s.story, put = (k, v) => v === undefined || v === null ? this.store.drop(k) : this.store.put(k, v), step = t ? this.steps.indexOf(t.step) : -1;
    put('step', t ? Math.max(0, step) : null); for (const k of STORY.slice(1)) if (k !== 'who' || !t || t.who !== undefined) put(k, t?.[k]); /* an older save does not say who the player is: ask, or keep what was chosen here */ put('clocks', s.clocks?.length ? s.clocks : null); put('scoot', t?.scoot); put('coffee', s.coffee); put('ch', s.ch);
  }
  set(save) { const was = JSON.stringify(this.pack().story); this.unpack(save); if (JSON.stringify(this.pack().story) !== was) this.leaving = !!this.applied(); }

  // ---------- keeping the account up to date ----------
  touched(k) { if (!this.signedIn || !(STORY.includes(k) || ['scoot', 'coffee', 'ch', 'clocks'].includes(k))) return; this.plan(LATER.includes(k) ? SLOW : SOON); }
  plan(ms) { const due = Date.now() + ms; if (this.due && this.due <= due) return; clearTimeout(this.timer); this.due = due; this.timer = setTimeout(() => this.push(), ms); }
  say(status) { this.status = status; this.changed(); }
  async call(path, method = 'GET', body, more = {}) { const r = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000), ...more }); return { status: r.status, data: await r.json().catch(() => ({})) }; }
  async push() {
    clearTimeout(this.timer); this.due = 0; const s = this.sync; if (!s || s.out || this.choice || this.leaving || !this.works) return; if (this.busy) { this.plan(SOON); return; }
    const save = this.pack(), text = JSON.stringify(save); if (text === s.base) return this.status === 'saveOff' ? this.say('') : undefined;
    this.busy = true; let r; try { r = await this.call('/api/save', 'PUT', { player: s.player, rev: s.rev, save }, { keepalive: text.length < 50000 }); } catch { r = { status: 0 }; } this.busy = false;
    const now = this.sync; if (!now || now.out || now.player !== s.player) return; // signed out meanwhile
    if (r.status === 200) { this.sync = { ...now, rev: r.data.rev, at: r.data.at, base: text }; return this.say(''); }
    if (r.status === 409) return this.meet(r.data);
    if (r.status === 401) return this.expired();
    this.say('saveOff'); this.plan(RETRY);
  }
  expired() { this.sync = { ...this.sync, out: true }; this.say('saveOut'); }
  meet({ player, name, rev, at, save }) { // compares the account with this browser
    if (save?.story && OLD[save.story.step]) save.story.step = OLD[save.story.step];
    const s = this.sync, mine = this.pack(), same = s?.player === player, dirty = s?.base ? JSON.stringify(mine) !== s.base : !empty(mine), known = { player, name: name ?? s?.name ?? '', rev, at }; this.choice = null;
    if (same && rev === s.rev) { this.sync = { ...known, base: s.base }; this.say(''); if (dirty) this.push(); return; }
    if (!save) { if (s && !same && !dirty) this.set({ v: 1, story: null, coffee: 0, ch: {} }); this.sync = { ...known, base: '' }; this.say(''); return this.push(); }
    const take = !dirty, m = take ? { save } : merge(mine, save, this.steps[0], this.playing());
    if (m.ask) { this.sync = { ...known, rev: s?.rev ?? 0, base: s?.base ?? '', ...(same ? {} : { rev: -1 }) }; this.choice = { mine: m.save, theirs: { ...m.save, story: save.story }, rev, at }; return this.say('saveTwo'); }
    this.set(m.save); this.sync = { ...known, base: take ? JSON.stringify(this.pack()) : '' }; this.say(''); this.push();
  }
  choose(which) { const c = this.choice; if (!c) return; if (which === 'mine') c.mine.story = this.pack().story; this.choice = null; this.sync = { ...this.sync, rev: c.rev, at: c.at, base: '' }; this.set(c[which]); this.say(''); this.push(); }

  // ---------- the account ----------
  async start() { // when the game opens; without an account nothing is asked for
    if (!this.signedIn || !this.works) return;
    try { const r = await this.call('/api/save'); if (r.status === 200) this.meet(r.data); else if (r.status === 401) this.expired(); else this.say('saveOff'); } catch { this.say('saveOff'); }
  }
  ready() { return this.client ??= this.call('/api/session').then(r => r.data.client || null).catch(() => { this.client = null; return null; }); } // whether signing in is possible here; asked once
  async signIn(credential) {
    if (this.busy) return; this.busy = true; this.say('saveWait'); let r; try { r = await this.call('/api/session', 'POST', { credential }); } catch { r = { status: 0 }; } this.busy = false;
    if (r.status === 200) this.meet(r.data); else this.say('saveNo');
  }
  async signOut() { // the account keeps the game and this browser lets go of it, so the next person starts afresh
    await this.push(); if (JSON.stringify(this.pack()) !== this.sync?.base || this.choice) return this.say('saveKeep');
    try { const r = await this.call('/api/session', 'DELETE'); if (r.status !== 200) return this.say('saveKeep'); } catch { return this.say('saveKeep'); }
    this.store.drop('sync'); window.google?.accounts?.id?.disableAutoSelect(); this.set({ v: 1, story: null, coffee: 0, ch: {} }); this.say('');
  }
  async remove() { // everything on the server goes; what is in this browser stays
    let r; try { r = await this.call('/api/save', 'DELETE'); } catch { r = { status: 0 }; } if (r.status === 401) return this.expired(); if (r.status !== 200) return this.say('saveOff');
    this.choice = null; this.store.drop('sync'); window.google?.accounts?.id?.disableAutoSelect(); this.say('saveGone');
  }
}

// ---------- the panel in the menu ----------
let script, sure = false;
const google = lang => script ??= new Promise((ok, no) => { document.head.append(Object.assign(document.createElement('script'), { src: 'https://accounts.google.com/gsi/client?hl=' + (lang ? 'pl' : 'en'), async: true, onload: ok, onerror: () => { script = undefined; no(); } })); });
export function closePanel() { sure = false; }
export function savePanel(pane, saves, T, lang, tell, redraw) {
  const el = (n, props, to = pane) => { const e = Object.assign(document.createElement(n), props); to.append(e); return e; }, s = saves.sync, on = saves.signedIn;
  const say = k => { const p = el('p', { className: 'warn', textContent: k ? T(k) : '' }); p.setAttribute('role', 'status'); return p; };
  const time = at => new Date(at).toLocaleString(lang ? 'pl' : 'en', { dateStyle: 'medium', timeStyle: 'short' });
  if (!saves.works) { el('p', { textContent: T('saveNone') }); return; }
  if (saves.choice) {
    el('p', { textContent: T('saveTwo') }); const c = saves.choice;
    for (const [k, save, name] of [['theirs', c.theirs, `${T('saveCloud')}, ${time(c.at)}`], ['mine', { ...c.mine, story: saves.pack().story }, T('saveHere')]]) { const b = el('button', { className: 'chap', onclick: () => saves.choose(k) }); el('b', { textContent: name }, b); el('span', { textContent: tell(save.story) }, b); }
    el('p', { className: 'cr', textContent: T('saveStars') }); return;
  }
  if (on) {
    el('p', { textContent: s.name ? T('saveHi').replace('{n}', () => s.name) : T('saveIn') }); if (s.at && !saves.status) el('p', { className: 'sum', textContent: T('saveAt').replace('{t}', time(s.at)) }); say(saves.status);
    const row = el('div', { className: 'row' }), later = f => async e => { e.target.disabled = true; await f(); redraw(); };
    el('button', { textContent: T('saveNow'), onclick: later(() => saves.push()) }, row); el('button', { textContent: T('saveBye'), onclick: later(() => saves.signOut()) }, row);
    if (!sure) el('button', { textContent: T('saveDel'), onclick: () => { sure = true; redraw(); } }, row);
    else { el('p', { className: 'warn', textContent: T('saveSure') }); const r = el('div', { className: 'row' }); el('button', { textContent: T('saveYes'), onclick: later(() => { sure = false; return saves.remove(); }) }, r); el('button', { textContent: T('saveNot'), onclick: () => { sure = false; redraw(); } }, r); }
  } else {
    el('p', { textContent: T('saveD') }); const box = el('div', { id: 'gBtn' }), note = say(saves.status);
    saves.ready().then(async client => {
      if (!client) { note.textContent = T('saveLater'); return; }
      await google(lang); if (!box.isConnected) return; const id = window.google.accounts.id;
      id.initialize({ client_id: client, callback: r => saves.signIn(r.credential) }); id.renderButton(box, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', locale: lang ? 'pl' : 'en' });
    }).catch(() => { note.textContent = T('saveNo'); });
  }
  const p = el('p', { className: 'cr' }); p.append(T('saveNote') + ' '); el('a', { href: './privacy.html' + (lang ? '#pl' : '#en'), target: '_blank', rel: 'noopener', textContent: T('savePriv') }, p);
}
