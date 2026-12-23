// The phone: Maps, Böber and Messages. It stands small in the corner of the screen with the minimap and the objective on it, and comes up with T, or straight into an app with 1, 2 or 3.
import * as S from './story.js';
import { X0, Z0, W, D } from './world.js';

const $ = id => document.getElementById(id), LAND = '#e9e4d8', PEN = 2; // PEN: how much finer than the page the maps are drawn
const svg = s => `<svg viewBox="0 0 64 64" aria-hidden="true">${s}</svg>`;
const BEAVER = svg('<g fill="#7a4a28"><circle cx="15" cy="17" r="8"/><circle cx="49" cy="17" r="8"/><path d="M32 9c15 0 23 10 23 23 0 14-10 23-23 23S9 46 9 32C9 19 17 9 32 9z"/></g><circle cx="15" cy="17" r="4" fill="#d9a06b"/><circle cx="49" cy="17" r="4" fill="#d9a06b"/><path d="M27 42h10v13a2 2 0 0 1-2 2h-6a2 2 0 0 1-2-2z" fill="#fff"/><path d="M32 43v14" stroke="#b9b2a6" stroke-width="1.4"/><ellipse cx="24" cy="38" rx="10" ry="8" fill="#d9a06b"/><ellipse cx="40" cy="38" rx="10" ry="8" fill="#d9a06b"/><ellipse cx="32" cy="31" rx="6.5" ry="4.6" fill="#2a1a12"/><circle cx="21" cy="25" r="3" fill="#1c120c"/><circle cx="43" cy="25" r="3" fill="#1c120c"/>');
const PLAN = svg('<path d="M9 17l15-6v36L9 53z" fill="#c3d3a4"/><path d="M24 11l16 6v36l-16-6z" fill="#fff"/><path d="M40 17l15-6v36l-15 6z" fill="#8fb9d6"/><path d="M12 44c10-2 14-14 24-13" stroke="#c9bfae" stroke-width="4" fill="none"/><path d="M42 9a11 11 0 0 1 11 11c0 8-11 18-11 18S31 28 31 20A11 11 0 0 1 42 9z" fill="#d42027"/><circle cx="42" cy="20" r="4" fill="#fff"/>');
const BUBBLE = svg('<path d="M14 12h36a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H31L18 57V46h-4a6 6 0 0 1-6-6V18a6 6 0 0 1 6-6z" fill="#fff"/><path d="M18 23h28M18 32h19" stroke="#b8480d" stroke-width="4.5" stroke-linecap="round"/>');
// the apps in the order of their keys
export const APPS = [['map', 'appMap', PLAN], ['ride', 'appRide', BEAVER], ['chat', 'appChat', BUBBLE]];

// a line of apps with their keys; make: the element of each one
export function appRow(to, T, make) {
  to.replaceChildren(...APPS.map(([id, name, icon], i) => { const e = document.createElement(make), p = document.createElement('i'), k = document.createElement('kbd'), s = document.createElement('span'), n = document.createElement('em'); e.className = 'a-' + id; e.dataset.app = id; p.innerHTML = icon; k.textContent = i + 1; s.textContent = T(name); p.append(n); e.append(p, s, k); return e; }));
}

export class Phone {
  // g: what the game hands over, see game.js
  constructor(g) { this.g = g; this.app = 'home'; this.thread = null; this.read = new Set(); this.pick = null; this.view = null; this.wait = 0; this.drag = null; }
  get on() { return this.g.G.mode === 'phone'; }

  // ---------- opening, closing, keys ----------
  open(app) {
    const { G, chal, ride } = this.g; if (this.on) return this.go(app || 'home'); chal.lower(); G.mode = 'phone'; document.exitPointerLock?.(); $('hint').classList.remove('on');
    appRow($('tabs'), this.g.T, 'button'); for (const b of $('tabs').children) b.onclick = () => this.go(b.dataset.app); this.badge(); $('hud').classList.add('up'); this.go(app || (['coming', 'waiting'].includes(ride.state) ? 'ride' : 'home')); $('phone').classList.add('on'); this.g.sounds.play('phone');
  }
  close() { this.drag = null; $('hud').classList.remove('up'); $('phone').classList.remove('on'); this.g.play(); }
  go(app, more) { this.app = app; this.msg = ''; this.thread = app === 'chat' ? more || null : null; if (app === 'map') { this.pick = more || null; this.view = null; } this.draw(); const first = $('scr').querySelector('.first'); (first || $('scr')).focus({ preventScroll: true }); }
  static key(code) { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); return m ? APPS[m[1] - 1][0] : ''; }
  press(code) { // a key while the phone is up
    const app = Phone.key(code); if (['Escape', 'KeyT'].includes(code)) return this.close(); if (app) { this.g.sounds.play('tap'); return this.go(app); }
    if (this.app === 'map' && this.view) { if (['Equal', 'NumpadAdd'].includes(code)) this.zoom(1.5); if (['Minus', 'NumpadSubtract'].includes(code)) this.zoom(1 / 1.5); }
  }

  // ---------- where things are ----------
  me() { const { G, place } = this.g; return G.in ? place.bar : G.up ? place.office : G.pos; }
  far(p) { const m = this.me(); return Math.hypot(p.x - m.x, p.z - m.z) * 1.35; } // about how far by street
  km(d) { return d > 950 ? (d / 1000).toFixed(1).replace('.', this.g.lang ? ',' : '.') + ' km' : Math.max(10, Math.round(d / 10) * 10) + ' m'; }
  price(m) { const v = (8 + m * .0032).toFixed(2); return (this.g.lang ? v.replace('.', ',') : v) + ' zł'; }
  grounded() { const { G, chal, under, T } = this.g; return G.boat ? T('rideBoat') : G.tram ? T('rideTram') : G.in || G.up || under.w ? T('rideOut') : chal.solo ? T('busy') : ''; } // why no car can come now

  // ---------- missions ----------
  get current() { const { G, chal } = this.g; return G.up || G.side ? 'side' : (chal?.on || chal?.going)?.id || 'story'; } // the thread of the mission the player is on
  missions() {
    const { G, chal, place, store, t, T } = this.g, last = S.STEPS[G.step], story = S.STEPS.slice(0, G.step + 1).flatMap(s => S.SMS[s.id] || []), at = this.g.target(last);
    const list = [{ id: 'story', name: T('smsStory'), text: story, at }];
    if (place.office) list.push({ id: 'side', name: S.SMS.side[0][0], text: S.SMS.side, at: place.office, done: !!store.get('coffee', 0) });
    for (const c of chal.all) { if (G.vr && c.flat) continue; const b = chal.best(c); list.push({ id: c.id, c, name: t(c.x.intro[0][0]), title: t(c.x.name), text: [[c.x.intro[0][0], c.x.sms]], at: c.front, done: !!b.done, stars: b.done ? b : null }); }
    return list;
  }
  fresh() { // the threads with something new in them
    const { G, chal, store } = this.g, o = []; if (store.get('sms', -1) !== G.step) o.push('story'); if (G.toldSide && !store.get('coffee', 0) && !this.read.has('side')) o.push('side');
    for (const c of chal.told) if (!chal.best(c).done && !this.read.has(c.id) && !(G.vr && c.flat)) o.push(c.id); return o;
  }
  sender() { const { t, chal } = this.g, id = this.current; if (id === 'side') return S.SMS.side[0][0]; const c = chal?.on || chal?.going; if (c) return t(c.x.intro[0][0]); const m = S.SMS[S.STEPS[this.g.G.step].id]; return t(m[m.length - 1][0]); }
  accept(m) { // makes a mission the one that the map and the objective lead to
    const { G, chal, sounds } = this.g; chal.stop(); G.side = G.sought = false; if (m.id === 'side') G.side = G.sought = true; else if (m.c) chal.take(m.c); G.route = []; G.routeAt = 0; this.g.objective(); sounds.play('sms'); this.draw();
  }

  // ---------- drawing ----------
  draw() {
    const o = $('scr'), keep = this.drawn === this.app + this.thread ? o.scrollTop : 0; o.className = this.app; o.replaceChildren(); this.drawn = this.app + this.thread;
    for (const b of $('tabs').children) { const q = b.dataset.app === this.app; b.classList.toggle('sel', q); b.setAttribute('aria-current', q); }
    this[this.app](o); this.sig = this.state(); o.scrollTop = this.thread ? o.scrollHeight : keep; this.badge(); this.wait = 0; this.live(0);
  }
  el(n, c, x, to = $('scr')) { const e = document.createElement(n); if (c) e.className = c; if (x) e.textContent = x; to.append(e); return e; }
  button(c, x, f, to) { const b = this.el('button', c, x, to); b.onclick = f; return b; }
  top(icon, name, line) { const h = this.el('header'); this.el('i', '', '', h).innerHTML = icon; this.el('b', '', name, h); this.el('span', '', line, h); return h; }
  // everything a page depends on; when it changes, the page is drawn again
  state() { const { G, chal, ride } = this.g, r = [ride.state, this.grounded()].join(); return this.app === 'ride' ? r : this.app === 'home' ? $('oT').textContent + $('oM').textContent : this.app === 'chat' ? [this.current, G.step, chal.on?.id, $('oT').textContent, $('oM').textContent, r].join() : r + this.current + G.step; }
  badge() { const n = this.fresh().length; for (const e of document.querySelectorAll('.a-chat em')) { const s = n ? String(n) : ''; if (e.textContent !== s) { e.textContent = s; e.setAttribute('aria-label', s && `${this.g.T('smsNew')}: ${s}`); } } }

  home() {
    const { T } = this.g; this.el('div', 'clk', this.g.clock()); this.el('div', 'city', 'Warszawa');
    const n = this.button('note', '', () => this.go('chat', this.current)); this.el('small', '', this.sender(), n); this.el('b', '', $('oT').textContent, n); if ($('oM').textContent) this.el('span', '', $('oM').textContent, n);
    const r = this.el('div', 'apps'); appRow(r, T, 'button'); for (const b of r.children) b.onclick = () => this.go(b.dataset.app); r.firstChild.classList.add('first');
  }

  // Maps: north is up; drag to move, wheel or buttons to zoom
  map(o) {
    const { T, t, G, chal, metro, place, store } = this.g, goal = this.g.goal(), q = this.g.quest(), box = this.box = this.el('div', 'plan'), cv = this.el('canvas', '', '', box); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', T('appMap')); this.marks = [];
    const mark = (kind, at, name, more, sign, id) => { const b = this.button('mk ' + kind, sign, () => this.choose(m), box), m = { kind, x: at.x, z: at.z, name, more, id, b }; b.setAttribute('aria-label', name); b.title = name; this.marks.push(m); return m; }, taken = [];
    for (const s of Object.values(metro.at)) { mark('metro', s.p, s.name, `${T('metro')} ${S.LINES.filter(l => l.stops.includes(s.id)).map(l => l.id).join(', ')}`, 'M'); taken.push(s.p); }
    for (const r of S.RIDES) if (!r[5] && taken.every(p => Math.hypot(p.x - r[2], p.z - r[3]) > 90)) mark('spot', { x: r[2], z: r[3] }, r[this.g.lang], r[4] ? t(r[4]) : '', '');
    for (const m of this.missions()) if (m.at && m.id !== this.current) mark(m.done ? 'job done' : 'job', m.at, m.title || (m.id === 'story' ? t(S.STEPS[G.step].say) : T('side1')), m.stars ? '★'.repeat(m.stars.stars) + '☆'.repeat(3 - m.stars.stars) : m.name, '★', m.id);
    for (const c of this.g.clocks.all) if (this.g.clocks.has(c.id)) mark('spot', c.spot, t(c.n), T('clocks'), '');
    const main = goal && mark('goal', goal, $('oT').textContent, $('oM').textContent, '', this.current);
    const z = this.el('div', 'zoom', '', box); for (const [s, k, f] of [['+', 'mapIn', () => this.zoom(1.5)], ['−', 'mapOut', () => this.zoom(1 / 1.5)], ['◎', 'mapMe', () => { this.view = [this.me().x, this.me().z, Math.max(.4, this.view[2])]; this.wait = 0; }]]) this.button('', s, f, z).setAttribute('aria-label', T(k));
    this.card = this.el('div', 'card'); const p = this.pick && this.marks.find(m => m.id ? m.id === this.pick : m.name === this.pick); this.choose(p || main || null, true);
    if (!this.view) { const m = this.me(), a = p || main, w = box.clientWidth || 300, h = box.clientHeight || 340; this.view = a ? [(m.x + a.x) / 2, (m.z + a.z) / 2, Math.max(.075, Math.min(1, (w - 130) / (Math.abs(m.x - a.x) || 1), (h - 110) / (Math.abs(m.z - a.z) || 1)))] : [m.x, m.z, .4]; }
    box.onpointerdown = e => { if (!e.target.closest('.zoom')) this.drag = { x: e.clientX, y: e.clientY, on: false }; };
    box.onpointermove = e => { const d = this.drag; if (!d) return; if (!e.buttons) { this.drag = null; return; } const x = e.clientX - d.x, y = e.clientY - d.y; if (!d.on && Math.hypot(x, y) < 5) return; if (!d.on) { d.on = true; box.setPointerCapture(e.pointerId); } this.view[0] -= x / this.view[2]; this.view[1] -= y / this.view[2]; d.x = e.clientX; d.y = e.clientY; this.wait = 0; };
    box.onpointerup = box.onpointercancel = () => this.drag = null;
    box.onwheel = e => { e.preventDefault(); const r = box.getBoundingClientRect(); this.zoom(Math.exp(-(e.deltaMode ? e.deltaY * 30 : e.deltaY) * .0022), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
  }
  zoom(f, x = 0, y = 0) { const v = this.view, k = Math.max(.06, Math.min(2.4, v[2] * f)); v[0] += x / v[2] - x / k; v[1] += y / v[2] - y / k; v[2] = k; this.wait = 0; }
  choose(m, quiet) { // the place at the bottom of the map
    const { T } = this.g, c = this.card; if (!quiet) this.pick = m.id || m.name; c.replaceChildren(); for (const q of this.marks) q.b.classList.toggle('sel', q === m); c.hidden = !m; if (!m) return; const d = this.far(m);
    if (m.kind === 'goal') this.el('small', '', T('goal'), c); this.el('b', '', m.name, c); this.el('span', '', [m.more.replace(/\.$/, ''), this.km(d)].filter(Boolean).join(' · '), c); const r = this.el('div', 'do', '', c);
    if (m.id) this.button('', T('smsOpen'), () => this.go('chat', m.id), r); if (d > 250 && !this.grounded()) this.button('main', T('rideTo'), () => this.order(m.name, m), r); if (!r.children.length) r.remove();
  }
  // the city between the edges of a canvas. v: the middle and the pixels in a metre
  city(c, w, h, v) { const [x, z, k] = v; c.fillStyle = LAND; c.fillRect(0, 0, w, h); c.drawImage(this.g.world.map, (X0 - x) * k + w / 2, (Z0 - z) * k + h / 2, W * k, D * k); c.lineCap = c.lineJoin = 'round'; return [q => (q - x) * k + w / 2, q => (q - z) * k + h / 2]; }
  car(c, X, Y, r) { c.save(); c.translate(X(r.x), Y(r.z)); c.rotate(Math.PI - (r.a || 0)); c.fillStyle = '#0c6f60'; c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.roundRect(-13, -24, 26, 48, 9); c.fill(); c.stroke(); c.fillStyle = '#d5f1ec'; c.fillRect(-8, -12, 16, 9); c.fillRect(-8, 11, 16, 6); c.restore(); }
  line(c, X, Y, p, col, l) { c.strokeStyle = col; c.lineWidth = l; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]))); c.stroke(); }
  drawMap() {
    const { G, ride, scooters, arrow } = this.g, b = this.box, w = b.clientWidth, h = b.clientHeight, cv = b.firstChild, v = this.view; if (!w || !h) return; if (cv.width !== w * PEN || cv.height !== h * PEN) { cv.width = w * PEN; cv.height = h * PEN; }
    v[0] = Math.max(X0, Math.min(X0 + W, v[0])); v[1] = Math.max(Z0, Math.min(Z0 + D, v[1])); const c = cv.getContext('2d'), k = v[2] * PEN, [X, Y] = this.city(c, cv.width, cv.height, [v[0], v[1], k]), m = this.me(), r = G.in || G.up ? [] : G.route;
    if (r.length > 1) { const p = [[m.x, m.z], ...r.slice(1)]; this.line(c, X, Y, p, '#fff', 13); this.line(c, X, Y, p, '#1b62c4', 8); }
    if (v[2] > .22) for (const q of scooters.at) { if (q.gone) continue; c.fillStyle = '#1b62c4'; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(X(q.x), Y(q.z), 6, 0, 7); c.fill(); c.stroke(); }
    if (ride.state && ride.state !== 'leaving') this.car(c, X, Y, ride);
    if (!G.car) { c.save(); c.translate(X(m.x), Y(m.z)); if (G.in || G.up) { c.fillStyle = '#d42027'; c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); c.stroke(); } else { c.rotate(Math.PI - G.face); c.scale(1.35, 1.35); arrow(c); } c.restore(); }
    for (const q of this.marks) { const x = (q.x - v[0]) * v[2] + w / 2, y = (q.z - v[1]) * v[2] + h / 2, out = x < -14 || x > w + 14 || y < -14 || y > h + 30 || (q.kind === 'spot' && Math.hypot(q.x - m.x, q.z - m.z) * v[2] < 20); /* not on top of the player */ q.b.hidden = out; if (!out) { q.b.style.left = x.toFixed(1) + 'px'; q.b.style.top = y.toFixed(1) + 'px'; } }
  }

  // Böber: where to, then the car on its way
  order(name, to) {
    const { G, ride, T } = this.g, no = this.grounded(), busy = ['coming', 'waiting', 'riding'].includes(ride.state); if (this.app !== 'ride') this.go('ride'); if (busy) return; const fail = m => { this.msg = m; this.draw(); }; if (no) return fail(no);
    if (!ride.order(G.pos, { x: to.x, z: to.z })) return fail(T('noCar')); ride.who = S.DRIVERS[Math.floor(Math.random() * S.DRIVERS.length)]; ride.name = name; ride.cost = this.price(ride.trip.len); this.msg = ''; this.draw();
  }
  ride() {
    const { T, t, ride, chal, store, lang } = this.g, trip = ['coming', 'waiting', 'riding'].includes(ride.state); this.top(BEAVER, T('appRide'), trip ? '' : T('whereTo')); if (trip) return this.trip();
    const msg = this.msg || this.grounded(); if (msg) this.el('p', 'err', msg); const goal = this.g.goal(), say = $('oT').textContent;
    const list = [...(goal ? [[T('goal'), goal, say]] : []), ...S.RIDES.map(r => [r[lang], { x: r[2], z: r[3] }, r[4] && !(r[5] && store.get(r[5], 0)) ? t(r[4]) : '']), ...chal.all.filter(c => c !== chal.going && !chal.best(c).done).map(c => [t(c.x.name), c.front, T('chal1')])].map(r => ({ r, d: this.far(r[1]) })).filter(e => e.d > 250);
    for (const { r, d } of list) { const b = this.button('dst' + (r[1] === goal ? ' goal' : ''), '', () => this.order(r[1] === goal ? say : r[0], r[1])), l = this.el('div', '', '', b); this.el('b', '', r[0], l); this.el('small', '', r[2] || `${Math.max(1, Math.round(d / 9 / 60))} ${T('min')}`, l); this.el('em', '', this.price(d), b); } this.el('footer', '', T('pay'));
  }
  trip() {
    const { T, ride, lang } = this.g, s = ride.state, cv = this.el('canvas', 'way'); cv.width = 632; cv.height = 360; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', T('tripMap')); delete ride.view;
    const w = this.el('div', 'drv'); this.el('i', '', ride.who[0][0], w); this.el('b', '', `${ride.who[0]} ${s === 'coming' ? T('coming') : ''}`, w); this.el('span', 'plate', ride.who[1], w); if (s === 'coming') this.el('p', '', T('comingD'));
    const q = this.el('div', 'dst'), l = this.el('div', '', '', q); this.el('b', '', ride.name, l); this.el('small', '', `${(ride.trip.len / 1000).toFixed(1).replace('.', lang ? ',' : '.')} km`, l); this.el('em', '', ride.cost, q); this.el('footer', '', T('pay')); if (s !== 'riding') this.button('cancel', T('cancel'), () => { ride.leave(); this.draw(); });
  }
  eta() { const { ride, T } = this.g; if (ride?.state !== 'coming') return ''; const s = Math.ceil(ride.eta()); return s > 3 ? `${T('etaIn')} ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : T('etaNow'); }
  drawTrip(dt) { // north is up, and the map closes in as the car gets nearer
    const { G, T, ride, arrow } = this.g, cv = $('scr').querySelector('.way'); if (!cv) return; const s = ride.state, coming = s === 'coming', riding = s === 'riding', h1 = $('scr').querySelector('header span'), say = coming ? this.eta() : T(riding ? 'onWay' : 'waiting'); if (h1.textContent !== say) h1.textContent = say;
    const c = cv.getContext('2d'), w = cv.width, h = cv.height, end = riding ? ride.to : ride.pick, line = coming || riding ? ride.ahead() : [[ride.x, ride.z]], all = [...line, [G.pos.x, G.pos.z], [end.x, end.z]], xs = all.map(p => p[0]), zs = all.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const to = [(x0 + x1) / 2, (z0 + z1) / 2, Math.min(2, (w - 110) / (x1 - x0 || 1), (h - 110) / (z1 - z0 || 1))], v = ride.view ??= to; for (let i = 0; i < 3; i++) v[i] += (to[i] - v[i]) * Math.min(1, dt * 2.5);
    const [X, Y] = this.city(c, w, h, v); if (!riding) { c.setLineDash([2, 12]); this.line(c, X, Y, [[G.pos.x, G.pos.z], [end.x, end.z]], '#d42027', 6); c.setLineDash([]); } if (line.length > 1) { this.line(c, X, Y, line, '#fff', 15); this.line(c, X, Y, line, '#12a08a', 9); }
    c.lineWidth = 5; c.strokeStyle = '#14201d'; c.fillStyle = '#fff'; c.beginPath(); c.arc(X(end.x), Y(end.z), 9, 0, 7); c.fill(); c.stroke();
    if (!riding) { c.save(); c.translate(X(G.pos.x), Y(G.pos.z)); c.rotate(Math.PI - G.face); arrow(c); c.restore(); } this.car(c, X, Y, ride);
  }

  // Messages: every mission is a conversation
  chat() {
    const { T, chal } = this.g, all = this.missions(), now = this.current, m = this.thread && all.find(q => q.id === this.thread); if (m) return this.talk(m); this.thread = null; const fresh = this.fresh();
    this.top(BUBBLE, T('appChat'), T('chalN').replace('{n}', chal.sum).replace('{m}', chal.all.length * 3)); const near = new Map(all.map(q => [q, q.at ? this.far(q.at) : 0])), rank = q => q.id === now ? 0 : q.id === 'story' ? 1 : fresh.includes(q.id) ? 2 : q.done ? 4 : 3; all.sort((a, b) => rank(a) - rank(b) || near.get(a) - near.get(b));
    for (const q of all) {
      const on = q.id === now, b = this.button('th' + (on ? ' now' : '') + (fresh.includes(q.id) ? ' new' : ''), '', () => this.go('chat', q.id)), l = this.el('div', '', '', b); this.el('i', 'face', q.id === 'story' ? '' : q.name.replace(/^(Pani?|Mrs?|Madame|Kurier|Szklarz|The|Złota) /, '')[0], b).style.setProperty('--h', [...q.id].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 360); if (q.id === 'story') b.lastChild.innerHTML = WATCH; b.prepend(b.lastChild);
      this.el('b', '', q.name, l); this.el('span', '', on ? `${T('smsNow')}: ${$('oT').textContent}` : this.g.t(q.text[q.text.length - 1][1]), l); const r = this.el('small', '', q.at ? this.km(near.get(q)) : '', b); if (q.stars) this.g.starred(this.el('em', '', '', r), q.stars.stars, q.stars.heart); else if (q.done) this.el('em', '', '✓', r);
    }
  }
  talk(m) {
    const { G, T, t, chal, store } = this.g, now = this.current === m.id, doing = m.c && chal.on === m.c, news = this.fresh().includes(m.id), hear = () => this.g.read(m.id === 'story' ? S.SMS[S.STEPS[G.step].id] : m.text, () => this.on && this.app === 'chat' && this.thread === m.id); // the messages of the present step if (m.id === 'story') store.put('sms', G.step); else this.read.add(m.id);
    const h = this.el('header', 'with'); this.button('back', '‹', () => this.go('chat'), h).setAttribute('aria-label', T('back')); this.el('b', '', m.title || m.name, h); this.el('span', '', m.title ? m.name : '', h);
    const o = this.el('div', 'talk'); let was = ''; for (const [who, x] of m.text) { const n = Array.isArray(who) ? t(who) : who; if (n !== was) this.el('small', '', n, o); was = n; this.el('p', '', t(x), o); }
    if (m.stars) this.g.starred(this.el('div', '', '', o), m.stars.stars, m.stars.heart); else if (m.done) this.el('div', 'stars', '✓', o);
    if (now) { const b = this.el('div', 'job', '', o); this.el('small', '', T('smsNow'), b); this.el('b', '', $('oT').textContent, b); if ($('oM').textContent) this.el('span', '', $('oM').textContent, b); }
    const f = this.el('div', 'acts'), at = now ? this.g.goal() : m.at; if (chal.on && !doing) this.el('p', '', `${T('smsFirst')} ${t(chal.on.x.name)}`, f);
    if (doing) this.button('main', T('quit'), () => { chal.stop(); this.draw(); }, f); else if (now && m.id !== 'story' && !G.up) this.button('main', T('smsDrop'), () => this.accept({ id: 'story' }), f); else if (!now && !chal.on && !G.up) this.button('main', T(m.id === 'story' ? 'smsStoryGo' : m.done ? 'smsAgain' : 'smsTake'), () => this.accept(m), f);
    if (news) hear(); if (this.g.voiced) this.button('', T('smsHear'), hear, f);
    if (at) { const r = this.el('div', 'do', '', f); this.button('', T('smsMap'), () => this.go('map', m.id), r); if (this.far(at) > 250 && !this.grounded()) this.button('', T('rideTo'), () => this.order(now ? $('oT').textContent : m.title || m.name, at), r); }
  }

  // ---------- every frame ----------
  live(dt) { if (this.app === 'map') this.drawMap(); else if (this.app === 'ride') this.drawTrip(dt); else return; if (this.g.G.vr) { const c = $('scr').querySelector('canvas'); if (c) c.dataset.n = +(c.dataset.n || 0) + 1; } } // the board in a headset is painted again only when the page changes
  tick(dt) {
    if ((this.slow = (this.slow || 0) - dt) <= 0) { this.slow = .3; this.badge(); if (this.on && this.state() !== this.sig && !this.drag) this.draw(); } if (!this.on) return;
    if (this.app === 'map') { const k = this.g.keys, q = (...a) => a.some(c => k.has(c)) ? 1 : 0, x = q('ArrowRight', 'KeyD') - q('ArrowLeft', 'KeyA'), y = q('ArrowDown', 'KeyS') - q('ArrowUp', 'KeyW'); if (x || y) { this.view[0] += x * dt * 320 / this.view[2]; this.view[1] += y * dt * 320 / this.view[2]; this.wait = 0; } }
    this.due = (this.due || 0) + dt; if ((this.wait -= dt) > 0) return; const step = this.due; this.due = 0; this.wait = this.g.G.vr ? .24 : this.app === 'map' ? .1 : 0; this.live(step);
  }
}
const WATCH = svg('<path d="M28 5h8v7h-8z" fill="#fff"/><circle cx="32" cy="35" r="23" fill="#fff"/><path d="M32 21v14l10 6" stroke="#b8480d" stroke-width="5" stroke-linecap="round" fill="none"/>');
