// The light of the day: where the sun and the moon stand, the colours of the sky and the haze, and what shines by itself in the dark.
import * as THREE from './lib/three.module.min.js';

export const NIGHT = { value: 0 }; // 1 in the dark: windows are lit and glass has no bright sky to reflect
export const DAWN = { value: 0 }; // 1 when the sun is near the horizon and the sky is pink
export const MOON = new THREE.Vector3(0, -1, 0); // the direction to the moon
export const LAMPS = { value: 0 }; // 1 when the street lamps and the lights of the cars are on
export const END = 16 + 1 / 3; // when the story starts
export const HOUR = 60; // seconds that an hour of the day takes, so a day is 24 minutes
const RISE = 5.3, SET = 20.2, step = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp;

// The files of the people bring an ambient light each. They belong to the light of the day, or they would turn the night into day.
const fill = [];
export function people(root) { root.traverse(o => { if (o.isAmbientLight) fill.push([o, o.intensity]); }); }
export function filled(k) { for (const [l, v] of fill) l.intensity = v * k; }

export class Daylight {
  // SUN: the direction to the sun, changed in place, so everything that uses it follows
  constructor({ scene, sun, hemi, SUN }) {
    Object.assign(this, { scene, sun, hemi, SUN }); this.base = { color: sun.color.clone(), power: sun.intensity, hemi: hemi.intensity, sky: hemi.color.clone(), fog: scene.fog.color.clone(), env: .2 };
    this.high = Math.asin(SUN.y) / Math.sin(Math.PI * (END - RISE) / (SET - RISE)); this.turn = Math.atan2(SUN.z, SUN.x); this.dir = SUN.clone(); // dir: where the light comes from, the sun or the moon
    this.c = Object.fromEntries(Object.entries({ red: '#ff7f45', blue: '#4a68a8', dark: '#26365a', pink: '#dba08c', moon: '#9fb6ee' }).map(([k, v]) => [k, new THREE.Color(v)])); this.set(END);
  }
  set(h) {
    this.now = h; h = ((h - RISE) % 24 + 24) % 24; const b = this.base, long = SET - RISE, up = h < long, n = (h - long) / (24 - long); // n: how much of the night has gone
    const el = this.high * (up ? Math.sin(Math.PI * h / long) : -Math.sin(Math.PI * n)), a = up ? this.turn * h / (END - RISE) : mix(this.turn * long / (END - RISE), Math.PI * 2, n), deg = el * 180 / Math.PI;
    this.SUN.set(Math.cos(el) * Math.cos(a), Math.sin(el), Math.cos(el) * Math.sin(a));
    const ml = up ? -.3 : .3 + .55 * Math.sin(Math.PI * n), ma = .5 + 2.2 * n; MOON.set(Math.cos(ml) * Math.cos(ma), Math.sin(ml), Math.cos(ml) * Math.sin(ma));
    const day = step(deg, -4, 13), low = 1 - step(deg, 5, 26), deep = 1 - step(deg, -16, -8); NIGHT.value = 1 - step(deg, -4, 8); DAWN.value = low * (1 - .7 * deep); LAMPS.value = 1 - step(deg, -1, 4);
    const lit = deg > -1; this.dir.copy(lit ? this.SUN : MOON); this.sun.intensity = this.power = lit ? b.power * step(deg, -.5, 14) : 1.5 * (1 - step(deg, -14, -5)); this.sun.color.copy(b.color).lerp(this.c.red, low * .8); if (!lit) this.sun.color.copy(this.c.moon);
    this.hemi.intensity = this.sky = mix(.5 + .55 * deep, b.hemi, day); this.hemi.color.copy(this.c.blue).lerp(b.sky, day);
    this.scene.fog.color.copy(this.c.dark).lerp(this.c.pink, step(deg, -5, 5)).lerp(b.fog, 1 - low).multiplyScalar(1 - .75 * deep); this.scene.environmentIntensity = this.env = mix(.035, b.env, day); this.fill = mix(.035, 1, day); filled(this.fill);
  }
  reset() { this.set(END); }
}

// ---------- the light of the street lamps ----------
// A real light for each lamp would be far too slow. Instead the lamps around the player are painted into a small picture seen
// from above (how bright, and how high the ground is), and every material looks up there how much light falls on it.
const N = 384, CELL = 1.4, WIDE = N * CELL, REACH = 17, LOW = -15, HIGH = 65;
const spots = new Uint8Array(N * N * 4), glow = new THREE.DataTexture(spots, N, N); glow.magFilter = glow.minFilter = THREE.LinearFilter;
const uniforms = { lampsOn: LAMPS, lampGlow: { value: glow }, lampAt: { value: new THREE.Vector2(1e6, 1e6) } };
export function lamplit(s) { // added to the shader of every standard material; one with a shader of its own calls this in it
  Object.assign(s.uniforms, uniforms);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lampsOn;uniform sampler2D lampGlow;uniform vec2 lampAt;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if(lampsOn>.001){ vec3 lW=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition; vec2 lq=(lW.xz-lampAt)/${WIDE.toFixed(1)}+.5, le=min(lq,1.-lq); if(min(le.x,le.y)>0.){
      vec4 lt=texture2D(lampGlow,lq); float lh=lW.y-(lt.g*${(HIGH - LOW).toFixed(1)}+${LOW.toFixed(1)}), lu=(vec4(normal,0.)*viewMatrix).y;
      totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.40)*lampsOn*1.25*lt.r*(.62+.38*lu)*smoothstep(-2.6,-1.2,lh)*(1.-smoothstep(5.5,13.,lh))*smoothstep(0.,.06,min(le.x,le.y)); } }`);
}
THREE.MeshStandardMaterial.prototype.onBeforeCompile = lamplit;

// paints the picture around x, z when the player has come some way; near(x, z, r) gives the lamps there as [x, y, z]
export function paintLamps(x, z, near) {
  const at = uniforms.lampAt.value; if (LAMPS.value <= 0 || Math.hypot(at.x - x, at.y - z) < 45) return; at.set(Math.round(x / CELL) * CELL, Math.round(z / CELL) * CELL); spots.fill(0);
  const x0 = at.x - WIDE / 2, z0 = at.y - WIDE / 2, best = new Uint8Array(N * N), R = Math.ceil(REACH / CELL);
  for (const [lx, ly, lz] of near(at.x, at.y, WIDE / 2 + REACH)) {
    const ci = Math.round((lx - x0) / CELL), cj = Math.round((lz - z0) / CELL), g = Math.max(0, Math.min(255, Math.round((ly - LOW) / (HIGH - LOW) * 255)));
    for (let j = Math.max(0, cj - R); j <= Math.min(N - 1, cj + R); j++) for (let i = Math.max(0, ci - R); i <= Math.min(N - 1, ci + R); i++) {
      const dx = x0 + (i + .5) * CELL - lx, dz = z0 + (j + .5) * CELL - lz, d = dx * dx + dz * dz; if (d > REACH * REACH) continue;
      const v = 150 / (1 + d / 49) ** 1.5 * (1 - d / (REACH * REACH)), k = (i + j * N), o = k * 4; spots[o] = Math.min(255, spots[o] + v); if (v >= best[k]) { best[k] = v; spots[o + 1] = g; }
    }
  }
  glow.needsUpdate = true;
}

// makes some of a material's vertex colours shine when the lamps are on; rule: a colour (vec3) in GLSL, made from the vertex colour c
export function shining(m, rule) {
  m.onBeforeCompile = s => { lamplit(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ vec3 c=vColor.rgb; totalEmissiveRadiance+=lampsOn*(${rule}); }`); };
  m.customProgramCacheKey = () => 'shining' + rule; return m;
}

// the cone of a headlight on the road, drawn in front of a car or a scooter that looks along +z
export function beam(long = 17, wide = 3.4) {
  const g = new THREE.PlaneGeometry(1, 1, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, .5); g.scale(wide * 2, 1, long); g.translate(0, .1, .5);
  const m = new THREE.ShaderMaterial({
    uniforms: { on: LAMPS }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
    vertexShader: 'varying vec2 q;void main(){q=vec2(uv.x*2.-1.,1.-uv.y);vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*p;}',
    fragmentShader: `uniform float on;varying vec2 q;void main(){ float w=.16+.84*q.y,a=(1.-smoothstep(.25,1.,abs(q.x)/w))*smoothstep(0.,.3,q.y)*pow(1.-q.y,1.4); gl_FragColor=vec4(vec3(1.,.93,.78)*a*.38*on,1.);
      #include <colorspace_fragment>
    }` });
  return [g, m];
}

// every lamp of the city as a point of light, so that the streets can be seen from far away
export function sparks(list) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(([x, y, z]) => [x, y + 6.9, z]), 3));
  const m = new THREE.ShaderMaterial({
    uniforms: { on: LAMPS, size: { value: 900 }, haze: { value: .00034 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float size,haze;varying float a,b;void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;float d=length(p.xyz),s=size*4./max(d,1.);gl_PointSize=clamp(s,2.5,110.);b=smoothstep(4.,16.,s);a=min(1.,.3+s*.12)*exp(-haze*haze*d*d)*smoothstep(1.5,8.,d);}',
    fragmentShader: 'uniform float on;varying float a,b;void main(){float r=length(gl_PointCoord-.5)*2.,k=max(1.-r,0.);gl_FragColor=vec4(vec3(1.,.70,.38)*mix(.8,k*k*k*.6+k*k*k*k*k*k*k*k*k*.8,b)*a*on,1.);}' }); // b: from a dot of even brightness far away to a halo close by
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.onBeforeRender = (r, s, c) => { m.uniforms.size.value = (r.xr.isPresenting ? 1600 : r.domElement.height) * c.projectionMatrix.elements[5] / 2; m.uniforms.haze.value = s.fog?.density || 0; }; return p;
}
