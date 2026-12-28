// The game in a headset (WebXR). The game itself runs as always. This adds the eyes, the controllers and boards that show the page's menus.
import * as THREE from '../lib/three.module.min.js';
import { CLOUD } from '../light.js';
import { paint } from './paint.js';
import { Cab, SEAT } from './cab.js';

const $ = id => document.getElementById(id), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export const HEADSET = /OculusBrowser|Quest|PicoBrowser|Wolvic/i.test(navigator.userAgent);
const TURN = Math.PI / 6, REACH = 11, EYES = 1.62; // one snap turn; how far a jump goes, in metres; eye height of somebody who plays sitting down
// how much is drawn: haze, draw distance, shadows, and the resolution the next time. The game steps down when the headset cannot keep up.
const LEVELS = [{ fog: .0007, far: 2400, shadow: true, scale: .95 }, { fog: .0011, far: 1600, shadow: true, scale: .85 }, { fog: .0016, far: 1100, shadow: false, scale: .75 }];
// the screens of the page, the front one first, and the part of each that is shown
const SCREENS = [['who', '.sheet'], ['phone', '#dev'], ['metro', '#mB'], ['cafe', '.sheet'], ['sort', '.sheet'], ['shelf', '.sheet'], ['puzzle', '.sheet'], ['won', '.sheet'], ['end', '.sheet'], ['board', '#box'], ['paper', '.sheet'], ['title', '#menu']];
const HUD = ['obj', 'gauge', 'hint', 'sub', 'pads', 'keysVR', 'key', 'skip', 'fast'];
const EXTRA = { donut: ['L'], duck: ['L'], lost: ['H'], soup: ['H'], bench: ['R'] }; // keys of the challenges that no controller button has
const CODE = { E: 'KeyE', F: 'KeyF', T: 'KeyT', L: 'KeyL', H: 'KeyH', R: 'KeyR', Shift: 'ShiftLeft', Space: 'Space' };

export const TEXT = {
  vr: ['Play in VR', 'Graj w VR'], vrD: ['Walk around the city with a headset and its controllers.', 'Chodź po mieście w goglach, z kontrolerami.'], vrNo: ['VR did not start. Try once more.', 'Nie udało się włączyć VR. Spróbuj jeszcze raz.'], vrOut: ['Leave VR', 'Wyjdź z VR'],
  vrPhone: ['Press T for your phone, with the map, Böber and your messages. You can also look for a red M and take the metro.', 'Naciśnij T, żeby wyjąć telefon z mapą, Böberem i wiadomościami. Możesz też znaleźć czerwone M i jechać metrem.'],
  vrWalk: ['Left stick: walk. Right stick: turn left or right. Push the right stick forward to aim a jump and let go.', 'Lewa gałka: chodzenie. Prawa gałka na boki: obrót. Pchnij prawą gałkę do przodu, wyceluj skok i puść.'], vrRun: ['Hold a grip to run. The map is on your left hand.', 'Przytrzymaj Grip, żeby biec. Mapę masz na lewej ręce.'],
};
const HELP = [[['Left stick', 'Lewa gałka'], ['Walk', 'Chodzenie']], [['Right stick', 'Prawa gałka'], ['Turn, or push forward to jump ahead', 'Obrót, a pchnięta do przodu: skok na odległość']], [['Trigger', 'Spust'], ['Choose on a board, or jump ahead', 'Wybór na tablicy albo skok na odległość']], [['Grip', 'Grip'], ['Run, or ride a scooter faster', 'Bieg albo szybsza jazda hulajnogą']], [['A', 'A'], ['Talk, read, use', 'Rozmawiaj, czytaj, użyj']], [['B', 'B'], ['Scooter: get on or off', 'Hulajnoga: wsiądź lub zsiądź']], [['X', 'X'], ['Phone', 'Telefon']], [['Y', 'Y'], ['Pause', 'Pauza']]];

class Board { // a flat picture in the city that can be pointed at
  constructor(parent, order) {
    this.cv = document.createElement('canvas'); this.g = this.cv.getContext('2d'); this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); this.mesh.renderOrder = order; this.mesh.visible = false; this.mesh.frustumCulled = false; parent.add(this.mesh); this.w = this.h = 0; this.v = V();
  }
  size(w, h, metres, res = 2) { // in CSS pixels
    const k = Math.min(res, 2000 / Math.max(w, h)), W = Math.max(2, Math.ceil(w * k)), H = Math.max(2, Math.ceil(h * k)); this.k = k; this.w = w; this.h = h; this.mesh.scale.set(w * metres, h * metres, 1);
    if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; this.mesh.material.map?.dispose(); const t = this.mesh.material.map = new THREE.CanvasTexture(this.cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.mesh.material.needsUpdate = true; } else this.g.clearRect(0, 0, W, H);
    this.g.setTransform(k, 0, 0, k, 0, 0); return this.g;
  }
  done() { this.mesh.material.map.needsUpdate = true; }
  // where a ray meets the board: distance and place in CSS pixels
  hit(from, dir) {
    if (!this.mesh.visible) return null; const m = this.mesh, n = V(0, 0, 1).transformDirection(m.matrixWorld), d = n.dot(dir); if (Math.abs(d) < 1e-4) return null; const t = this.v.setFromMatrixPosition(m.matrixWorld).sub(from).dot(n) / d; if (t < 0) return null;
    const p = from.clone().addScaledVector(dir, t), q = m.worldToLocal(p.clone()); return Math.abs(q.x) > .5 || Math.abs(q.y) > .5 ? null : { t, p, x: (q.x + .5) * this.w, y: (.5 - q.y) * this.h };
  }
}

export class VR {
  // g: what the game hands over, see game.js
  constructor(g) { this.g = g; this.on = false; this.f = this.r = 0; this.level = Math.min(2, g.store.get('vrLevel', 1)); this.hands = []; this.down = new Map(); }
  static async can() { try { return !!await navigator.xr?.isSessionSupported('immersive-vr'); } catch { return false; } }
  get help() { return HELP; }

  async enter() {
    if (this.on || this.busy) return; this.busy = true; const { renderer, G } = this.g;
    try {
      document.exitPointerLock?.(); G.locked = false; const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] }); // straight from the click, or the browser refuses
      this.build(); this.g.quality(0); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFramebufferScaleFactor(LEVELS[this.level].scale); this.on = true; G.vr = true;
      s.addEventListener('end', () => setTimeout(() => this.leave()), { once: true }); // after three.js has tidied up
      try { await renderer.xr.setSession(s); } catch (e) { s.end().catch(() => { }); throw e; }
      renderer.xr.setFoveation(1); try { await s.updateTargetFrameRate?.(72); } catch { } this.start(); this.session = s;
    } catch (e) { console.error(e); if (this.on) this.leave(); this.g.failed(); } finally { this.busy = false; }
  }
  start() {
    const { world, renderer, scene, S, G } = this.g; document.documentElement.classList.add('vr'); this.words = [S.T.hWalk, S.T.hRun, S.T.hPhone]; S.T.hPhone = TEXT.vrPhone; S.T.hWalk = TEXT.vrWalk; S.T.hRun = TEXT.vrRun;
    this.rig.position.copy(G.pos); this.turn = null; this.yaw = null; this.sat = null; this.car = undefined; renderer.xr.getReferenceSpace()?.addEventListener('reset', () => { if (this.sat) this.sat = 'new'; }); this.head = null; this.lift = null; this.slow = 0; this.count = 0; this.key = null; this.sig = {}; this.jump = null; renderer.shadowMap.autoUpdate = false; world.group.add(this.flat); this.flatSig = ''; scene.add(this.rig);
    this.g.started(); this.apply();
  }
  leave() { // also when the headset itself ends it
    if (!this.on) return; this.on = false; const { world, renderer, scene, S, G } = this.g; G.vr = false; this.f = this.r = 0; for (const c of [...this.down.keys()]) this.press(c, false);
    document.documentElement.classList.remove('vr'); if (this.words) [S.T.hWalk, S.T.hRun, S.T.hPhone] = this.words; this.words = null; renderer.shadowMap.autoUpdate = true; renderer.xr.enabled = false; this.flat.removeFromParent(); world.tiles.forEach(m => m.visible = true); world.cf = null; this.rig.removeFromParent(); this.cab?.g.removeFromParent(); this.g.ride().g.visible = !!this.g.ride().state; this.g.sun.castShadow = true; this.session = null; $('keysVR').classList.remove('on'); this.g.quality(null); this.g.ended();
  }

  // ---------- made once ----------
  build() {
    if (this.rig) return; const { scene, renderer, world, sky } = this.g, rig = this.rig = new THREE.Group(), eye = this.eye = new THREE.PerspectiveCamera(80, 1, .08, 2400); rig.add(eye);
    this.panel = new Board(rig, 60); this.hud = new Board(rig, 50); this.wrist = new Board(rig, 40);
    // the hands: a grip, a ray and its spot
    for (let i = 0; i < 2; i++) {
      const c = renderer.xr.getController(i), stick = new THREE.Mesh(new THREE.CylinderGeometry(.012, .017, .13, 10).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#e9ecef', roughness: .5 })), ray = new THREE.Mesh(new THREE.BoxGeometry(.004, .004, 1).translate(0, 0, -.5), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, fog: false, depthTest: false, toneMapped: false })), dot = new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd34d', fog: false, depthTest: false, toneMapped: false })), h = { c, ray, stick, src: null, was: [] };
      stick.position.z = .05; ray.renderOrder = 70; dot.renderOrder = 71; ray.visible = false; dot.visible = false; h.dot = dot; c.add(stick, ray); rig.add(c, dot); this.hands.push(h);
      c.addEventListener('connected', e => { h.src = e.data; h.was = []; }); c.addEventListener('disconnected', () => { h.src = null; h.held = false; });
      c.addEventListener('selectstart', () => { h.held = true; this.select(h); }); c.addEventListener('selectend', () => { h.held = false; this.release(h); });
    }
    // the arc of a jump and the ring where it ends
    this.arc = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(41 * 3), 3)), new THREE.LineBasicMaterial({ color: '#fff', fog: false, toneMapped: false })); this.arc.frustumCulled = false; this.arc.visible = false;
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.28, .4, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd34d', fog: false, toneMapped: false, depthTest: false, transparent: true })); this.ring.visible = false; scene.add(this.arc, this.ring);
    // the edge of the view darkens while the player glides, which is easier on the stomach
    const R = [.42, .62, .95, 3], p = [], c = [], ix = []; for (const [k, r] of R.entries()) for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; p.push(Math.cos(a) * r, Math.sin(a) * r, 0); c.push(0, 0, 0, [0, .75, 1, 1][k]); } for (let k = 0; k < 3; k++) for (let i = 0; i < 32; i++) { const a = k * 32 + i, b = k * 32 + (i + 1) % 32; ix.push(a, a + 32, b, b, a + 32, b + 32); }
    const tg = new THREE.BufferGeometry(); tg.setIndex(ix); tg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tg.setAttribute('color', new THREE.Float32BufferAttribute(c, 4));
    const dark = more => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false, ...more });
    this.tunnel = new THREE.Mesh(tg, dark({ vertexColors: true, side: 2 })); this.tunnel.position.z = -.6; this.tunnel.renderOrder = 30; this.black = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), dark({ color: '#000', side: THREE.BackSide })); this.black.renderOrder = 90; this.tunnel.frustumCulled = this.black.frustumCulled = false; eye.add(this.tunnel, this.black);
    // the sky is costly to work out for every pixel, so it is drawn once and kept as a picture
    const cube = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType }), cc = new THREE.CubeCamera(1, 9000, cube), s = new THREE.Scene(); s.add(sky.clone()); s.children[0].position.set(0, 0, 0); s.children[0].visible = true; cc.update(renderer, s); this.cube = cube.texture; this.dome = { shown: cube, next: cube.clone(), cc, s, side: 6, light: this.g.day.now };
    // far ground: one mesh instead of hundreds of tiles
    const at = ['position', 'normal', 'uv'], parts = world.tiles.map(m => m.geometry), n = parts.map(q => q.attributes.position.count), geo = new THREE.BufferGeometry(); let sum = 0; this.first = n.map(k => (sum += k) - k);
    for (const a of at) { const size = a === 'uv' ? 2 : 3, all = new Float32Array(sum * size); parts.forEach((q, i) => all.set(q.attributes[a].array, this.first[i] * size)); geo.setAttribute(a, new THREE.BufferAttribute(all, size)); }
    this.tri = parts[0].index.array; geo.setIndex(new THREE.BufferAttribute(new Uint32Array(this.tri.length * parts.length), 1)); this.flat = new THREE.Mesh(geo, world.baseMat); this.flat.frustumCulled = false; this.flat.receiveShadow = true;
    const k = Object.assign(document.createElement('div'), { id: 'keysVR', className: 'pill' }); $('hud').append(k);
  }
  paintSky() { // when the light has changed, the picture is painted again, one of its six sides in each frame, and shown when it is finished
    const D = this.dome, r = this.g.renderer; if (D.side > 5) { const now = this.g.day.now + CLOUD.value * 2.4; if (Math.abs(now - D.light) < .05) return; D.side = 0; D.light = now; } // clouds change it, too
    const xr = r.xr.enabled, was = r.getRenderTarget(); r.xr.enabled = false; r.setRenderTarget(D.next, D.side); r.render(D.s, D.cc.children[D.side]); r.setRenderTarget(was); r.xr.enabled = xr;
    if (++D.side > 5) { [D.shown, D.next] = [D.next, D.shown]; this.cube = D.shown.texture; }
  }
  apply() { const l = LEVELS[this.level]; this.eye.far = l.far; this.eye.updateProjectionMatrix(); this.g.sun.castShadow = l.shadow; this.flatSig = ''; }
  ground() {
    const w = this.g.world, sig = `${w.cx},${w.cz},${[...w.near.keys()]}`; if (sig === this.flatSig) return; this.flatSig = sig; const far = LEVELS[this.level].far, ix = this.flat.geometry.index, T = this.tri; let n = 0;
    w.tiles.forEach((m, i) => { const b = m.geometry.boundingSphere, seen = Math.hypot(b.center.x - w.cx, b.center.z - w.cz) - b.radius < far; m.visible = seen && m.material !== w.baseMat; if (!seen || m.visible) return; for (let k = 0; k < T.length; k++) ix.array[n++] = T[k] + this.first[i]; });
    this.flat.geometry.setDrawRange(0, n); ix.clearUpdateRanges(); ix.addUpdateRange(0, n); ix.needsUpdate = true;
  }

  // ---------- controllers ----------
  press(code, on) { // as if a key was pressed, so the game needs only one set of rules
    if (on === this.down.has(code)) return; if (on) this.down.set(code, 1); else this.down.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  }
  side(s) { return this.hands.find(h => h.src?.handedness === s); }
  sticks(dt) {
    const { G } = this.g, walks = G.mode === 'play' && !G.busy && !G.car; this.f = this.r = 0;
    for (const h of this.hands) {
      const p = h.src?.gamepad; if (!p) continue; const left = h.src.handedness === 'left', b = i => !!p.buttons[i]?.pressed, edge = i => b(i) !== !!h.was[i], x = p.axes[2] || 0, y = p.axes[3] || 0;
      if (left) {
        if (walks && Math.hypot(x, y) > .25) { this.f = -y; this.r = x; }
        if (edge(4)) this.press('KeyT', b(4)); if (edge(5)) this.press('Escape', b(5));
      } else {
        const n = Math.abs(x) > .65 && Math.abs(x) > Math.abs(y); if (n && !h.turned && !this.panel.mesh.visible) { this.turn -= Math.sign(x) * TURN; this.g.G.moved = G.time; this.yaw = null; } h.turned = n || (h.turned && Math.abs(x) > .35);
        if (y < -.7 && !h.turned && walks) h.aim = 'stick'; else if (h.aim === 'stick' && y > -.35) { h.aim = null; this.go(); }
        if (edge(4)) { const c = b(4) ? G.car || G.mode === 'metro' || G.mode === 'film' ? 'Space' : 'KeyE' : h.a; if (b(4)) h.a = c; if (c) this.press(c, b(4)); } if (edge(5)) this.press('KeyF', b(5)); if (edge(3)) { if (!G.car && !G.boat && !G.tram) this.press('Space', b(3)); }
      }
      if (this.panel.mesh.visible && Math.abs(y) > .3) this.scroll(y * dt * 700);
      h.grip = b(1) || (left && b(3)); h.was = p.buttons.map(q => q.pressed);
    }
    this.press('ShiftLeft', this.hands.some(h => h.src && (h.grip || h.fast)));
  }
  select(h) {
    const hit = this.point(h); h.off = null;
    if (hit) { h.on = true; if (hit.b === this.hud) { const c = hit.code; if (c === 'ShiftLeft') h.fast = true; else if (c) { this.press(c, true); h.off = c; } } else if (hit.e) { hit.e.click(); this.buzz(h, .5); this.sig.panel = ''; } return; }
    if (this.g.G.mode === 'play' && !this.g.G.car && !this.g.G.boat && !this.g.G.tram && !this.g.G.busy) h.aim = 'trigger';
  }
  release(h) { h.fast = false; h.on = false; if (h.off) this.press(h.off, false); h.off = null; if (h.aim === 'trigger') { h.aim = null; this.go(); } }
  buzz(h, k = .3) { h.src?.gamepad?.hapticActuators?.[0]?.pulse?.(k, 25)?.catch?.(() => { }); }
  scroll(d) { for (const e of [this.root, ...(this.root?.querySelectorAll('#pane,#scr') || [])]) if (e && e.scrollHeight > e.clientHeight + 4) e.scrollTop += d; }
  ray(h) { h.c.updateWorldMatrix(true, false); return [V().setFromMatrixPosition(h.c.matrixWorld), V(0, 0, -1).transformDirection(h.c.matrixWorld)]; }
  point(h) {
    if (!h.src) return null; const [p, d] = this.ray(h);
    for (const b of [this.panel, this.hud]) {
      const q = b.hit(p, d); if (!q) continue; q.b = b;
      if (b === this.panel) { const r = this.root.getBoundingClientRect(), x = q.x + r.left, y = q.y + r.top, inside = e => { const c = e.getBoundingClientRect(); return x >= c.left && x <= c.right && y >= c.top && y <= c.bottom; }; q.e = [...this.root.querySelectorAll('button')].filter(e => !e.disabled && inside(e) && [...this.root.querySelectorAll('#pane,#scr')].every(c => !c.contains(e) || inside(c))).pop() || null; return q; }
      const i = (this.spots || []).find(s => q.x >= s.x && q.x <= s.x + s.w && q.y >= s.y && q.y <= s.y + s.h); if (i) { q.code = i.code; return q; }
    }
    return null;
  }
  // the arc from the hand down to the ground
  aim() {
    const h = this.hands.find(h => h.aim && h.src), { G, world, under } = this.g; this.arc.visible = this.ring.visible = !!h; this.jump = null; if (!h) return; if (G.mode !== 'play' || G.busy || G.car || G.boat || G.tram) { h.aim = null; this.arc.visible = this.ring.visible = false; return; }
    const [p, d] = this.ray(h), v = d.multiplyScalar(9.5), a = this.arc.geometry.attributes.position, flat = G.in || G.up || !!under()?.w; let end = null, n = 0;
    for (let i = 0; i <= 40; i++) { if (!end) { if (i) { p.addScaledVector(v, .05); v.y -= 9.8 * .05; } const y = flat ? G.pos.y : world.height(p.x, p.z, G.pos.y + 1); if (p.y <= y || (!flat && world.inside(p.x, p.z, G.pos.y))) { if (p.y <= y) p.y = y; else n = -1; end = p.clone(); } } a.setXYZ(i, p.x, p.y, p.z); }
    a.needsUpdate = true; if (!end) { this.ring.visible = false; return; } const dx = end.x - G.pos.x, dz = end.z - G.pos.z, far = Math.hypot(dx, dz), ok = !n && far < (flat ? 5 : REACH) && far > .3 && !G.ride && (flat || (this.g.clear(G.pos.x, G.pos.z, end.x, end.z) && world.height(end.x, end.z, G.pos.y) > -.6));
    this.ring.position.copy(end); this.ring.position.y += .04; this.ring.material.color.set(ok ? '#ffd34d' : '#d42027'); this.arc.material.color.set(ok ? '#fff' : '#d42027'); if (ok) this.jump = { a: Math.atan2(dx, dz), d: far };
  }
  go() { if (this.jump) { this.g.G.hop = this.jump; this.dim = 1; } this.jump = null; }

  // ---------- every frame ----------
  before(dt, frame) { // where the head is, before the game moves
    const { renderer, G } = this.g, pose = frame.getViewerPose(renderer.xr.getReferenceSpace()); if (pose) { const { position: p, orientation: o } = pose.transform, f = V(0, 0, -1).applyQuaternion(new THREE.Quaternion(o.x, o.y, o.z, o.w)); const was = this.head; this.head = { x: p.x, y: p.y, z: p.z, yaw: Math.hypot(f.x, f.z) > .1 ? Math.atan2(-f.x, -f.z) : was?.yaw || 0 };
      if (was && this.turn !== null && !this.sat) { const dx = p.x - was.x, dz = p.z - was.z, s = Math.sin(this.turn), c = Math.cos(this.turn); if (Math.hypot(dx, dz) < .5) { G.pos.x += dx * c + dz * s; G.pos.z += dz * c - dx * s; } }
      this.lift ??= p.y < 1.35 ? EYES - p.y : 0; }
    if (!this.head) return; this.turn ??= wrap(G.yaw - Math.PI - this.head.yaw); this.rig.updateMatrixWorld(); this.sticks(dt); this.look();
  }
  look() { const { G } = this.g; if (this.yaw !== null && G.yaw !== this.yaw) this.turn = wrap(G.yaw - Math.PI - this.head.yaw); this.yaw = G.yaw = wrap(this.turn + this.head.yaw + Math.PI); } // the game may turn the player too, for example at a door
  place(dt) {
    const { G, S, scene, cam, ride, office, me, train } = this.g, h = this.head, key = train().g.visible ? 'metro' : G.up && office()?.state === 'sit' ? 'sit' : ''; this.look();
    // sitting in a car, a train or an office, the player has a fixed place and can lean about it; sat is where the head was when they sat down
    if (key ? this.key !== key : (G.car || G.boat || G.tram) && this.car === undefined) this.sat = 'new'; if (this.sat === 'new') this.sat = { ...h };
    let x = G.pos.x, z = G.pos.z, y = G.pos.y + this.lift + (G.ride ? .17 : 0), o = h;
    if (key) {
      if (this.key !== key) { this.spot = cam.position.clone(); const f = V(0, 0, -1).applyQuaternion(cam.quaternion); this.turn = wrap(Math.atan2(-f.x, -f.z) - h.yaw); this.yaw = null; }
      o = this.sat; ({ x, z } = this.spot); y = this.spot.y - o.y;
    } else if (G.car) {
      const r = ride(), a = r.a || 0; if (this.car === undefined) { this.turn = wrap(a - Math.PI - h.yaw); this.car = a; this.cab ??= new Cab(this.g.people, S.RIDE, this.g.canvasTex); scene.add(this.cab.g); this.cab.board(r.who[0]); }
      this.turn = wrap(this.turn + wrap(a - this.car)); this.car = a; this.yaw = G.yaw = wrap(this.turn + h.yaw + Math.PI); this.cab.tick(dt, r);
      o = this.sat; const s = Math.sin(a), c = Math.cos(a), [u, v, w] = SEAT; x = r.x + u * c + w * s; z = r.z - u * s + w * c; y = r.y + v - o.y;
    } else if (G.boat || G.tram) { // at the tiller: the boat turns the player, who can lean and look about
      if (this.car === undefined) { this.turn = wrap(G.face - Math.PI - h.yaw); this.car = G.face; } this.turn = wrap(this.turn + wrap(G.face - this.car)); this.car = G.face; this.yaw = G.yaw = wrap(this.turn + h.yaw + Math.PI); o = this.sat; y = G.pos.y + 1.35 - o.y;
    } else this.sat = null;
    this.key = key || null; if (!G.car && !G.boat && !G.tram) this.car = undefined; if (this.cab) this.cab.g.visible = !!G.car; ride().g.visible = !!ride().state && !G.car;
    const s = Math.sin(this.turn), c = Math.cos(this.turn); this.rig.rotation.y = this.turn; this.rig.position.set(x - (o.x * c + o.z * s), y, z - (o.z * c - o.x * s)); this.rig.updateMatrixWorld(); me().root.visible = key === 'sit';
    cam.position.set(x + (h.x - o.x) * c + (h.z - o.z) * s, y + h.y, z + (h.z - o.z) * c - (h.x - o.x) * s); cam.rotation.set(0, this.turn + h.yaw, 0, 'YXZ'); cam.updateMatrixWorld();
    const glide = !key && G.mode === 'play' && (G.car || G.boat || G.tram ? 0 : G.v > .4 ? G.ride || G.v > 3 ? 1 : .6 : 0), m = this.tunnel.material; m.opacity += (glide * .9 - m.opacity) * Math.min(1, dt * 6); this.tunnel.visible = m.opacity > .02;
    this.dim = Math.max(0, (this.dim || 0) - dt * 6); const b = this.black.material, want = $('black').classList.contains('on') ? 1 : 0; b.opacity += Math.sign(want - b.opacity) * Math.min(Math.abs(want - b.opacity), dt * 4); this.black.visible = b.opacity > .01 || this.dim > 0; if (this.dim > b.opacity) b.opacity = this.dim;
  }
  boards(dt) {
    const h = this.head, { G } = this.g; this.wait = (this.wait || 0) - dt; const due = this.wait <= 0; if (due) this.wait = .12;
    const s = SCREENS.find(([id]) => $(id).classList.contains('on')), id = s?.[0] || '';
    if (id !== this.open) { this.open = id; this.sig.panel = ''; this.root = s ? $(id).querySelector(s[1]) : null; this.panel.mesh.visible = !!s; if (s) { const a = h.yaw, d = 1.45; this.panel.mesh.position.set(h.x - Math.sin(a) * d, Math.max(.9, h.y - .12), h.z - Math.cos(a) * d); this.panel.mesh.rotation.y = a; for (const q of this.hands) q.aim = null; } }
    let over = null; for (const q of this.hands) { const p = this.point(q); q.ray.visible = !!p; q.dot.visible = !!p; if (p) { q.ray.scale.z = p.t; q.dot.position.copy(this.rig.worldToLocal(p.p)); if (p.e) over = p.e; } if (p?.e !== q.over) { q.over = p?.e; if (p?.e) this.buzz(q, .15); } }
    if (over !== this.over) { this.over = over; this.sig.panel = ''; }
    if (this.root && (due || !this.sig.panel)) this.draw1(over); if (!due) return; this.draw2(); this.draw3(G);
  }
  draw1(over) {
    const e = this.root, sig = e.innerHTML + [e, ...e.querySelectorAll('#pane,#scr')].map(q => q.scrollTop); if (sig === this.sig.panel) return; this.sig.panel = sig; const r = e.getBoundingClientRect(), m = r.width < 400 ? .0021 : .00145;
    const g = this.panel.size(r.width, r.height, Math.min(m, 1.35 / r.height)); paint(g, e, 0, 0, () => this.sig.panel = ''); if (over) { const o = over.getBoundingClientRect(); g.strokeStyle = '#ffd34d'; g.lineWidth = 4; g.beginPath(); g.roundRect(o.left - r.left + 2, o.top - r.top + 2, o.width - 4, o.height - 4, 7); g.stroke(); } this.panel.done();
  }
  draw2() { // what is written at the edges of the window hangs below the eyes and follows the head slowly
    const h = this.head, m = this.hud.mesh, on = $('hud').classList.contains('on') && !this.panel.mesh.visible, k = $('keysVR'), c = this.g.chal(), x = c.on ? EXTRA[c.on.id] : null, want = x ? x.join() : ''; if (want !== this.extra) { this.extra = want; k.classList.toggle('on', !!want); k.replaceChildren(...(x || []).map(q => { const e = document.createElement('kbd'); e.textContent = q; return e; })); }
    const o = $('obj').textContent; if (o !== this.told) { this.told = o; this.tellTo = performance.now() + 9000; }
    const list = on ? HUD.map($).filter(e => e.id === 'obj' ? performance.now() < this.tellTo : e.classList.contains('on')) : []; m.visible = list.length > 0; if (!list.length) { this.sig.hud = ''; this.spots = []; return; }
    const far = this.hudYaw === undefined ? 9 : Math.abs(wrap(h.yaw - this.hudYaw)); if (far > .5 || this.sig.hud === '') this.swing = true; if (far < .06) this.swing = false; if (this.swing) this.hudYaw = far > 2 ? h.yaw : this.hudYaw + wrap(h.yaw - this.hudYaw) * .3;
    const a = this.hudYaw, d = 1.5; m.position.set(h.x - Math.sin(a) * d, h.y - .62, h.z - Math.cos(a) * d); m.rotation.set(-.32, a, 0, 'YXZ');
    const sig = list.map(e => e.outerHTML).join(); if (sig === this.sig.hud) return; this.sig.hud = sig; const R = list.map(e => e.getBoundingClientRect()), w = Math.max(...R.map(r => r.width)), H = R.reduce((q, r) => q + r.height + 10, -10), g = this.hud.size(w, H, .0016, 1.5); let y = 0; this.spots = [];
    list.forEach((e, i) => { const X = (w - R[i].width) / 2, Y = y; paint(g, e, X, Y, () => this.sig.hud = ''); y += R[i].height + 10; const all = [...e.querySelectorAll('kbd')]; for (const q of all) { const code = CODE[q.textContent] || (/^[1-6]$/.test(q.textContent) ? 'Digit' + q.textContent : ''); if (!code) continue; const b = (all.length > 1 && e.id === 'pads' ? q.parentElement : all.length > 1 || e.id === 'keysVR' ? q : e).getBoundingClientRect(); this.spots.push({ code, x: X + b.left - R[i].left, y: Y + b.top - R[i].top, w: b.width, h: b.height }); } }); this.hud.done();
  }
  draw3(G) { // the objective and the map, on the left hand
    const l = this.side('left'), m = this.wrist.mesh, on = !!l && $('map').classList.contains('on') && !this.panel.mesh.visible && G.mode === 'play'; m.visible = on; if (!on) return; if (m.parent !== l.c) { l.c.add(m); m.position.set(.02, .11, .02); m.rotation.set(-.9, .15, 0); }
    if ((this.turnMap = !this.turnMap)) return; const A = $('obj'), B = $('map'), a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), w = Math.max(a.width, b.width), g = this.wrist.size(w, a.height + b.height + 8, .00075, 1.5); paint(g, A, (w - a.width) / 2, 0); paint(g, B, (w - b.width) / 2, a.height + 8); this.wrist.done();
  }
  render(dt) {
    const { renderer, scene, world, sky, sun, G } = this.g; if (!this.head) return; this.place(dt); this.aim(); this.boards(dt); const l = LEVELS[this.level], out = sky.visible && world.group.visible, fog = scene.fog.density;
    if (world.group.visible) this.ground(); if (out) this.paintSky(); if (fog > 0) scene.fog.density = Math.max(fog, l.fog); const was = sky.visible; sky.visible = false; scene.background = out ? this.cube : null;
    // the sun hardly moves, so its shadows are drawn again only when they have to be
    this.n = (this.n || 0) + 1; this.shone ??= { p: V(1e9), t: V() }; const o = this.shone, moved = sun.position.distanceTo(o.p);
    if (moved > .8 || this.n % 5 === 0) { o.p.copy(sun.position); o.t.copy(sun.target.position); renderer.shadowMap.needsUpdate = true; } else if (moved) { sun.position.copy(o.p); sun.target.position.copy(o.t); } // under the ground the light follows every step
    renderer.info.render.frame++; // three.js poses people once for each number of this counter, and a picture without shadows after one with them has the same number: they would be drawn where they were before
    renderer.render(scene, this.eye); sky.visible = was; scene.background = null; scene.fog.density = fog; this.pace(dt, G);
  }
  pace(dt, G) { // too slow for a while: draw less, and remember it for the next time
    if (G.mode !== 'play' || G.busy) { this.count = this.slow = 0; return; } this.count++; if (dt > 1 / 58) this.slow++; if (this.count < 360) return; if (this.slow > 120 && this.level < LEVELS.length - 1) { this.level++; this.g.store.set('vrLevel', this.level); this.apply(); } this.count = this.slow = 0;
  }
}
