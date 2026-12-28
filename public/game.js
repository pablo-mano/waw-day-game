import * as THREE from './lib/three.module.min.js';
import { World, merge, X0, Z0, W, D } from './world.js';
import { Guests } from './landmarks/koszyki.js';
import { loadPerson, Person, Traffic, Crowd, makeScooter } from './actors.js';
import { Scooters, Pages, Organ, Horn } from './things.js';
import { Metro, Train, Ride } from './transport.js';
import { Under } from './metro/index.js';
import { Sounds } from './sound.js';
import { Office, COFFEES } from './office.js';
import * as S from './story.js';
import { ZOO } from './zoo/text.js';
import { reportForm } from './report.js';
import { Saves, savePanel, closePanel } from './save.js';
import { Challenges, words as X } from './challenges/index.js';
import { Intro, SPOTS } from './intro.js';
import { Fountains } from './fountains.js';
import { Daylight, NIGHT, DAWN, NOON, MOON, END, HOUR, CLOUD, RAIN, MIRROR, SkyLight, FarShadow, beam } from './light.js';
import { Phone, appRow } from './phone.js';
import { VR, HEADSET, TEXT as VT } from './vr/index.js';
import { Touch, HANDY, WORDS, HELP, tapped } from './touch.js';
import { Weather } from './weather.js';
import { Contact } from './contact.js';
import { Lite } from './lite.js';
import { River } from './river.js';
import { Ads, EVENT } from './ads.js';
import { Workshop } from './workshop.js';
import { Clocks } from './clocks.js';
import { TramRide } from './tram.js';
import { Later } from './chapters.js';
import { Voices } from './voices.js';

const $ = id => document.getElementById(id), store = { get(k, d) { try { return JSON.parse(localStorage.getItem('waw.' + k)) ?? d; } catch { return d; } }, put(k, v) { try { localStorage.setItem('waw.' + k, JSON.stringify(v)); } catch { } }, drop(k) { try { localStorage.removeItem('waw.' + k); } catch { } }, set(k, v) { store.put(k, v); store.changed?.(k); } };
const LANGS = ['English', 'Polski'], liked = (navigator.languages?.length ? navigator.languages : [navigator.language]).find(l => /^(pl|en)\b/i.test(l)); // of the languages set in the browser, the first one the game speaks
let lang = store.get('lang', /^pl/i.test(liked) ? 1 : 0), quality = store.get('q', HEADSET || HANDY ? 0 : 1), sens = store.get('sens', 5), hours = store.get('hours', 0), rains = store.get('rains', 0); // hours: 0 they pass, 1 always day, 2 always night
const START = S.STEPS.flatMap((s, i) => s.ch ? [i] : []), CH2 = START[1], chapter = n => START.findLastIndex(i => n >= i) + 1; // the step at which each chapter starts
Object.assign(S.T, X.T, VT);
const hero = () => S.PEOPLE[store.get('who', null)] || S.PEOPLE[0], own = s => s.replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, f, m) => hero().f ? f : m); // Polish has a form for a woman and one for a man: {f|m}
let touch; const t = a => own(touch?.on && !G.vr ? tapped(a[lang], lang) : a[lang]), T = k => own((touch?.on && !G.vr && WORDS[k] || S.T[k])[lang]);
const saves = new Saves({ store, steps: S.STEPS.map(s => s.id), playing: () => G.mode !== 'load' && G.mode !== 'title',
  changed() { if ($('menu').dataset.p === 'save') menu('save'); else if (saves.choice && G.mode === 'title') menu('save'); else if (saves.choice && G.mode === 'play') hint('hSave', 9000); },
  applied() { if (G.mode === 'load') G.renew = true; else if (G.mode === 'title') renew(); else { location.reload(); return true; } } }); // in the middle of a game it is simplest to start the page again

// ---------- renderer, sky, sun ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .8; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, .15, 9000), haze = new THREE.Color('#dcc7a6');
scene.fog = new THREE.FogExp2(haze, .00034); const mist = () => .00034 * (1 + 2.4 * CLOUD.value);
// Before each picture three.js works out where every object stands, also the hidden ones, and most people and landmarks are hidden. Here
// what is hidden waits until it is shown again.
{ const P = THREE.Object3D.prototype, all = P.updateMatrixWorld; let drawing = false; P.updateMatrixWorld = function (force) { if (drawing && !this.visible) this.matrixWorldNeedsUpdate = true; else all.call(this, force); }; scene.updateMatrixWorld = force => { drawing = true; all.call(scene, force); drawing = false; }; }
const SUN = new THREE.Vector3(-.70, .55, .50).normalize();
const sky = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { cloud: CLOUD, sun: { value: SUN }, t: { value: 0 }, night: NIGHT, dawn: DAWN, moon: { value: MOON }, high: NOON, probe: { value: 0 } }, // probe: 1 when it is painted for the light it gives
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader: `varying vec3 d;uniform vec3 sun,moon;uniform float t,night,dawn,high,probe,cloud;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.),s=max(dot(v,sun),0.);
    vec3 c=mix(mix(vec3(.80,.64,.45),vec3(.62,.72,.82),high),mix(vec3(.36,.52,.70),vec3(.27,.46,.74),high),smoothstep(0.,.42,y));c=mix(c,vec3(.17,.33,.58),smoothstep(.3,1.,y));
    { float e=pow(s*.5+.5,2.); vec3 q=mix(mix(vec3(.62,.36,.36),vec3(1.1,.50,.26),e),mix(vec3(.24,.30,.50),vec3(.52,.42,.50),e),smoothstep(0.,.3,y)); q=mix(q,vec3(.10,.18,.42),smoothstep(.2,.9,y)); c=mix(c,q,dawn); c=mix(c,vec3(.012,.022,.06)+q*vec3(.16,.17,.24),night*.92); }
    float m=dot(v,moon);if(night>.01&&moon.y>-.05){c+=vec3(.10,.13,.20)*(pow(max(m,0.),40.)*.5+pow(max(m,0.),900.))*night;vec3 e=normalize(cross(vec3(0.,1.,0.),moon));vec2 g=vec2(dot(v,e),dot(v,cross(moon,e)))*62.;c+=vec3(1.5,1.42,1.2)*(.72+.4*n(g*2.6+4.))*smoothstep(1.,.93,length(g))*step(0.,m)*night;}
    c+=vec3(1.,.62,.28)*(pow(s,6.)*.28+pow(s,60.)*.5)*(1.-.8*night);
    if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.5+t*.004;float q=fb(p),e=fb(p+sun.xz*.22);float a=smoothstep(.5,.78,q)*smoothstep(.015,.16,v.y);vec3 cl=mix(vec3(.60,.53,.52),vec3(1.12,.98,.82),clamp(.55+(q-e)*2.6,0.,1.));cl=mix(cl,cl*vec3(1.05,.66,.6),dawn)*(1.-.88*night);c=mix(c,cl,a*.85);}
    if(night>.01&&v.y>.05){vec2 g=vec2(atan(v.z,v.x)*70.,v.y*90.),i=floor(g);c+=vec3(.8,.85,1.)*night*night*step(.985,h(i))*smoothstep(.16,.0,length(fract(g)-.5))*smoothstep(.05,.3,v.y);}
    if(cloud>.001){vec2 p=v.xz/(max(v.y,0.)+.16)*1.1+t*.012;float q=fb(p)*.65+fb(p*2.7+3.)*.35;vec3 g=mix(vec3(.50,.54,.58),vec3(.34,.37,.41),smoothstep(.3,.75,q)*smoothstep(0.,.2,v.y));g=mix(g,g*vec3(.62,.55,.60),dawn);g=mix(g,vec3(.060,.052,.056)*(.7+.6*q)+vec3(.05,.03,.015)*smoothstep(.35,.0,y),night);c=mix(c,g,cloud);}
    if(probe>.5){ // the ground sends some of the light back up; the sun itself has its own light
      vec3 g=mix(vec3(.34,.30,.24),vec3(.22,.17,.17),dawn)*(1.-night)+c*.25*night; gl_FragColor=vec4(mix(g,c,smoothstep(-.06,.02,v.y)),1.); return; }
    c+=(1.-cloud)*vec3(14.,10.,6.)*smoothstep(.99985,.99995,s)*smoothstep(-.02,.0,v.y);
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` }));
scene.add(sky);
const sun = new THREE.DirectionalLight('#ffd9a8', 5.6), hemi = new THREE.HemisphereLight('#b9cde6', '#8b7a62', .22); sun.castShadow = true; scene.add(sun, sun.target, hemi);
Object.assign(sun.shadow.camera, { near: 1, far: 700 }); sun.shadow.bias = -.00006;
const day = new Daylight({ scene, sun, hemi, SUN });
const world = new World(), room = new THREE.Group(); scene.add(world.group); room.visible = false; scene.add(room);
let RANGE = 900, lite, dome, contact, weather;
const NEAR = [55, 60, 70], FAR = [0, 380, 460], far = new FarShadow(sun, scene); // how far the sharp shadows of the sun reach, and the coarse ones, in metres
const shade = r => { const c = sun.shadow.camera; if (c.right !== r) { Object.assign(c, { left: -r, right: r, top: r, bottom: -r }); c.updateProjectionMatrix(); sun.shadow.normalBias = Math.min(.35, 3.4 * r / sun.shadow.mapSize.x); } }; // moved out by a dot and a half of the map, or walls get stripes
function setQuality() {
  const q = quality, l = HANDY && !q ? lite.now : null; renderer.setPixelRatio(Math.min(devicePixelRatio, l ? l.dots : [.8, 1.25, 2][q])); RANGE = l ? l.range : [420, 900, 1500][q];
  const m = [1024, 2048, 4096][q], r = NEAR[q]; if (q) far.size(m, FAR[q]); sun.shadow.mapSize.set(m, m); sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.camera.right = 0; shade(r); resize();
}
const shaded = () => quality > 0 && !HANDY && !HEADSET && !G.plain && !G.vr; // the picture gets its shade in corners and its mirrors in puddles afterwards
function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
$('view').addEventListener('webglcontextrestored', () => location.reload()); // most meshes have no copy outside the graphics card; the place in the game is saved

// ---------- state ----------
const G = { mode: 'load', step: store.get('step', 0), hour: END, in: false, pos: new THREE.Vector3(), vy: 0, yaw: 2.2, pitch: .12, face: 0, ride: false, v: 0, route: [], time: 0, film: null, talk: null, order: [], lit: false, started: store.get('step', -1) >= 0 };
const place = {}; let me, halina, kazimierz, scooter, scooters, pages, organ, metro, intro, under, train, ride, office, traffic, crowd, guests, horn, sounds, voices, chal, park, ads, river, workshop, clocks, tram, later, pin, src, sound = store.get('sound', 1);
const keys = new Set(), step = () => S.STEPS[G.step], quest = () => G.up ? S.SIDE[office.state] : G.side ? S.SIDE.go : chal?.quest() || step(); // quest: the side quest or challenge the player is on, else the story
const target = s => s.pages ? pages.nearest(G.pos) : s.boat ? G.boat ? river.goal() : place.port : s.id === 'crates' ? river.spot : s.tram ? G.tram ? place.tram : place.zygmunt : s.room ? place.bar : s.at || place[s.to] || null; // where in the city it leads

const canvasTex = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };
const box = (w, h, d, x, y, z, mat, parent, shadow = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
const std = (color, roughness = .8, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more });
const neonText = (text, col, size = 150) => canvasTex(1024, 220, (g, w, h) => { g.font = `600 italic ${size}px Barlow, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = 34; g.strokeStyle = col; g.lineWidth = 9; g.strokeText(text, w / 2, h / 2); g.shadowBlur = 0; g.strokeStyle = '#fff6ea'; g.lineWidth = 3; g.strokeText(text, w / 2, h / 2); });

// ---------- things placed in the city ----------
function openSpot([x, z], clear = 2.4) { // nearest walkable spot with room around it
  for (let r = 0; r < 80; r += 2) for (let a = 0; a < 6.28; a += .5) {
    const n = world.node(x + Math.cos(a) * r, z + Math.sin(a) * r); if (n < 0) continue; const px = world.nx[n], pz = world.nz[n]; let ok = !world.nearRoad(px, pz, o => o.c < 9 || o.c === 20) || world.nearRoad(px, pz, o => o.c < 9 || o.c === 20).d > 6.5;
    for (let b = 0; b < 6.28 && ok; b += .7) for (const d of [clear, clear * 2]) if (world.inside(px + Math.cos(b) * d, pz + Math.sin(b) * d)) ok = false; if (ok) return [px, pz];
  }
  const n = world.node(x, z); return [world.nx[n], world.nz[n]];
}
function stall() {
  const [x, z] = openSpot(S.PLACES.halina, 3), y = world.height(x, z), g = new THREE.Group(); g.position.set(x, y, z); const r = world.nearRoad(x, z, o => o.c < 9); if (r) g.rotation.y = Math.atan2((r.s[0] + r.s[2]) / 2 - x, (r.s[1] + r.s[3]) / 2 - z); world.group.add(g);
  const wood = std('#7a5c3f'), top = [std('#b3322c', .8, { side: 2 }), std('#efe7d6', .8, { side: 2 })]; box(2.6, .08, .9, 0, .82, .9, wood, g); for (const a of [-1.2, 1.2]) for (const b of [.55, 1.25]) box(.07, .82, .07, a, .41, b, wood, g); box(2.6, .06, .5, 0, .35, 1.6, wood, g);
  box(.06, 2.7, .06, 0, 1.35, 0, std('#ddd'), g); for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.1, .7, 2, 1, true, i * Math.PI / 4, Math.PI / 4), top[i % 2]); c.position.y = 2.75; c.castShadow = true; g.add(c); }
  const cols = ['#d8455f', '#f0b429', '#e9e4f2', '#8a4fb0', '#ee7f3b', '#e88bb0'], leafM = std('#4d6b35'), stems = new THREE.ConeGeometry(.15, .34, 7); stems.rotateX(Math.PI); const bloom = new THREE.IcosahedronGeometry(.05, 1);
  for (let i = 0; i < 15; i++) { const low = i >= 9, bx = low ? -1.05 + (i - 9) * .42 : -1.12 + i * .28, by = low ? .38 : .86, bz = low ? 1.62 : .78 + (i % 2) * .26; const pot = new THREE.Mesh(new THREE.CylinderGeometry(.11, .085, .24, 10), std(['#8f9a9e', '#6d7f73', '#a8552f'][i % 3], .5)); pot.position.set(bx, by + .12, bz); const st = new THREE.Mesh(stems, leafM); st.position.set(bx, by + .4, bz); g.add(pot, st); pot.castShadow = st.castShadow = true; const m = new THREE.InstancedMesh(bloom, std(cols[i % 6], .7), 13), M = new THREE.Matrix4(); for (let k = 0; k < 13; k++) { const a = k * 2.4, q = Math.sqrt(k / 13) * .17; m.setMatrixAt(k, M.setPosition(bx + Math.cos(a) * q, by + .6 - q * q * 1.8, bz + Math.sin(a) * q)); } g.add(m); }
  halina = new Person(src.f005); halina.root.position.set(.55, 0, .1); g.add(halina.root); g.updateMatrixWorld(true); place.halina = g.localToWorld(new THREE.Vector3(.2, 0, 2.7)); place.halinaAt = halina.root.getWorldPosition(new THREE.Vector3()); place.solid = [[g.localToWorld(new THREE.Vector3(-.7, 0, 1.1)), .85], [g.localToWorld(new THREE.Vector3(.7, 0, 1.1)), .85]];
}
function oldTown() {
  const [cx, cz] = S.PLACES.column, gold = std('#c9a24a', .3, { metalness: .8 });
  // Mr Kazimierz and his barrel organ
  const [x, z] = openSpot(S.PLACES.square, 3), y = world.height(x, z), k = new THREE.Group(); k.position.set(x, y, z); k.rotation.y = Math.atan2(cx - x, cz - z) + .5; world.group.add(k);
  const wood = std('#7d3f22', .45), front = canvasTex(512, 384, (c, w, H) => { c.fillStyle = '#7d3f22'; c.fillRect(0, 0, w, H); c.strokeStyle = '#d9a93f'; c.lineWidth = 12; c.strokeRect(16, 16, w - 32, H - 32); c.fillStyle = '#efe0bd'; c.fillRect(44, 44, w - 88, 150); for (let i = 0; i < 13; i++) { const q = 60 + Math.abs(6 - i) * 11; c.fillStyle = '#b98a35'; c.fillRect(62 + i * 30, 190 - 140 + q * .5, 20, 140 - q * .5); } c.fillStyle = '#efe0bd'; c.font = '600 italic 62px Barlow, sans-serif'; c.textAlign = 'center'; c.fillText('Katarynka', w / 2, 290); for (const [X, C] of [[90, '#c0392b'], [422, '#c0392b'], [130, '#2f6b3c'], [382, '#2f6b3c']]) { c.fillStyle = C; c.beginPath(); c.arc(X, 330, 16, 0, 7); c.fill(); } });
  box(1.15, .8, .6, 0, 1.15, .75, wood, k); box(1.25, .07, .7, 0, 1.58, .75, std('#5a2b16', .4), k); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .76), new THREE.MeshStandardMaterial({ map: front, roughness: .5 })); f.position.set(0, 1.15, 1.056); k.add(f); box(1, .08, .5, 0, .7, .75, wood, k);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.33, .035, 8, 24), std('#2b2320')); w.position.set(s * .62, .36, .75); w.rotation.y = Math.PI / 2; w.castShadow = true; k.add(w); for (let i = 0; i < 4; i++) { const sp = box(.03, .64, .03, s * .62, .36, .75, std('#b98a35'), k, false); sp.rotation.x = i * Math.PI / 4; } }
  const crank = new THREE.Group(); crank.position.set(-.62, 1.2, .62); box(.12, .04, .04, -.04, 0, 0, gold, crank); box(.03, .26, .04, -.1, .12, 0, gold, crank); box(.14, .05, .05, -.17, .24, 0, wood, crank); k.add(crank); place.crank = crank;
  kazimierz = new Person(src.m024); kazimierz.root.position.set(-.05, 0, .05); k.add(kazimierz.root); k.updateMatrixWorld(true);
  place.kazimierz = k.localToWorld(new THREE.Vector3(.1, 0, 2.6)); place.kazimierzAt = kazimierz.root.getWorldPosition(new THREE.Vector3()); place.solid.push([k.localToWorld(new THREE.Vector3(0, 0, .75)), 1.05]);
}

// ---------- who the player is ----------
let worn = '';
async function wear() { // only the character that was chosen is loaded
  const id = hero().model; if (worn === id || !me) return; worn = id; try { const q = src[id] ??= await loadPerson(id); if (worn !== id) return; const n = new Person(q); n.root.position.copy(me.root.position); n.root.visible = me.root.visible; if (river?.load) n.root.add(river.load); me.root.removeFromParent(); me = n; scene.add(me.root); } catch (e) { worn = ''; console.error(e); }
}
function choose(then) { // then: what goes on when the player has decided
  let i = store.get('who', null) ?? 0; const back = document.activeElement, F = () => S.PEOPLE[i].f, draw = () => {
    const say = a => a[lang].replace(/\{([^{}|]*)\|([^{}]*)\}/g, F() ? '$1' : '$2'), btn = (text, on, f) => { const b = document.createElement('button'); b.textContent = text; b.className = on ? 'sel' : ''; b.setAttribute('aria-pressed', on); b.onclick = f; return b; };
    $('oH').textContent = say(S.T.who); $('oD').textContent = say(S.T.whoD); $('oG').replaceChildren(...[1, 0].map(f => btn(T(f ? 'whoF' : 'whoM'), F() === f, () => { i = i % 3 + (f ? 0 : 3); draw(); })));
    $('oC').replaceChildren(...S.PEOPLE.flatMap((p, n) => { if (p.f !== F()) return []; const b = btn('', n === i, () => { i = n; draw(); }), g = document.createElement('img'), h = document.createElement('b'), k = document.createElement('em'), d = document.createElement('span'); g.src = `models/${p.model}_face.webp`; g.alt = ''; h.textContent = p.name; k.textContent = t(S.SKILLS[p.skill][0]); d.textContent = t(S.SKILLS[p.skill][1]); b.append(g, h, k, d); return [b]; })); $('oB').textContent = T('whoGo').replace('{n}', S.PEOPLE[i].name);
  };
  draw(); show('who'); $('oB').onclick = () => { store.set('who', i); show('who', false); back?.focus?.({ preventScroll: true }); words(); wear(); then?.(); }; $('oB').focus({ preventScroll: true });
}
const known = f => { if (store.get('who', null) !== null) return true; choose(f); return false; };

// ---------- interface ----------
const show = (id, on = true) => $(id).classList.toggle('on', on);
function speak(i) { lang = i; store.set('lang', i); words(); }
function langs() { // the buttons for the language, on the loading screen and in the menu; they stay the same ones, so the keyboard keeps its place
  for (const d of document.querySelectorAll('.langs')) { if (!d.firstChild) d.append(...LANGS.map((n, i) => Object.assign(document.createElement('button'), { textContent: n, lang: ['en', 'pl'][i], onclick: () => speak(i) }))); [...d.children].forEach((b, i) => { b.className = i === lang ? 'sel' : ''; b.setAttribute('aria-pressed', i === lang); }); }
}
function words() { document.documentElement.lang = ['en', 'pl'][lang]; langs(); document.querySelectorAll('[data-t]').forEach(e => e.textContent = T(e.dataset.t)); appRow($('dApps'), T, 'div'); named(); objective(); menu($('menu').dataset.p || 'main', $('menu').classList.contains('deep')); }
let sight = null; function named(name) { if (name) sight = name; if (sight) $('iP').textContent = $('where').textContent = t(sight); } // the place behind the menu
let meter = null, vr, canVR = false; // the headset, if there is one
function menu(p, deep = p !== 'main') { // deep: the player has chosen something; a narrow screen then shows only that, with a way back
  if (p !== 'save') closePanel(); if ($('menu').dataset.p !== p || $('menu').classList.contains('deep') !== deep) $('title').scrollTop = 0; $('menu').dataset.p = p; for (const e of [$('menu'), $('title')]) e.classList.toggle('deep', deep); const inGame = G.mode === 'pause', items = [...(canVR && !vr?.on ? [['vr', () => vr.enter()]] : []), ...(inGame ? [['resume', resume]] : [...(G.started && (G.step > 0 || store.get('at', null)) ? [['cont', () => begin(true)]] : []), ['story', () => menu('main', true)]]), ...(chal ? [['chal', () => menu('chal')], ['clocks', () => menu('clocks')]] : []), ['whoMenu', () => choose(() => menu(p, deep))], ['options', () => menu('options')], ['controls', () => menu('controls')], ['credits', () => menu('credits')], ...(vr?.on ? [['vrOut', () => vr.session?.end()]] : [['save', () => menu('save')], ['report', () => menu('report')]]), ...(meter ? [['meter', () => { if (inGame) resume(); else begin(true); if (G.film) endFilm(); meter.start(); }]] : []), ...(inGame && !vr?.on ? [['menu', () => { store.set('step', G.step); try { sessionStorage.setItem('waw.menu', 1); } catch { } location.reload(); }]] : [])];
  const nav = $('nav'); nav.replaceChildren(...items.map(([k, f], i) => { const b = document.createElement('button'); b.style.setProperty('--i', i); b.textContent = T(k); b.className = k === p || (k === 'story' && p === 'main') ? 'sel' : ''; b.onclick = f; return b; }));
  const pane = $('pane'); pane.replaceChildren(); const el = (n, c, x) => { const e = document.createElement(n); if (c) e.className = c; if (x) e.textContent = x; pane.append(e); return e; };
  el('button', 'up', '‹ ' + T('back')).onclick = () => menu('main');
  if (p === 'main' && inGame) { el('h2', '', T('paused')); el('p', '', t(quest().say)); return; }
  if (p === 'main') { START.forEach((_, i) => { const n = i + 1, b = el('button', 'chap'); const h = document.createElement('b'), d = document.createElement('span'); h.textContent = T('ch' + n); d.textContent = T('ch' + n + 'D'); b.append(h, d); b.onclick = () => begin(false, START[i]); }); if (office) { const b = el('button', 'chap'), h = document.createElement('b'), d = document.createElement('span'); h.textContent = T('side1'); d.textContent = T('side1D'); b.append(h, d); b.onclick = beginSide; } if (canVR && HEADSET && !vr?.on) el('p', 'warn', T('vrD')); else if (HANDY) el('p', 'warn', T('pc')); return; }
  el('h2', '', T(p));
  if (p === 'chal') {
    el('p', '', T('chalD')); el('p', 'sum', T('chalN').replace('{n}', chal.sum).replace('{m}', chal.all.length * 3)); for (const c of chal.all) { if (G.vr && c.flat) continue; const b = el('button', 'chap'), h = document.createElement('b'), d = document.createElement('span'), z = document.createElement('i'), n = chal.best(c); h.textContent = t(c.x.name); d.textContent = t(c.x.about); if (n.done) { starred(z, n.stars, n.heart); h.append(z); } b.append(h, d); b.onclick = () => beginChallenge(c); }
    if (chal.on && inGame) { const b = el('button', 'go', T('quit')); b.onclick = () => { chal.stop(); resume(); }; }
  }
  if (p === 'clocks') {
    el('p', '', T('clocksD')); el('p', 'sum', T('clocksN').replace('{n}', clocks.found.length).replace('{m}', clocks.all.length)); const last = el('dl', 'cr tick');
    for (const c of clocks.all) { const has = clocks.has(c.id), h = document.createElement('dt'), d = document.createElement('dd'); h.textContent = has ? t(c.n) : t(c.w); d.textContent = has ? t(c.x) : T('clockNo'); d.className = has ? '' : 'no'; last.append(h, d); }
  }
  if (p === 'report') reportForm(pane, T, lang, () => ({ step: G.started ? step().id : 'title', x: G.pos.x, z: G.pos.z, graphics: quality, screen: `${innerWidth}x${innerHeight}`, browser: navigator.userAgent }), () => { if ($('menu').dataset.p === 'report') menu('report'); });
  if (p === 'save') savePanel(pane, saves, T, lang, told, () => { if ($('menu').dataset.p === 'save') menu('save'); });
  if (p === 'options') {
    const row = (k, opts, cur, set) => { const d = el('div', 'row'); const l = document.createElement('span'); l.textContent = T(k); d.append(l); opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = o; b.className = i === cur ? 'sel' : ''; b.setAttribute('aria-pressed', i === cur); b.onclick = () => { set(i); }; d.append(b); }); };
    row('lang', LANGS, lang, speak); if (!vr?.on) row('quality', [T('low'), T('mid'), T('high')], quality, i => { quality = i; store.set('q', i); G.plain = G.eased = false; lite.again(); setQuality(); menu('options'); }); row('sound', [T('onn'), T('off')], sound ? 0 : 1, i => { sound = i ? 0 : 1; store.set('sound', sound); organ.on = !!sound; organ.session(); menu('options'); }); row('voice', [T('onn'), T('off')], voices.on ? 0 : 1, i => { voices.on = !i; store.set('voice', i ? 0 : 1); menu('options'); }); row('hours', [T('hoursGo'), T('hoursDay'), T('hoursNight')], hours, i => { hours = i; store.set('hours', i); menu('options'); }); row('rains', [T('rainsGo'), T('rainsNo'), T('rainsYes')], rains, i => { rains = i; store.set('rains', i); menu('options'); }); row('sens', ['1', '2', '3', '4', '5'], Math.round(sens / 2) - 1 < 0 ? 0 : Math.min(4, Math.round(sens / 2) - 1), i => { sens = (i + 1) * 2; store.set('sens', sens); menu('options'); });
  }
  if (p === 'controls' && vr?.on) { const d = el('dl'); d.innerHTML = vr.help.map(([k, v]) => `<dt><kbd>${t(k)}</kbd></dt><dd>${t(v)}</dd>`).join(''); }
  else if (p === 'controls' && touch.on) { const d = el('dl'); d.innerHTML = HELP.map(([k, v]) => `<dt>${t(k)}</dt><dd>${t(v)}</dd>`).join(''); }
  else if (p === 'controls') { const d = el('dl'); d.innerHTML = [['W A S D', 'walk'], ['Shift', 'run'], ['Mouse', 'look'], ['E', 'use'], ['F', 'ride'], ['T', 'phone'], ['1', 'cMap'], ['2', 'cRide'], ['3', 'cChat'], ['Esc', 'pause']].map(([k, v]) => `<dt><kbd>${k === 'Mouse' && lang ? 'Mysz' : k}</kbd></dt><dd>${T(v)}</dd>`).join(''); }
  if (p === 'credits') { const d = el('dl', 'cr'); d.innerHTML = S.CREDITS.map(([k, v]) => `<dt>${t(k)}</dt><dd>${Array.isArray(v) ? t(v) : v}</dd>`).join(''); d.querySelector('.mail').onclick = e => { const a = document.createElement('a'), m = atob([...S.MAIL].reverse().join('')); a.textContent = m; a.href = 'mailto:' + m; e.target.replaceWith(a); a.focus({ preventScroll: true }); }; }
}
function told(s) { // a saved story in a few words
  if (!s) return T('saveNew'); const n = S.STEPS.findIndex(x => x.id === s.step), x = S.STEPS[Math.max(0, n)]; return `${T('ch' + chapter(n))}. ${t(x.say)}${x.pages ? ` (${s.pages.length} / ${S.PAGES.length})` : ''}`;
}
function renew() { wear(); G.step = Math.min(S.STEPS.length - 1, store.get('step', 0)); G.started = store.get('step', -1) >= 0; pages.reset(store.get('pages', [])); scooters.restore(store.get('scoot', {})); if ($('menu').dataset.p !== 'save') menu('main'); objective(); } // after another saved game has been put in place
function keepPlace() { // where to go on from; not inside, in a car or under the ground
  store.put('hour', +G.hour.toFixed(2)); // only in this browser
  if (G.in || G.up || G.car || G.boat || G.tram || G.gaze || G.busy || under.w || G.mode === 'metro' || chal.on) return; const p = [G.pos.x, G.pos.z, G.pos.y, G.yaw].map(v => +v.toFixed(2)); if (p.every(Number.isFinite)) store.set('at', p);
}
function objective() { const s = quest(); if (!s) return; $('oW').textContent = tel.sender(); $('oT').textContent = t(s.say); $('oM').textContent = (s.pages && pages?.count ? `${pages.count} / ${S.PAGES.length} ${T('pagesN')}` : s.dials && later?.gears.length ? `${later.gears.length} / ${S.DIALS.length} ${T('gearsN')}` : s.more ? t(touch?.on && s.tap || s.more) : ''); }
let hintT; function hint(k, ms = 7000) { $('hint').textContent = typeof k === 'string' ? T(k) : t(k); show('hint'); clearTimeout(hintT); hintT = setTimeout(() => show('hint', false), ms); }
let tellT = 0; // somebody says something while the player goes on, as on the boat
function tell(who, line, sec = 7) { if (G.talk) return; subtitle(who, line); clearTimeout(tellT); const gone = () => { if (voices.over === false) { tellT = setTimeout(gone, 300); return; } tellT = 0; if (!G.talk) show('sub', false); }; tellT = setTimeout(gone, sec * 1000); }
const nameOf = w => Array.isArray(w) ? t(w) : w;
function subtitle(who, line) { $('sW').textContent = nameOf(who); $('sL').textContent = t(line); show('sub'); voices.say(nameOf(who), own(line[lang])); } // shows a line and says it
function paper(p, then, link) { // link: [address, words] of a page to open in a new window
  const a = $('pL'); a.hidden = !link; if (link) { a.href = link[0]; a.textContent = t(link[1]); } G.mode = 'read'; sounds.play('paper'); document.exitPointerLock?.(); $('pT').textContent = t(p[0]); $('pB').textContent = t(p[1]); show('paper'); const x = own(p[1][lang]); voices.read([['', x]], () => $('paper').classList.contains('on') && $('pT').textContent === t(p[0])); /* letters and the stories of the clocks have a voice, other papers have none */ $('pC').onclick = () => { show('paper', false); play(); then(); }; setTimeout(() => G.mode === 'read' && $(link ? 'pL' : 'pC').focus({ preventScroll: true }), 60); /* it cannot have the focus before it has begun to appear */ }
$('pL').onclick = e => { if (touch.on || e.ctrlKey || e.metaKey || e.shiftKey) return; /* a phone has only tabs */ const w = open('', '_blank', `popup,width=${Math.min(1100, screen.availWidth - 80)},height=${Math.min(860, screen.availHeight - 80)}`); if (!w) return; e.preventDefault(); w.opener = null; w.location.href = $('pL').href; }; // if the browser refuses the small window, the link opens a tab
function lock() { if (G.vr || touch.on) return; try { const p = $('view').requestPointerLock(); p?.catch?.(() => { }); } catch { } }
function play() { G.mode = 'play'; lock(); }
function resume() { show('title', false); show('hud'); play(); if (G.talk) G.mode = 'talk'; }
function pause() { if (G.mode !== 'play' && G.mode !== 'talk') return; keepPlace(); G.back = G.mode; G.mode = 'pause'; document.exitPointerLock?.(); show('title'); show('hud', false); $('title').classList.add('pause'); menu('main'); $('nav').firstChild.focus(); }
function next() { G.step = Math.min(S.STEPS.length - 1, G.step + 1); store.set('step', G.step); G.route = []; G.routeAt = 0; G.can = null; objective(); sounds.play('sms'); $('obj').animate?.([{ transform: 'translateX(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'ease-out' }); }

// ---------- before the game: the day in Warsaw, then the menu ----------
function opening() {
  intro = new Intro({ scene, world, cam, day, crowd, traffic, scooters, src, place, pages,
    plate(name, h) { if (name) named(name); if (h !== null) { const m = Math.round(h * 12) * 5, s = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; if ($('iH').textContent !== s) $('iH').textContent = s; } },
    dark: v => $('dip').style.opacity = v, done: cut => front(cut) });
  let back = false; try { back = !!sessionStorage.getItem('waw.menu'); sessionStorage.removeItem('waw.menu'); } catch { } // straight from the game to the menu: no film
  G.mode = 'title'; intro.start(!back); intro.prepare(RANGE); frame(0); show('load', false); if (intro.film) show('intro'); else front(true);
}
function front(cut) { // the sign with the clock grows into the sign of the game and goes to its place above the menu
  const a = $('iS').getBoundingClientRect(), e = $('title'), sign = e.querySelector('.sign'); show('intro', false); e.classList.toggle('enter', !cut); show('title'); menu(saves.choice ? 'save' : 'main'); $('nav').firstChild.focus({ preventScroll: true }); if (cut || !sign.animate) return;
  const b = sign.getBoundingClientRect(), to = (x, y, k) => `translate(${x - b.left - b.width / 2}px,${y - b.top - b.height / 2}px) scale(${k})`, big = Math.min(2, innerWidth * .8 / b.width);
  sign.animate([{ transform: to(a.left + a.width / 2, a.top + a.height / 2, a.width / b.width), easing: 'cubic-bezier(.2,.9,.25,1)' }, { transform: to(innerWidth / 2, innerHeight * .46, big), offset: .3 }, { transform: to(innerWidth / 2, innerHeight * .46, big), offset: .62, easing: 'cubic-bezier(.6,0,.2,1)' }, { transform: 'none' }], { duration: 2600, fill: 'backwards' });
}
$('intro').onclick = () => intro?.skip();
// when nobody touches anything for a while, the list of chapters steps aside and leaves the city to look at
let touched = 0; for (const e of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'focusin']) addEventListener(e, () => { touched = performance.now(); $('title').classList.remove('idle'); }, { passive: true });
function aside() { // where the menu ends, in pixels from the left
  const idle = !intro.film && $('menu').dataset.p === 'main' && performance.now() - touched > 12000; $('title').classList.toggle('idle', idle); return $(idle ? 'nav' : 'pane').getBoundingClientRect().right;
}

// ---------- the film at the start of the story ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SHOTS = () => { const s = place.start; return [
  { d: 7.5, a: V(1500, 95, -420), b: V(1130, 80, -160), la: V(-300, 75, 420), lb: V(-450, 85, 500) },
  { d: 7, a: V(-395, 42, 575), b: V(-430, 74, 600), la: V(-617, 85, 643), lb: V(-617, 165, 643) },
  { d: 5.5, a: V(s.x + 30, s.y + 14, s.z + 18), b: V(s.x + 5, s.y + 2.4, s.z + 5), la: V(s.x, s.y + 3, s.z), lb: V(s.x, s.y + 1.5, s.z) }]; };
function begin(cont, from = 0) {
  if (!known(() => begin(cont, from))) return; later.stop(); chal.stop(); G.hour = cont ? store.get('hour', END) : END; if (!cont) { G.step = from; store.set('step', from); pages.reset([]); store.set('pages', []); for (const k of ['at', 'sms', 'bowls', 'dock', 'dials']) store.drop(k); } show('title', false); $('title').classList.remove('pause'); G.started = true; G.route = []; objective(); organ.wake();
  const id = step().id, at = step().room ? 'room' : { bar: place.halina, square: place.bar, pages: place.kazimierz, sort: place.kazimierz, bronka: place.kazimierz, crates: place.port, home: river.docks[1].land, zygmunt: place.bar, dials: place.stop, palace: place.kazimierz, hum: place.palace, shadow: place.palace, back: place.lew, cache: place.bar, meet: place.lew, explore: place.lew }[id] || place.start;
  room.userData.power(G.step >= CH2); if (at === 'room') { enter(); show('hud'); play(); return; }
  if (step().boat) { river.board(); show('hud'); play(); return; }
  if (step().tram) { leave(place.zygmunt); tram.board(); show('hud'); play(); return; }
  const back = cont && store.get('at', null); if (back && !world.inside(back[0], back[1], back[2])) { jump(V(back[0], 0, back[1]), back[3]); G.pos.y = world.height(back[0], back[1], back[2]); show('hud'); play(); return; }
  leave(at); G.yaw = G.face = at === place.bar ? place.barYaw : at === place.start ? place.startYaw : G.yaw;
  if (cont || from) { show('hud'); play(); if (id === 'square') { hint('hScoot', 10000); setTimeout(() => G.mode === 'play' && hint('hPhone', 10000), 11000); } if (id === 'dials') hint('hDials', 12000); if (id === 'hum') hint('hHum', 10000); return; }
  if (G.vr) return endFilm(); // the flying camera would make the player sick
  G.film = { t: 0, i: 0, shots: SHOTS() }; world.stream.ahead = [[place.start.x, place.start.z], SPOTS.at(-1)]; /* the first picture is from Powiśle */ G.mode = 'film'; show('hud', false); show('film'); lock();
}
function beginSide() { // straight to the door on Kasprzaka; the story stays where it is
  if (!known(beginSide)) return; chal.stop(); show('title', false); G.started = true; G.side = true; store.set('step', G.step); room.userData.power(G.step >= CH2); organ.wake(); const a = place.officeYaw; leave(V(place.office.x + Math.sin(a) * 11, 0, place.office.z + Math.cos(a) * 11)); G.yaw = G.face = a + Math.PI; G.pitch = 0; show('hud'); objective(); play();
}
function beginChallenge(c) { // in front of the person who hands it out; the story stays where it is
  if (!known(() => beginChallenge(c))) return; show('title', false); $('title').classList.remove('pause'); G.started = true; G.side = false; G.film = G.talk = null; show('sub', false); show('hint', false); store.set('step', G.step); room.userData.power(G.step >= CH2); organ.wake(); if (G.car) { G.car = false; ride.leave(); show('skip', false); show('fast', false); } dismount(); jump(chal.go(c), c.look); show('hud'); objective(); play();
}
function jump(p, yaw) { leave(p); G.yaw = G.face = yaw; G.pitch = .12; }
const starred = (e, n, heart) => { e.className = 'stars'; e.textContent = '★'.repeat(n) + '☆'.repeat(3 - n) + (heart ? ' ♥' : ''); e.setAttribute('role', 'img'); e.setAttribute('aria-label', T('starsN').replace('{n}', n)); };
function result({ stars, title, text, note, heart, picture, more = [], again, then }) { // the panel at the end of a challenge
  dismount(); document.exitPointerLock?.(); G.mode = 'end'; show('key', false); show('hint', false); $('wT').textContent = t(title); starred($('wS'), stars, heart); $('wD').textContent = t(text); $('wN').textContent = note ? t(note) : ''; $('wP').replaceChildren(...(picture ? [picture] : []));
  const close = f => () => { show('won', false); play(); f?.(); }, list = [[T('on'), close(then)], ...(again ? [[T('again'), close(again)]] : []), ...more.map(([k, f]) => [t(k), f])];
  $('wB').replaceChildren(...list.map(([k, f]) => { const b = document.createElement('button'); b.className = 'go'; b.textContent = k; b.onclick = f; return b; })); show('won'); $('wB').firstChild.focus({ preventScroll: true }); const x = $('wD').textContent; voices.tell([own(text[lang])], () => $('won').classList.contains('on') && $('wD').textContent === x);
}
function gauge(label, value, k, col) { // the bar at the top: how hot, how much time
  show('gauge', !!label); if (!label) return; $('gT').textContent = t(label); $('gV').textContent = value; $('gB').style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; $('gB').style.background = col;
}
function pads(list, dots = []) { // the coloured keys of the musical bench, and how much of the phrase has been played
  show('pads', !!list); if (!list) return; $('pads').firstElementChild.replaceChildren(...dots.map(d => { const i = document.createElement('i'); i.className = d ? 'on' : ''; return i; }));
  $('pads').lastElementChild.replaceChildren(...list.map(n => { const d = document.createElement('div'), k = document.createElement('kbd'); k.textContent = n.key; d.style.setProperty('--c', n.col); d.className = n.on ? 'on' : ''; d.append(k, n.name); return d; }));
}
function endFilm() { G.film = null; world.stream.ahead = []; show('film', false); show('hud'); play(); hint('hWalk'); setTimeout(() => G.mode === 'play' && hint('hRun'), 9000); }
function stage(on) { // the city, the workshop or the metro carriage: only one is shown
  chal?.lower(); if (under?.w) { under.drop(); show('hint', false); } daylight(); if (on) under?.hide();
  world.group.visible = sky.visible = !on; room.visible = on === 'room'; train.g.visible = on === 'train'; sun.visible = hemi.visible = !on; G.up = false; if (office) office.g.visible = false; scene.fog.density = on ? 0 : mist(); G.in = !!on; passing(0);
}
function goUp() { dismount(); stage(''); G.up = true; G.side = G.sought = false; office.reset(); office.g.visible = true; G.pos.copy(office.world(office.lift)); G.yaw = G.face = office.yaw(-.45); G.pitch = .1; G.vy = G.v = 0; G.route = []; scooter.visible = false; G.can = null; objective(); }
function goOut() { show('sub', false); leave(place.office); G.yaw = G.face = place.officeYaw; objective(); }
function enter() { later.stop(); dismount(); stage('room'); place.bowls(G.step > S.STEPS.findIndex(s => s.id === 'shelf') ? 10 : step().id === 'shelf' ? G.shelved || 0 : 0); G.pos.set(.4, 0, 3); G.yaw = Math.PI; G.face = Math.PI; }
function leave(p) { later?.stop(); tram?.off(); world.stream.rush(p.x, p.z); stage(''); G.pos.copy(p); G.pos.y = world.height(p.x, p.z); G.vy = 0; G.v = 0; G.ride = false; G.route = []; G.routeAt = 0; scooter.visible = false; me.root.visible = true; if (G.boat) river.ashore(); }
const land = (p, yaw) => { leave(p); G.pos.y = world.height(p.x, p.z, p.y); G.yaw = G.face = yaw; G.pitch = .12; }; // onto a floor above the ground, such as a landing stage
function dismount() { // the scooter stays where the player gets off
  if (!G.ride) return; G.ride = false; scooter.visible = false; const c = Math.cos(G.face), s = Math.sin(G.face), p = { x: G.pos.x + c * .55, y: G.pos.y, z: G.pos.z - s * .55 }; world.collide(p, .3); scooters.drop(p.x, p.z, G.face, G.pos.y); sounds.play('stand'); store.set('scoot', scooters.moved());
}

const goal = () => target(quest());
const tel = new Phone({ G, world, place, store, keys, t, T, target, goal, quest, play, arrow, starred, objective, clock: () => oclock(hour()), get lang() { return lang; }, get chal() { return chal; }, get ride() { return ride; }, get metro() { return metro; }, get under() { return under; }, get scooters() { return scooters; }, get sounds() { return sounds; }, get clocks() { return clocks; }, get voiced() { return voices.live; }, read: (list, shown) => voices.read(list.map(([w, x]) => [nameOf(w), own(x[lang])]), shown) });
function openMetro(st) {
  chal.lower(); dismount(); G.mode = 'panel'; document.exitPointerLock?.(); $('mT').textContent = st.name; const box = $('mL'); box.replaceChildren(...S.LINES.map(l => { const d = document.createElement('div'); d.style.setProperty('--c', l.col); const h = document.createElement('b'); h.textContent = l.id; d.append(h); l.stops.forEach(id => { const b = document.createElement('button'), here = id === st.id; b.textContent = metro.at[id].name; b.disabled = here; if (here) { const s = document.createElement('small'); s.textContent = T('here'); b.append(s); } b.onclick = () => depart(st, id); d.append(b); }); return d; })); show('metro');
}
function depart(st, id) {
  G.below = !!under.w; show('metro', false); G.mode = 'metro'; const plan = metro.plan(st.id, id); G.metroTo = id;
  fade(() => { stage('train'); show('map', false); show('key', false); show('skip'); train.start(st.id, plan, { name: n => metro.at[n].name, say(i, l, n) { const c = plan[i + 1]; $('sW').textContent = T('nextSt'); $('sL').textContent = metro.at[n].name + (c && c[0] !== l ? `. ${T('change')} ${c[0].id}.` : ''); show('sub'); } }); });
}
function surface() { if (G.mode !== 'metro' || G.busy) return; const s = metro.at[G.metroTo], n = train.plan.length, up = !G.below || !s.deep; fade(() => { show('sub', false); show('skip', false); leave(s.p); G.yaw = G.face = s.yaw; if (!up) { const o = under.arrive(s.id, train.plan[n - 1][0].id, n > 1 ? train.plan[n - 2][1] : train.from); G.pos.copy(o.p); G.yaw = G.face = o.yaw; G.pitch = .1; G.dist = 1; } play(); }); }
function board2() { sounds.play('door'); G.car = true; ride.state = 'riding'; ride.go(ride.trip); ride.v = 0; me.root.visible = false; G.can = null; show('key', false); show('skip'); show('fast'); ride.boost = 1; G.pitch = .2; }
function arrive() { sounds.play('door'); // out on the pavement, on the right-hand side
  const p = V(ride.x - Math.cos(ride.a) * 4, 0, ride.z + Math.sin(ride.a) * 4); G.car = false; show('skip', false); show('fast', false); if (world.inside(p.x, p.z)) { const n = world.node(ride.x, ride.z); p.set(world.nx[n], 0, world.nz[n]); } world.collide(Object.assign(p, { y: ride.y }), .5); const y = ride.y; leave(p); G.pos.y = world.height(p.x, p.z, y); G.face = G.yaw = ride.a; ride.leave();
}
function skipCar() { if (G.busy) return; fade(() => { if (!G.car) return; ride.d = Math.max(0, ride.l.len - 1); ride.i = 1; ride.a = ride.y = undefined; ride.place(); arrive(); }); }

const ACT = {
  zoo() { const b = world.zoo.near(G.pos); if (b) { dismount(); paper([[b[0], b[1]], [b[3], b[4]]], () => { }); } },
  ad() { dismount(); paper(EVENT.text, () => { }, [EVENT.link, EVENT.go]); },
  chal() { G.does?.(); },
  metro() { openMetro(metro.near(G.pos)); },
  train() { sounds.play('tap'); openMetro(metro.at[under.w.st.id]); },
  car() { dismount(); fade(board2); },
  park() { if (park.on) park.stop(); else { park.begin(); hint('hPark', 9000); } },
  letter() { paper(S.LETTER, () => { next(); setTimeout(() => hint('hScoot', 9000), 1500); }); },
  halina() { talk('halina', 'halina', next); },
  kazimierz() { talk('kazimierz', 'kazimierz', next); },
  sort() { talk('kazimierz2', 'kazimierz', () => { G.mode = 'sort'; document.exitPointerLock?.(); G.sorted = 0; sorting(); show('sort'); }); },
  enter() { sounds.play('door'); fade(() => { enter(); next(); }); },
  home() { ACT.enter(); },
  back() { sounds.play('door'); fade(enter); }, // to a task in the workshop that was left for something else
  outside() { goodbye(); },
  zygmunt() { talk('zygmunt', 'zygmunt', () => { next(); fade(() => tram.board()); }); },
  aboard() { dismount(); fade(() => tram.board()); },
  clock() { const c = clocks.near(G.pos); if (!c) return; dismount(); paper([c.n, c.x], () => { if (clocks.find(c.id)) { horn.sfx('coin'); hint(S.T.clockNew.map(s => s.replace('{n}', clocks.found.length).replace('{m}', clocks.all.length)), 8000); } later.dial(c.id); }); },
  listen() { dismount(); fade(() => { next(); setTimeout(() => hint('hHum', 11000), 800); }); },
  tin() { dismount(); later.take(); },
  sun() { dismount(); later.sun(); },
  press() { later.press(); },
  gears() { later.panel('gears'); },
  where() { later.panel('map'); },
  cache() { dismount(); later.open(); },
  family() { talk('family', 'family', () => later.wind()); },
  after() { talk('after', 'family', () => { }); },
  bronka() { talk('bronka', 'bronka', next); },
  crate() { dismount(); if (river.crate()) { next(); fade(() => river.board()); } },
  boat() { dismount(); fade(() => river.board()); },
  dock() { const d = river.docks[river.landing]; if (!d) return; sounds.play('stand'); fade(() => { store.set('dock', river.docks.indexOf(d)); land(d.end, d.yaw + Math.PI / 2 * 3); }); },
  shelf() { G.mode = 'shelf'; document.exitPointerLock?.(); shelving(); show('shelf'); },
  note() { paper(S.NOTE, () => { if (step().id === 'note') next(); }); },
  lift() { sounds.play('lift'); fade(goUp); },
  down() { sounds.play('lift'); fade(goOut); },
  pawel() { talk('pawel', 'pawel', () => { office.state = 'brew'; objective(); ACT.order(); }); },
  again() { talk('again', 'pawel', () => { }); },
  order() { G.mode = 'cafe'; document.exitPointerLock?.(); $('cL').replaceChildren(...S.COFFEE.map((c, i) => { const b = document.createElement('button'), k = document.createElement('i'); k.style.background = COFFEES[i][0]; b.append(k, t(c)); b.onclick = () => { show('cafe', false); play(); office.order(i); objective(); }; return b; })); show('cafe'); $('cL').firstChild.focus({ preventScroll: true }); },
  sit() { fade(() => { office.sit(); G.v = G.vy = 0; objective(); S.TALK.sit = [S.FIRST[office.kind], ...S.TALK.coffee]; talk('sit', '', () => { G.mode = 'talk'; fade(stand); }); }); },
  board() { G.mode = 'board'; document.exitPointerLock?.(); G.order = []; board(); show('board'); },
};
function stand() { office.finish(); store.set('coffee', 1); G.pos.copy(office.world(office.sitAt)); G.yaw = G.face = office.yaw(.5); G.pitch = .1; objective(); play(); hint('hSideEnd', 10000); }
function moored() { // the end of the voyage: the captain says goodbye, and the crates go ahead to the workshop
  if (G.busy) return; const d = river.docks[1], n = river.broken; S.TALK.moored[1][1] = S.MOORED[n > 2 ? 2 : n ? 1 : 0]; sounds.play('stand'); fade(() => { store.set('dock', 1); next(); land(d.land, d.yaw + 1.2); talk('moored', 'bronka', () => hint('hFree', 11000)); });
}
function goodbye() { sounds.play('door'); fade(() => { leave(place.bar); G.yaw = G.face = place.barYaw; }); } // out of the workshop
function rolled(hits) { if (G.busy) return; G.hits = hits; sounds.play('door'); fade(() => { leave(place.stop); G.yaw = G.face = Math.atan2(BELL.x - G.pos.x, BELL.z - G.pos.z); next(); ending(4); }); } // the tram has come to its stop
function talk(id, who, then) { dismount(); clearTimeout(tellT); tellT = 0; G.mode = 'talk'; G.talk = { id, who, then, i: -1, t: 0 }; say(); }
function say() { const k = G.talk; k.i++; k.t = 0; const l = S.TALK[k.id][k.i]; if (!l) { G.talk = null; show('sub', false); G.mode = 'play'; k.then(); return; } subtitle(...l); const n = S.TALK[k.id][k.i + 1]; if (n) voices.soon(nameOf(n[0]), own(n[1][lang])); }
function board(msg) {
  $('bM').textContent = msg || ''; $('sw').replaceChildren(...S.SWITCHES.map((s, i) => { const b = document.createElement('button'); const on = G.order.includes(i); b.className = on ? 'lit' : ''; b.setAttribute('aria-pressed', on); b.innerHTML = '<i></i>'; b.append(t(s)); b.onclick = () => { if (on) return; G.order.push(i); if (S.ORDER[G.order.length - 1] !== i) { G.order = hero().skill === 'hands' ? G.order.slice(0, -1) : []; sounds.play('trip'); board(T(G.order.length ? 'trippedH' : 'tripped')); return; } sounds.play('flip'); if (i === 0) { room.userData.power(true); sounds.play('neon'); } board(); if (G.order.length === 4) setTimeout(finish, 900); }; return b; }));
}
function finish() { show('board', false); room.userData.power(true); if (step().id === 'power') next(); ending(1); }
function ending(n) { // the panel after each of the ten chapters
  if (!G.in) { movePlayer(.001); camera(1); } // the city behind the panel
  document.exitPointerLock?.(); G.mode = 'end'; G.ended = n; const more = n === 3 ? river.broken ? T('end3N').replace('{n}', river.broken) : T('end3Z') : n === 4 ? G.hits ? T('end4N').replace('{n}', G.hits) : T('end4Z') : '';
  if (n === 6) G.hour = 9; // the next morning
  $('eT').textContent = T('end' + n); $('eG').textContent = `${T('won1')}: ${t(S.WINS[n - 1])}`; $('eD').textContent = [T(`end${n}D`), more].filter(Boolean).join(' '); $('eP').style.setProperty('--n', n); $('eB').textContent = n < 10 ? T('endGo').replace('{n}', n + 1) : T('roam'); show('end'); $('eB').focus({ preventScroll: true }); voices.tell([own(S.T[`end${n}D`][lang]), more].filter(Boolean), () => $('end').classList.contains('on') && G.ended === n);
}
function sorting(msg) { // whose page is it, one at a time; then where the first letters lead
  const n = G.sorted, p = S.PAGES[n], q = [$('zA'), $('zB')]; $('zP').hidden = !p; $('zT').textContent = p ? T('whose') : T('first'); $('zN').textContent = p ? `${n + 1} / ${S.PAGES.length}` : ''; if (p) { $('zP').textContent = t(p.x); $('zP').className = 'half' + p.half; } $('zM').textContent = msg || ''; $('zA').textContent = p ? T('radom') : t(S.LEADS[0]); $('zB').textContent = p ? T('opoczno') : t(S.LEADS[1]);
  q.forEach((b, i) => b.onclick = () => { if (!p) { if (i) return sorting(T('wrongL')); show('sort', false); next(); ending(2); return; } if (p.half !== i) return sorting(T('wrongP')); G.sorted++; sorting(); });
}
function shelving(msg) { // the clocks go back one at a time; what is written on the label says where
  G.shelved ??= 0; const n = G.shelved, b = S.BOWLS[n], full = S.BOWLS.slice(0, n), o = $('hO'); o.replaceChildren(...(b ? [Object.assign(document.createElement('small'), { textContent: `${T('shelfOf')} · ${n + 1} / ${S.BOWLS.length}` }), t(b.x)] : [T('shelfDone')])); $('hM').textContent = msg || ''; place.bowls(n);
  [['hU', 0, 'shelfUp'], ['hL', 6, 'shelfLow']].forEach(([id, from, name]) => $(id).replaceChildren(...Array.from({ length: 6 }, (_, i) => {
    const at = from + i, has = full.find(q => q.at === at), e = document.createElement('button'); if (has) e.append(document.createElement('i'), has.n); else if (!b && S.EMPTY[at]) { e.className = 'no'; e.append(document.createElement('i'), S.EMPTY[at]); } e.disabled = !!has || !b; e.setAttribute('aria-label', `${T(name)}, ${T('shelfCell').replace('{n}', i + 1)}${has ? ': ' + has.n : ''}`);
    e.onclick = () => { if (b.at !== at) { horn.sfx('bad'); return shelving(T('shelfNo')); } G.shelved++; horn.sfx('click'); shelving(); }; return e;
  }))); $('hX').textContent = T(b ? 'close' : 'shelfRead'); $('hX').onclick = () => { show('shelf', false); play(); if (!b) paper(S.LETTER3, () => paper(S.RECEIPT, () => { next(); ending(3); })); };
}
function fade(f) { G.busy = true; show('black'); setTimeout(() => { f(); setTimeout(() => { show('black', false); G.busy = false; }, 150); }, 380); }

// ---------- input ----------
addEventListener('keydown', e => {
  if (e.target.closest?.('input,textarea') && e.code !== 'Escape') return; // typing in the report form
  if (intro?.film) { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Shift.*|Control.*|Alt.*|Meta.*)$/.test(e.code)) return; e.preventDefault(); return intro.skip(); }
  if (e.repeat && !['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) return; keys.add(e.code); if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && G.mode === 'play') e.preventDefault();
  if (G.mode === 'film' && ['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); return endFilm(); }
  if (G.mode === 'talk' && ['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (G.talk && !G.busy) say(); return; }
  if (G.mode === 'cafe' && e.code === 'Escape') { show('cafe', false); return play(); }
  if (G.mode === 'read' && ['KeyE', 'Escape'].includes(e.code)) return $('pC').click();
  if (G.mode === 'board' && e.code === 'Escape') { show('board', false); return play(); }
  if (G.mode === 'shelf' && e.code === 'Escape') { show('shelf', false); return play(); }
  if (G.mode === 'puzzle') { if (e.code === 'Escape') $('qX').click(); return; }
  if (G.mode === 'phone') { if (/^(Arrow|Space)/.test(e.code) && tel.app === 'map') e.preventDefault(); return tel.press(e.code); }
  if (G.mode === 'panel' && e.code === 'Escape') { show('metro', false); return play(); }
  if (G.mode === 'metro') { if (['Space', 'Enter', 'Escape'].includes(e.code)) { e.preventDefault(); surface(); } return; }
  if (G.mode === 'play' && G.car) { if (e.code === 'Space') { e.preventDefault(); return skipCar(); } if (!['Escape', 'KeyP', 'KeyT'].includes(e.code) && !Phone.key(e.code)) return; }
  if (G.mode === 'pause' && e.code === 'Escape') return resume();
  if (e.code === 'Escape' || e.code === 'KeyP') return pause();
  if (G.mode !== 'play' || G.busy) return;
  if (!G.in && !G.up && !under.w && chal.key(e.code)) return e.preventDefault();
  if (!G.gaze && (e.code === 'KeyT' || Phone.key(e.code))) return tel.open(Phone.key(e.code));
  if (e.code === 'Space' && G.gaze) return later.press();
  if (e.code === 'KeyE' && G.can) ACT[G.can]();
  if (e.code === 'KeyF' && !G.gaze && !G.tram && !G.in && !G.up && !under.w) { if (G.ride) dismount(); else if (G.near >= 0 && !G.boat) { scooters.take(G.near); G.ride = true; G.v = 0; sounds.play('unlock'); if (!G.toldFast && !chal.on) { G.toldFast = true; hint('hFast'); } } }
});
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
let drag = false; $('view').addEventListener('mousedown', () => { drag = true; if (G.mode === 'play' && !document.pointerLockElement) lock(); }); addEventListener('mouseup', () => drag = false);
addEventListener('mousemove', e => { if (G.mode !== 'play' || !(document.pointerLockElement || drag)) return; turn(e.movementX, e.movementY); });
function turn(x, y) { const k = sens * .00042 * (G.lens ? cam.fov / 58 : 1); G.yaw -= x * k; G.pitch = Math.max(G.lens ? -1.3 : -.7, Math.min(1.1, G.pitch + y * k)); G.moved = G.time; }
addEventListener('wheel', e => { if (G.mode === 'play' && G.lens) chal.zoom(e.deltaMode ? e.deltaY * 30 : e.deltaY); }, { passive: true });
document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement) G.locked = true; else if (G.locked && G.mode === 'play' && !G.busy) { G.locked = false; pause(); } });
$('eB').onclick = () => {
  show('end', false); play(); const n = G.ended; if (G.in && n !== 8) goodbye(); // the hands are still to be looked at
  if (n === 1) { hint('hScoot', 10000); setTimeout(() => G.mode === 'play' && hint('hPhone', 10000), 11000); } if (n === 3) hint('hFree', 11000); if (n === 4) hint('hDials', 12000); if (n === 10) hint('hFinale', 11000);
};
document.addEventListener('click', e => { if (e.target.closest?.('button')) sounds?.play('tap'); });
$('mC').onclick = () => { show('metro', false); play(); };
$('hC').onclick = () => tel.close();
$('cC').onclick = () => { show('cafe', false); play(); };
$('bC').onclick = () => { show('board', false); play(); };

// ---------- every frame ----------
const honk = (x, z, tone) => { const dx = x - G.pos.x, dz = z - G.pos.z, d = Math.hypot(dx, dz); horn.play(d, d < 1 ? 0 : (dz * Math.sin(G.yaw) - dx * Math.cos(G.yaw)) / d * .8, tone); };
const BELL = { x: (S.PLACES.column[0] + S.PLACES.market[0]) / 2, z: (S.PLACES.column[1] + S.PLACES.market[1]) / 2 }; // between Castle Square and the market, where the cathedral stands
function hear(dt) { // tells the sounds where the player is and what is around
  const film = G.mode === 'title' || !!G.film, e = film ? cam.position : G.in ? place.bar : G.pos, quiet = ['title', 'pause'].includes(G.mode), moving = ['play', 'talk', 'phone'].includes(G.mode);
  voices.tick(dt, $('sub').classList.contains('on'), ['title', 'pause'].includes(G.mode));
  sounds.tick(dt, { place: quiet ? '' : train.g.visible ? 'metro' : G.in ? 'bar' : G.up ? 'office' : under.w ? 'station' : 'city', below: under.w ? under.heard() : null, x: e.x, y: e.y, z: e.z, yaw: G.yaw, high: Math.max(0, e.y - world.land(e.x, e.z)), traffic, ride, train, lit: G.lit, talk: !!G.talk,
    kick: G.ride ? moving ? G.v : 0 : null, car: G.car ? ride.v * ride.boost : null, tram: G.tram ? tram.heard : null, boat: G.boat ? { v: Math.abs(river.v), gas: moving ? Math.abs(river.gas) : 0 } : null, rain: RAIN.value || (G.in || G.up || under.w ? CLOUD.value : 0), walk: !film && !G.in && !G.up && !G.car && !G.boat && !G.tram, old: Math.hypot(e.x - BELL.x, e.z - BELL.z), bell: BELL });
}
const wish = V(0, 0, 0), eye = V(0, 0, 0), look = V(0, 0, 0), tmp = V(0, 0, 0);
const wheel = () => [(keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) + (vr?.f || 0) + touch.f, (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) + (vr?.r || 0) + touch.r]; // forwards and to the right, by keys, stick or finger
const RIDE = 8.2, FAST = 12.5; // the two speeds of a scooter, metres a second
function movePlayer(dt) {
  const [f, r] = wheel(), go = G.mode === 'play' && !G.gaze && (f || r);
  const shift = keys.has('ShiftLeft') || keys.has('ShiftRight'), top = G.ride ? shift ? FAST : RIDE : !G.hands && shift ? hero().skill === 'legs' ? 6.7 : 5.6 : 1.9; G.v += ((go ? top : 0) - G.v) * Math.min(1, dt * (G.ride ? 1.7 : 8));
  if (go) { const a = G.yaw + Math.atan2(-r, f); let d = a - G.face; d = Math.atan2(Math.sin(d), Math.cos(d)); G.face += d * Math.min(1, G.vr && !G.ride ? 1 : dt * (G.ride ? 3.2 : 11)); G.turn = d; } else G.turn = 0;
  const hop = G.hop; G.hop = null; if (hop) { G.face = hop.a; G.v = hop.d / dt; } // a jump in VR: a very quick walk, so walls still count
  const n = Math.max(1, Math.ceil(G.v * dt / .25)), ox = G.pos.x, oz = G.pos.z;
  for (let i = 0; i < n; i++) {
    const px = G.pos.x, pz = G.pos.z; if (under.w) under.carry(G.pos, dt / n); else if (!G.in && !G.up) { world.ways.carry(G.pos, dt / n); if (G.ride && world.ways.find(px, pz, G.pos.y)?.o.lane) dismount(); }
    G.pos.x += Math.sin(G.face) * G.v * dt / n; G.pos.z += Math.cos(G.face) * G.v * dt / n;
    if (G.in) { G.pos.x = Math.max(-4.7, Math.min(4.6, G.pos.x)); G.pos.z = Math.max(-3.1, Math.min(3.6, G.pos.z)); for (const [a, b, c, d] of place.solidRoom) if (G.pos.x > a - .28 && G.pos.x < c + .28 && G.pos.z > b - .28 && G.pos.z < d + .28) { const q = [G.pos.x - a + .28, c + .28 - G.pos.x, G.pos.z - b + .28, d + .28 - G.pos.z], m = q.indexOf(Math.min(...q)); if (m === 0) G.pos.x = a - .28; if (m === 1) G.pos.x = c + .28; if (m === 2) G.pos.z = b - .28; if (m === 3) G.pos.z = d + .28; } }
    else if (G.up) office.keep(G.pos);
    else if (under.w) below(px, pz);
    else { world.collide(G.pos, .38); for (const [c, q] of place.solid) { const dx = G.pos.x - c.x, dz = G.pos.z - c.z, l = Math.hypot(dx, dz); if (l < q && l > 0) { G.pos.x = c.x + dx / l * q; G.pos.z = c.z + dz / l * q; } } if (world.land(G.pos.x, G.pos.z) < -.6 && world.height(G.pos.x, G.pos.z, G.pos.y) < -.6) { G.pos.x = ox; G.pos.z = oz; G.v = 0; } G.pos.x = Math.max(X0 + 30, Math.min(X0 + W - 30, G.pos.x)); G.pos.z = Math.max(Z0 + 30, Math.min(Z0 + D - 30, G.pos.z)); below(px, pz); }
  }
  const real = Math.hypot(G.pos.x - ox, G.pos.z - oz) / Math.max(dt, 1e-3); if (real < G.v * .5) { if (G.ride && G.v > 4.5) G.bump = G.v; G.v = Math.max(real, G.v * .8); } if (hop) G.v = 0;
  const gy = G.in ? 0 : G.up ? office.y : under.w ? under.floor : world.height(G.pos.x, G.pos.z, G.pos.y); G.vy -= 12 * dt; G.pos.y += G.vy * dt; const fell = G.vy < -2.5; if (G.pos.y <= gy || (G.vy <= 0 && G.pos.y - gy < .35)) { G.pos.y = gy; G.vy = 0; if (fell) sounds.play('land'); }
  me.root.position.copy(G.pos); me.root.rotation.y = G.face; if (G.ride) { me.root.position.y += .17; scooter.visible = true; scooter.position.copy(G.pos); G.lean = (G.lean || 0) + (-(G.turn || 0) * .25 * Math.min(1, G.v / 5) - (G.lean || 0)) * Math.min(1, dt * 5); scooter.rotation.set(0, G.face, G.lean, 'YXZ'); me.root.rotation.set(0, G.face, G.lean, 'YXZ'); } else me.root.rotation.set(0, G.face, 0);
  const beat = Math.floor(me.ph / Math.PI - .5); me.tick(dt, G.ride ? 0 : real > .1 ? G.v : 0, G.ride ? 'ride' : G.hands || '');
  if (!G.ride && !G.vy && real > .3 && Math.floor(me.ph / Math.PI - .5) !== beat) sounds.step(G.in || G.up || under.w ? 'floor' : gy - world.land(G.pos.x, G.pos.z) < .5 && world.grass(G.pos.x, G.pos.z) ? 'grass' : 'stone', THREE.MathUtils.smoothstep(G.v, 2.2, 5)); // a foot comes down
}
function camera(dt) {
  if (G.up && office.state === 'sit') return office.view(cam);
  if (G.vr) return; // the head is the camera
  if (G.gaze) { cam.position.copy(G.gaze.eye); cam.lookAt(G.gaze.look); me.root.visible = !later.alone; return; } // looking at one thing
  if (G.tram) return tram.view(cam);
  if (G.lens) { cam.position.set(G.pos.x, G.pos.y + 1.66, G.pos.z); const c = Math.cos(G.pitch); cam.lookAt(look.set(cam.position.x + Math.sin(G.yaw) * c, cam.position.y - Math.sin(G.pitch), cam.position.z + Math.cos(G.yaw) * c)); me.root.visible = false; return; } // looking through the photo camera
  const wide = (touch.on && cam.aspect < 1 ? 72 : 58) + (G.ride ? 7 * THREE.MathUtils.smoothstep(G.v, RIDE, FAST) : 0) /* the higher speed of the scooter is seen, too */; if (cam.fov !== wide) { cam.fov = wide; cam.updateProjectionMatrix(); } // a phone held upright would see too little to the left and right
  const far = G.in ? 2 : G.up ? 2.6 : under.w ? 2.9 : G.car ? 7.2 : G.boat ? 8.5 : G.ride ? 4.4 : 3.3; if (G.v > .5 && G.time - (G.moved || 0) > 2.5) { let d = G.face - G.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); if (G.car || G.boat || Math.abs(d) < 2) G.yaw += d * Math.min(1, dt * .9 * (G.car ? ride.boost : 1)); }
  const cp = Math.cos(G.pitch), dx = -Math.sin(G.yaw) * cp, dy = Math.sin(G.pitch), dz = -Math.cos(G.yaw) * cp, sx = -Math.cos(G.yaw) * .42, sz = Math.sin(G.yaw) * .42; look.set(G.pos.x + sx, G.pos.y + 1.55, G.pos.z + sz);
  let d = far; for (let q = .4; q <= far; q += .2) { const x = look.x + dx * (q + .25), y = look.y + dy * q, z = look.z + dz * (q + .25); if (G.in ? Math.abs(x) > 4.85 || z > 3.8 || z < -3.85 : G.up ? office.outside(x, y, z) : under.w ? under.shut(x, y, z) : world.shut(x, y, z, G.pos.y)) { d = Math.max(.35, q - .2); break; } }
  G.dist = d < (G.dist ?? far) ? d : (G.dist ?? far) + (d - (G.dist ?? far)) * Math.min(1, dt * 4); cam.position.set(look.x + dx * G.dist, look.y + dy * G.dist, look.z + dz * G.dist); cam.lookAt(look); me.root.visible = !G.car && G.dist > .7;
}
const clear = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az)); for (let i = 1; i < n; i++) if (world.inside(ax + (bx - ax) * i / n, az + (bz - az) * i / n, G.pos.y)) return false; return true; }; // no house on the straight line
const called = () => !G.in && !G.car && ride.state === 'waiting' && Math.hypot(ride.x - G.pos.x, ride.z - G.pos.z) > 4;
function served(what) { // Paweł has got one step further with the coffee
  if (!what) return; objective(); if (what === 'pour') { organ.hiss(3); subtitle(...S.HOST); } else show('sub', false);
}
function upstairs() { // what the player can do on the 4th floor
  const s = quest(), q = office.stop(), l = office.local(G.pos); let can = null, label = '';
  if (q && Math.hypot(l.x - q[0].x, l.z - q[0].z) < q[1]) { can = q[2]; label = t(s.key); } else if (office.state !== 'sit' && Math.hypot(l.x - office.lift.x, l.z - office.lift.z) < 1.2) { can = 'down'; label = T('goOut'); }
  G.can = can; $('kK').textContent = 'E'; $('kT').textContent = label; show('key', !!can && G.mode === 'play' && !G.busy); G.route = [];
  pin.visible = !!q && office.state !== 'done' && G.mode === 'play'; if (pin.visible) { pin.position.copy(office.world(q[0])); pin.position.y += 2.15 + Math.sin(G.time * 2.4) * .06; const k = Math.max(.3, cam.position.distanceTo(pin.position) * .045); pin.scale.set(k, k, 1); }
}
function platform() { // under the ground: the only thing to do is to get on a train
  pin.visible = false; G.route = []; G.near = -1; const k = !chal.solo && under.door(), ad = !k && !G.vr && !chal.on && under.advert(); G.can = k ? 'train' : ad ? 'ad' : null; $('kK').textContent = 'E'; if (G.can) $('kT').textContent = k ? `${T('getOn')}: ${k.line} ${k.end}` : t(EVENT.key); show('key', !!G.can && G.mode === 'play' && !G.busy);
}
function below(px, pz) { // on the stairs and under the ground; also keeps the player on the street out of the stairwells
  const q = under.walk(G.pos, px, pz, chal.solo); if (!q) return; if (q === 'in') { if (G.ride) { const x = G.pos.x, z = G.pos.z; G.pos.x = px; G.pos.z = pz; dismount(); G.pos.x = x; G.pos.z = z; G.v = Math.min(G.v, 1.9); } G.route = []; if (!G.toldBelow) { G.toldBelow = true; hint('hBelow', 11000); } } else { G.can = null; G.routeAt = 0; }
}
function daylight() { // undoes what lamps() does
  if (!G.lamps) return; G.lamps = false; day.set(day.now); scene.environment = place.sky; world.group.visible = sky.visible = true; shade(NEAR[quality]);
}
function lamps() { // the sun fades on the way down, and the same light then shines from the ceiling
  if (!under.w) { if (G.lamps) { daylight(); scene.fog.density = mist(); } return; }
  const d = under.depth, up = 1 - THREE.MathUtils.smoothstep(d, 2.4, 4), on = THREE.MathUtils.smoothstep(d, 4, 5.6), was = G.lamps; G.lamps = true; day.set(day.now); sun.intensity = day.power * up + 1.7 * on; if (!up) sun.color.set('#fff3e2'); hemi.intensity = day.sky * up + .42 * (1 - up); hemi.color.lerp(day.base.sky, 1 - up); day.room.intensity = 1.3 * (1 - up); scene.environment = up > 0 ? place.sky : under.env; scene.environmentIntensity = up > 0 ? day.env * up + .5 * (1 - up) : .85; world.group.visible = sky.visible = !under.deep; scene.fog.density = up > 0 ? mist() : 0;
  shade(up > 0 ? NEAR[quality] : 20);
  if (!up) { sun.target.position.copy(G.pos); sun.position.set(G.pos.x + 9, G.pos.y + 60, G.pos.z + 6); }
}
const hour = () => G.test ?? (step().night && G.started && G.mode !== 'title' ? 22.4 : [G.hour, END, 23][hours]), oclock = h => { const m = Math.floor(h * 60 + .01) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
function passing(dt) { // the hours go by while somebody plays, and the light with them
  if (!hours && !['load', 'title', 'pause'].includes(G.mode) && !G.film && !park?.on) G.hour = (G.hour + dt / HOUR) % 24;
  const h = G.film ? END : hour(); if (Math.abs(h - (G.told ?? -9)) > 1 / 60) { G.told = h; const s = oclock(Math.floor(h * 12 + .01) / 12), k = $('scr').querySelector('.clk'); if ($('clock').textContent !== s) $('clock').textContent = s; $('devC').textContent = oclock(h); if (k) k.textContent = oclock(h); }
  day.set(park ? park.sky(h) : h); if (G.in) { scene.environmentIntensity = .12; day.room.intensity = .2; room.userData.outside(NIGHT.value); } else if (G.up) { scene.environmentIntensity = .42; day.room.intensity = 1.5 - .6 * NIGHT.value; }
  if (G.mode !== 'pause') return; sun.position.copy(sun.target.position).addScaledVector(day.dir, 330); if (!G.in && !G.up) lamps(); // so that a change in the options shows behind the menu
}
function driving() { // in the cab of the tram
  const p = place.tram; G.near = -1; G.can = null; show('key', false); G.route = tram.route(); pin.visible = G.mode === 'play' && !G.vr; const k = Math.max(.6, Math.min(40, Math.hypot(cam.position.x - p.x, cam.position.z - p.z) * .045)); pin.position.set(p.x, world.height(p.x, p.z) + 4 + (k > .8 ? k : 0), p.z); pin.scale.set(k, k, 1);
}
function gazing() { // the sundial and the winding: one key, at the right moment
  pin.visible = false; G.route = []; G.near = -1; const s = later.label; G.can = s ? 'press' : null; $('kK').textContent = 'E'; if (s) $('kT').textContent = t(s); show('key', !!s && G.mode === 'play');
}
function aboard() { // on the boat: the way to go, and getting off at a landing stage
  const p = river.goal(), can = river.landing >= 0 && !G.busy ? 'dock' : null; G.near = -1; if (can !== G.can) { G.can = can; $('kT').textContent = can ? T('moorIt') : ''; } $('kK').textContent = 'E'; show('key', !!can && G.mode === 'play'); G.route = p ? [[G.pos.x, G.pos.z], [p.x, p.z]] : [];
  pin.visible = !!p && G.mode === 'play'; if (pin.visible) { const k = Math.max(.6, Math.min(40, Math.hypot(cam.position.x - p.x, cam.position.z - p.z) * .045)); pin.position.set(p.x, 2.9 + Math.sin(G.time * 2.4) * .12 + (k > .8 ? k : 0), p.z); pin.scale.set(k, k, 1); }
}
function tasks() {
  $('skT').textContent = T('skipRide'); $('faT').textContent = T('faster');
  if (G.car) { pin.visible = false; return; }
  if (G.up) return upstairs();
  if (G.boat) return aboard();
  if (G.tram) return driving();
  if (later.busy) return gazing();
  if (under.w) return platform();
  const door = place.office && !G.in ? Math.hypot(G.pos.x - place.office.x, G.pos.z - place.office.z) : 1e9; if (G.side && !G.sought && door > 320) { G.side = false; G.route = []; objective(); } // walked away from it
  if (door < 75 && !G.side && !G.toldSide && !store.get('coffee', 0) && G.mode === 'play') { G.toldSide = true; hint('hSide', 11000); }
  const s = quest(); let p = s.any ? null : s.pages ? pages.nearest(G.pos) : s.room && G.in ? place[s.room] : target(s); let can = null;
  if (s.any) can = s.any; else if (p && s.does && Math.hypot(G.pos.x - p.x, G.pos.z - p.z) < (s.room && !G.in ? 3.2 : s.r) && (s.room || !G.in)) can = s.room && !G.in ? 'back' : s.does === 'family' && !later.here ? null : s.does; else if (s.id === 'power' && Math.hypot(G.pos.x - place.note.x, G.pos.z - place.note.z) < 1.9) can = 'note';
  let label = can && (can === 'letter' ? s.say : can === 'note' ? S.STEPS[3].key : can === 'back' ? S.STEPS.find(q => q.does === 'home').key : can === 'crate' && river.carrying ? S.T.putCrates : s.key);
  if (!can && !chal.on && G.in && !s.room && Math.hypot(G.pos.x - .4, G.pos.z - 3.6) < 1.3) { can = 'outside'; label = S.T.shopOut; }
  if (!can && !chal.on && !G.in && s.free && Math.hypot(G.pos.x - place.bar.x, G.pos.z - place.bar.z) < 2.6) { can = 'back'; label = S.T.shopIn; }
  if (!can && !chal.on && !G.in && s.free && later.here && Math.hypot(G.pos.x - place.family.x, G.pos.z - place.family.z) < 3) { can = 'after'; label = S.T.talkFam; }
  if (!can && !chal.on && s.tram && Math.hypot(G.pos.x - place.zygmunt.x, G.pos.z - place.zygmunt.z) < 3.6) { can = 'aboard'; label = S.T.getOnTram; }
  if (!can && s.hum && later.found) { can = 'tin'; label = S.T.tinKey; }
  if (!can && !G.in && !chal.solo) { const c = clocks.near(G.pos); if (c && (!clocks.has(c.id) || (s.dials && S.DIALS.includes(c.id) && !later.gears.includes(c.id)))) { can = 'clock'; label = S.T.clockKey; } }
  if (!can && !G.in && !chal.on && river.ready(G.pos)) { can = 'boat'; label = S.T.getAboard; }
  if (!G.in && ride.state === 'waiting' && Math.hypot(ride.x - G.pos.x, ride.z - G.pos.z) < 5) { can = 'car'; label = S.T.getIn; }
  if (!can && !G.in) { const c = chal.can(G.pos); if (c) { can = 'chal'; label = c.label; G.does = c.run; } }
  if (door < 2.6 && !G.ride && can !== 'car' && !chal.solo) { can = 'lift'; label = S.T.goUp; }
  if (called()) p = ride; // the ordered car has come: the pin and the route lead to it
  if (!can && !G.in && !chal.on && !G.ride) { if (park.on ? park.state === 'show' : park.near(G.pos)) { can = 'park'; label = park.on ? S.T.parkEnd : S.T.parkGo; } }
  if (!can && !G.in && !chal.solo && metro.near(G.pos)) { can = 'metro'; label = metro.near(G.pos).deep ? S.T.goQuick : S.T.goDown; }
  if (!can && !G.in && !chal.solo && world.zoo.near(G.pos)) { can = 'zoo'; label = ZOO.board; }
  if (!G.in && !G.toldZoo && G.mode === 'play' && !chal.solo && world.zoo.has(G.pos.x, G.pos.z)) { G.toldZoo = true; hint(ZOO.hint[0], 11000); }
  if (!can && !G.in && !G.vr && !chal.on && ads.near(G.pos)) { can = 'ad'; label = EVENT.key; } // a headset cannot open another window
  if (can !== G.can || can === 'chal' || can === 'park') { G.can = can; $('kT').textContent = can ? t(label) : ''; } show('key', !!can && G.mode === 'play');
  if (!G.in) { G.near = G.ride || river.carrying ? -1 : scooters.near(G.pos.x, G.pos.z); if (G.near >= 0 && !can && G.mode === 'play') { $('kK').textContent = 'F'; $('kT').textContent = T('takeS'); show('key'); G.can = undefined; } else $('kK').textContent = 'E'; } else $('kK').textContent = 'E';
  if (s.pages) { const d = p ? Math.hypot(p.x - G.pos.x, p.z - G.pos.z) : 1e9; if (d < 14 && !G.toldChase) { G.toldChase = true; hint('hChase'); } if (d < 7 && G.ride && G.time > (G.offAt || 0)) { G.offAt = G.time + 9; hint('hOff'); } }
  pin.visible = !!p && (!!s.room || !G.in) && G.mode === 'play'; if (pin.visible) { pin.position.set(p.x, (G.in ? 0 : world.height(p.x, p.z)) + (G.in ? 2 : 3.1) + Math.sin(G.time * 2.4) * .12, p.z); const k = Math.max(G.in ? .35 : .6, Math.min(40, cam.position.distanceTo(pin.position) * .045)); pin.scale.set(k, k, 1); if (!G.in && k > .8) pin.position.y += k; }
  if (!G.in && p && G.time > (G.routeAt || 0)) { // a new route only when there is none or the player has left it
    G.routeAt = G.time + .5; const x = G.pos.x, z = G.pos.z, r = G.route, e = r[r.length - 1]; let off = 1e9;
    for (let i = 1; i < Math.min(r.length, 30); i++) { const [ax, az] = r[i - 1], dx = r[i][0] - ax, dz = r[i][1] - az, q = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); off = Math.min(off, Math.hypot(x - ax - dx * q, z - az - dz * q)); }
    if (Math.hypot(p.x - x, p.z - z) < 22 && clear(x, z, p.x, p.z)) G.route = [[x, z], [p.x, p.z]]; else if (off > 14 || !e || r.length < 3 || Math.hypot(e[0] - p.x, e[1] - p.z) > 6) G.route = world.route(x, z, p.x, p.z);
  }
  if (G.in || !p) { G.route = []; }
}
const mm = $('mini').getContext('2d');
function arrow(c) { c.fillStyle = '#d42027'; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -20); c.lineTo(14, 15); c.lineTo(0, 7); c.lineTo(-14, 15); c.closePath(); c.fill(); c.stroke(); }
function you(c, w, h) { c.save(); c.translate(w / 2, h * .62); c.rotate(G.yaw - G.face); arrow(c); c.restore(); }
function minimap() {
  if (HANDY && (G.maps = (G.maps || 0) + 1) % 4) return; // a phone draws it every fourth picture
  const c = mm, w = c.canvas.width, h = c.canvas.height, k = world.mapK, z = 1.5; show('map', !G.in && !G.up); if (G.in || G.up) return;
  if (under.w) { // the plan of the station
    c.save(); c.fillStyle = '#c9c2b2'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * .62); c.rotate(G.yaw + Math.PI); under.map(c, 5); c.restore(); you(c, w, h); $('street').textContent = under.where; $('dist').textContent = ''; G.nameAt = 0; return;
  }
  c.save(); c.fillStyle = '#e9e4d8'; c.fillRect(0, 0, w, h); c.translate(w / 2, h * .62); c.rotate(G.yaw + Math.PI); c.scale(z, z); c.drawImage(world.map, -(G.pos.x - X0) * k * (1 / k), -(G.pos.z - Z0) * (1), world.map.width / k, world.map.height / k);
  const M = (x, y) => [x - G.pos.x, y - G.pos.z]; if (G.route.length > 1) { c.lineJoin = c.lineCap = 'round'; for (const [q, l] of [['#fff', 8], ['#1b62c4', 5]]) { c.strokeStyle = q; c.lineWidth = l; c.beginPath(); c.moveTo(0, 0); trimmed().forEach(p => c.lineTo(...M(...p))); c.stroke(); } }
  c.restore(); c.font = '700 15px Barlow, sans-serif'; const s = quest(), p = called() ? ride : target(s); if (p) { let dx = (p.x - G.pos.x) * z, dy = (p.z - G.pos.z) * z; const a = G.yaw + Math.PI; let x = dx * Math.cos(a) - dy * Math.sin(a) + w / 2, y = dx * Math.sin(a) + dy * Math.cos(a) + h * .62; x = Math.max(14, Math.min(w - 14, x)); y = Math.max(14, Math.min(h - 14, y)); c.fillStyle = '#d42027'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.stroke(); }
  you(c, w, h);
  if (G.route.length > 1) { const r = trimmed(); let d = Math.hypot(r[0][0] - G.pos.x, r[0][1] - G.pos.z); for (let i = 1; i < r.length; i++) d += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); $('dist').textContent = d > 950 ? (d / 1000).toFixed(1).replace('.', lang ? ',' : '.') + ' km' : Math.round(d / 10) * 10 + ' m'; } else $('dist').textContent = '';
  for (const [q, r, col] of [[scooters.at, 5, '#1b62c4'], [[...Object.values(metro.at).filter(m => !m.deep).map(m => m.p), ...under.ways], 9, '#7a1f8a'], ...(place.office ? [[[place.office], 9, '#29b5e8']] : []), ...(ride.state && ride.state !== 'leaving' && !G.car ? [[[ride], 10, '#12a08a']] : []), ...(s.pages ? [[pages.left(), 8, '#e8a200']] : []), [chal.dots(), 9, '#f07a1c'], [clocks.dots(G.pos), 9, '#c9a02a'], [park.at ? [park.at] : [], 9, '#2a9fd8']]) for (const o of q) { const dx = (o.x - G.pos.x) * z, dy = (o.z - G.pos.z) * z, a = G.yaw + Math.PI; if (o.gone || dx * dx + dy * dy > 120000) continue; c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(dx * Math.cos(a) - dy * Math.sin(a) + w / 2, dx * Math.sin(a) + dy * Math.cos(a) + h * .62, r, 0, 7); c.fill(); c.stroke(); }
  const near = world.nearRoad(G.pos.x, G.pos.z, o => !!o.n && o.c !== 20); if (near && G.time > (G.nameAt || 0)) { G.nameAt = G.time + .6; $('street').textContent = near.s[4].n; }
  if (G.boat) $('street').textContent = T('river'); if (G.tram) $('street').textContent = T('tramLine');
  if (world.zoo.has(G.pos.x, G.pos.z)) $('street').textContent = t(ZOO.here);
}
function trimmed() { // drops the part already walked
  const r = G.route; let b = 0, bd = 1e9; for (let i = 0; i < Math.min(r.length - 1, 12); i++) { const [ax, az] = r[i], dx = r[i + 1][0] - ax, dz = r[i + 1][1] - az, q = Math.max(0, Math.min(1, ((G.pos.x - ax) * dx + (G.pos.z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(G.pos.x - ax - dx * q, G.pos.z - az - dz * q); if (d < bd - .01) { bd = d; b = i; } }
  if (b) r.splice(0, b); return r.slice(1);
}

const clock = new THREE.Clock(); let slow = 0;
export function frame(dt) {
  G.time += dt; const c = $('view');
  const front = G.mode === 'title' && !G.vr; if (intro?.on && !front) { intro.leave(); shade(NEAR[quality]); }
  if (!front) passing(dt);
  if (front) { if (!intro.on) intro.start(false); intro.tick(dt, G.time, { x: innerWidth, y: innerHeight, left: aside() }, RANGE); shade(intro.wide); world.tick(G.time, cam.position.x, cam.position.z, RANGE); }
  else if (G.film) {
    const f = G.film, s = f.shots[f.i]; f.t += dt; const e = THREE.MathUtils.smootherstep(f.t / s.d, 0, 1) * .5 + f.t / s.d * .5; cam.position.lerpVectors(s.a, s.b, e); cam.lookAt(look.lerpVectors(s.la, s.lb, e)); me.root.visible = true; me.tick(dt, 0);
    $('black').classList.toggle('on', f.t > s.d - .4); show('fT', f.i === 0 && f.t > 1.2); if (f.t > s.d) { f.t = 0; f.i++; if (f.i >= f.shots.length) { show('black', false); endFilm(); } } world.tick(G.time, cam.position.x, cam.position.z, RANGE);
  } else {
    if (['play', 'talk', 'phone'].includes(G.mode)) { if (G.car) { me.root.visible = false; G.pos.set(ride.x, ride.y, ride.z); G.face = ride.a || 0; G.v = ride.v; } else if (G.boat) river.drive(dt, ...(G.mode === 'play' && !G.busy ? wheel() : [0, 0])); else if (G.tram) { me.root.visible = false; tram.drive(dt, G.mode === 'play' && !G.busy ? wheel()[0] : 0); } else if (!(G.up && office.state === 'sit')) movePlayer(dt); if (G.up) served(office.tick(dt, me, G.pos, !!G.talk)); camera(dt); tasks(); if (G.time > (G.keepAt ??= G.time + 5)) { G.keepAt = G.time + 5; keepPlace(); } if (!G.vr || (G.time > (G.mapAt || 0) && (G.mapAt = G.time + .24))) minimap(); } if (!G.in) world.tick(G.time, G.pos.x, G.pos.z, RANGE);
    if (G.talk) { G.talk.t += dt; if ((voices.over ?? G.talk.t > Math.max(6.5, 1.5 + $('sL').textContent.length * .068)) && !G.busy) say(); if (G.talk?.who) { const at = place[G.talk?.who + 'At'] || G.pos; let a = Math.atan2(G.pos.x - at.x, G.pos.z - at.z); G.face += Math.atan2(Math.sin(a + Math.PI - G.face), Math.cos(a + Math.PI - G.face)) * dt * 5; } }
  }
  if (!G.in && !['title', 'pause'].includes(G.mode) && !G.film && ride?.state) {
    const was = ride.state; let r = '', n = 1;
    // Shift makes the trip four times as fast: the car takes several normal steps in one frame, so it still slows down for corners
    if (G.car) { const on = keys.has('ShiftLeft') || keys.has('ShiftRight'); ride.boost += ((on ? 4 : 1) - ride.boost) * Math.min(1, dt * 3); n = Math.ceil(ride.boost - .05); $('fast').classList.toggle('go', on); }
    for (let i = 0; i < n && !r; i++) r = ride.tick(G.car ? dt * ride.boost / n : dt, G.pos, crowd.p, honk);
    if (r && was === 'coming') { ride.state = 'waiting'; ride.t = 0; sounds.play('ding'); if (G.mode !== 'phone') hint('waiting'); } else if (r && was === 'riding' && !G.busy) arrive(); else if (r && was === 'leaving') ride.gone(); else if (was === 'waiting' && ride.t > 150) ride.leave();
  }
  if (G.mode === 'metro' && train.g.visible && train.tick(dt, cam)) { train.t = 0; train.i = train.plan.length - 1; surface(); }
  if (G.in || G.mode === 'pause') organ?.tick(1e3);
  if (!G.in && G.mode !== 'pause') {
    const p = front ? intro.focus : G.mode === 'title' || G.film ? cam.position : G.pos, at = front ? p : G.pos; guests?.tick(dt, p); river?.tick(dt, p); if (tram && !front) { tram.tick(dt, p); if (!G.film) later.tick(dt, p); } clocks?.tick(p, day.now); if (traffic && !under.deep) traffic.tick(dt, p, G.mode === 'title' || G.film ? {} : { player: G.car || G.boat || G.tram || G.up || under.w ? null : G.pos, folk: crowd.p, ride, honk }); if ((front ? intro.shot.near : G.mode !== 'title') && !under.deep) crowd?.tick(dt, at, [...place.solid, ...under.solid], (x, z) => traffic.coming(x, z, ride)); if (halina && Math.hypot(at.x - place.halinaAt?.x, at.z - place.halinaAt?.z) < 80) halina.tick(dt, 0, G.talk?.who === 'halina' ? 'talk' : '');
    const kd = Math.hypot(at.x - place.kazimierzAt.x, at.z - place.kazimierzAt.z); if (kd < 90) { const chat = G.talk?.who === 'kazimierz'; kazimierz.tick(dt, 0, chat ? 'talk' : ''); if (!chat) { const q = G.time * 5; place.crank.rotation.x = q; kazimierz.set('RUpperArm', -.55 + Math.sin(q) * .12, kazimierz.drop * .9); kazimierz.set('RForearm', -.95 + Math.cos(q) * .16); } }
    organ.tick(G.mode === 'title' || G.film || G.talk || under.w ? 1e3 : kd);
    pages.show(step().pages && !under.w && G.mode !== 'title' && !G.film); if (step().pages && !under.w && G.mode === 'play') { const got = pages.tick(dt, G.time, G.pos, !G.ride); if (got) { sounds.play('page'); store.set('pages', pages.saved()); objective(); hint(got.x, 12000); voices.read([[nameOf(S.SMS.letter[0][0]), own(got.x[lang])]], () => $('hint').classList.contains('on') && $('hint').textContent === t(got.x)); if (pages.count === S.PAGES.length) next(); } }
    const r = sun.shadow.camera.right, tx = 2 * r / sun.shadow.mapSize.x; tmp.set(-Math.sin(G.yaw) * -r * .45, 0, Math.cos(G.yaw) * r * .45); const cx = p.x + (G.mode === 'title' || G.film ? 0 : tmp.x), cz = p.z + (G.mode === 'title' || G.film ? 0 : tmp.z);
    sun.target.position.set(Math.round(cx / tx / 8) * tx * 8, front ? p.y : G.mode === 'title' || G.film ? 40 : G.pos.y, Math.round(cz / tx / 8) * tx * 8); sun.position.copy(sun.target.position).addScaledVector(day.dir, 330); sky.position.copy(cam.position); sky.material.uniforms.t.value = G.time + (intro?.clouds || 0); far.tick(quality > 0 && !G.vr, day.dir, p, world.stream.built, !!under.w); if (!G.up) { under.tick(dt, p.x, p.z, G.mode === 'title' || !!G.film); lamps(); }
  }
  if (!G.in && !G.up && !under?.w && !G.film && !['title', 'pause'].includes(G.mode)) chal.tick(dt, G.pos, G.mode === 'play' && !G.busy && !G.car && !G.boat && !G.tram && !G.gaze);
  workshop?.tick(G.time, day.now);
  const due = tel.eta(); if ($('telE').textContent !== due) $('telE').textContent = due;
  if (G.mode !== 'load') { const out = !front && !G.in && !G.up && !G.film && !under?.w && G.mode !== 'metro', q = G.mode === 'pause'; park?.tick(q ? 0 : dt, out && !G.car && !G.boat && !G.tram && !G.gaze && !chal.on ? G.pos : null); park?.hear(G.pos, G.yaw, out && !q); }
  ads?.tick(); hear(dt); if (!front && G.mode !== 'load') { tel.tick(dt); $('dock').classList.toggle('off', G.mode !== 'play'); $('dApps').classList.toggle('off', chal.on?.id === 'bench'); }
  { const front2 = G.mode === 'title' || G.mode === 'load' || !!G.film, up = !G.in && !G.up && !under?.w && !train?.g.visible; if (scene.fog.density) scene.fog.density = mist(); MIRROR.value = shaded() ? 1 : 0;
    weather?.tick(dt, { mode: G.rain ?? rains, free: G.mode === 'play', dry: front2 || !!park?.on || step().id === 'shadow', out: up, eye: cam.position, at: G.pos, every: quality && !HANDY && !G.vr ? 1.5 : 12 }); }
  if (!G.in && !under?.w) dome?.tick(day.now + CLOUD.value * 2.4, quality && !G.vr ? .08 : .4); // only now, because the film has hours of its own
  if (G.vr) return vr.render(dt);
  touch.tick(); if (HANDY && !quality && !front && !G.film) lite.render(dt); else if (shaded()) (contact ||= new Contact(renderer)).render(scene, cam); else renderer.render(scene, cam); if (G.mode === 'play') chal?.drawn(renderer.domElement);
}
function loop(time, xr) {
  if (G.vr) { if (!xr) return; const dt = Math.max(.001, Math.min(.06, clock.getDelta())); meter?.before(); vr.before(dt, xr); frame(dt); return meter?.after(); } // the headset calls for its own frames
  const dt = Math.min(intro?.film ? .25 : .06, clock.getDelta()); /* on a slow computer the film skips pictures and keeps its length */ meter?.before(); frame(dt); meter?.after(); if (G.mode === 'play') { slow += (dt - slow) * .02; if (slow > .045 && quality > 0 && G.time > 40 && !G.plain) { G.plain = true; slow = .03; contact?.dispose(); } /* first without the shade in corners */ else if (slow > .045 && quality > 0 && G.time > 40 && !G.eased) { G.eased = true; renderer.setPixelRatio(Math.min(1, devicePixelRatio)); resize(); } } if (!G.hold) requestAnimationFrame(loop);
}

async function boot() {
  words(); const synced = Promise.race([saves.start(), new Promise(r => setTimeout(r, 8000))]); setQuality(); const bar = v => $('bar').style.width = Math.round(v * 100) + '%';
  try {
    const mine = hero().model, people = Promise.all([mine, 'm013', 'm002', 'm024', 'f001', 'f005'].map((id, i, all) => all.indexOf(id) === i ? loadPerson(id) : null)), fonts = Promise.race([Promise.all(['600 italic 40px Barlow', '500 40px Barlow', '600 40px Barlow'].map(f => document.fonts.load(f, 'Łódź'))).catch(() => { }), new Promise(r => setTimeout(r, 3500))]);
    await world.load(v => bar(v * .9), SPOTS); const p = await people; await fonts; src = { m013: p[1] || p[0], m002: p[2], m024: p[3], f001: p[4], f005: p[5], [mine]: p[0] }; worn = mine;
    dome = new SkyLight(renderer, sky); weather = new Weather({ renderer, scene, world, drops: HANDY || HEADSET ? 1400 : 4200 }); scene.environment = place.sky = dome.texture;
    scooter = makeScooter(); scooter.visible = false; scooter.add(new THREE.Mesh(...beam(10, 1.7))); scene.add(scooter); me = new Person(src[mine]); scene.add(me.root); workshop = new Workshop({ world, room, place, neon: neonText, G }); stall();
    const [sx, sz] = openSpot(S.PLACES.start, 2); place.start = V(sx, world.height(sx, sz), sz); const r = world.route(sx, sz, place.halina.x, place.halina.z), q = r[Math.min(6, r.length - 1)] || [sx + 1, sz]; place.startYaw = Math.atan2(q[0] - sx, q[1] - sz); G.face = G.yaw = place.startYaw;
    pin = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, fog: false, toneMapped: false, map: canvasTex(128, 160, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 62, 54, .7, Math.PI - .7, true); g.lineTo(64, 154); g.closePath(); g.fill(); g.fillStyle = '#d42027'; g.beginPath(); g.arc(64, 62, 45, .72, Math.PI - .72, true); g.lineTo(64, 140); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 60, 17, 0, 7); g.fill(); }) })); pin.renderOrder = 9; pin.visible = false; scene.add(pin);
    oldTown(); scooters = new Scooters(world, scooter, [place.start, place.halina, place.bar, place.kazimierz], store.get('scoot', {})); pages = new Pages(world, S.PLACES.market, S.PAGES, store.get('pages', [])); organ = new Organ(); organ.on = !!sound; horn = new Horn(organ); sounds = new Sounds(organ, world); voices = new Voices(organ, !!store.get('voice', 1)); park = new Fountains({ world, sounds, organ, dark: v => $('dip').style.opacity = v });
    under = new Under({ scene, renderer, world, cam, lines: S.LINES, names: Object.fromEntries(S.STATIONS), src: [src.f001, src.m002, src.f005, src.m024], quality });
    metro = new Metro(world, S.LINES, S.STATIONS, openSpot, canvasTex, place.solid, under); place.solid.push(...world.solid); world.solid = place.solid; train = new Train(scene, [src.f001, src.m002, src.f005, src.m024], Person, canvasTex);
    ads = new Ads(world, scooters.at);
    traffic = new Traffic(world, world.group, [14, 30, 44][quality]); ride = new Ride(world, traffic, S.RIDE, canvasTex); crowd = new Crowd(world, world.group, [src.f001, src.m002, src.m024, src.f005], [6, 14, 20][quality]); guests = new Guests(world, world.group, Person, [src.f001, src.m002, src.m024, src.f005], [6, 11, 14][quality]); if (world.office) { office = new Office(scene, renderer, world.office, src, world.office.logo); place.office = V(world.office.x, 0, world.office.z); place.officeYaw = world.office.yaw; Object.defineProperty(place, 'pawelAt', { get: () => office.world(office.pawel.root.position) }); }
    chal = new Challenges({ world, scene, G, place, cam, renderer, src, store, scooters, canvasTex, openSpot, hint, objective, t, gauge, result, jump, clear, organ, get me() { return me; }, keys, fade, paper, active: () => chal.on, best: c => chal.best(c), finish: r => chal.finish(r), sfx: k => horn.sfx(k), note: (...a) => horn.note(...a), pads, metro,
      talking: who => G.talk?.who === 'ch' && G.talk.by === who, talk(lines, who, then) { S.TALK.ch = lines.map(([n, x]) => [t(n), x]); place.chAt = who.p; talk('ch', 'ch', then); G.talk.by = who; } });
    river = new River({ world, scene, G, place, src, store, keys, canvasTex, hint, gauge, next, moored, tell, me: () => me, telling: () => !!tellT, step: () => step().id, sfx: k => horn.sfx(k) });
    place.palace = V(...S.PLACES.palace.toSpliced(1, 0, 0)); clocks = new Clocks({ world, G, store, place, skill: () => hero().skill, hidden: id => step().dials && S.DIALS.includes(id) && hero().skill !== 'eye' });
    tram = new TramRide({ world, scene, G, src, place, traffic: () => traffic, gauge, tell, hint, sfx: k => horn.sfx(k), step: () => step().id, arrived: rolled }); { const [x, z] = openSpot([place.tram.x, place.tram.z], 2); place.stop = V(x, world.height(x, z), z); }
    later = new Later({ world, scene, G, place, cam, store, T, t, hint, tell, gauge, note: (f, l, v, k) => horn.note(f, l, v, k), sfx: k => horn.sfx(k), paper, talk, fade, jump, next, ending, show, play, objective, step, hour, out: goodbye, openSpot, clocks, lang: () => lang, skill: () => hero().skill, me: () => me, below: () => !!under.w,
      speaker() { const w = G.talk && S.TALK[G.talk.id]?.[G.talk.i]?.[0]; return Array.isArray(w) ? w[0] : w; } });
    under.free(); leave(place.start); bar(1);
    vr = new VR({ renderer, scene, cam, sky, sun, day, world, G, S, store, clear, ride: () => ride, people: () => src, canvasTex, office: () => office, train: () => train, me: () => me, chal: () => chal, under: () => under,
      quality(q) { const o = quality; if (q !== null) quality = q; else quality = store.get('q', HEADSET || HANDY ? 0 : 1); if (o !== quality || q === null) setQuality(); },
      started() { if (chal.on?.flat) chal.stop(); keys.clear(); renderer.setAnimationLoop(loop); organ.wake(); if (G.mode === 'title' || G.mode === 'pause') menu('main'); },
      ended() { renderer.setAnimationLoop(null); keys.clear(); clock.getDelta(); requestAnimationFrame(loop); if (G.mode === 'title' || G.mode === 'pause') menu('main'); else pause(); }, failed() { hint('vrNo'); if (G.mode === 'title' || G.mode === 'pause') $('pane').append(Object.assign(document.createElement('p'), { className: 'warn', textContent: T('vrNo') })); } });
    if (new URLSearchParams(location.search).has('pomiar')) { const { Measure } = await import('./measure.js'); meter = new Measure({ G, place, metro, renderer, leave, paper, hint, touch, level: () => G.vr ? vr.level : HANDY && !quality ? lite.level : '-', quality: () => T(['low', 'mid', 'high'][quality]) }); }
    canVR = await VR.can() && (HEADSET || !matchMedia('(pointer:coarse)').matches);
    await synced; if (G.renew) renew();
    opening(); clock.getDelta(); loop();
  } catch (e) { console.error(e); $('lT').textContent = T('error'); }
}
lite = new Lite({ renderer, scene, cam, sun, G, store }, setQuality);
touch = new Touch({ G, pause, chal: () => chal, lang: () => lang, wake: () => organ?.wake(), turn: (x, y) => turn(x * 2.6, y * 2.6) /* a finger has less room than a mouse */, changed() { if (G.mode !== 'load') words(); } });
window.WAW = { get contact() { return contact; }, get weather() { return weather; }, get voices() { return voices; }, get meter() { return meter; }, saves, get park() { return park; }, get ads() { return ads; }, get intro() { return intro; }, get dome() { return dome; }, day, passing, get vr() { return vr; }, touch, lite, get scooters() { return scooters; }, get pages() { return pages; }, get metro() { return metro; }, get ride() { return ride; }, get under() { return under; }, get traffic() { return traffic; }, get crowd() { return crowd; }, get guests() { return guests; }, get horn() { return horn; }, get sounds() { return sounds; }, get organ() { return organ; }, get train() { return train; }, get office() { return office; }, get chal() { return chal; }, get river() { return river; }, get clocks() { return clocks; }, get tram() { return tram; }, get later() { return later; }, get workshop() { return workshop; }, get me() { return me; }, store, choose, wear, ending, beginChallenge, beginSide, goUp, goOut, stand, say, quest, objective, tel, G, world, place, cam, renderer, scene, begin, endFilm, frame, ACT, S, menu, enter, leave, room, keys };
boot();
