// Mesin 3D: satu mesh per sistem tubuh, ribuan bagian digerakkan lewat satu tekstur data.
import * as THREE from 'three';
import { OrbitControls } from './pustaka/OrbitControls.js';
import { MeshoptDecoder } from './pustaka/meshopt_decoder.js';
export { THREE };

const JENIS = { tulang:0, rawan:0, gigi:0, otot:1, mata:2, iris:2, arteri:4, vena:4, saraf:5, otak:5, otakkecil:5 };
const WARNA = { tulang:'#e4d5b8', rawan:'#c9d3cc', gigi:'#f2ecdc', otot:'#93342a', mata:'#f1ece4', iris:'#4b3524', arteri:'#c8261f', vena:'#3b5ba5', saraf:'#e8c45a', otak:'#d8a79b', otakkecil:'#c98f80',
  paru:'#d99a92', hati:'#7d2f24', empedu:'#6f8a3a', lambung:'#cf8574', usushalus:'#dfa28d', ususbesar:'#b9705c', napas:'#cfd6cf', kemih:'#d8b071', kelenjar:'#d9b277', jantung:'#a32a26', limpa:'#6d2a3a', ginjal:'#8c3a30' };

const GLSL_BAGIAN = `
uniform highp sampler2D uBagian; uniform mat4 uTulang[NSEG]; uniform vec3 uLo; uniform float uExt;
attribute float aPart; attribute vec4 aND; attribute vec4 aSifat; attribute vec4 aSi; attribute vec4 aSw;
vec3 bukaOkt(vec2 e){ vec3 v=vec3(e,1.-abs(e.x)-abs(e.y)); if(v.z<0.) v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.); return normalize(v); }
mat4 kulit(){ return uTulang[int(aSi.x+.5)]*aSw.x+uTulang[int(aSi.y+.5)]*aSw.y+uTulang[int(aSi.z+.5)]*aSw.z+uTulang[int(aSi.w+.5)]*aSw.w; }
`;
const GLSL_POS = `
 int ip=int(aPart+.5); vec4 b0=texelFetch(uBagian,ivec2(0,ip),0), b1=texelFetch(uBagian,ivec2(1,ip),0), b2=texelFetch(uBagian,ivec2(2,ip),0);
 vec3 diam=uLo+position/65535.*uExt; mat4 mk=kulit(); vec3 transformed=(mk*vec4(diam,1.)).xyz+b0.xyz;
`;

export async function muat(url, padaMaju) {
  const J = await (await fetch(url + 'tubuh.json')).json();
  return { J, url };
}
async function ambil(url, maju) {
  const r = await fetch(url); if (!r.ok) throw new Error('Gagal memuat ' + url);
  const tot = +r.headers.get('content-length') || 0, rd = r.body.getReader(), C = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; C.push(value); n += value.length; maju && maju(tot ? Math.min(1, n / tot) : 0, n); }
  let blob = new Blob(C); const h = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  if (h[0] === 0x1f && h[1] === 0x8b) blob = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).blob();
  return new Uint8Array(await blob.arrayBuffer());
}

export class Mesin {
  constructor(wadah, J, url, opsi = {}) {
    this.J = J; this.url = url; this.wadah = wadah; this.N = J.bagian.length; this.B = J.bagian; this.kel = {};
    this.ringan = !!opsi.ringan; this.onFrame = []; this.kotor = true;
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opsi.rekam });
    this.dprMaks = opsi.dpr || Math.min(devicePixelRatio || 1, this.ringan ? 1.5 : 2); r.setPixelRatio(this.dprMaks);
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    wadah.appendChild(r.domElement);
    this.sc = new THREE.Scene(); this.kam = new THREE.PerspectiveCamera(30, 1, .05, 30); this.kam.position.set(0, 1.05, 4.6);
    this.ko = new OrbitControls(this.kam, r.domElement); Object.assign(this.ko, { enableDamping: true, dampingFactor: .08, minDistance: .35, maxDistance: 9, zoomSpeed: .8, rotateSpeed: .75 }); this.ko.target.set(0, .88, 0);
    this._cahaya(); this._data(); this._lantai();
    this.ukur = this.ukur.bind(this); new ResizeObserver(this.ukur).observe(wadah); this.ukur();
    this.geser = { x: 0, y: 0 };
  }
  ukur() { const w = this.wadah.clientWidth || 1, h = this.wadah.clientHeight || 1; this.w = w; this.h = h; this.r.setSize(w, h); this.kam.aspect = w / h; this._geserKam(); this.kotor = true; }
  // geser pusat gambar supaya tubuh tidak tertutup panel
  setGeser(x, y) { this.geser = { x, y }; this._geserKam(); }
  _geserKam() { const g = this.geser || { x: 0, y: 0 }; if (g.x || g.y) this.kam.setViewOffset(this.w, this.h, g.x, g.y, this.w, this.h); else this.kam.clearViewOffset(); this.kam.updateProjectionMatrix(); }
  _cahaya() {
    // lingkungan studio: kotak cahaya besar di atas dan samping
    const s = new THREE.Scene(); s.background = new THREE.Color('#1a1411'); const k = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    k('#fff1e0', 9, 0, 6, 2, 6, 4); k('#ffd9b8', 6, -6, 2, 3, 2.4, 6); k('#cfe0ff', 5, 6, 2.5, -2, 2, 6); k('#ffb48a', 3, 0, 1, -7, 7, 2); k('#3a2a22', 1, 0, -5, 0, 14, 14);
    const pm = new THREE.PMREMGenerator(this.r); this.sc.environment = pm.fromScene(s, .03).texture; this.sc.environmentIntensity = .62; pm.dispose();
    const L = this.key = new THREE.DirectionalLight('#fff0df', 2.5); L.castShadow = true; const q = this.ringan ? 1024 : 2048; L.shadow.mapSize.set(q, q); L.shadow.bias = -.0006; L.shadow.normalBias = .004; L.shadow.radius = 3;
    const c = L.shadow.camera; c.left = -1.5; c.right = 1.5; c.top = 1.5; c.bottom = -1.5; c.near = .5; c.far = 9; this.sc.add(L, L.target);
    this.rim = new THREE.DirectionalLight('#bcd2ff', 1.5); this.rim2 = new THREE.DirectionalLight('#ff9a66', .9); this.sc.add(this.rim, this.rim.target, this.rim2, this.rim2.target);
  }
  _lantai() {
    const g = new THREE.CircleGeometry(2.6, 72); g.rotateX(-Math.PI / 2);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } }, vertexShader: 'varying vec2 v; void main(){ v=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec2 v; uniform float k; void main(){ float d=length(v); float a=smoothstep(2.6,.1,d); float cinc=smoothstep(.004,.0,abs(d-.62))*.35+smoothstep(.003,.0,abs(d-1.12))*.16; gl_FragColor=vec4(vec3(.62,.42,.31),(a*a*.17+cinc*a)*k); }' });
    this.lantai = new THREE.Mesh(g, m); this.lantai.position.y = -.002; this.sc.add(this.lantai);
    const b = new THREE.Mesh(g, new THREE.ShadowMaterial({ opacity: .5 })); b.receiveShadow = true; b.position.y = -.001; this.bayang = b; this.sc.add(b);
  }
  _data() {
    const N = this.N; this.dt = new Float32Array(N * 4 * 4);
    this.tex = new THREE.DataTexture(this.dt, 4, N, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    this.lihat = new Float32Array(N).fill(1); this.sorot = new Float32Array(N); this.redup = new Float32Array(N); this.aktif = new Float32Array(N); this.off = new Float32Array(N * 3); this.urai = new Float32Array(N);
    this.dasar = this.B.map((b, i) => { const c = new THREE.Color(WARNA[b.w] || '#ccc'); const h = Math.sin(i * 12.9898) * 43758.5453, r = h - Math.floor(h); if (b.w === 'otot') c.offsetHSL((r - .5) * .018, (r - .5) * .06, (r - .5) * .05); else if (b.w !== 'iris') c.offsetHSL(0, 0, (r - .5) * .03); return c; });
    this.jenis = this.B.map(b => JENIS[b.w] ?? 3);
    this.nseg = this.J.seg.length; this.tulang = Array.from({ length: this.nseg }, () => new THREE.Matrix4()); this.sendi = this.J.seg.map(n => new THREE.Vector3(...this.J.sendi[n]));
    // derau 3D untuk serat otot
    const n = 64, d = new Uint8Array(n ** 3); let s = 1234567; for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s >> 16) & 255; }
    const t = this.derau = new THREE.Data3DTexture(d, n, n, n); t.format = THREE.RedFormat; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    this.uni = { uBagian: { value: this.tex }, uTulang: { value: this.tulang }, uDerau: { value: t }, uWaktu: { value: 0 } };
  }
  _material(h) {
    const def = { NSEG: this.nseg, CUPLIK: this.ringan ? 2 : 4 }, lok = { uLo: { value: new THREE.Vector3(...h.lo) }, uExt: { value: h.ext } }, uni = this.uni;
    const vs = s => s.replace('#include <common>', '#include <common>\n' + GLSL_BAGIAN + 'varying vec3 vDiam; varying vec3 vArah; varying vec4 vSifat; flat varying vec4 vB1; flat varying vec4 vB2; flat varying float vLihat;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n' + GLSL_POS)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(mat3(mk)*bukaOkt(aND.xy));')
      .replace('#include <begin_vertex>', 'vDiam=diam; vArah=abs(aND.z)+abs(aND.w)<.001?vec3(0.):bukaOkt(aND.zw); vSifat=aSifat; vB1=b1; vB2=b2; vLihat=b0.w;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n if(b0.w<.004) gl_Position=vec4(2.,2.,2.,1.);');
    const m = new THREE.MeshStandardMaterial({ roughness: .5, metalness: 0, side: THREE.DoubleSide }); m.defines = { ...m.defines, ...def };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, uni, lok); s.vertexShader = vs(s.vertexShader);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform highp sampler3D uDerau; uniform float uWaktu; varying vec3 vDiam; varying vec3 vArah; varying vec4 vSifat; flat varying vec4 vB1; flat varying vec4 vB2; flat varying float vLihat; float gSerat=0.5; float gKasar=.5; vec3 gPijar=vec3(0.);
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float lic(vec3 p,vec3 d,float f,float l){ float s=0.,w=0.; for(int k=-CUPLIK;k<=CUPLIK;k++){ float a=float(k)/float(CUPLIK); float g=1.-.6*abs(a); s+=texture(uDerau,(p+d*a*l)*f).r*g; w+=g; } return s/w; }`)
        .replace('#include <color_fragment>', `
if(vLihat<.996 && ign(gl_FragCoord.xy)>=vLihat) discard;
float jenis=vB1.w, urai=vB2.w; float ao=mix(vSifat.y,vSifat.z,urai); vec3 kol=vB1.rgb;
if(jenis>.5&&jenis<1.5){
  vec3 d=length(vArah)>.1?normalize(vArah):vec3(0.,1.,0.);
  float halus=clamp((lic(vDiam,d,13.,.022)-.5)*3.4+.5,0.,1.), ikat=clamp((lic(vDiam+.37,d,4.2,.05)-.5)*3.2+.5,0.,1.); gSerat=halus*.65+ikat*.35;
  float tn=smoothstep(.32,.72,vSifat.x+(gSerat-.5)*.42);
  vec3 daging=kol*mix(.62,1.32,gSerat); daging=mix(daging,vec3(.80,.52,.42),smoothstep(.72,1.,halus)*.22);
  vec3 urat=vec3(.86,.77,.64)*mix(.80,1.08,gSerat); kol=mix(daging,urat,tn); gKasar=mix(mix(.52,.36,gSerat),.40,tn);
} else if(jenis<.5){ float p=texture(uDerau,vDiam*3.1).r*.6+texture(uDerau,vDiam*9.).r*.4; gSerat=p; kol*=mix(.84,1.08,p); kol=mix(kol,kol*vec3(.82,.70,.55),smoothstep(.75,.25,ao)*.55); gKasar=.58; }
else if(jenis<2.5) gKasar=.12; else if(jenis<3.5){ float p=texture(uDerau,vDiam*2.3).r*.5+texture(uDerau,vDiam*7.).r*.5; gSerat=p; kol*=mix(.82,1.12,p); gKasar=.36; } else { gKasar=.42; }
float hl=vB2.x, ak=vB2.y, rd=vB2.z;
kol=mix(kol,mix(vec3(dot(kol,vec3(.3,.55,.15))),kol,.35)*.42,rd);
kol=mix(kol,vec3(.95,.27,.075)*mix(.45,1.3,gSerat),hl*.6);
vec3 bara=mix(vec3(1.,.27,.04),vec3(1.,.74,.22),smoothstep(.45,1.,ak)); kol=mix(kol,bara*mix(.75,1.15,gSerat),ak*.82);
gPijar=bara*ak*ak*.55*mix(.6,1.3,gSerat)+vec3(.9,.22,.05)*hl*.10*gSerat;
vec3 aoW=pow(vec3(max(ao,.02)),vec3(1.,1.22,1.3)); diffuseColor.rgb=kol*mix(vec3(1.),aoW,.88);`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gKasar;')
        .replace('#include <normal_fragment_maps>', `
 if(vB1.w<1.6){ float amp=vB1.w>.5?.00042:.00022; vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); float hx=dFdx(gSerat)*amp, hy=dFdy(gSerat)*amp; vec3 r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 g=sign(dt)*(hx*r1+hy*r2); vec3 nn=abs(dt)*normal-g; if(dot(nn,nn)>0.) normal=normalize(mix(normal,normalize(nn),.75)); }`)
        .replace('#include <emissivemap_fragment>', 'float tepi=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),3.5); totalEmissiveRadiance+=gPijar+vec3(.42,.20,.12)*tepi*.32*ao*(1.-vB2.z*.7);');
    };
    m.customProgramCacheKey = () => 'tubuh' + def.CUPLIK;
    const dm = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); dm.defines = { ...dm.defines, NSEG: this.nseg };
    dm.onBeforeCompile = s => { Object.assign(s.uniforms, uni, lok); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL_BAGIAN).replace('#include <uv_vertex>', '#include <uv_vertex>\n' + GLSL_POS).replace('#include <begin_vertex>', '').replace('#include <project_vertex>', '#include <project_vertex>\n if(b0.w<.5) gl_Position=vec4(2.,2.,2.,1.);'); };
    const pk = new THREE.ShaderMaterial({ side: THREE.DoubleSide, defines: { NSEG: this.nseg }, uniforms: { ...uni, ...lok }, vertexShader: GLSL_BAGIAN + 'flat varying float vP; void main(){' + GLSL_POS + ' vP=aPart; gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.); if(b0.w<.5||b2.z>.5) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: 'flat varying float vP; void main(){ float p=vP+1.; gl_FragColor=vec4(mod(p,256.)/255.,floor(p/256.)/255.,0.,1.); }' });
    // lintasan kedalaman dulu: piksel otot yang tertutup tidak ikut dihitung warnanya
    const pr = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: 2, defines: { NSEG: this.nseg }, uniforms: { ...uni, ...lok }, vertexShader: GLSL_BAGIAN + 'flat varying float vL; void main(){' + GLSL_POS + ' vL=b0.w; vec4 mvPosition=modelViewMatrix*vec4(transformed,1.); gl_Position=projectionMatrix*mvPosition; if(b0.w<.004) gl_Position=vec4(2.,2.,2.,1.); }',
      fragmentShader: 'flat varying float vL; void main(){ if(vL<.996 && fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=vL) discard; gl_FragColor=vec4(1.); }' });
    return { m, dm, pk, pr };
  }
  async kelompok(k, maju) {
    if (this.kel[k]) return this.kel[k];
    return this.kel[k] = (async () => {
      const h = this.J.kel[k], b = await ambil(this.url + k + '.bin', maju); await MeshoptDecoder.ready; let o = 0; const pot = h.pj.map(n => b.subarray(o, o += n));
      const idx = new Uint8Array(h.indeks * 4); MeshoptDecoder.decodeIndexBuffer(idx, h.indeks, 4, pot[0]);
      const A = [8, 4, 4, 4, 4].map((st, i) => { const u = new Uint8Array(h.titik * st); MeshoptDecoder.decodeVertexBuffer(u, h.titik, st, pot[i + 1]); return u; });
      const g = new THREE.BufferGeometry(), p = new THREE.InterleavedBuffer(new Uint16Array(A[0].buffer), 4); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx.buffer), 1));
      g.setAttribute('position', new THREE.InterleavedBufferAttribute(p, 3, 0)); g.setAttribute('aPart', new THREE.InterleavedBufferAttribute(p, 1, 3));
      g.setAttribute('aND', new THREE.BufferAttribute(new Int8Array(A[1].buffer), 4, true)); g.setAttribute('aSifat', new THREE.BufferAttribute(A[2], 4, true)); g.setAttribute('aSi', new THREE.BufferAttribute(A[3], 4)); g.setAttribute('aSw', new THREE.BufferAttribute(A[4], 4, true));
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 5);
      const M = this._material(h), me = new THREE.Mesh(g, M.m); me.customDepthMaterial = M.dm; me.castShadow = true; me.receiveShadow = true; me.frustumCulled = false; me.userData = M; me.renderOrder = 1; this.sc.add(me); const pra = new THREE.Mesh(g, M.pr); pra.frustumCulled = false; pra.renderOrder = 0; this.sc.add(pra); (this.pra ||= []).push(pra); this.kotor = true; return me;
    })();
  }
  // ---- pose rangka: putaran tiap sendi (Euler XYZ, radian) lalu geser akar ----
  pose(R, akar) {
    const T = this._t || (this._t = { a: new THREE.Matrix4(), e: new THREE.Euler() }), I = this.J.induk;
    for (let i = 0; i < this.nseg; i++) {
      const j = this.sendi[i], m = this.tulang[i], r = R && R[this.J.seg[i]];
      if (r) { T.e.set(r[0], r[1], r[2]); T.a.makeRotationFromEuler(T.e); const e = T.a.elements; const x = j.x - (e[0] * j.x + e[4] * j.y + e[8] * j.z), y = j.y - (e[1] * j.x + e[5] * j.y + e[9] * j.z), z = j.z - (e[2] * j.x + e[6] * j.y + e[10] * j.z); e[12] = x; e[13] = y; e[14] = z; } else T.a.identity();
      if (I[i] >= 0) m.multiplyMatrices(this.tulang[I[i]], T.a); else m.copy(T.a);
    }
    if (akar) { const v = akar(this); for (const m of this.tulang) { m.elements[12] += v.x; m.elements[13] += v.y; m.elements[14] += v.z; } }
    this.kotor = true;
  }
  titikSeg(seg, v) { return v.applyMatrix4(this.tulang[this.J.seg.indexOf(seg)]); }
  tulisData() {
    const d = this.dt, W = this.dasar; for (let i = 0; i < this.N; i++) { const o = i * 16, c = W[i];
      d[o] = this.off[i * 3]; d[o + 1] = this.off[i * 3 + 1]; d[o + 2] = this.off[i * 3 + 2]; d[o + 3] = this.lihat[i]; d[o + 4] = c.r; d[o + 5] = c.g; d[o + 6] = c.b; d[o + 7] = this.jenis[i]; d[o + 8] = this.sorot[i]; d[o + 9] = this.aktif[i]; d[o + 10] = this.redup[i]; d[o + 11] = this.urai[i]; }
    this.tex.needsUpdate = true;
  }
  pusat(i, v = new THREE.Vector3()) { const b = this.B[i]; return v.set(...b.c).applyMatrix4(this.tulang[b.s]).add(new THREE.Vector3(this.off[i * 3], this.off[i * 3 + 1], this.off[i * 3 + 2])); }
  layar(v) { this.kam.updateMatrixWorld(); const p = v.clone().project(this.kam); return { x: (p.x + 1) / 2 * this.w, y: (1 - p.y) / 2 * this.h, z: p.z }; }
  async sentuh(x, y) {
    if (!this.rt) this.rt = new THREE.WebGLRenderTarget(1, 1); const g = this.geser, k = this.kam.clone(); const f = this.r.getPixelRatio();
    k.setViewOffset(this.w * f, this.h * f, x * f + g.x * f, y * f + g.y * f, 1, 1); const ls = Object.values(this.sc.children).filter(m => m.userData.pk), sim = []; const env = this.sc.environment;
    this.sc.traverse(o => { if (o.isMesh) { sim.push([o, o.visible, o.material]); if (o.userData.pk) o.material = o.userData.pk; else o.visible = false; } });
    const sh = this.r.shadowMap.enabled, cc = this.r.getClearAlpha(); this.r.shadowMap.enabled = false; this.r.setRenderTarget(this.rt); this.r.setClearAlpha(0); this.r.clear(); this.r.render(this.sc, k); const px = new Uint8Array(4); this.r.readRenderTargetPixels(this.rt, 0, 0, 1, 1, px);
    this.r.setRenderTarget(null); this.r.shadowMap.enabled = sh; this.r.setClearAlpha(cc); for (const [o, v, m] of sim) { o.visible = v; o.material = m; } const p = px[0] + px[1] * 256; return p ? p - 1 : -1;
  }
  gambar() {
    const t = this.ko.target, a = Math.atan2(this.kam.position.x - t.x, this.kam.position.z - t.z), L = (l, da, y, r) => { l.position.set(t.x + Math.sin(a + da) * r, t.y + y, t.z + Math.cos(a + da) * r); l.target.position.copy(t); };
    this.key.position.set(Math.sin(a - .75) * 3, 3.6, Math.cos(a - .75) * 3); this.key.target.position.set(0, .85, 0); L(this.rim, 2.5, 1.6, 3); L(this.rim2, -2.4, .6, 3);
    this.tulisData(); this.r.render(this.sc, this.kam);
  }
}
