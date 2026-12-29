// Enjin tinta 3D: rangka bersendi, otot, garis dakwat, bayang berarsir, kapur. Kod asal Edugame Labs.
import * as T from '../_kit/three.module.js';
export { T };
const $ = q => document.querySelector(q), V3 = T.Vector3, jepit = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lembut = x => x * x * (3 - 2 * x);
export { jepit, lembut };
const MERAH = '#a8281c';

/* ---------- shader ---------- */
const GELOMBANG = `
float jalur(float x,float g){float d=abs(fract(x)-.5)*2.;float w=fwidth(x)*2.;return smoothstep(1.-g-w,1.-g+w,d);}
float arsir(float s,float gelap){float n=log2(uSkala/uJarak);float k=exp2(floor(n)),b=fract(n);
 float a=jalur(s*k,gelap*.62);float c=jalur(s*k+.5,gelap*.62*smoothstep(.2,1.,b));return max(a,c);}`;
const VERT = `
uniform mat4 uM[17];uniform highp sampler2D uP;uniform vec3 uLo,uHi,uBL,uBP,uBN;uniform float uBayang;
in vec4 aQ;in vec3 aN;in vec4 aS;in vec4 aE;
out vec3 vN,vR;out vec4 vE,vK;flat out float vM,vI;out float vZ;
vec3 pusing(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){int i=int(aQ.w*65535.+.5);vec4 a=texelFetch(uP,ivec2(i,0),0),b=texelFetch(uP,ivec2(i,1),0),q=texelFetch(uP,ivec2(i,2),0),k=texelFetch(uP,ivec2(i,3),0);
 vec3 r=mix(uLo,uHi,aQ.xyz);vR=r;vec3 n=normalize(aN);vec3 p=r;
 if(aS.w>2.5){vec3 O=texelFetch(uP,ivec2(i,4),0).xyz,D=texelFetch(uP,ivec2(i,5),0).xyz;float t=dot(p-O,D)/dot(D,D);p+=(p-O-D*t)*k.w*smoothstep(.05,.45,t)*smoothstep(.95,.55,t);}
 mat4 m=uM[int(aS.x+.5)]*(1.-aS.z/255.)+uM[int(aS.y+.5)]*(aS.z/255.);
 vec3 w=(m*vec4(p,1.)).xyz;vec3 wn=mat3(m)*n;
 float s=b.w;if(s<1.){float e=s*s*(3.-2.*s);vec3 h=pusing(q,p-a.xyz)+b.xyz;h.y+=sin(e*3.1416)*.25;w=mix(h,w,e);wn=mix(pusing(q,n),wn,e);}
 if(uBayang>.5)w+=uBL*dot(uBP-w,uBN)/dot(uBL,uBN);
 vec4 v=viewMatrix*vec4(w,1.);vZ=-v.z;vN=mat3(viewMatrix)*wn;vE=aE;vK=k;vM=aS.w;vI=float(i);
 gl_Position=projectionMatrix*v;if(a.w<.5)gl_Position=vec4(2.,2.,2.,0.);}`;
const CAHAYA = `uniform float uSkala,uJarak;uniform vec3 uKertas;` + GELOMBANG + `
vec3 tinta(vec3 dasar,vec3 n,float ao,float s,float s2){float l=dot(n,normalize(vec3(-.5,.62,.62)));float t=jepitf(.5+.5*l);t=t*t*mix(.35,1.,ao)+.04;
 float g=jepitf(1.05-t*1.32);vec3 bayang=dasar*mix(vec3(.45,.36,.31),vec3(1.),smoothstep(.0,.75,t));
 float h=arsir(s,g);float h2=arsir(s2,jepitf(g*1.7-.95));vec3 c=mix(bayang,vec3(.13,.09,.08),h*.72*smoothstep(.02,.3,g));c=mix(c,vec3(.13,.09,.08),h2*.55);
 return c+dasar*.08*smoothstep(.75,1.,t);}`;
const FRAG = `uniform highp float uBayang,uPilih;in vec3 vN,vR;in vec4 vE,vK;flat in float vM,vI;in float vZ;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform float uRawan;
float jepitf(float x){return clamp(x,0.,1.);}` + CAHAYA + `
void main(){bool otot=vM>2.5;if(otot&&vE.y>vK.z)discard;
 if(uPilih>.5){float i=vI+1.;o0=vec4(mod(i,256.)/255.,floor(i/256.)/255.,0.,1.);return;}
 if(uBayang>.5){o0=vec4(vK.x<.3&&!otot?.6:1.,0.,0.,1.);return;}
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 d=vec3(.98,.945,.86);float s=dot(vR,vec3(.28,1.,.36)),s2=dot(vR,vec3(.9,.5,-.4));
 if(vM>.5&&vM<1.5)d=vec3(.70,.79,.86);if(vM>1.5&&vM<2.5)d=vec3(1.,.98,.92);
 if(otot){float u=vE.z;float f=.5+.5*sin(u*95.+sin(vE.y*9.)*1.2);float te=vM>3.5?1.:max(smoothstep(.13,.02,vE.y),smoothstep(.87,.98,vE.y));d=mix(vec3(.80,.21,.15)*(.88+.16*f),vec3(.95,.86,.75),te*.85);s=u*.22+vR.x*.1;s2=vR.y;}
 vec3 c=tinta(d,n,vE.x,s,s2);
 if(vK.y>0.)c=mix(c,c*vec3(1.,.42,.33)+vec3(.12,0.,0.),vK.y);else c=mix(c,c*vec3(.5,.68,1.)+vec3(0.,.02,.1),-vK.y);
 float ink=jepitf(vK.x);c=mix(uKertas*(.93-.25*(1.-n.z)*(1.-n.z)),c,.16+.84*ink);
 o0=vec4(c,1.);o1=vec4(n.xy,vZ,.35+.65*ink);}`;
const VBENDA = `uniform vec3 uBL,uBP,uBN;uniform float uBayang;out vec3 vN,vR;out float vZ;void main(){vR=position;vec4 w=modelMatrix*vec4(position,1.);
 if(uBayang>.5)w.xyz+=uBL*dot(uBP-w.xyz,uBN)/dot(uBL,uBN);vec4 v=viewMatrix*w;vZ=-v.z;vN=mat3(viewMatrix)*mat3(modelMatrix)*normal;gl_Position=projectionMatrix*v;}`;
const FBENDA = `uniform float uBayang,uPilih,uPudar,uTembus;uniform vec3 uWarna,uArah;in vec3 vN,vR;in float vZ;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;
float jepitf(float x){return clamp(x,0.,1.);}` + CAHAYA + `
void main(){if(uTembus>.5){vec2 g=gl_FragCoord.xy;float w=mod(g.x+g.y,uJarak*2.6);if(w>uJarak*.55*uPudar||uBayang>.5)discard;o0=vec4(uWarna,1.);o1=vec4(0.,0.,vZ,0.);return;}
 if(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>uPudar)discard;if(uBayang>.5){o0=vec4(1.);return;}
 vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=tinta(uWarna,n,1.,dot(vR,uArah),dot(vR,uArah.zxy+vec3(.3,0.,.1)));o0=vec4(c,1.);o1=vec4(n.xy,vZ,1.);}`;
const FAKHIR = `precision highp float;uniform sampler2D uA,uB,uC,uD;uniform vec2 uPx;uniform vec3 uKertas;uniform float uLebar,uJarak,uDekat;in vec2 vUv;out vec4 o;
void main(){vec2 p=uPx*uLebar;vec4 c=texture(uA,vUv),m=texture(uB,vUv);
 vec4 l=texture(uB,vUv-vec2(p.x,0.)),r=texture(uB,vUv+vec2(p.x,0.)),t=texture(uB,vUv+vec2(0.,p.y)),b=texture(uB,vUv-vec2(0.,p.y));
 float kd=1./uDekat;float ed=abs(l.z+r.z-2.*m.z)+abs(t.z+b.z-2.*m.z);ed=smoothstep(.0028,.008,ed*kd);
 float en=length(l.xy-r.xy)+length(t.xy-b.xy);en=smoothstep(.75,1.9,en)*.75;float ink=max(max(l.w,r.w),max(max(t.w,b.w),m.w));float e=max(ed,en)*ink;
 float g=texture(uD,vUv).r;vec3 k=uKertas*(.86+.28*g);vec2 q=vUv-.5;k*=1.-dot(q,q)*.22;
 float s=0.;for(int i=0;i<9;i++){vec2 a=vec2(float(i%3)-1.,float(i/3)-1.)*uPx*uLebar*2.6;s+=texture(uC,vUv+a).r;}s=smoothstep(.12,.88,s/9.);
 vec2 f=gl_FragCoord.xy;float h=abs(fract((f.x-f.y)/(uJarak*1.25))-.5)*2.;h=smoothstep(.28,.62,h);k=mix(k,k*mix(vec3(.74,.70,.70),vec3(.44,.40,.42),h),s*.86);
 vec3 z=k*(1.-c.a)+c.rgb*(.93+.14*g);z=mix(z,vec3(.10,.07,.06),e*.84);o=vec4(z,1.);}`;
const FKERTAS = `precision highp float;uniform vec2 uR;in vec2 vUv;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=gl_FragCoord.xy/uR.x;float a=n(p*vec2(.012,.55))*.2+n(p*vec2(.6,.014)+9.)*.13+n(p*vec2(.03,1.2)+3.)*.1+n(p*.9)*.1+n(p*.004)*.3+n(p*.017)*.1;o=vec4(vec3(a*.95),1.);}`;

export async function buat(kemajuan) {
  const kanvas = $('#c'), atas = $('#kapur'), g = atas.getContext('2d'), tag = $('#tanda');
  const R = new T.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance' });
  R.outputColorSpace = T.LinearSRGBColorSpace; R.autoClear = false;
  const pw = new URL('model/', import.meta.url);
  const J = await (await fetch(pw + 'rangka.json')).json(); kemajuan(.12);
  const jawab = await fetch(pw + 'rangka.bin.gz'), jum = +jawab.headers.get('content-length') || 2.4e6, ketul = []; let dapat = 0;
  for (const b = jawab.body.getReader(); ;) { const { done, value } = await b.read(); if (done) break; ketul.push(value); dapat += value.length; kemajuan(.12 + .78 * jepit(dapat / jum)); }
  let blob = new Blob(ketul); const kepala = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  const buf = kepala[0] === 31 && kepala[1] === 139 ? await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : await blob.arrayBuffer();
  const n = J.nv, geo = new T.BufferGeometry();
  geo.setAttribute('aQ', new T.BufferAttribute(new Uint16Array(buf, 0, n * 4), 4, true));
  geo.setAttribute('aN', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new Int8Array(buf, n * 8, n * 4), 4), 3, 0, true));
  geo.setAttribute('aS', new T.BufferAttribute(new Uint8Array(buf, n * 12, n * 4), 4, false));
  geo.setAttribute('aE', new T.BufferAttribute(new Uint8Array(buf, n * 16, n * 4), 4, true));
  geo.setIndex(new T.BufferAttribute(new Uint32Array(buf, n * 20, J.nt * 3), 1));

  /* ---- keadaan setiap bahagian (tekstur) ---- */
  const N = J.bahagian.length, LB = 512, pd = new Float32Array(LB * 6 * 4), pt = new T.DataTexture(pd, LB, 6, T.RGBAFormat, T.FloatType); pt.needsUpdate = true;
  const S = (i, r, c) => (r * LB + i) * 4 + c, bahagian = J.bahagian, tulang = [], ototBhg = {}, kumpulan = {};
  let benih = 7; const rawak = () => (benih = (benih * 16807) % 2147483647) / 2147483647;
  bahagian.forEach((p, i) => {
    pd.set([...p.c, 1], S(i, 0, 0)); (kumpulan[p.g] ||= []).push(i);
    if (p.m < 3) {
      tulang.push(i); const a = rawak() * 6.283, r = Math.sqrt(rawak()) * .42, besar = p.v > 900 && p.g !== 'tengkorak'; const kepala = p.g === 'tengkorak' || p.g === 'mandibel';
      pd.set([kepala ? .3 + (p.c[0]) : Math.cos(a) * r, kepala ? -.02 + p.c[1] - 1.49 + .1 : .0 + rawak() * .13 * (1.2 - r), kepala ? .25 + p.c[2] : Math.sin(a) * r * .7, 1], S(i, 1, 0));
      const q = new T.Quaternion().setFromEuler(kepala ? new T.Euler(0, 0, 0) : new T.Euler(besar ? 1.45 + rawak() * .2 : rawak() * 6, rawak() * 6, besar ? 1.5 : rawak() * 6)); pd.set(q.toArray(), S(i, 2, 0)); pd.set([1, 0, 1, 0], S(i, 3, 0));
    } else { pd.set([0, 0, 0, 1], S(i, 1, 0)); pd.set([0, 0, 0, 1], S(i, 2, 0)); pd.set([1, 0, 0, 0], S(i, 3, 0)); pd.set([...p.O, 0], S(i, 4, 0)); pd.set([...p.D, 0], S(i, 5, 0)); (ototBhg[p.g + '.' + p.S] ||= []).push(i); pd[S(i, 0, 3)] = 0; }
  });

  /* ---- pemandangan ---- */
  const am = { uSkala: { value: 1000 }, uJarak: { value: 5 }, uKertas: { value: new T.Color() }, uBayang: { value: 0 }, uPilih: { value: 0 }, uBL: { value: new V3() }, uBP: { value: new V3() }, uBN: { value: new V3() } };
  const M = Array.from({ length: 17 }, () => new T.Matrix4());
  const bahanR = new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, uniforms: { ...am, uM: { value: M }, uP: { value: pt }, uLo: { value: new V3(...J.lo) }, uHi: { value: new V3(...J.hi) }, uRawan: { value: 1 } } });
  const dunia = new T.Scene(), rangka = new T.Mesh(geo, bahanR); rangka.frustumCulled = false; dunia.add(rangka);
  const prop = new T.Group(); dunia.add(prop);
  const kam = new T.PerspectiveCamera(18, 1, .05, 60);
  const bahan = (warna, o = {}) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VBENDA, fragmentShader: o.frag ? o.frag(CAHAYA) : FBENDA, side: T.DoubleSide, uniforms: { ...am, uWarna: { value: new T.Color(warna).convertLinearToSRGB() }, uArah: { value: new V3(...(o.arah || [.25, 1, .3])) }, uPudar: { value: o.pudar ?? 1 }, uTembus: { value: o.tembus ? 1 : 0 }, ...(o.tambah || {}) } });
  const benda = (geom, warna, o) => { const m = new T.Mesh(geom, bahan(warna, o)); m.frustumCulled = false; (o?.induk || prop).add(m); return m; };

  /* ---- sasaran ---- */
  const skrin = (frag, u) => { const s = new T.Scene(), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag, uniforms: u, depthTest: false, depthWrite: false })); m.frustumCulled = false; s.add(m); return s; }, ok = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let A, B, K, P, W = 0, H = 0, dpr = 1, turun = 1;
  const akhirU = { uA: { value: null }, uB: { value: null }, uC: { value: null }, uD: { value: null }, uPx: { value: new T.Vector2() }, uKertas: am.uKertas, uLebar: { value: 1 }, uJarak: am.uJarak, uDekat: { value: 1 } }, sAkhir = skrin(FAKHIR, akhirU), kertasU = { uR: { value: new T.Vector2() } }, sKertas = skrin(FKERTAS, kertasU);
  function saiz() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2) * turun; R.setPixelRatio(dpr); R.setSize(W, H, false);
    const w = Math.round(W * dpr), h = Math.round(H * dpr); [A, B, K, P].forEach(t => t?.dispose());
    A = new T.WebGLRenderTarget(w, h, { count: 2, samples: 4, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false });
    A.textures[1].type = T.HalfFloatType; A.textures[1].minFilter = A.textures[1].magFilter = T.NearestFilter;
    B = new T.WebGLRenderTarget(w >> 1, h >> 1, { count: 2 }); K = new T.WebGLRenderTarget(w, h, { depthBuffer: false }); P = new T.WebGLRenderTarget(W >> 1, H >> 1, { count: 2, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    kertasU.uR.value.set(dpr, 0); R.setRenderTarget(K); R.render(sKertas, ok); akhirU.uA.value = A.textures[0]; akhirU.uB.value = A.textures[1]; akhirU.uC.value = B.textures[0]; akhirU.uD.value = K.texture; akhirU.uPx.value.set(1 / w, 1 / h); akhirU.uLebar.value = Math.max(1, dpr * .85); am.uJarak.value = 4.4 * dpr;
    atas.width = W * Math.min(devicePixelRatio || 1, 2); atas.height = H * Math.min(devicePixelRatio || 1, 2); atasS = atas.width / W; kotor();
  }
  let atasS = 1, perlu = 3; const kotor = () => { perlu = 3; };

  /* ---- kamera ---- */
  const lihat = { x: 0, y: .8, z: 0, h: 1.75, w: .8, p: 0, t: 0 }, bebas = { p: 0, t: 0, z: 1 };
  const ruang = () => W < 760 ? { x: 10, y: Math.max(150, ($('#kata').getBoundingClientRect().bottom || 0) + 8), w: W - 20, h: 0 } : { x: Math.min(470, W * .38), y: 24, w: 0, h: 0 };
  let ppm = 500;
  function kamera() {
    const r = ruang(), bw = W < 760 ? 158 : 40; r.w ||= W - r.x - 40; r.h = Math.max(160, H - r.y - bw);
    ppm = Math.min(r.h / lihat.h, r.w / lihat.w) * bebas.z; const D = H / ppm / (2 * Math.tan(Math.PI * 9 / 180)), py = lihat.p + bebas.p, pt_ = jepit(lihat.t + bebas.t, -1.35, 1.35);
    kam.aspect = W / H; kam.near = D * .2; kam.far = D * 3; kam.position.set(lihat.x + Math.sin(py) * Math.cos(pt_) * D, lihat.y + Math.sin(pt_) * D, lihat.z + Math.cos(py) * Math.cos(pt_) * D); kam.lookAt(lihat.x, lihat.y, lihat.z);
    kam.setViewOffset(W, H, W / 2 - (r.x + r.w / 2), H / 2 - (r.y + r.h / 2), W, H); kam.updateMatrixWorld();
    am.uSkala.value = ppm * dpr; akhirU.uDekat.value = lihat.h / bebas.z;
    const f = new V3(0, 0, 1).applyQuaternion(kam.quaternion); am.uBN.value.copy(f); const jl = lihat.h * .2; am.uBP.value.set(lihat.x, lihat.y, lihat.z).addScaledVector(f, -jl); am.uBL.value.set(.72, -.38, -1).applyQuaternion(kam.quaternion).normalize();
  }
  const ts = new V3(), kePx = p => { ts.set(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]).project(kam); return [(ts.x * .5 + .5) * W, (.5 - ts.y * .5) * H]; };

  /* ---- sendi dan pose ---- */
  const sd = Object.fromEntries(Object.entries(J.sendi).map(([k, v]) => [k, new V3(...v)])), px = Object.fromEntries(Object.entries(J.paksi).map(([k, v]) => [k, new V3(...v)]));
  const pose = {}, X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), Q = (...a) => { const q = new T.Quaternion(), r = new T.Quaternion(); for (let i = 0; i < a.length; i += 2) if (a[i + 1]) q.multiply(r.setFromAxisAngle(a[i], a[i + 1])); return q; };
  const m1 = new T.Matrix4(), sekeliling = (o, ibu, c, q, geser) => { o.makeRotationFromQuaternion(q); const v = c.clone().applyQuaternion(q); o.setPosition(c.x - v.x + (geser?.x || 0), c.y - v.y + (geser?.y || 0), c.z - v.z + (geser?.z || 0)); if (ibu) o.premultiply(ibu); return o; };
  const PUSAT = new V3(0, .92, 0), TAPAK = [['R', -.075, -.066, -.06], ['R', -.085, -.066, .15], ['L', .075, -.066, -.06], ['L', .085, -.066, .15]];
  function fk(s, M) {
    const v = k => s[k] || 0; const akar = Q(Y, v('ry'), Z, v('rz'), X, v('rx'));
    const kira = () => {
      sekeliling(M[0], null, PUSAT, akar, { x: v('px'), y: v('py') + angkat, z: v('pz') });
      sekeliling(M[1], M[0], sd.pinggang, Q(Y, v('ty'), Z, v('tz'), X, v('tf'))); sekeliling(M[2], M[1], sd.leher, Q(Y, v('ny'), Z, v('nz'), X, v('nf')));
      for (const [k, a, sc, hu, fo, ta, th, sh, ka] of [['R', -1, 15, 3, 4, 5, 9, 10, 11], ['L', 1, 16, 6, 7, 8, 12, 13, 14]]) {
        const naik = jepit((Math.max(v('ba' + k), Math.abs(v('bf' + k))) - .45) * .3, 0, .62);
        sekeliling(M[sc], M[1], sd['selangka.' + k], Q(Z, a * naik)); sekeliling(M[hu], M[sc], sd['bahu.' + k], Q(Y, -a * v('bh' + k), X, -v('bf' + k), Z, a * (v('ba' + k) - (v('ba' + k) > .45 ? naik : 0)), Y, a * v('br' + k)));
        sekeliling(M[fo], M[hu], sd['siku.' + k], Q(px['siku.' + k], -v('sk' + k))); const lg = sd['tangan.' + k].clone().sub(sd['siku.' + k]).normalize(); sekeliling(M[ta], M[fo], sd['tangan.' + k], Q(X, -v('wf' + k), lg, a * v('pr' + k)));
        sekeliling(M[th], M[0], sd['pinggul.' + k], Q(X, -v('hf' + k), Z, a * v('ha' + k), Y, a * v('hr' + k))); sekeliling(M[sh], M[th], sd['lutut.' + k], Q(X, v('lk' + k)), { x: 0, y: -v('buka' + k), z: 0 }); sekeliling(M[ka], M[sh], sd['buku.' + k], Q(X, -v('kk' + k)));
      }
    }; let angkat = 0; kira();
    if (s.lantai) { let y = 9; for (const [k, a, b, c] of TAPAK) y = Math.min(y, new V3(a, b, c).applyMatrix4(M[k === 'R' ? 11 : 14]).y); angkat = -.07 - y + (s.lompat || 0); kira(); }
    return M;
  }
  const titik = (a, Ms = M) => { if (a.isVector3) return a; if (typeof a === 'function') return a(); const p = new V3(...a.p); if (!a.s) return p; const [i, j, w] = a.s, u = p.clone().applyMatrix4(Ms[i]); return w ? u.lerp(p.applyMatrix4(Ms[j]), w) : u; };

  /* ---- gerakan ---- */
  let token = 0; const anim = new Set(); class Batal extends Error { }
  const gerak = (ms, f, e = lembut) => new Promise((ya, tidak) => { const t0 = performance.now(), k = token, a = t => { if (k !== token) { anim.delete(a); tidak(new Batal()); return; } const x = jepit((t - t0) / (E.cepat ? 1 : ms)); f(e(x), x); kotor(); if (x >= 1) { anim.delete(a); ya(); } }; anim.add(a); });
  const tunggu = ms => gerak(ms, () => { });
  const kePose = (t, ms = 900, e) => { const d = { ...pose }, k = new Set([...Object.keys(d), ...Object.keys(t)]); return gerak(ms, x => { for (const i of k) if (typeof (t[i] ?? 0) === 'number') pose[i] = (d[i] || 0) + ((t[i] || 0) - (d[i] || 0)) * x; }, e); };
  const keLihat = (t, ms = 1100) => { const d = { ...lihat }, b = { ...bebas }, tj = { w: (t.h || lihat.h) * .5, p: 0, t: 0, ...t }; return gerak(ms, x => { for (const i in tj) lihat[i] = d[i] + (tj[i] - d[i]) * x; bebas.p = b.p * (1 - x); bebas.t = b.t * (1 - x); bebas.z = b.z + (1 - b.z) * x; }); };
  const set = (senarai, baris, c, v) => { for (const i of senarai) pd[S(i, baris, c)] = v; pt.needsUpdate = true; kotor(); };
  const kerjaBhg = (senarai, r, c, ke, ms = 600) => { const a = senarai.map(i => pd[S(i, r, c)]); return gerak(ms, x => { senarai.forEach((i, j) => pd[S(i, r, c)] = a[j] + (ke - a[j]) * x); pt.needsUpdate = true; }); };
  const kum = (...k) => k.flatMap(g => kumpulan[g] || []), O = k => ototBhg[k] || [...(ototBhg[k + '.R'] || []), ...(ototBhg[k + '.L'] || [])];
  const otot = {
    tumbuh: (k, ms = 900) => { set(O(k), 0, 3, 1); set(O(k), 3, 2, 0); return kerjaBhg(O(k), 3, 2, 1.01, ms); }, tunjuk: (...k) => k.forEach(q => { set(O(q), 0, 3, 1); set(O(q), 3, 2, 1.01); }), sorok: (...k) => k.forEach(q => set(O(q), 0, 3, 0)),
    kembang: (k, v, ms = 500) => kerjaBhg(O(k), 3, 3, v, ms), kini: (k, v) => set(O(k), 3, 3, v), warna: (k, v, ms = 400) => ms ? kerjaBhg(O(k), 3, 1, v, ms) : set(O(k), 3, 1, v), dakwat: (k, v, ms = 400) => ms ? kerjaBhg(O(k), 3, 0, v, ms) : set(O(k), 3, 0, v)
  };
  const tul = { dakwat: (l, v, ms = 500) => ms ? kerjaBhg(l, 3, 0, v, ms) : set(l, 3, 0, v), warna: (l, v, ms = 400) => ms ? kerjaBhg(l, 3, 1, v, ms) : set(l, 3, 1, v), nampak: (l, v) => set(l, 0, 3, v ? 1 : 0), susun: (l, v) => set(l, 1, 3, v), semua: tulang };
  // bahagian yang berada pada segmen tertentu (untuk fokus)
  const segmen = (...s) => tulang.filter(i => s.includes(bahagian[i].s[0]) || (bahagian[i].s[2] > .4 && s.includes(bahagian[i].s[1])));

  /* ---- label ---- */
  let label = [];
  const tanda = (teks, a, dx = 60, dy = -30, o = {}) => { const e = document.createElement('div'); e.className = 'tn' + (o.kelas ? ' ' + o.kelas : ''); e.innerHTML = teks; tag.append(e); const l = { e, a, dx, dy, o }; label.push(l); requestAnimationFrame(() => e.classList.add('on')); kotor(); return l; };
  const buangTanda = l => { if (l) { l.e.remove(); label = label.filter(x => x !== l); } else { label.forEach(x => x.e.remove()); label = []; } kotor(); };

  /* ---- kapur ---- */
  let coretan = [], pandu = null, lukisLain = null;
  const habuk = (c, x, y, r, a) => { g.globalAlpha = a; g.fillStyle = c; for (let i = 0; i < 5; i++) { const t = Math.random() * 6.28, d = Math.random() * r; g.fillRect(x + Math.cos(t) * d, y + Math.sin(t) * d, 1.1, 1.1); } };
  function garisKapur(s) {
    const p = s.p; if (p.length < 2) return; g.lineCap = g.lineJoin = 'round'; benih = 11 + (s.b || 0);
    for (const [w, a] of [[5.4, .32], [3.4, .75], [1.6, .55]]) { g.globalAlpha = a * (s.a ?? 1); g.strokeStyle = s.w || MERAH; g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let k = 0; k < L * .9; k++) { const t = rawak(); g.globalAlpha = .35 * rawak(); g.fillRect(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t + (rawak() - .5) * 6, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t + (rawak() - .5) * 6, 1.3, 1.3); } } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }
  const cincin = (x, y, r = 9, isi) => { g.globalAlpha = 1; g.lineWidth = 2.4; g.strokeStyle = MERAH; g.fillStyle = isi || 'rgba(255,250,240,.6)'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = MERAH; g.beginPath(); g.arc(x, y, 2, 0, 6.3); g.fill(); };
  const titik2 = (p, jarak = 9, r = 1.9, c = MERAH) => { g.globalAlpha = 1; g.fillStyle = c; let sisa = 0; for (let i = 1; i < p.length; i++) { const [a, b] = [p[i - 1], p[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = jarak - sisa; for (; d <= L; d += jarak) { g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L, r, 0, 6.3); g.fill(); } sisa = (sisa + L) % jarak; } };
  function lukisAtas() {
    g.setTransform(atasS, 0, 0, atasS, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.005)'; g.fillRect(0, 0, 1, 1); for (const s of coretan) garisKapur(s); lukisLain?.(g); pandu?.(g);
    for (const l of label) {
      const [x, y] = kePx(titik(l.a)); let dx = l.dx, dy = l.dy; if (W < 760) { dx *= .62; dy *= .8; } const w = l.w ||= l.e.offsetWidth, h = l.h ||= l.e.offsetHeight; let tx = x + dx, ty = y + dy; const kiri = dx < 0; let lx = kiri ? tx - w : tx; lx = jepit(lx, 6, W - w - 6); ty = jepit(ty, 6 + h / 2, H - h / 2 - 6);
      l.e.style.transform = `translate(${lx.toFixed(1)}px,${(ty - h / 2).toFixed(1)}px)`; if (!l.o.tanpa) { const ux = kiri ? lx + w + 3 : lx - 3; g.globalAlpha = .9; g.strokeStyle = l.o.kelas === 'mr' ? MERAH : '#2a1f1a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(ux, ty); g.lineTo(x, y); g.stroke(); g.beginPath(); g.arc(x, y, 1.8, 0, 6.3); g.fillStyle = g.strokeStyle; g.fill(); }
    } g.globalAlpha = 1;
  }

  /* ---- pilih bahagian pada skrin ---- */
  const px1 = new Uint8Array(4); function pilih(x, y) { kamera(); am.uPilih.value = 1; R.setRenderTarget(P); R.setClearColor(0, 0); R.clear(); prop.visible = false; R.render(dunia, kam); prop.visible = true; am.uPilih.value = 0; R.readRenderTargetPixels(P, Math.round(x / W * P.width), Math.round((1 - y / H) * P.height), 1, 1, px1); R.setRenderTarget(null); const i = px1[0] + px1[1] * 256 - 1; return i >= 0 ? bahagian[i] : null; }

  /* ---- gelung ---- */
  let lama = 0, lambat = 0, setiap = null;
  let ikut = [];
  function lukis() {
    fk(pose, M); for (const i of ikut) { i.m.matrixAutoUpdate = false; i.m.matrix.multiplyMatrices(M[i.s], i.l); } kamera(); am.uBayang.value = 1; R.setRenderTarget(B); R.setClearColor(0, 0); R.clear(); R.render(dunia, kam); am.uBayang.value = 0;
    R.setRenderTarget(A); R.setClearColor(0, 0); R.clear(); R.render(dunia, kam); R.setRenderTarget(null); R.render(sAkhir, ok); lukisAtas();
  }
  function gelung(t) {
    requestAnimationFrame(gelung); const dt = Math.min(50, t - lama); if (setiap) { setiap(dt / 1000, t / 1000); kotor(); } for (const a of [...anim]) a(t);
    if (perlu > 0) { perlu--; if (dt > 34 && lama) { if (++lambat > 40 && turun > .55) { turun *= .8; lambat = 0; saiz(); } } else lambat = Math.max(0, lambat - 1); lukis(); } lama = t;
  }
  const E = {
    T, J, R, dunia, prop, benda, bahan, pose, kePose, lihat, bebas, keLihat, gerak, tunggu, otot, tul, kum, segmen, tanda, buangTanda, titik, kePx, pilih, kotor, fk, M, sd, Batal, cepat: false, kum2: kumpulan, bahagian, rangka, am, MERAH, cincin, titik2, garisKapur, info: J.otot,
    get W() { return W; }, get H() { return H; }, get ppm() { return ppm; }, get token() { return token; }, batal() { token++; for (const a of [...anim]) a(performance.now()); anim.clear(); setiap = null; lukisLain = null; pandu = null; coretan = []; }, set setiap(f) { setiap = f; }, set pandu(f) { pandu = f; kotor(); }, get pandu() { return pandu; }, set lukisLain(f) { lukisLain = f; kotor(); }, coretan: () => coretan, tambahCoretan(s) { s.b = coretan.length * 7; coretan.push(s); kotor(); return s; }, buangCoretan(s) { coretan = s ? coretan.filter(x => x !== s) : []; kotor(); },
    kertas(c, ms = 900) { const a = am.uKertas.value.clone(), b = new T.Color(c).convertLinearToSRGB(); document.documentElement.style.setProperty('--kertas', c); return gerak(ms, x => am.uKertas.value.lerpColors(a, b, x)); },
    ikut(m, s, l = new T.Matrix4()) { ikut.push({ m, s, l }); return m; },
    kosongkan() { ikut = []; for (const c of [...prop.children]) { prop.remove(c); c.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); } }, saiz, lukis, mula() { requestAnimationFrame(gelung); }
  };
  saiz(); addEventListener('resize', saiz); kemajuan(1); return E;
}
