// Soft shade where things meet: in corners, under ledges, balconies and tables, around feet. The picture is drawn beside the screen together
// with its depths; from these every dot learns how much stands close around it. At half the size, smoothed, then laid over the picture.
import { WET } from './light.js';
import * as THREE from './lib/three.module.min.js';

const REACH = 2.2, DOTS = 12; // how far away, in metres, things still darken a spot, and how many places around it are asked
const VERT = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEPTH = 'uniform highp sampler2D depth;uniform vec4 lens;float far(vec2 q){float d=texture2D(depth,q).x;return lens.z*lens.w/(lens.w-d*(lens.w-lens.z));}'; // lens: half the width and height of the view at 1 m, near and far end

export class Contact {
  constructor(renderer) {
    this.r = renderer; const T = THREE, U = this.u = { depth: { value: null }, lens: { value: new T.Vector4() }, shade: { value: null }, pic: { value: null }, up: { value: new T.Vector3() }, wet: WET, t: { value: 0 } };
    const m = frag => new T.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false });
    this.look = m(`varying vec2 v;uniform vec2 dot_;${DEPTH}
      vec3 at(vec2 q){vec2 n=vec2(textureSize(depth,0));q=(floor(q*n)+.5)/n;float z=far(q);return vec3((q*2.-1.)*lens.xy*z,-z);}
      void main(){ vec3 p=at(v); float z=-p.z; if(z>140.){gl_FragColor=vec4(1.,z/200.,0.,1.);return;}
        vec3 a=at(v+vec2(dot_.x,0.))-p,b=p-at(v-vec2(dot_.x,0.)),c=at(v+vec2(0.,dot_.y))-p,d=p-at(v-vec2(0.,dot_.y)); vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float R=${REACH.toFixed(1)}, wide=min(R/(2.*lens.x*z),.16), sum=0.; vec2 g=mod(gl_FragCoord.xy,4.); float turn=(floor(g.x)*4.+floor(g.y))*2.7489, start=fract((floor(g.y)*4.+floor(g.x))*.618+.03);
        for(int i=0;i<${DOTS};i++){ float k=(float(i)+start)/${DOTS}.; float an=float(i)*2.39996+turn; vec2 q=v+vec2(cos(an),sin(an)*lens.x/lens.y)*wide*(k*k*.92+.012); if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) continue;
          vec3 w=at(q)-p; float l=length(w); sum+=max(0.,dot(w,n)/(l+1e-4)-.06-.0012*z)*max(0.,1.-l/R*l/R); }
        gl_FragColor=vec4(mix(clamp(1.-sum*2.9/${DOTS}.,0.,1.),1.,smoothstep(70.,140.,z)),z/200.,0.,1.); }`);
    this.soft = m(`varying vec2 v;uniform sampler2D shade;uniform vec2 dot_;
      void main(){ vec2 c=texture2D(shade,v).xy; float s=0.,w=0.; for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){ vec2 t=texture2D(shade,v+vec2(x,y)*dot_).xy; float k=max(1e-3,1.-abs(t.y-c.y)/(c.y*.06+.0008)); s+=t.x*k; w+=k; } gl_FragColor=vec4(s/w,c.y,0.,1.); }`);
    this.lay = m(`varying vec2 v;uniform sampler2D shade,pic;uniform vec2 dot_;uniform vec3 up;uniform float wet,t;${DEPTH}
      vec3 at(vec2 q){float z=far(q);return vec3((q*2.-1.)*lens.xy*z,-z);}
      void main(){ vec4 c0=texture2D(pic,v); vec3 c=c0.rgb; float z=min(far(v),200.)/200., s=0.,w=0.; vec2 q=v/dot_-.5, f=fract(q), i=(floor(q)+.5)*dot_;
        for(int y=0;y<2;y++)for(int x=0;x<2;x++){ vec2 t=texture2D(shade,i+vec2(x,y)*dot_).xy; float k=(x==0?1.-f.x:f.x)*(y==0?1.-f.y:f.y)*max(.002,1.-abs(t.y-z)/(z*.08+.001))+1e-5; s+=t.x*k; w+=k; }
        s/=w; float l=dot(c,vec3(.3,.59,.11)); gl_FragColor=vec4(c*mix(vec3(1.),vec3(s)+(1.-s)*vec3(.05,.02,0.),mix(1.,.6,smoothstep(.45,.95,l))),1.);
        float m=1.-c0.a; if(wet>.01&&m>.03){ // wet ground mirrors what stands behind it: the look is followed through the picture until it meets something
          vec3 p=at(v), e=normalize(p), n=normalize(up+.006*vec3(sin(p.x*11.+t*2.1),0.,sin(p.z*7.+t*1.7))), r=reflect(e,n), o=p+up*.02; float F=.05+.95*pow(1.-max(0.,-dot(e,n)),3.2), s=.12-p.z*.012, was=0., go=0.; vec2 h=vec2(-1.);
          for(int i=0;i<34;i++){ was=go; go+=s; s*=1.17; vec3 k=o+r*go; if(k.z>-.2) break; vec2 q1=k.xy/-k.z/lens.xy*.5+.5; if(q1.x<0.||q1.y<0.||q1.x>1.||q1.y>1.) break; float d1=-k.z-far(q1); if(d1>0.&&d1<s*1.6+.3){ float a=was,b=go; for(int j=0;j<5;j++){ float g=(a+b)*.5; k=o+r*g; q1=k.xy/-k.z/lens.xy*.5+.5; if(-k.z>far(q1)) b=g; else a=g; } h=q1; break; } }
          if(h.x>=0.){ float soft=(1.-m)*.035+.0012; vec3 b=vec3(0.); for(int i=-2;i<=2;i++) b+=texture2D(pic,h+vec2(0.,float(i)*soft)).rgb; b*=.2; vec2 e2=min(h,1.-h); F*=smoothstep(0.,.06,min(e2.x,e2.y))*min(1.,m*1.15); gl_FragColor.rgb=mix(gl_FragColor.rgb,b,F); } } }`);
    for (const o of [this.look, this.soft, this.lay]) { o.uniforms = { ...U, dot_: { value: new T.Vector2() } }; }
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.s = new T.Scene(); this.s.add(this.quad); this.size = new T.Vector2();
  }
  fit() {
    const T = THREE, { x: w, y: h } = this.r.getDrawingBufferSize(this.size); if (this.full?.width === w && this.full.height === h) return; this.dispose();
    const full = this.full = new T.WebGLRenderTarget(w, h, { samples: 4, depthTexture: new T.DepthTexture(w, h, T.UnsignedIntType) }); full.isXRRenderTarget = true; full.texture.colorSpace = T.SRGBColorSpace; full.texture.internalFormat = 'RGBA8'; // so that three.js writes finished colours here, just as on the screen
    const W = Math.ceil(w / 2), H = Math.ceil(h / 2), small = () => new T.WebGLRenderTarget(W, H, { depthBuffer: false, type: T.HalfFloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.a = small(); this.b = small();
    this.u.depth.value = full.depthTexture; this.u.pic.value = full.texture; for (const o of [this.look, this.soft, this.lay]) o.uniforms.dot_.value.set(1 / W, 1 / H);
  }
  dispose() { this.full?.depthTexture.dispose(); for (const k of ['full', 'a', 'b']) { this[k]?.dispose(); this[k] = null; } }
  pass(m, to) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.s, this.cam); }
  render(scene, cam) {
    this.fit(); const r = this.r, t = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; this.u.lens.value.set(t * cam.aspect, t, cam.near, cam.far); this.u.up.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); this.u.t.value = performance.now() / 1000 % 600;
    r.setRenderTarget(this.full); r.render(scene, cam); const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.u.shade.value = null; this.pass(this.look, this.a); this.u.shade.value = this.a.texture; this.pass(this.soft, this.b); this.u.shade.value = this.b.texture; this.pass(this.lay, null); r.shadowMap.autoUpdate = auto;
  }
}
