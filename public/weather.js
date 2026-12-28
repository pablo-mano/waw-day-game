// Dry weather and showers: when it rains, the drops in the air, what stays dry under a roof, and how wet the city is.
import * as THREE from './lib/three.module.min.js';
import { CLOUD, RAIN, WET, ROOFS, LAMPS, NIGHT, lampUniforms, SPAN as WIDE, DEEP } from './light.js';

const DRY = [330, 620], SHOWER = [130, 210], BOX = 26, TALL = 15; // seconds of play without and with rain; the size of the block of air around the camera that is filled with drops
const TOP = 60, DOTS = 512; // the picture from above that tells where there is a roof: how high it is taken, and its dots
const between = ([a, b]) => a + Math.random() * (b - a), to = (v, goal, t) => v + Math.max(-t, Math.min(t, goal - v));

export class Weather {
  constructor({ renderer, scene, world, drops }) {
    Object.assign(this, { r: renderer, scene, world }); this.left = between(DRY); this.falls = false; this.n = drops;
    const seeds = new Float32Array(drops * 6), end = new Float32Array(drops * 2); for (let i = 0; i < drops; i++) { const s = [Math.random(), Math.random(), Math.random()]; seeds.set([...s, ...s], i * 6); end[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(seeds, 3)); g.setAttribute('end', new THREE.BufferAttribute(end, 1));
    this.u = { t: { value: 0 }, eye: { value: new THREE.Vector3() }, rain: RAIN, night: NIGHT, roofs: ROOFS.map, roofAt: ROOFS.at, ...lampUniforms };
    this.drops = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute float end;uniform float t,rain,lampsOn;uniform vec3 eye;uniform vec4 roofAt;uniform sampler2D roofs,lampGlow;uniform vec2 lampAt;varying float a;varying float warm;
        void main(){ vec3 size=vec3(${BOX}.,${TALL}.,${BOX}.); float fast=8.+position.x*2.5; vec3 fall=vec3(.9,-fast,.5), p=mod(position*size+fall*t-eye,size)-size*.5; p.y+=2.; float d=length(p.xz); vec3 w=p+eye; a=smoothstep(.6,2.5,d)*(1.-smoothstep(8.,13.,d))*step(fract(position.x*91.7+position.z*37.3),rain);
          if(roofAt.w>.5){ vec2 q=(w.xz-roofAt.xy)/${WIDE}.; if(max(abs(q.x),abs(q.y))<.5&&roofAt.z-texture2D(roofs,vec2(q.x+.5,.5-q.y)).x*${DEEP}.>w.y) a=0.; }
          vec2 lq=(w.xz-lampAt)/${lampUniforms.wide.toFixed(1)}+.5; warm=lampsOn*pow(texture2D(lampGlow,lq).r,1.5); w-=normalize(fall)*end*fast*.045; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); if(a<=0.) gl_Position=vec4(2.,2.,2.,1.); }`,
      fragmentShader: `uniform float night;varying float a,warm;void main(){ gl_FragColor=vec4(mix(vec3(.72,.76,.80),vec3(.20,.24,.34),night)+vec3(1.,.72,.4)*warm*1.4,a*(.30+.35*warm)); }` })); this.drops.frustumCulled = false; this.drops.visible = false; this.drops.renderOrder = 5; scene.add(this.drops);
    this.cam = new THREE.OrthographicCamera(-WIDE / 2, WIDE / 2, WIDE / 2, -WIDE / 2, 0, DEEP); this.cam.up.set(0, 0, -1); this.flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); this.age = 1e9;
  }
  // mode: 0 it changes, 1 always dry, 2 always rain; free: the hours go by; dry: it must not rain now; out: the player is under the sky; every: after how many seconds the picture of the roofs is taken again
  tick(dt, { mode, free, dry, out, eye, at, every }) {
    if (free && !mode && !dry && (this.left -= dt) < 0) { this.falls = !this.falls; this.left = between(this.falls ? SHOWER : DRY); }
    const want = dry ? 0 : [this.falls ? 1 : 0, 0, 1][mode]; if (want && !this.sky) this.sky = 0; const jump = this.last !== undefined && (this.last !== mode) ? 1e9 : 1; this.last = mode; // a choice in the options shows at once
    this.sky = to(this.sky || 0, want, dt / 14 * jump); this.wet = to(this.wet || 0, want && this.sky > .7 ? 1 : 0, dt / (want ? 22 : 130) * jump); if (dry) this.wet = Math.min(this.wet, .0);
    CLOUD.value = this.sky; RAIN.value = out ? THREE.MathUtils.smoothstep(this.sky, .55, 1) : 0; WET.value = out ? this.wet : 0; this.u.t.value = (this.u.t.value + dt) % 600; this.u.eye.value.copy(eye);
    this.drops.visible = RAIN.value > .01; this.age += dt; const p = ROOFS.at.value;
    if (!WET.value) p.w = 0; else if (!p.w || this.age > every || Math.hypot(p.x - at.x, p.y - at.z) > 9) this.look(at);
  }
  // draws the city from above, without its trees, to know what stands under a roof
  look(at) {
    this.age = 0; const r = this.r, c = this.cam, T = THREE, p = ROOFS.at.value; if (!this.t) { this.t = new T.WebGLRenderTarget(DOTS, DOTS, { depthTexture: new T.DepthTexture(DOTS, DOTS, T.UnsignedIntType) }); ROOFS.map.value = this.t.depthTexture; }
    const x = Math.round(at.x), z = Math.round(at.z); c.position.set(x, at.y + TOP, z); c.lookAt(x, at.y, z); c.updateMatrixWorld();
    const hide = [this.drops, ...this.world.leaves(), ...this.scene.children.filter(o => o.isSprite || o.material?.depthWrite === false)].filter(o => o.visible), s = r.shadowMap, auto = s.autoUpdate, was = r.getRenderTarget(), xr = r.xr.enabled; r.xr.enabled = false; for (const o of hide) o.visible = false;
    this.scene.overrideMaterial = this.flat; s.autoUpdate = false; const on = p.w; p.w = 0; r.setRenderTarget(this.t); r.render(this.scene, c); r.setRenderTarget(was); r.xr.enabled = xr; s.autoUpdate = auto; this.scene.overrideMaterial = null; r.info.render.frame++; for (const o of hide) o.visible = true;
    p.set(x, z, at.y + TOP, 1);
  }
}
