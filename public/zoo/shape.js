// Animals are made of smooth tubes in one mesh. Every vertex knows which joint moves it, and the graphics card does the moving:
// a whole enclosure is one draw call, however many animals live there.
import * as THREE from '../lib/three.module.min.js';
import { lamplit } from '../light.js';

export const LEG = [1, 2, 3, 4], NECK = 5, TAIL = 6; // joints: front left, front right, hind left, hind right, neck with the head, tail
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color();
const spline = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
const of = (f, ...a) => typeof f === 'function' ? f(...a) : f;

export class Shape {
  constructor() { this.p = []; this.i = []; this.c = []; this.d = []; this.u = []; this.a = []; this.b = []; }
  // line: [x, y, z, half width, half height] from end to end. col: the colour, dark: the colour of its markings, mark: how strong they are (0 to 1),
  // each a value or a function of (t along the line, up from -1 to 1). joint(t): [joint, how much, pivot y, pivot z, knee, knee y, knee z]; for the head the last three say how it stays level
  tube(line, { col = '#888', dark = '#222', mark = 0, joint = [0, 0, 0, 0], n = 12, step = 4, side = [1, 0, 0] } = {}) {
    const at = i => line[Math.max(0, Math.min(line.length - 1, i))], L = [], first = this.p.length / 3; let run = 0;
    for (let i = 0; i < line.length - 1; i++) for (let j = 0; j < step; j++) L.push([0, 1, 2, 3, 4].map(q => { const v = spline(at(i - 1)[q], at(i)[q], at(i + 1)[q], at(i + 2)[q], j / step); return q > 2 ? Math.max(.002, v) : v; }));
    L.push(at(line.length - 1));
    L.forEach((p, k) => {
      const e = L[Math.max(0, k - 1)], f = L[Math.min(L.length - 1, k + 1)], T = V(f[0] - e[0], f[1] - e[1], f[2] - e[2]).normalize(), S = V(...side); S.addScaledVector(T, -S.dot(T)).normalize(); const B = V().crossVectors(T, S), t = k / (L.length - 1), J = of(joint, t);
      if (k) run += Math.hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1], p[2] - L[k - 1][2]);
      for (let j = 0; j < n; j++) {
        const g = j / n * Math.PI * 2, x = Math.cos(g) * p[3], y = Math.sin(g) * p[4], up = Math.sin(g);
        this.p.push(p[0] + S.x * x + B.x * y, p[1] + S.y * x + B.y * y, p[2] + S.z * x + B.z * y); C.set(of(col, t, up)); this.c.push(C.r, C.g, C.b); C.set(of(dark, t, up)); this.d.push(C.r, C.g, C.b);
        this.u.push(run, of(mark, t, up)); this.a.push(J[0], J[1], J[2], J[3]); this.b.push(J[4] || 0, J[5] || 0, J[6] || 0);
        if (k) { const q = first + (k - 1) * n, r = (j + 1) % n; this.i.push(q + j, q + r, q + n + j, q + r, q + n + r, q + n + j); }
      }
    });
    // round lids on both ends
    for (const [k, turn] of [[0, 1], [L.length - 1, 0]]) { const p = L[k], q = L[k ? k - 1 : 1], v = this.p.length / 3, ring = first + k * n, r = Math.min(p[3], p[4]) * .45, l = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) || 1, copy = (a, m) => a.push(...a.slice(ring * m, ring * m + m)); this.p.push(...[0, 1, 2].map(i => p[i] + (p[i] - q[i]) / l * r)); copy(this.c, 3); copy(this.d, 3); copy(this.u, 2); copy(this.a, 4); copy(this.b, 3); for (let j = 0; j < n; j++) { const a = ring + j, b = ring + (j + 1) % n; turn ? this.i.push(v, b, a) : this.i.push(v, a, b); } }
    return this;
  }
  ball(x, y, z, rx, ry, rz, o = {}) { return this.tube([-1, -.92, -.7, -.38, 0, .38, .7, .92, 1].map(k => { const r = Math.sqrt(Math.max(0, 1 - k * k)); return [x, y, z + k * rz, r * rx, r * ry]; }), { n: 10, step: 1, ...o }); }
  // the same on both sides of the body: f is called with 1 and -1
  pair(f) { f(1); f(-1); return this; }
  geometry() {
    const g = new THREE.BufferGeometry(); g.setIndex(this.i);
    for (const [n, a, q] of [['position', this.p, 3], ['color', this.c, 3], ['aD', this.d, 3], ['aU', this.u, 2], ['aA', this.a, 4], ['aB', this.b, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, q));
    g.computeVertexNormals(); return g;
  }
}

// aS, one for each animal: phase of the step, length of the step, how far the head is down, a number of its own
const POSE = `
attribute vec4 aA;attribute vec3 aB;attribute vec4 aS;uniform float time;
void spin(inout vec3 p,inout vec3 n,float y,float z,float a){float c=cos(a),s=sin(a);p.yz-=vec2(y,z);p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c)+vec2(y,z);n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);}
void pose(inout vec3 p,inout vec3 n){
  int k=int(aA.x+.5);
  if(k>0&&k<5){ float f=aS.x+(k==1?0.:k==2?3.1416:k==3?3.9:.76); spin(p,n,aB.y,aB.z,aB.x*aS.y*1.5*max(0.,cos(f))); spin(p,n,aA.z,aA.w,-aA.y*aS.y*sin(f)); }
  else if(k==5){ spin(p,n,aB.y,aB.z,-.5*aS.z*aB.x); spin(p,n,aA.z,aA.w,aA.y*(aS.z+.035*sin(time*.9+aS.w*9.)+.05*aS.y*sin(aS.x*2.))); }
  else if(k==6){ float a=aA.y*(.22*sin(time*1.6+aS.w*17.)+.1*sin(time*.7+aS.w*5.)),c=cos(a),s=sin(a); vec2 q=vec2(p.x,p.z-aA.w); p.xz=vec2(q.x*c+q.y*s,q.y*c-q.x*s+aA.w); n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s); }
}`;
const CELLS = `
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 o=vec3(x,y,z);vec3 w=mix(1.-f,f,o);a+=w.x*w.y*w.z*h3(i+o).x;}return a;}
vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 o=vec3(x,y,z),r=o+.5+.8*(h3(i+o)-.5)-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}`;
// markings: how much of the dark colour is at a point of the skin. vU: metres along the tube
const SKIN = {
  plain: 'float k=1.;',
  zebra: 'float s=sin(vU.x*46.+3.*n3(vP*5.)); float k=smoothstep(-.12,.12,s);',
  tiger: 'float s=sin(vU.x*34.+5.*n3(vP*4.)); float k=smoothstep(.35,.62,s+.5*(n3(vP*7.)-.5));',
  bongo: 'float s=sin(vU.x*24.+.6*n3(vP*3.)); float k=smoothstep(.86,.93,s);',
  giraffe: 'vec2 q=cells(vP*3.6); float k=smoothstep(.07,.12,q.y-q.x);',
  cheetah: 'vec2 q=cells(vP*17.); float k=1.-smoothstep(.27,.36,q.x);',
  jaguar: 'vec2 q=cells(vP*8.); float k=smoothstep(.22,.29,q.x+.12*n3(vP*30.))*(1.-smoothstep(.4,.47,q.x+.12*n3(vP*30.)));',
  boar: 'float k=smoothstep(.35,.65,n3(vP*vec3(30.,9.,30.)));',
};
export const clock = { value: 0 };
function posed(m, frag) {
  m.onBeforeCompile = s => {
    if (frag) lamplit(s); s.uniforms.time = clock; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${POSE}${frag ? 'attribute vec3 aD;attribute vec2 aU;varying vec3 vD;varying vec3 vP;varying vec2 vU;' : ''}`);
    if (!frag) { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position,nn=vec3(0.,1.,0.);pose(transformed,nn);'); return; }
    s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pp=position,objectNormal=normal;pose(pp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=pp;vD=aD;vP=position;vU=aU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vD;varying vec3 vP;varying vec2 vU;${CELLS}`).replace('#include <color_fragment>', `#include <color_fragment>\n{ ${SKIN[frag]} diffuseColor.rgb=mix(diffuseColor.rgb,vD,k*vU.y); diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,.72)*(.62+.3*n3(vP*vec3(26.,26.,9.))); diffuseColor.rgb*=1.-.42*smoothstep(.3,.65,diffuseColor.g); }`);
  };
  m.customProgramCacheKey = () => 'animal' + (frag || 'Shadow'); return m;
}
const mats = {}; let shadow;
export const skin = name => mats[name] ??= posed(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), name);
export const shade = () => shadow ??= posed(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
