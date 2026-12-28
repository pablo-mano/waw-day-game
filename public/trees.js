// Four kinds of trees: a round linden, a broad maple, a light birch with a white trunk and a slim poplar. One picture holds all their leaves
// and bark, so that a tree with trunk, boughs and leaves is a single thing to draw. The height of each shape is 1.
import * as THREE from './lib/three.module.min.js';
import { lamplit } from './light.js';

let seed = 3; const rnd = () => { seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((seed ^ seed >>> 13) >>> 0) / 4294967296; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// base: where the crown starts, wide: its radius, blobs: tufts of leaves in it, cards: pictures of twigs in each, size: how big these are,
// form: how wide the crown is at each height (0 below, 1 on top), hang: how much the twigs point down, tint: hue, saturation and lightness of the leaves
export const KINDS = [
  { base: .24, wide: .30, blobs: 15, cards: 7, size: .135, form: t => Math.sin(Math.PI * Math.min(1, t * .9 + .12)) ** .7, hang: 0, twig: 0, bark: 0, thick: .021, tint: [.25, .22, .56] },
  { base: .22, wide: .41, blobs: 17, cards: 7, size: .155, form: t => Math.sin(Math.PI * Math.min(1, t * .85 + .2)) ** .6, hang: 0, twig: 0, bark: 0, thick: .026, tint: [.235, .24, .49] },
  { base: .26, wide: .23, blobs: 14, cards: 6, size: .125, form: t => (1 - t * .8) * Math.min(1, .55 + t * 2), hang: .8, twig: 1, bark: 1, thick: .014, tint: [.22, .27, .60] },
  { base: .10, wide: .115, blobs: 15, cards: 6, size: .105, form: t => Math.min(1, .5 + t * 2) * (1 - t ** 3 * .75), hang: -.7, twig: 1, bark: 0, thick: .018, tint: [.26, .24, .47] },
];

function picture() { // 2 by 2: a leafy twig, a finer one; brown bark, the bark of a birch
  const S = 512, c = Object.assign(document.createElement('canvas'), { width: S * 2, height: S * 2 }), g = c.getContext('2d'); g.lineCap = 'round';
  const leaf = (x, y, a, l, w, v) => {
    g.save(); g.translate(x, y); g.rotate(a); const h = 74 + rnd() * 20, s = 25 + rnd() * 12; g.fillStyle = `hsl(${h},${s}%,${v}%)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -w, l * .75, -w * .8, l, 0); g.bezierCurveTo(l * .75, w * .8, l * .25, w, 0, 0); g.fill();
    g.fillStyle = `hsla(${h},${s}%,${v - 9}%,.75)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, w, l * .75, w * .8, l, 0); g.fill(); g.restore();
  };
  const twig = (x0, fine) => {
    g.save(); g.beginPath(); g.rect(x0, 0, S, S); g.clip(); g.fillStyle = 'rgba(98,122,58,.04)'; g.fillRect(x0, 0, S, S);
    const L = fine ? 27 : 44, W = fine ? 9 : 17, arms = fine ? 15 : 11, all = []; // boughs run from the middle outwards, so that a card has no upper or lower side
    for (let i = 0; i < arms; i++) {
      const a = i / arms * 6.283 + rnd() * .5, len = S * (.28 + rnd() * .17), bend = (rnd() - .5) * .9; let x = x0 + S / 2 + Math.cos(a) * 14, y = S / 2 + Math.sin(a) * 14, d = a; g.strokeStyle = '#5b4a35'; g.lineWidth = fine ? 2 : 3.2; g.beginPath(); g.moveTo(x, y);
      const n = Math.round(len / (fine ? 13 : 20)); for (let q = 0; q < n; q++) { d += bend / n; x += Math.cos(d) * len / n; y += Math.sin(d) * len / n; g.lineTo(x, y); for (const s of [-1, 1]) if (rnd() < .86) all.push([x, y, d + s * (.55 + rnd() * .7), L * (.75 + rnd() * .5) * (1 - .3 * q / n), W * (.8 + rnd() * .4), 30 + rnd() * 34]); } all.push([x, y, d, L, W, 58]); g.stroke();
    }
    all.sort((a, b) => a[5] - b[5]); for (const q of all) leaf(...q); g.restore();
  };
  twig(0, false); twig(S, true);
  const bark = (x0, pale) => { g.save(); g.beginPath(); g.rect(x0, S, S, S); g.clip(); g.fillStyle = pale ? '#d9d6cd' : '#8d7d6b'; g.fillRect(x0, S, S, S);
    if (pale) for (let i = 0; i < 150; i++) { const x = x0 + rnd() * S, y = S + rnd() ** .7 * S, w = 10 + rnd() * 70; g.fillStyle = `rgba(${40 + rnd() * 50 | 0},38,34,${.25 + rnd() * .6})`; g.beginPath(); g.ellipse(x, y, w, 1.5 + rnd() * 5 * (rnd() < .15 ? 3 : 1), 0, 0, 7); g.fill(); }
    else for (let i = 0; i < 900; i++) { const x = x0 + rnd() * S, y = S + rnd() * S, h = 20 + rnd() * 70; g.strokeStyle = rnd() < .6 ? `rgba(56,45,36,${.2 + rnd() * .5})` : `rgba(150,132,112,${.1 + rnd() * .35})`; g.lineWidth = 2 + rnd() * 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * 26, y + h / 2, x + (rnd() - .5) * 14, y + h); g.stroke(); } g.restore(); };
  bark(0, false); bark(S, true);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function shape(K, far) {
  seed = 11 + KINDS.indexOf(K) * 7; const p = [], n = [], u = [], c = [], ix = [], q = new THREE.Quaternion(), e = new THREE.Euler(), top = 1 - K.size * .55, mid = V(0, K.base + (1 - K.base) * .42, 0);
  const add = (v, m, x, y, leafy, dark) => { p.push(v.x, v.y, v.z); n.push(m.x, m.y, m.z); u.push(x, y); c.push(dark, leafy); };
  // a round, tapering piece of wood from a to b
  const wood = (a, b, r0, r1, sides) => { const d = b.clone().sub(a), s = V(d.y, -d.x + .001, .3 * d.y).cross(d).normalize(), t = d.clone().normalize().cross(s), v = p.length / 3; for (let i = 0; i <= sides; i++) { const k = i / sides * Math.PI * 2, m = s.clone().multiplyScalar(Math.cos(k)).addScaledVector(t, Math.sin(k)), x = K.bark * .5 + .03 + .44 * i / sides; add(a.clone().addScaledVector(m, r0), m, x, .03 + .44 * a.y, 0, .8); add(b.clone().addScaledVector(m, r1), m, x, .03 + .44 * b.y, 0, .55); } for (let i = 0; i < sides; i++) { const o = v + i * 2; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } };
  const bow = V((rnd() - .5) * .03, K.base + .12, (rnd() - .5) * .03), tip = V((rnd() - .5) * .04, top - .08, (rnd() - .5) * .04), sides = far ? 3 : 7;
  if (far) wood(V(0, -.03, 0), bow, K.thick, K.thick * .6, sides); else { wood(V(0, -.03, 0), V(0, .035, 0), K.thick * 1.5, K.thick, sides); wood(V(0, .035, 0), bow, K.thick, K.thick * .66, sides); wood(bow, tip, K.thick * .66, K.thick * .12, 5); }
  // tufts of leaves around the crown, each at the end of a bough
  const blobs = far ? 7 : K.blobs, cards = far ? 2 : K.cards, size = K.size * (far ? 1.75 : 1);
  for (let i = 0; i < blobs; i++) {
    const t = (i + .5) / blobs, y = K.base + K.size * .4 + (top - K.base - K.size * .4) * t, a = i * 2.39996 + rnd() * .5, r = Math.max(0, K.wide * K.form(t) - size * .45) * (i % 4 === 3 ? .35 : .8 + rnd() * .3), at = V(Math.cos(a) * r, y + (rnd() - .5) * .04, Math.sin(a) * r);
    if (!far && r > K.wide * .3) { const from = V(0, Math.max(K.base * .85, y - r * (K.hang < 0 ? 1.8 : .75) - .03), 0), f = (from.y - bow.y) / (tip.y - bow.y); from.x = f > 0 ? bow.x + (tip.x - bow.x) * f : 0; from.z = f > 0 ? bow.z + (tip.z - bow.z) * f : 0; wood(from, at, K.thick * .34, K.thick * .1, 3); }
    for (let k = 0; k < cards; k++) {
      const o = V(rnd() - .5, rnd() - .5, rnd() - .5).normalize().multiplyScalar(size * .5 * (far ? .4 : 1)); if (K.hang > 0) o.y -= rnd() * size * K.hang; q.setFromEuler(e.set(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3)); const s = size * (.72 + rnd() * .4), v = p.length / 3, m0 = at.clone().add(o);
      for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        const w = V(x * s, z * s, 0).applyQuaternion(q); if (K.hang) w.y *= 1 + .35 * Math.abs(K.hang); w.add(m0);
        const m = w.clone().sub(at).normalize().multiplyScalar(.75).add(w.clone().sub(mid).normalize()).normalize(); m.y = m.y * .85 + .22;
        const out = Math.min(1, Math.hypot(w.x, w.z) / (K.wide * .95)), high = (w.y - K.base) / (1 - K.base); add(w, m.normalize(), K.twig * .5 + .25 + x * .245, .75 + z * .245, 1, .42 + .4 * out + .3 * Math.max(0, high));
      }
      ix.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
  }
  const o = new THREE.BufferGeometry(); o.setIndex(ix); for (const [k, a, s] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['aLeaf', c, 2]]) o.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return o;
}

export function forest(time) { // { near: the four shapes, far: simpler ones, mat }
  const map = picture(), mat = new THREE.MeshStandardMaterial({ map, alphaTest: .42, side: THREE.DoubleSide, roughness: .82 });
  mat.onBeforeCompile = s => {
    lamplit(s); s.uniforms.time = time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time;attribute vec2 aLeaf;varying float vLeaf;')
      .replace('#include <color_vertex>', 'vLeaf=aLeaf.y;vColor=mix(vec3(1.),instanceColor.xyz,aLeaf.y)*aLeaf.x;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 w=(instanceMatrix*vec4(position,1.)).xyz; float t=time*.9+w.x*.13+w.z*.11, k=length(instanceMatrix[1].xyz); transformed+=(.006*position.y*position.y*vec3(sin(t),0.,cos(t*.83))+aLeaf.y*.035/k*vec3(sin(time*2.1+w.x*1.7+w.y*2.),sin(time*1.7+w.z*2.3)*.6,cos(time*1.9+w.z*1.7+w.y))); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLeaf;')
      // from afar the small leaves would dissolve
      .replace('#include <map_fragment>', '#include <map_fragment>\n{ vec2 a=dFdx(vMapUv*1024.), b=dFdy(vMapUv*1024.); diffuseColor.a=mix(1.,diffuseColor.a*(1.+.3*max(0.,.5*log2(max(dot(a,a),dot(b,b))))),step(.5,vLeaf)); }')
      // light both faces of a twig alike
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      // leaves let some of the sun through
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS > 0\n{ float thru=pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.); reflectedLight.directDiffuse+=vLeaf*directionalLights[0].color*diffuseColor.rgb*vec3(1.1,1.15,.45)*(.05+.22*thru); }\n#endif');
  };
  return { near: KINDS.map(K => shape(K, false)), far: KINDS.map(K => shape(K, true)), mat };
}
