// Clock faces and hands, for the workshop, the clocks of the city and the clock that strikes thirteen.
import * as THREE from './lib/three.module.min.js';

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export const texture = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; return x; };

// paints a round face into the middle of a canvas. marks: how many hours it has; num: 'roman', 'arabic' or '' for none; font: a CSS font without the size
export function face(c, x, y, r, { bg = '#f6f0de', ink = '#1d1a17', rim = '#a8803a', marks = 12, num = 'roman', font = '600 # Barlow, sans-serif', minutes = true, size = .2, name = '' } = {}) {
  c.save(); c.translate(x, y); if (bg) { c.fillStyle = bg; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); } if (rim) { c.strokeStyle = rim; c.lineWidth = r * .07; c.beginPath(); c.arc(0, 0, r * .965, 0, 7); c.stroke(); }
  c.strokeStyle = c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (minutes) for (let i = 0; i < marks * 5; i++) { const a = i / marks / 5 * Math.PI * 2, q = i % 5 ? .87 : .84; c.lineWidth = r * (i % 5 ? .008 : .022); c.beginPath(); c.moveTo(Math.sin(a) * r * .905, -Math.cos(a) * r * .905); c.lineTo(Math.sin(a) * r * q, -Math.cos(a) * r * q); c.stroke(); }
  for (let i = 0; i < marks; i++) { const a = i / marks * Math.PI * 2; if (num) { c.font = font.replace('#', r * size + 'px'); const s = num === 'roman' && marks === 12 ? ROMAN[i] : String(i || marks); c.fillText(s, Math.sin(a) * r * .69, -Math.cos(a) * r * .69 + r * .012); } else if (!minutes) { c.lineWidth = r * .045; c.beginPath(); c.moveTo(Math.sin(a) * r * .86, -Math.cos(a) * r * .86); c.lineTo(Math.sin(a) * r * .7, -Math.cos(a) * r * .7); c.stroke(); } }
  if (name) { c.font = font.replace('#', r * .1 + 'px'); c.fillText(name, 0, r * .3); } c.restore();
}

// Two hands that turn in front of a face. r: the radius of the face in metres; z: how far in front of it. The group looks along its own +z.
export class Hands extends THREE.Group {
  constructor(r, { col = '#15130f', style = 'plain', hour = .52, minute = .8, w = .045, glow = 0, marks = 12, metal = .3 } = {}) {
    super(); this.marks = marks; const m = this.mat = new THREE.MeshStandardMaterial({ color: col, roughness: .4, metalness: metal, side: 2, ...(glow ? { emissive: col, emissiveIntensity: glow } : {}) });
    const make = (len, w) => { const s = new THREE.Shape(); if (style === 'spade') { s.moveTo(-w * .5, -r * .16); s.lineTo(-w * .5, len * .62); s.quadraticCurveTo(-w * 2.6, len * .72, 0, len); s.quadraticCurveTo(w * 2.6, len * .72, w * .5, len * .62); s.lineTo(w * .5, -r * .16); } else { s.moveTo(-w * .7, -r * .18); s.lineTo(-w, len * .6); s.lineTo(0, len); s.lineTo(w, len * .6); s.lineTo(w * .7, -r * .18); } s.closePath(); return new THREE.Mesh(new THREE.ShapeGeometry(s, 5), m); };
    this.h = make(r * hour, r * w * 1.25); this.m = make(r * minute, r * w); this.m.position.z = r * .02; const hub = new THREE.Mesh(new THREE.CircleGeometry(r * .065, 16), m); hub.position.z = r * .03; this.add(this.h, this.m, hub);
  }
  set(hour) { this.h.rotation.z = -(hour % this.marks) / this.marks * Math.PI * 2; this.m.rotation.z = -(hour % 1) * Math.PI * 2; return this; } // hour: 0 to 24, with the minutes behind the point
}

// Felek's clock: dark wood, a brass rim, thirteen marks and a pendulum behind glass. It stands on its foot and looks along +z; .34 m high
export function thirteen() {
  const g = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#4a2a17', roughness: .35 }), brass = new THREE.MeshStandardMaterial({ color: '#d0a044', roughness: .25, metalness: .85 }), add = (q, m, x, y, z) => { const o = new THREE.Mesh(q, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const s = new THREE.Shape(); s.moveTo(-.115, 0); s.lineTo(-.115, .2); s.absarc(0, .2, .115, Math.PI, 0, true); s.lineTo(.115, 0); s.closePath(); add(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 24 }), wood, 0, .02, -.05); add(new THREE.BoxGeometry(.27, .025, .13), wood, 0, .0125, 0);
  add(new THREE.TorusGeometry(.087, .007, 8, 40), brass, 0, .22, .052); add(new THREE.CircleGeometry(.085, 40), new THREE.MeshStandardMaterial({ map: texture(512, 512, c => face(c, 256, 256, 254, { marks: 13, num: 'arabic', rim: '', bg: '#f4ead0' })), roughness: .5 }), 0, .22, .0515);
  add(new THREE.PlaneGeometry(.1, .085), new THREE.MeshStandardMaterial({ color: '#160d08', roughness: .3 }), 0, .075, .0512); const p = new THREE.Group(); p.position.set(0, .125, .054); const rod = new THREE.Mesh(new THREE.BoxGeometry(.003, .06, .002), brass), bob = new THREE.Mesh(new THREE.CircleGeometry(.014, 20), brass); rod.position.y = -.03; bob.position.set(0, -.063, .001); p.add(rod, bob); g.add(p);
  const hands = new Hands(.082, { marks: 13, style: 'spade' }); hands.position.set(0, .22, .054); g.add(hands); for (const e of [-1, 1]) { const k = add(new THREE.BoxGeometry(.03, .018, .006), brass, e * .035, .19, .058); k.rotation.z = e * .3; (g.keys ??= []).push(k); }
  return Object.assign(g, { hands: hands.set(12 + 23 / 60), bob: p });
}
