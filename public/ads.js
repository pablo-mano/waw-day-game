// The advertisements in the city: light boxes on the pavements and posters in the metro. They invite to a real event, and whoever
// stands in front of one can open its sign-up page. When the event is over, the ride app takes its place by itself.
import * as THREE from './lib/three.module.min.js';
import { merge } from './world.js';
import { picture } from './landmarks/kit.js';
import { FLAKE } from './landmarks/logo.js';
import { NIGHT } from './light.js';

// Snowflake's event in its Warsaw office: date, hours, place and address of the form as on the event's own page
export const EVENT = {
  link: 'https://www.snowflake.com/en/expedition/expedition-warsaw/#form', over: Date.parse('2027-01-21T20:45:00+01:00'),
  key: ['Expedition Warsaw: sign up', 'Expedition Warsaw: zapisy'], go: ['Sign up (new window)', 'Zapisz się (nowe okno)'],
  text: [['Snowflake Expedition Warsaw', 'Snowflake Expedition Warsaw'],
    ['Thursday, 21 January 2027, 16:00 to 20:45\nSnowflake office, Marcina Kasprzaka 4, Warsaw\n\nA keynote for everyone, then two tracks: one for technical leaders and one for builders. It is free. The organisers confirm each place within a few days of signing up.',
      'Czwartek, 21 stycznia 2027, od 16:00 do 20:45\nBiuro Snowflake, ul. Marcina Kasprzaka 4, Warszawa\n\nWspólne wystąpienie otwierające, a potem dwie ścieżki: dla liderów technicznych i dla tych, którzy budują. Wstęp jest wolny. Organizatorzy potwierdzają miejsce w ciągu kilku dni od zapisu.']],
};
export const running = () => Date.now() < EVENT.over;

// ---------- the posters, 512 by 720 ----------
const font = (c, w, s, it = '') => c.font = `${it}${w} ${s}px Barlow, sans-serif`;
export function bober(c, W, h) {
  c.fillStyle = '#0c6f60'; c.fillRect(0, 0, W, h); c.fillStyle = '#fff'; font(c, 700, 150, 'italic '); c.textAlign = 'center'; c.fillText('Böber', W / 2, 330, W - 60); font(c, 500, 42); c.fillText('Podwozimy pod tamę', W / 2, 410, W - 60); c.fillStyle = '#ffd21f'; c.fillRect(70, 500, W - 140, 12); c.fillRect(70, 530, W - 140, 12);
}
export function expedition(c, W, h) { // the Palace of Culture as the summit of a mountain, with a trail up to it
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b2f5c'); g.addColorStop(.62, '#29b5e8'); g.addColorStop(1, '#bfeaf8'); c.fillStyle = g; c.fillRect(0, 0, W, h);
  const ridge = (col, p) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineTo(W, h); c.closePath(); c.fill(); };
  ridge('#7fd2ef', [0, 470, 70, 425, 120, 455, 190, 400, 250, 440, 330, 415, 400, 440, 460, 395, W, 430]);
  c.fillStyle = '#11568f'; for (const [x, y, w] of [[330, 445, 92], [345, 412, 62], [354, 330, 44], [361, 312, 30], [368, 296, 16]]) c.fillRect(x, y, w, 560 - y); c.beginPath(); c.moveTo(371, 298); c.lineTo(376, 236); c.lineTo(381, 298); c.fill(); // the palace
  ridge('#11568f', [0, 560, 90, 500, 150, 535, 250, 470, 330, 440, 422, 440, 470, 490, W, 520]); ridge('#0b2f5c', [0, 600, 130, 560, 260, 590, 390, 545, W, 580]);
  c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.setLineDash([2, 13]); c.beginPath(); c.moveTo(60, 590); c.bezierCurveTo(200, 560, 120, 530, 230, 520); c.bezierCurveTo(330, 510, 290, 470, 372, 448); c.stroke(); c.setLineDash([]);
  c.save(); c.translate(34, 34); c.scale(58 / 24, 58 / 24); c.fillStyle = '#29b5e8'; c.fill(new Path2D(FLAKE)); c.restore(); c.fillStyle = '#fff'; c.textAlign = 'left'; font(c, 600, 50); c.fillText('snowflake', 106, 80);
  font(c, 700, 84); c.fillText('Expedition', 34, 182, W - 68); c.fillText('Warsaw', 34, 256, W - 68);
  font(c, 700, 46); c.fillText('21.01.2027, 16:00', 34, 646, W - 68); font(c, 600, 32); c.fillText('Kasprzaka 4, wstęp wolny', 34, 690, W - 68);
}
export const advert = (c, W, h) => (running() ? expedition : bober)(c, W, h);

// ---------- the light boxes ----------
// near these places, where people pass; each stands by the kerb of the closest street that has room for it
const NEAR = [[-705, 905], [-2616, 884], [-2189, 825], [-1152, 492], [-484, 268], [-328, 722], [21, 2096], [124, 76], [392, 520], [654, -45], [685, -574], [1144, -269], [-40, -1080], [-962, -858], [1418, -1811], [-3314, 561]];
const LONG = .72; // half of its length

export class Ads {
  // taken: other things that stand on the pavement, as { x, z }
  constructor(world, taken) {
    this.at = []; const w = world, small = []; for (const k of ['tree', 'lamp']) { const p = w.pts[k]; for (let i = 0; i < p.length; i += 2) small.push({ x: p[i] / 10, z: p[i + 1] / 10 }); }
    for (const [x, z] of NEAR) { const s = this.spot(w, x, z, [...small, ...taken]); if (s) this.at.push(s); else console.warn('no room for an advertisement near', x, z); }
    const box = (W, H, D, y) => new THREE.BoxGeometry(W, H, D).translate(0, y, 0), m = new THREE.Matrix4(), frames = [], sheets = [];
    for (const s of this.at) {
      m.makeRotationY(s.a).setPosition(s.p); for (const b of [box(1.36, 1.95, .2, 1.52), box(1.1, .56, .12, .28)]) frames.push(b.applyMatrix4(m));
      for (const side of [0, Math.PI]) sheets.push(new THREE.Matrix4().makeRotationY(s.a + side).setPosition(s.p));
      w.solid.push([s.p, LONG]);
    }
    if (!this.at.length) return;
    const t = picture(1024, 1440, (c, W, H) => { c.scale(W / 512, H / 720); advert(c, 512, 720); }), steel = new THREE.Mesh(merge(frames), new THREE.MeshStandardMaterial({ color: '#39434a', roughness: .45, metalness: .5 }));
    this.lit = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, roughness: .25 }); steel.castShadow = steel.receiveShadow = true; const show = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 1.6875).translate(0, 1.52, .104), this.lit, sheets.length); sheets.forEach((q, i) => show.setMatrixAt(i, q)); w.group.add(steel, show); this.tick();
  }
  spot(w, x0, z0, taken) {
    const st = w.streets, close = taken.filter(o => Math.hypot(o.x - x0, o.z - z0) < 130);
    for (let r = 10; r < 120; r += 3) for (let k = 0, n = Math.ceil(r * 1.2); k < n; k++) {
      const x = x0 + Math.cos(k / n * 6.2832) * r, z = z0 + Math.sin(k / n * 6.2832) * r;
      if (st.onRoad(x, z, 1) || !st.onRoad(x, z, 2.2) || st.zebra(x, z, 5)) continue; const y = w.land(x, z); if (y < 1 || Math.abs(w.height(x, z) - y) > .1) continue;
      const q = w.nearRoad(x, z, o => o.c >= 2 && o.c <= 6); if (!q || q.s[4].x || q.s[4].u || q.s[4].b) continue;
      let ok = true; for (let i = 0; i < 8 && ok; i++) { const X = x + Math.cos(i * .785) * 2, Z = z + Math.sin(i * .785) * 2; ok = !w.inside(X, Z) && !st.onRail(X, Z) && Math.abs(w.land(X, Z) - y) < .3; }
      if (!ok || close.some(o => Math.hypot(o.x - x, o.z - z) < 1.7) || w.solid.some(([c, m]) => Math.hypot(c.x - x, c.z - z) < m + 1.6)) continue;
      if (w.under.some(s => Math.hypot(x - s.x, z - s.z) < 260 && s.flights.some(f => { if (!f.street) return false; const [a, t] = s.on(f, ...s.local(x, z)); return a > -5 && a < f.open + 2 && Math.abs(t) < f.w + 2; }))) continue;
      return { p: new THREE.Vector3(x, y, z), a: Math.atan2(q.s[2] - q.s[0], q.s[3] - q.s[1]) }; // across the pavement, so that people walking along it see the picture
    }
    return null;
  }
  near(p) { return running() && this.at.some(s => Math.hypot(s.p.x - p.x, s.p.z - p.z) < 3 && Math.abs(s.p.y - p.y) < 1.5); }
  tick() { if (this.lit) this.lit.emissiveIntensity = .22 + .5 * NIGHT.value; }
}
