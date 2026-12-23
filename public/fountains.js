// The Multimedia Fountain Park below the New Town: a pond, two long basins and jets in the pavement for children.
// At 16:20 the water plays by daylight. Whoever asks at the edge gets the evening show: dusk falls, then light, music, lasers and pictures on a screen of water.
// Published: 367 nozzles, 60 of them in the long basins, a pond of 2200 m², a water screen 30 m wide and 10 m high. Outlines are from the map (OpenStreetMap).
// Places and heights of the jets, the order of the show, its pictures and its music are our own.
import * as THREE from './lib/three.module.min.js';
import { Kit, circle, grow, ccw, picture } from './landmarks/kit.js';
import { Daylight, DAWN, END } from './light.js';
import { X0, Z0, S } from './world.js';

const POND = [-241, -1830], LONG = [[-259, -1910], [-225, -1857]], KIDS = [-266, -1893, 6.7], SCREEN = [-251.5, -1851, 30, 10], BENCH = [-286, -1866];
const LENGTH = 112, DUSK = 7, NIGHTFALL = 21.4, HEAR = 230, FAR = 1100;
// The park is a slope; the ground under the basins is made nearly level: [x, z, height] of the corners of the terrain squares
const GROUND = [[-280, -1940, 9], [-260, -1940, 8.4], [-280, -1920, 9.1], [-260, -1920, 8.7], [-240, -1920, 7.7], [-280, -1900, 9.5], [-260, -1900, 8.8], [-240, -1900, 8.3], [-220, -1900, 6.9], [-280, -1880, 9.7], [-260, -1880, 8.9], [-240, -1880, 8.7], [-220, -1880, 7.7], [-280, -1860, 9.7], [-260, -1860, 9], [-240, -1860, 8.9], [-220, -1860, 8.4], [-200, -1860, 7.1], [-280, -1840, 9.8], [-260, -1840, 9], [-240, -1840, 8.9], [-220, -1840, 8.6], [-200, -1840, 7.6], [-280, -1820, 10.6], [-260, -1820, 9.2], [-240, -1820, 8.9], [-220, -1820, 8.6], [-200, -1820, 7.9], [-240, -1800, 9.3], [-220, -1800, 8.6], [-200, -1800, 8.1], [-240, -1780, 9.9], [-220, -1780, 9]];
export function levelPark(world) { for (const [x, z, y] of GROUND) world.terrain[(z - Z0) / S][(x - X0) / S] = Math.round(y * 10); }

const ringAt = (world, [x, z]) => { for (const o of world.areas) if (o.k === 9 && o.p.length === 1) { const r = o.p[0], n = r.length / 2; let a = 0, b = 0; for (let i = 0; i < r.length; i += 2) { a += r[i] / 10 / n; b += r[i + 1] / 10 / n; } if (Math.hypot(a - x, b - z) < 4) return ccw(Array.from({ length: n }, (_, i) => [r[i * 2] / 10, r[i * 2 + 1] / 10])); } return null; };
const flat = r => r.flat().map(v => Math.round(v * 10));
// before the city is built: the basins become something to walk round, and get paving
export function fountainBlocks(world) {
  const rings = [POND, ...LONG].map(p => ringAt(world, p)); if (rings.some(r => !r)) { console.warn('the fountains are not in the map data'); return []; }
  world.pools = rings.map((r, i) => { const h = r.map(p => world.land(...p)); return { ring: r, y: Math.max(...h) + .12, low: Math.min(...h), long: i > 0 }; });
  world.areas.push(...world.pools.map(p => ({ k: 6, p: [flat(grow(p.ring, p.long ? 1.6 : 3.2))] })), { k: 6, p: [flat(circle(KIDS[2], 28, KIDS[0], KIDS[1]))] });
  return [...world.pools.map(p => ({ r: flat(grow(p.ring, .45)), h: p.y - p.low + .35, y: p.low, g: -1, hide: -1, pool: true })), { r: flat([[-1.1, -.5], [1.1, -.5], [1.1, .5], [-1.1, .5]].map(([a, b]) => [BENCH[0] + b, BENCH[1] + a])), h: 1, y: world.land(...BENCH), g: -1, hide: -1 }];
}

// ---------- what the water does: used by the jets for the moment a drop left its nozzle, and by the light ----------
// kind: 0 the great jet, 1 the tall ring, 2 the wave along the pond, 3 arcs from the edge, 4 the long basins, 5 jets in the pavement, 6 dancers. s: 0 to 1 along the group
const PLAY = `
uniform float T,show;
float part(float a,float b,float t){return smoothstep(a,a+1.2,t)*(1.-smoothstep(b-1.2,b,t));}
float bar(float t){return fract(t/1.5);}
float lift(float k,float s,float t){
  float w=.5+.5*sin(t*1.6-s*12.566), q=.5+.5*sin(t*.9+s*6.283);
  if(show<.5){ float c=mod(t,48.), a=part(0.,17.,c), b=part(16.,33.,c), d=part(32.,48.,c);
    if(k<.5) return 9.*b+15.*d*(.6+.4*q);
    if(k<1.5) return 3.*a+7.*b*(.7+.3*w)+5.*d;
    if(k<2.5) return a*(1.+3.5*w)+2.2*b+d*(1.+4.5*pow(w,3.));
    if(k<3.5) return 3.2*b+4.2*d*step(.5,fract(s*8.+floor(t/2.)*.5));
    if(k<4.5) return .8+2.6*pow(.5+.5*sin(t*1.3-s*18.),2.);
    if(k<5.5) return 1.5*step(.45,fract(s*3.7+floor(t*.7+s*5.)*.37));
    return 5.*a+3.*d; }
  float a=part(0.,14.,t), b=part(12.,34.,t), c=part(33.,75.,t), d=part(74.,106.,t), beat=1.-bar(t), two=1.-fract(t/.75);
  if(k<.5) return 10.*b*smoothstep(22.,26.,t)+d*(13.+9.*beat);
  if(k<1.5) return 2.*a*w+b*(4.+5.*beat*step(.5,fract(s*2.+floor(t/1.5)*.5)))+d*(8.+5.5*two*step(.33,fract(s*3.+floor(t/.75)*.34)));
  if(k<2.5) return a*(.6+3.*w)+b*(1.+3.*w)+.7*c+d*(2.+5.5*pow(w,2.));
  if(k<3.5) return b*(2.+3.5*beat*step(.5,fract(s*10.+floor(t/1.5)*.5)))+.9*c+d*(3.+3.*step(.5,fract(s*6.-t*.35)));
  if(k<4.5) return .5+a*2.*w+b*3.*pow(.5+.5*sin(t*4.19-s*18.),2.)+c*1.2*w+d*(1.5+3.2*pow(.5+.5*sin(t*4.19-s*31.),2.));
  if(k<5.5) return .3+1.5*step(.4,fract(s*3.7+floor(t/1.5)*.37))*(a+b+d);
  return a*3.*q+b*(5.+3.*beat)+d*(6.+4.*beat);
}
vec3 wheel(float h){return .5+.5*cos(6.283*(h+vec3(0.,.67,.33)));}
vec3 hue(float k,float s,float t){
  if(show<.5) return vec3(0.);
  float n=floor(t/1.5); vec3 a=mix(vec3(.05,.25,1.),vec3(.1,.8,.95),.5+.5*sin(s*6.283+t*.7+k)), b=mix(vec3(1.,.16,.45),vec3(1.,.62,.12),step(.5,fract(n*.5+k*.5))), c=mix(vec3(.05,.12,.7),vec3(.28,.08,.75),.5+.5*sin(s*6.283+t*.4)), d=wheel(s+t*.12+k*.17);
  vec3 h=mix(a,b,smoothstep(12.,14.,t)); h=mix(h,c,smoothstep(33.,35.,t)); h=mix(h,d,smoothstep(74.,76.,t)); return h*(1.-smoothstep(107.,111.,t));
}`;

// how strong the parts of the show are, for the things that JavaScript moves
const part = (a, b, t, e = 1.5) => THREE.MathUtils.smoothstep(t, a, a + e) * (1 - THREE.MathUtils.smoothstep(t, b - e, b));
const PICTURES = 4, FIRST = 36, EACH = 9.5;

export class Fountains {
  // g: { scene, cam, sun, hemi, SUN, world, sounds, organ, dark(v) }
  constructor(g) {
    Object.assign(this, g); this.u = { T: { value: 0 }, show: { value: 0 }, light: { value: 1 }, pics: { value: null }, pic: { value: 0 }, veil: { value: 0 } }; this.state = ''; this.t = 0; this.idle = 0; this.next = 0;
    if (!this.world.pools?.length) return; this.at = new THREE.Vector3(POND[0], this.world.pools[0].y, POND[1]); this.day = new Daylight(g);
    const G = this.g = new THREE.Group(); this.world.group.add(G); this.basins(); this.water(); this.jets(); this.glow(); this.screen(); this.lasers(); this.bench(); G.updateMatrixWorld(true); this.world.props.push([G, FAR, ...POND]);
  }

  // ---------- the basins and Lindley's bench ----------
  basins() {
    const k = new Kit(0, 0, 0, 0);
    for (const { ring, y, low } of this.world.pools) { const out = grow(ring, .45), top = y + .32; const lip = [[.45, low - .5], [.45, top - .22], [.37, top - .07], [.22, top]].map(([d, h]) => [grow(ring, d), h]); // washed pebbles, rounded, good to sit on
      for (let j = 0; j < 3; j++) out.forEach((_, i) => { const n = (i + 1) % out.length, [a, h] = lip[j], [b, g] = lip[j + 1]; k.face('plaster', '#bdbcb6', [[a[i][0], h, a[i][1]], [a[n][0], h, a[n][1]], [b[n][0], g, b[n][1]], [b[i][0], g, b[i][1]]], [a[n][1] - a[i][1], j ? .3 * j : 0, a[i][0] - a[n][0]]); }); k.cap('plaster', '#c6c5bf', lip[3][0], top, 1, [ring]); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; k.face('stone', '#7d7a72', [[a[0], y - .1, a[1]], [b[0], y - .1, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]], [a[1] - b[1], 0, b[0] - a[0]]); }); }
    k.build(this.g);
  }
  bench() { // William Lindley's son, who built the city's waterworks, sits by the pond in bronze
    const k = new Kit(BENCH[0], this.world.land(...BENCH), BENCH[1], 0), br = '#6b5a41', dk = '#54462f', P = (a, b, r, q) => k.bar('bronze', br, a, b, r, q, 8);
    k.box('stone', '#a59d90', 0, -.3, 0, 1.4, .36, 2.6); k.box('bronze', dk, -.05, .46, 0, .5, .07, 2.1); k.box('bronze', dk, -.3, .6, 0, .06, .42, 2.1); for (const e of [-.9, .9]) k.box('bronze', dk, -.05, .06, e, .5, .4, .07);
    for (const e of [-.1, .1]) { P([-.1, .6, -.35 + e], [.34, .6, -.35 + e * 1.2], .095, .08); P([.34, .6, -.35 + e * 1.2], [.36, .1, -.35 + e * 1.3], .075, .055); k.box('bronze', dk, .43, .06, -.35 + e * 1.3, .28, .09, .1); } P([-.12, .56, -.35], [-.14, 1.1, -.35], .17, .2); P([-.14, 1.1, -.35], [-.13, 1.24, -.35], .15, .06); k.ball('bronze', br, -.11, 1.38, -.35, .11, .14, .1, 12); k.ball('bronze', dk, -.04, 1.31, -.35, .06, .08, .07, 8);
    P([-.14, 1.12, -.55], [-.1, .84, -.62], .065, .055); P([-.1, .84, -.62], [.2, .72, -.5], .05, .04); P([-.14, 1.12, -.15], [-.22, .98, .15], .065, .055); P([-.22, .98, .15], [-.26, 1.02, .5], .05, .04); k.build(this.g);
  }

  // ---------- water: the surface, with lamps under it ----------
  water() {
    const p = [], n = [], uv = [], ix = []; for (const { ring, y } of this.world.pools) { const v = p.length / 3, r = ring.map(q => new THREE.Vector2(...q)); for (const [x, z] of ring) { p.push(x, y, z); n.push(0, 1, 0); uv.push(x / 12000, z / 12000); } for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(r, [])) { const o = (r[b].x - r[a].x) * (r[c].y - r[a].y) - (r[b].y - r[a].y) * (r[c].x - r[a].x) > 0; ix.push(v + a, v + (o ? c : b), v + (o ? b : c)); } }
    const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.MeshStandardMaterial({ color: '#4d7f86', roughness: .14, metalness: .2, normalMap: this.world.waves, normalScale: new THREE.Vector2(.55, .55) });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp;${PLAY}`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec2 q=vWp.xz; float r=sin(q.x*2.1+T*2.3+sin(q.y*1.7+T))*sin(q.y*2.4-T*1.9+sin(q.x*1.3))*.5+.5, f=sin(q.x*7.+T*5.)*sin(q.y*6.3-T*4.4)*.5+.5;
        float s=atan(q.y+1846.,q.x+253.)/6.283+.5; vec2 c=fract(q/3.4)-.5; float lamp=exp(-dot(c,c)*14.);
        totalEmissiveRadiance+=hue(2.,s,T)*(.16+.75*lamp+.3*pow(r,3.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.88,.9),.3*pow(f*r,2.)*(1.-show)); }`); };
    const w = new THREE.Mesh(g, m); w.receiveShadow = true; this.g.add(w);
  }

  // ---------- jets: every streak of water is thrown up and falls back; its speed is that of the moment it left ----------
  jets() {
    const [pond, ...long] = this.world.pools, J = [], C = [-253, -1850], V = (x, z, y, k, s, h, n, dx = 0, dz = 0) => J.push({ x, z, y, k, s, h, n, dx, dz });
    V(C[0], C[1], pond.y, 0, 0, 23, 150);
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; V(C[0] + Math.cos(a) * 8, C[1] + Math.sin(a) * 8, pond.y, 1, i / 24, 14, 60, Math.cos(a) * .05, Math.sin(a) * .05); }
    const spine = [[-254, -1869], [-259, -1856], [-257, -1840], [-250, -1826], [-240, -1814], [-229, -1804], [-222, -1794]], along = (P, t) => { const L = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1])); let d = t * L.reduce((a, b) => a + b); for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = Math.min(1, d / L[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f, P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1], L[i]]; } d -= L[i]; } };
    for (let i = 0; i < 72; i++) { const [x, z] = along(spine, i / 71); V(x, z, pond.y, 2, i / 71, 8, 44); }
    const edge = grow(pond.ring, -1.3), loop = [...edge, edge[0]]; for (let i = 0; i < 114; i++) { const [x, z, a, b, l] = along(loop, i / 114); V(x, z, pond.y, 3, i / 114, 6.5, 36, -b / l * .42, a / l * .42); } // they lean inwards
    long.forEach((p, j) => { const r = p.ring, L = [0, 1, 2, 3].map(i => Math.hypot(r[(i + 1) % 4][0] - r[i][0], r[(i + 1) % 4][1] - r[i][1])), a = L[0] > L[1] ? 0 : 1, m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], A = m(r[a], r[(a + 3) % 4]), B = m(r[a + 1], r[(a + 2) % 4]), n = j ? 37 : 23, from = A[1] < B[1] ? [A, B] : [B, A]; for (let i = 0; i < n; i++) { const [x, z] = along(from, (i + .5) / n); V(x, z, p.y, 4, ((j ? 23 : 0) + i) / 60, 5, 34); } });
    for (let i = 0; i < 36; i++) { const r = Math.sqrt((i + .5) / 36) * 5.6, a = i * 2.39996, x = KIDS[0] + Math.cos(a) * r, z = KIDS[1] + Math.sin(a) * r; V(x, z, this.world.land(x, z) + .02, 5, i / 36, 2, 18); }
    for (let i = 0; i < 60; i++) { const t = (Math.floor(i / 6) + .5) / 10, f = i % 6 - 2.5, [x, z, a, b, l] = along(spine, .08 + t * .84), e = Math.floor(i / 6) % 2 ? 1 : -1; V(x + b / l * e * 3, z - a / l * e * 3, pond.y, 6, t, 10.5, 46, a / l * f * .16, b / l * f * .16); }
    this.count = J.length; const N = J.reduce((a, j) => a + j.n, 0), base = new Float32Array(N * 3), dir = new Float32Array(N * 2), a4 = new Float32Array(N * 4), two = new Float32Array(N * 2), order = Array.from({ length: N }, (_, i) => i); for (let i = N - 1, s = 7; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    let i = 0; for (const j of J) for (let q = 0; q < j.n; q++) { const o = order[i++], life = 2 * Math.sqrt(2 * j.h / 9.81); base.set([j.x, j.y, j.z], o * 3); dir.set([j.dx, j.dz], o * 2); a4.set([j.k, j.s, (q + .5) / j.n, Math.abs(Math.sin(o * 91.7)) % 1], o * 4); two.set([life, j.n], o * 2); }
    const g = new THREE.InstancedBufferGeometry(); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); for (const [n, a, s] of [['iB', base, 3], ['iD', dir, 2], ['iA', a4, 4], ['iL', two, 2]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(a, s)); g.instanceCount = N; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(-243, 15, -1862), 90);
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 iB;attribute vec2 iD,iL;attribute vec4 iA;varying vec2 q;varying vec3 col;varying float al;${PLAY}
      void main(){ float age=fract(iA.z+T/iL.x)*iL.x, t0=T-age, h=lift(iA.x,iA.y,t0); vec4 far=vec4(2.,2.,2.,1.); if(h<.12){gl_Position=far;return;}
        float v=sqrt(19.62*h)*(1.-.07*iA.w); vec2 d=iD; if(iA.x>5.5) d*=cos(t0*1.4+iA.y*9.); float jx=fract(iA.w*57.3)-.5, jz=fract(iA.w*91.1)-.5; d+=vec2(jx,jz)*.035;
        vec3 p=vec3(d.x*v*age,v*age-4.905*age*age,d.y*v*age); if(p.y<-.05){gl_Position=far;return;} vec3 vel=vec3(d.x*v,v-9.81*age,d.y*v); float sp=length(vel), up=clamp(age*4.9/v,0.,1.);
        vec3 w=iB+p, a=normalize(vel+vec3(1e-4)), side=normalize(cross(a,cameraPosition-w)+vec3(1e-5)); float len=max(.2+.35*up,sp*iL.x/iL.y*.95), wide=(.035+.012*sqrt(h)+up*.012*h)*(.7+.6*iA.w);
        w+=a*len*position.y+side*wide*position.x; w.y=max(w.y,iB.y); q=position.xy; al=mix(.75,.17,sqrt(up))*mix(.7,1.,show)*(.6+.4*iA.w); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
        vec3 l=hue(iA.x,iA.y,T); col=mix(vec3(.80,.86,.90),l*(1.5-.75*up)+.05,show); }`,
      fragmentShader: `uniform float show,light;varying vec2 q;varying vec3 col;varying float al;
      void main(){ float a=al*pow(1.-q.x*q.x,1.6)*(1.-q.y*q.y); if(a<.01) discard; gl_FragColor=vec4(col*light*a,a*mix(1.,.3,show));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.jet = new THREE.Mesh(g, m); this.jet.renderOrder = 4; this.g.add(this.jet);
  }

  // ---------- only in the evening: light on the paving, the screen, the lasers ----------
  glow() {
    const p = [], c = [], ix = [], W = this.world, R = 7; for (const { ring, long } of W.pools) { const rs = Array.from({ length: R + 1 }, (_, j) => grow(ring, .5 + (long ? 5 : 15) * (j / R) ** 1.4)), n = ring.length, v = p.length / 3; rs.forEach((r, j) => { for (let i = 0; i <= n; i++) { const [x, z] = r[i % n]; p.push(x, W.land(x, z) + .14, z); c.push((1 - j / R) ** 1.6 * (long ? .6 : 1), i / n); } }); for (let j = 0; j < R; j++) for (let i = 0; i < n; i++) { const a = v + j * (n + 1) + i, b = a + n + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } }
    const g = new THREE.BufferGeometry(); g.setIndex(ix); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(c, 2));
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, vertexShader: 'attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;${PLAY}void main(){gl_FragColor=vec4(hue(2.,q.y,T)*q.x*.13,1.);\n#include <colorspace_fragment>\n}` });
    this.night = new THREE.Group(); this.night.visible = false; this.night.add(new THREE.Mesh(g, m)); this.g.add(this.night);
  }
  screen() {
    this.u.pics.value = picture(1024, 1376, story); const [x, z, w, h] = SCREEN, g = new THREE.PlaneGeometry(w, h, 1, 1); g.rotateY(-Math.PI / 2); g.translate(x, this.world.pools[0].y + h / 2, z); // seen from the slope in the west
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform sampler2D pics;uniform float T,pic,veil;varying vec2 q;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){ vec2 c=vec2((q.x-.5)*2.,q.y); float r=length(vec2(c.x,c.y)), edge=(1.-smoothstep(.82,1.,r+.1*n(q*vec2(26.,9.)+vec2(0.,T*3.)))); // a fan of spray
        float mist=.55+.45*n(vec2(q.x*70.,q.y*14.+T*9.))*(.6+.6*n(q*vec2(9.,5.)+T*.8)); vec2 s=q+vec2(sin(q.y*30.+T*3.)*.0016,0.);
        float i=floor(pic), f=fract(pic), k=smoothstep(0.,.12,f)*(1.-smoothstep(.88,1.,f)); vec3 t=texture2D(pics,vec2(s.x,1.-(i+1.-s.y)/${PICTURES}.)).rgb*k;
        gl_FragColor=vec4((vec3(.03,.05,.11)+t*1.15)*mist*edge*veil,1.);
        #include <colorspace_fragment>
      }` });
    this.fan = new THREE.Mesh(g, m); this.fan.renderOrder = 3; this.night.add(this.fan);
  }
  lasers() {
    const g = new THREE.CylinderGeometry(.16, .035, 95, 5, 1, true); g.translate(0, 47.5, 0); const at = new THREE.Vector3(-231, this.world.pools[0].y + .6, -1851); this.beams = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#2f8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0 })); m.position.copy(at); m.position.z += (i % 2 ? 9 : -9); m.frustumCulled = false; this.night.add(m); return m; });
  }

  // ---------- running it ----------
  get on() { return !!this.state; }
  near(p) { // at the edge of the water
    if (!this.at || Math.hypot(p.x - POND[0], p.z - POND[1]) > 90) return false; const r = this.world.pools[0].ring; return r.some((a, i) => { const b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(p.x - a[0] - dx * t, p.z - a[1] - dz * t) < 14; });
  }
  begin() {
    if (this.on || !this.at) return; this.state = 'dusk'; this.t = 0;
    this.fill = []; this.scene.traverse(o => { if (o.isAmbientLight) this.fill.push([o, o.intensity]); }); // the files of the people bring a light each, which would turn the night into day
  }
  stop() { if (this.on && this.state !== 'end') { this.state = 'end'; this.t = 0; } }
  cut() { if (!this.on) return; this.state = ''; this.still(); this.dark(0); } // at once, because the game goes somewhere else
  still() { this.day.reset(); for (const [l, v] of this.fill || []) l.intensity = v; this.fill = null; this.u.show.value = 0; this.u.light.value = 1; this.night.visible = false; }
  evening(e) { // without the pink sky and the bright haze of the dawn in the film, so that the lights on the water stand out
    this.day.set(END + (NIGHTFALL - END) * e); const k = THREE.MathUtils.smoothstep(e, .6, 1); this.hemi.intensity *= 1 + .7 * k; DAWN.value *= 1 - .7 * k; this.scene.fog.color.multiplyScalar(1 - .75 * k); for (const [l, v] of this.fill) l.intensity = v * (1 - e);
  }
  tick(dt, p) { // p: where the player is, or null when the show has to end at once
    if (!this.at) return; const u = this.u; this.idle += dt; if (this.on && !p) this.cut();
    if (!this.on) { u.T.value = this.idle % 4800 + 48; return; }
    this.t += dt; const t = this.t;
    if (this.state !== 'end' && Math.hypot(p.x - POND[0], p.z - POND[1]) > HEAR) { this.stop(); return; }
    if (this.state === 'dusk') { // the sun goes down in a few seconds, the water rests
      const e = Math.min(1, t / DUSK); this.evening(THREE.MathUtils.smootherstep(e, 0, 1)); u.T.value = this.idle % 4800 + 48; u.light.value = Math.max(0, 1 - e * 1.25); if (e < 1) return; this.state = 'show'; this.t = this.next = 0; u.show.value = 1; u.light.value = 1; this.night.visible = true; u.T.value = 0; return;
    }
    if (this.state === 'end') { if (t < .9) { this.dark(t / .9); return; } if (u.show.value || this.night.visible || !this.back) { this.back = true; this.still(); } this.dark(Math.max(0, 1 - (t - 1.1) / 1.2)); if (t > 2.3) { this.state = ''; this.back = false; } return; }
    u.T.value = t; const c = part(34, 75, t, 2.5); u.veil.value = c; this.fan.visible = c > .01; u.pic.value = Math.max(0, Math.min(PICTURES - .001, (t - FIRST) / EACH));
    const l = Math.max(part(62, 74, t) * .5, part(76, 106, t), part(24, 33, t) * .6); this.beams.forEach((m, i) => { m.visible = l > .01; if (!m.visible) return; const a = Math.sin(t * .8 + i * .45) * .9 + (i - 6.5) * .06; m.rotation.set(Math.sin(a) * .95, 0, .75 + .3 * Math.sin(t * .55 + i * .9), 'YXZ'); m.material.opacity = l * .5 * (.6 + .4 * Math.sin(t * 4.2 + i)); m.material.color.setHSL(t > 76 ? (i * .07 + t * .05) % 1 : .4, 1, .55); });
    this.music(t); if (t > LENGTH) this.stop();
  }

  // ---------- sound: the rush of the water, and a waltz for the show ----------
  hear(p, yaw, out) {
    const s = this.sounds; if (!s.live || !this.at) return; this.wash ??= [s.rush('bandpass', 1500, .4), s.rush('lowpass', 420, .5)]; const d = out ? Math.hypot(p.x - POND[0], p.z - POND[1]) : 1e9, k = d > 260 ? 0 : 1 / (1 + (Math.max(0, d - 18) / 26) ** 2), q = out ? s.pan({ x: p.x, z: p.z, yaw }, this.at) : 0, low = this.state === 'dusk' ? this.u.light.value : this.state === 'show' ? .7 : 1;
    if (!k && !this.loud) return; this.loud = k; s.set(this.wash[0], .1 * k * low, null, q); s.set(this.wash[1], .12 * k * low, null, q); if (this.bus) this.bus.gain.setTargetAtTime(this.state === 'show' && this.organ.on ? .5 * Math.max(.12, 1 / (1 + (Math.max(0, d - 30) / 70) ** 2)) : 0, s.c.currentTime, .15);
  }
  music(t) {
    const c = this.organ.c; if (!c || !this.organ.on) return; if (!this.bus) { this.bus = c.createGain(); this.bus.gain.value = 0; const f = c.createBiquadFilter(), e = c.createDelay(1), b = c.createGain(); f.type = 'lowpass'; f.frequency.value = 3800; e.delayTime.value = .31; b.gain.value = .28; this.bus.connect(f); f.connect(c.destination); f.connect(e); e.connect(b); b.connect(e); b.connect(c.destination); }
    for (; this.next * .5 < t + .12; this.next++) { const wait = this.next * .5 - t; if (wait > -.3) this.beat(this.next, c.currentTime + Math.max(0, wait) + .01); }
  }
  beat(n, at) { // three beats to a bar of 1.5 s; the parts change with those of the water
    const bar = Math.floor(n / 3), b = n % 3, t = n * .5, P = SCORE, h = P.chords[bar % 16], loud = t < 12 ? .55 : t < 33 ? .85 : t < 74 ? .6 : t < 106 ? 1 : .4; if (t > 108) return;
    if (!b) { this.tone(h[0] - 24, at, 1.5, .2 * loud, 'triangle'); for (const q of h.slice(1)) this.tone(q - 12, at, 1.7, .035 * loud, 'sawtooth', .35); } else if (t > 12 && (t < 33 || t > 74)) for (const q of h.slice(1)) this.tone(q, at, .28, .05 * loud, 'triangle');
    if (t < 12 || (t > 33 && t < 74)) for (const e of [0, .25]) this.tone(h[1 + (b * 2 + (e ? 1 : 0)) % 3] + 12, at + e, .9, .05, 'sine'); // harp
    const m = P.tune[n % 48]; if (m && t >= 6) { this.tone(m, at, P.long[n % 48] * .5 + .1, .12 * loud, 'triangle', .03); if (t > 74) { this.tone(m + 12, at, P.long[n % 48] * .5, .05, 'sine', .03); this.tone(m - 12, at, P.long[n % 48] * .5, .035, 'sawtooth', .05); } }
  }
  tone(n, at, d, v, type, rise = .015) { const c = this.organ.c, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((n - 69) / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + rise); g.gain.exponentialRampToValueAtTime(.0004, at + rise + d); o.connect(g); g.connect(this.bus); o.start(at); o.stop(at + rise + d + .03); }
}

// a waltz of our own in D minor: sixteen bars, one note or rest for each beat
const SCORE = (() => {
  const N = { D: [62, 65, 69], G: [67, 70, 74], A: [57, 61, 64], F: [65, 69, 72], C: [60, 64, 67], B: [58, 62, 65] }, chords = 'D G A D F C G A D G C F B G A D'.split(' ').map(c => [N[c][0], ...N[c]]);
  const raw = '74 - 77 79 77 74 76 73 69 74 - 0 77 - 81 79 76 72 74 70 74 73 - 0 81 - 77 79 74 70 72 76 79 77 - 0 74 77 82 82 81 79 76 73 76 74 - 0'.split(' '); // a dash holds the note before it
  return { chords, tune: raw.map(x => +x || 0), long: raw.map((x, i) => { let k = 1; while (raw[i + k] === '-') k++; return k; }) };
})();

// ---------- the pictures on the screen of water, one under another ----------
function story(g, w, h) {
  const H = h / PICTURES; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
  const page = (i, f) => { g.save(); g.beginPath(); g.rect(0, i * H, w, H); g.clip(); g.translate(0, i * H); f(); g.restore(); }, line = (c, l) => { g.strokeStyle = c; g.lineWidth = l; };
  const waves = (y, c, l, a = 9) => { line(c, l); g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 34 + y) * a); g.stroke(); };
  page(0, () => { // the river, with fish
    for (let i = 0; i < 7; i++) waves(150 + i * 30, ['#2a6bff', '#19b5e8', '#5fe0ff'][i % 3], 5); const fish = (x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, 46 * s, 18 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 38 * s, y); g.lineTo(x - 72 * s, y - 22 * s); g.lineTo(x - 72 * s, y + 22 * s); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(x + 28 * s, y - 4 * s, 4 * s, 0, 7); g.fill(); };
    fish(400, 200, 1, '#ffb347'); fish(560, 255, .8, '#ff7f6a'); fish(650, 170, .9, '#ffd76a'); fish(300, 285, .7, '#ffd76a'); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(512, 78, 34, 0, 7); g.fill();
  });
  page(1, () => { // the mermaid of the city's arms, with sword and shield
    for (let i = 0; i < 3; i++) waves(285 + i * 22, '#2a8bff', 5); const x = 512, S = '#ffe9c9', B = '#33d6c0'; line(B, 40); g.beginPath(); g.moveTo(x, 196); g.bezierCurveTo(x + 14, 262, x + 92, 300, x + 122, 236); g.stroke(); line(B, 18); g.beginPath(); g.moveTo(x + 122, 238); g.quadraticCurveTo(x + 130, 206, x + 116, 190); g.stroke(); g.fillStyle = B; g.beginPath(); g.moveTo(x + 116, 196); g.quadraticCurveTo(x + 66, 160, x + 86, 142); g.quadraticCurveTo(x + 108, 156, x + 118, 172); g.quadraticCurveTo(x + 138, 142, x + 166, 144); g.quadraticCurveTo(x + 170, 176, x + 116, 196); g.fill();
    g.fillStyle = S; g.beginPath(); g.moveTo(x - 27, 112); g.quadraticCurveTo(x - 12, 160, x - 22, 206); g.lineTo(x + 22, 206); g.quadraticCurveTo(x + 12, 160, x + 27, 112); g.closePath(); g.fill(); g.beginPath(); g.arc(x, 78, 21, 0, 7); g.fill(); g.fillRect(x - 7, 92, 14, 22); line('#ffb347', 13); g.beginPath(); g.arc(x, 74, 24, 2.8, 6.6); g.stroke(); g.beginPath(); g.moveTo(x + 24, 78); g.quadraticCurveTo(x + 38, 120, x + 26, 150); g.stroke();
    line(S, 13); g.beginPath(); g.moveTo(x - 24, 118); g.lineTo(x - 66, 98); g.lineTo(x - 74, 58); g.stroke(); g.beginPath(); g.moveTo(x + 24, 118); g.lineTo(x + 62, 138); g.stroke(); line('#fff', 7); g.beginPath(); g.moveTo(x - 82, 62); g.lineTo(x + 34, 18); g.stroke(); line('#ffd76a', 7); g.beginPath(); g.moveTo(x - 74, 44); g.lineTo(x - 62, 72); g.stroke(); g.fillStyle = '#e8364a'; g.beginPath(); g.arc(x + 84, 142, 34, 0, 7); g.fill(); line('#ffd76a', 6); g.stroke();
  });
  page(2, () => { // the city along the river
    g.fillStyle = '#ffc25a'; const b = (x, y, W) => g.fillRect(x, y, W, 292 - y); for (const [x, y, W] of [[150, 236, 60], [216, 214, 46], [268, 240, 70], [660, 190, 44], [712, 150, 40], [760, 210, 60], [828, 232, 70]]) b(x, y, W); g.fillStyle = '#ff8f5a'; b(344, 218, 110); g.fillRect(388, 140, 24, 90); g.beginPath(); g.moveTo(384, 142); g.lineTo(400, 96); g.lineTo(416, 142); g.fill(); // the castle
    g.fillStyle = '#ffe9a8'; b(500, 214, 120); b(520, 176, 80); b(540, 96, 40); g.beginPath(); g.moveTo(542, 98); g.lineTo(560, 22); g.lineTo(578, 98); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(560, 116, 11, 0, 7); g.fill(); for (let y = 140; y < 280; y += 16) for (let x = 546; x < 576; x += 10) g.fillRect(x, y, 4, 8); // the Palace of Culture
    g.fillStyle = '#7fd4ff'; b(716, 150, 32); g.fillRect(729, 84, 5, 70); for (let i = 0; i < 2; i++) waves(306 + i * 20, '#2a8bff', 5, 6); for (const [x, y] of [[250, 90], [320, 60], [690, 60], [800, 100], [860, 150]]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  });
  page(3, () => { // the name, under fireworks
    for (const [x, y, r, c] of [[300, 110, 74, '#ff5a7a'], [512, 74, 62, '#ffd76a'], [724, 110, 74, '#5fe0ff']]) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; line(c, 5); g.beginPath(); g.moveTo(x + Math.cos(a) * r * .35, y + Math.sin(a) * r * .35); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); } g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 132px Barlow, sans-serif'; g.fillText('WARSZAWA', w / 2, 296);
  });
}
