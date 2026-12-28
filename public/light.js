// The light of the day: where the sun and the moon stand, the colours of the sky and the haze, and what shines by itself in the dark.
import * as THREE from './lib/three.module.min.js';

export const NIGHT = { value: 0 }; // 1 in the dark: windows are lit and glass has no bright sky to reflect
export const DAWN = { value: 0 }; // 1 when the sun is near the horizon and the sky is pink
export const NOON = { value: 0 }; // 1 when the sun is high and the haze has lost its gold
export const MOON = new THREE.Vector3(0, -1, 0); // the direction to the moon
export const SHINE = { value: new THREE.Vector3(0, 1, 0) }; // the direction to what lights the city now, the sun or the moon
export const CLOUD = { value: 0 }, RAIN = { value: 0 }, WET = { value: 0 }; // how grey the sky is, how much rain falls, how wet the city is
export const ROOFS = { map: { value: null }, at: { value: new THREE.Vector4() } }, SPAN = 64, DEEP = 160; // a picture from above, SPAN metres wide, that tells what lies under a roof; at: its middle, its height, and 1 when there is one
export const MIRROR = { value: 0 }; // 1 when contact.js will draw what the puddles mirror
export const LAMPS = { value: 0 }; // 1 when the street lamps and the lights of the cars are on
export const END = 16 + 1 / 3; // when the story starts
export const HOUR = 60; // seconds that an hour of the day takes, so a day is 24 minutes
const RISE = 5.3, SET = 20.2, step = THREE.MathUtils.smoothstep, mix = THREE.MathUtils.lerp;

// ---------- shadows near and far ----------
// The sun casts two shadow maps: a sharp one around the player and a coarse one for the city beyond, which is drawn again only when it has
// to be. The second belongs to another directional light, which gives no light of its own. So every material has to read them as one sun.
{ const C = THREE.ShaderChunk, s = C.lights_fragment_begin, a = s.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), b = s.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  const map = i => `getShadow(directionalShadowMap[${i}],directionalLightShadows[${i}].shadowMapSize,directionalLightShadows[${i}].shadowIntensity,directionalLightShadows[${i}].shadowBias,directionalLightShadows[${i}].shadowRadius,vDirectionalShadowCoord[${i}])`;
  if (a < 0 || b < a) console.error('three.js has changed: no far shadows'); else C.lights_fragment_begin = s.slice(0, a) + `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  getDirectionalLightInfo(directionalLights[0],directLight);
  #ifdef RECESSED
  directLight.color*=gSun;
  #endif
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow&&dot(geometryNormal,directLight.direction)>0.){ float sunny=1.;
    #if NUM_DIR_LIGHT_SHADOWS > 1
    vec2 eN=abs(vDirectionalShadowCoord[0].xy-.5)*2., eF=abs(vDirectionalShadowCoord[1].xy-.5)*2.; float toFar=smoothstep(.84,.97,max(eN.x,eN.y));
    if(toFar<1.) sunny=${map(0)};
    if(toFar>0.) sunny=mix(sunny,mix(${map(1)},1.,smoothstep(.88,.99,max(eF.x,eF.y))),toFar);
    #else
    sunny=${map(0)};
    #endif
    directLight.color*=sunny*smoothstep(.0,.16,dot(geometryNormal,directLight.direction)); } // light that only grazes a wall would show the steps of the shadow map
  #endif
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
#endif
` + s.slice(b); }

export class FarShadow {
  constructor(sun, scene) {
    this.sun = sun; const l = this.light = new THREE.DirectionalLight('#fff', 0), s = l.shadow; l.castShadow = true; l.visible = false; scene.add(l, l.target); this.dir = new THREE.Vector3(); this.age = 0;
    s.autoUpdate = false; s.bias = -.0005; s.normalBias = .5; s.camera.near = 100; s.camera.far = 2200;
  }
  size(px, r) { const l = this.light, s = l.shadow; this.r = r; if (s.mapSize.x !== px) { s.mapSize.set(px, px); s.map?.dispose(); s.map = null; } Object.assign(s.camera, { left: -r, right: r, top: r, bottom: -r }); s.camera.updateProjectionMatrix(); this.p = null; }
  // built: a number that changes when houses appeared or went away
  tick(on, dir, p, built, below) {
    const l = this.light; l.shadow.intensity = below ? 0 : 1; l.visible = on && this.sun.visible && this.sun.castShadow; if (!l.visible) { this.p = null; return; } this.age++;
    if (this.p && Math.hypot(this.p.x - p.x, this.p.z - p.z) < this.r * .12 && this.dir.dot(dir) > .99996 && (this.built === built || this.age < 45)) return;
    this.p = { x: p.x, z: p.z }; this.dir.copy(dir); this.built = built; this.age = 0; l.target.position.set(p.x, 20, p.z); l.position.copy(l.target.position).addScaledVector(dir, 1100); l.updateMatrixWorld(); l.target.updateMatrixWorld(); l.shadow.needsUpdate = true;
  }
}

// ---------- the light of the sky ----------
// What the sky shines on everything that stands in the shade, and what glass and water mirror: a small picture of the sky, painted again as the day goes by
export class SkyLight {
  constructor(renderer, sky) {
    this.r = renderer; this.pm = new THREE.PMREMGenerator(renderer); this.cube = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }); this.eye = new THREE.CubeCamera(1, 9000, this.cube);
    const m = sky.material.clone(); m.uniforms = { ...sky.material.uniforms, probe: { value: 1 } }; this.s = new THREE.Scene(); this.s.add(new THREE.Mesh(sky.geometry, m)); this.now = null; this.paint(END); this.texture = this.map.texture;
  }
  paint(h) { this.now = h; const r = this.r, t = r.toneMapping, a = r.shadowMap.needsUpdate, x = r.xr.enabled; r.toneMapping = THREE.NoToneMapping; r.xr.enabled = false; this.eye.update(r, this.s); r.toneMapping = t; r.xr.enabled = x; r.shadowMap.needsUpdate = a; this.map = this.pm.fromCubemap(this.cube.texture, this.map || null); }
  tick(h, step) { const d = Math.abs(h - this.now), t = performance.now(); if (d > .7 || d > step && t > (this.next || 0)) { this.next = t + 400; this.paint(h); } }
}

export class Daylight {
  // SUN: the direction to the sun, changed in place, so everything that uses it follows
  constructor({ scene, sun, hemi, SUN }) {
    Object.assign(this, { scene, sun, hemi, SUN }); this.base = { color: sun.color.clone(), power: sun.intensity, hemi: hemi.intensity, sky: hemi.color.clone(), fog: scene.fog.color.clone(), env: 1 };
    this.room = new THREE.AmbientLight('#fff', 0); scene.add(this.room); // for rooms and stations, where there is no sky
    this.high = Math.asin(SUN.y) / Math.sin(Math.PI * (END - RISE) / (SET - RISE)); this.turn = Math.atan2(SUN.z, SUN.x); this.dir = SUN.clone(); // dir: where the light comes from, the sun or the moon
    this.c = Object.fromEntries(Object.entries({ red: '#ff7f45', blue: '#4a68a8', dark: '#26365a', pink: '#dba08c', moon: '#9fb6ee', white: '#fff4e4', clear: '#b9c9d6' }).map(([k, v]) => [k, new THREE.Color(v)])); this.c.day = new THREE.Color(); this.c.grey = new THREE.Color(); this.set(END);
  }
  set(h) {
    this.now = h; h = ((h - RISE) % 24 + 24) % 24; const b = this.base, long = SET - RISE, up = h < long, n = (h - long) / (24 - long); // n: how much of the night has gone
    const el = this.high * (up ? Math.sin(Math.PI * h / long) : -Math.sin(Math.PI * n)), a = up ? this.turn * h / (END - RISE) : mix(this.turn * long / (END - RISE), Math.PI * 2, n), deg = el * 180 / Math.PI;
    this.SUN.set(Math.cos(el) * Math.cos(a), Math.sin(el), Math.cos(el) * Math.sin(a));
    const ml = up ? -.3 : .3 + .55 * Math.sin(Math.PI * n), ma = .5 + 2.2 * n; MOON.set(Math.cos(ml) * Math.cos(ma), Math.sin(ml), Math.cos(ml) * Math.sin(ma));
    const day = step(deg, -4, 13), low = 1 - step(deg, 5, 26), deep = 1 - step(deg, -16, -8); NIGHT.value = 1 - step(deg, -4, 8); DAWN.value = low * (1 - .7 * deep); LAMPS.value = 1 - step(deg, -1, 4); NOON.value = step(deg, 26, 40);
    const lit = deg > -1; this.dir.copy(lit ? this.SUN : MOON); SHINE.value = this.dir; this.sun.intensity = this.power = lit ? b.power * step(deg, -.5, 14) : 1.5 * (1 - step(deg, -14, -5)); this.sun.color.copy(b.color).lerp(this.c.white, NOON.value * .7).lerp(this.c.red, low * .8); if (!lit) this.sun.color.copy(this.c.moon);
    this.hemi.intensity = this.sky = mix(.5 + .55 * deep, b.hemi, day); this.hemi.color.copy(this.c.blue).lerp(b.sky, day);
    this.scene.fog.color.copy(this.c.dark).lerp(this.c.pink, step(deg, -5, 5)).lerp(this.c.day.copy(b.fog).lerp(this.c.clear, NOON.value), 1 - low).multiplyScalar(1 - .75 * deep); this.scene.environmentIntensity = this.env = mix(.55, b.env, day) * (1 + .3 * DAWN.value * (1 - NIGHT.value)); this.room.intensity = 0;
    const c = CLOUD.value; if (c) { // grey: the sun hides, and the light comes evenly from the whole sky
      this.sun.intensity = this.power *= 1 - mix(.75, .9, day) * c; this.hemi.intensity = this.sky *= 1 + .75 * c * (1 - day); this.scene.environmentIntensity = this.env *= 1 + .15 * c * day; this.scene.fog.color.lerp(this.c.grey.set('#8d959c').multiplyScalar(mix(.1, 1, day) * (1 - .35 * low * day)), c * .9); }
  }
  reset() { this.set(END); }
}

// ---------- the light of the street lamps ----------
// A real light for each lamp would be far too slow. Instead the lamps around the player are painted into a small picture seen
// from above (how bright, and how high the ground is), and every material looks up there how much light falls on it.
const N = 384, CELL = 1.4, WIDE = N * CELL, REACH = 17, LOW = -15, HIGH = 65;
const spots = new Uint8Array(N * N * 4), glow = new THREE.DataTexture(spots, N, N); glow.magFilter = glow.minFilter = THREE.LinearFilter;
const uniforms = { lampsOn: LAMPS, lampGlow: { value: glow }, lampAt: { value: new THREE.Vector2(1e6, 1e6) }, wet: WET, rain: RAIN, roofs: ROOFS.map, roofAt: ROOFS.at };
export const lampUniforms = { lampsOn: uniforms.lampsOn, lampGlow: uniforms.lampGlow, lampAt: uniforms.lampAt, wide: WIDE };
const OPEN = `float openSky(vec3 w){ if(roofAt.w<.5) return 1.; vec2 q=(w.xz-roofAt.xy)/${SPAN}.; float e=max(abs(q.x),abs(q.y)); if(e>.49) return 1.; return max(smoothstep(.44,.49,e),1.-smoothstep(2.,2.5,roofAt.z-texture2D(roofs,vec2(q.x+.5,.5-q.y)).x*${DEEP}.-w.y)); }`;
export function lamplit(s) { // added to the shader of every standard material; one with a shader of its own calls this in it
  Object.assign(s.uniforms, uniforms);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float lampsOn,wet,rain;uniform sampler2D lampGlow;uniform vec2 lampAt;uniform highp sampler2D roofs;uniform vec4 roofAt;float gOwn=0.;${OPEN}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    if(wet>.001&&gOwn<.5){ vec3 lW=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition; float up=(vec4(normal,0.)*viewMatrix).y, k=wet*(.3+.7*smoothstep(.2,.9,up)); if(up>-.3&&k>.01){ k*=openSky(lW); diffuseColor.rgb*=1.-.36*k*smoothstep(.3,.7,roughnessFactor); roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.5),k*.8); } } // rain on roofs, walls, cars and clothes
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
