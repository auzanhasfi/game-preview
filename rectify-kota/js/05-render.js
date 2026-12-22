/* Pemapar: kamera isometrik, cahaya siang-malam, bahan, bloom */
import * as T3 from '../vendor/three/three.min.js'
export { T3 }
const { Vector3, Color, MathUtils: MU } = T3
export const kanvas = document.getElementById('kanvas')
export const papar = new T3.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' })
papar.shadowMap.enabled = true; papar.shadowMap.type = T3.PCFShadowMap; papar.shadowMap.autoUpdate = false
papar.toneMapping = T3.NeutralToneMapping; papar.toneMappingExposure = 1
export const adegan = new T3.Scene()
export const kamera = new T3.PerspectiveCamera(24, 1, 1, 400)
adegan.fog = new T3.Fog(0x9fdcea, 120, 300)

/* ---------- uniform dikongsi semua bahan ---------- */
export const U = { uMalam: { value: 0 }, uMasa: { value: 0 }, uNyala: { value: 1 }, uGrid: { value: 0 }, uTanah: { value: null } }

/* ---------- cahaya ---------- */
const pmrem = new T3.PMREMGenerator(papar)
adegan.environment = pmrem.fromScene(new T3.RoomEnvironment(), .04).texture
adegan.environmentIntensity = .35
const hemi = new T3.HemisphereLight(0xffffff, 0x8fb56a, 1.25)
export const mentari = new T3.DirectionalLight(0xfff0d2, 2.9)
mentari.castShadow = true; mentari.shadow.bias = -.0004; mentari.shadow.normalBias = .05
adegan.add(hemi, mentari, mentari.target)

/* ---------- bahan ----------
   0 padat  = dinding, tanah, daun
   1 kaca   = cermin bertingkap, tingkap menyala pada waktu malam
   2 nyala  = lampu neon (bersinar dengan bloom)
   3 lutsinar = kubah kaca */
/* aPot = tinggi potongan setiap bangunan: bahagian di atasnya belum "dicetak" (kesan cetakan 3D) */
function tampal(m, fn) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
    varying float vPot;
    #ifdef USE_INSTANCING
    attribute float aPot;
    #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
    vPot=-9.;
    #ifdef USE_INSTANCING
    vPot=position.y-aPot;
    #endif`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPot;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(vPot>0.)discard; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,2.6,2.4),step(-.05,vPot));')
    fn?.(s)
  }
  return m
}
const padat = tampal(new T3.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0 }))
const kaca = tampal(new T3.MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: .35, envMapIntensity: 1.9 }), s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vNL; varying float vB;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    vL=position; vNL=normal; vB=0.;
    #ifdef USE_INSTANCING
    vB=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.23)))*43758.5);
    #endif`)
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vL; varying vec3 vNL; varying float vB; uniform float uMalam;
    float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
    vec3 an=abs(vNL); float ut=an.x>an.z?vL.z:vL.x; ut+=vL.y*.0;
    vec2 g=vec2(ut*4.6+20.,vL.y*4.2), c=floor(g), f=fract(g);
    float tepi=an.y>.7?0.:1.;
    vec2 fw=fwidth(g); float lebar=clamp(1.-max(fw.x,fw.y)*1.1,0.,1.);
    float rangka=max(smoothstep(.90,.93,f.x),smoothstep(.80,.84,f.y))*tepi*lebar;
    float rawak=hs(c+floor(vB*91.));
    diffuseColor.rgb*=mix(1.,.86+.28*rawak,tepi*lebar);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,.97),rangka*.75);`)
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
    float lampu=step(.42,rawak)*(1.-rangka)*tepi;
    totalEmissiveRadiance+=mix(vec3(1.,.72,.36),vec3(.55,.9,1.),step(.86,rawak))*lampu*uMalam*(.75+.5*rawak);`)
})
const nyala = tampal(new T3.MeshBasicMaterial({ vertexColors: true }), s => {
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNyala;')
    .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=uNyala;')
})
const lutsinar = tampal(new T3.MeshStandardMaterial({ vertexColors: true, roughness: .06, metalness: .1, transparent: true, opacity: .3, envMapIntensity: 2.4, depthWrite: false }))
export const BAHAN = [padat, kaca, nyala, lutsinar]
/* hologram untuk tapak binaan & bayang letak */
export function holo(warna, kuat = 1) {
  return new T3.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, c: { value: new Color(warna) }, k: { value: kuat } },
    vertexShader: `varying vec3 vN,vV; varying float vY;
      void main(){ mat4 m=modelMatrix;
      #ifdef USE_INSTANCING
      m=m*instanceMatrix;
      #endif
      vec4 w=m*vec4(position,1.); vY=w.y; vN=normalize(mat3(m)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vN,vV; varying float vY; uniform vec3 c; uniform float k,uMasa;
      void main(){ float f=pow(clamp(1.-abs(dot(vN,vV)),0.,1.),1.6), g=smoothstep(.55,1.,sin(vY*26.-uMasa*5.)*.5+.5);
      gl_FragColor=vec4(c*(1.+f),(.16+f*.62+g*.13)*k); }`
  })
}

/* ---------- kamera ---------- */
export const pandang = { x: -14, z: -14, jauh: 40, pusing: Math.PI / 4, _x: -14, _z: -14, _jauh: 62, _pusing: Math.PI / 4, condong: .70 }
export const JAUH = [15, 92]
let had = 25
export function kemasKamera(dt) {
  const p = pandang, k = 1 - Math.exp(-dt * 9)
  p.x = MU.clamp(p.x, -had - 2, had); p.z = MU.clamp(p.z, -had - 2, had); p.jauh = MU.clamp(p.jauh, ...JAUH)
  p._x += (p.x - p._x) * k; p._z += (p.z - p._z) * k; p._jauh += (p.jauh - p._jauh) * k; p._pusing += (p.pusing - p._pusing) * k
  const e = p.condong + MU.clamp((p._jauh - 30) / 300, -.06, .16), r = Math.cos(e) * p._jauh
  kamera.position.set(p._x + Math.sin(p._pusing) * r, Math.sin(e) * p._jauh, p._z + Math.cos(p._pusing) * r)
  kamera.lookAt(p._x, .4, p._z); kamera.updateMatrixWorld()
  const s = Math.min(46, p._jauh * .5 * Math.max(1, kamera.aspect * .72)), c = mentari.shadow.camera
  if (Math.abs(c.right - s) > .6) { c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = 10; c.far = 150; c.updateProjectionMatrix() }
  const g = 2 * s / mentari.shadow.mapSize.x * 8
  mentari.target.position.set(Math.round(p._x / g) * g, 0, Math.round(p._z / g) * g)
  mentari.position.copy(mentari.target.position).addScaledVector(arahSuria, 70)
}
const arahSuria = new Vector3(-.42, .78, .5).normalize()
const _v = new Vector3()
/* titik dunia → piksel skrin */
export function keSkrin(x, y, z) {
  _v.set(x, y, z).project(kamera)
  return [(_v.x + 1) * innerWidth / 2, (1 - _v.y) * innerHeight / 2, _v.z < 1]
}
const sinar = new T3.Raycaster(), nd = new T3.Vector2(), rata = new T3.Plane(new Vector3(0, 1, 0), 0)
export function sinarDari(px, py) {
  nd.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2); sinar.setFromCamera(nd, kamera); return sinar.ray
}
export function keTanah(px, py) { const v = new Vector3(); return sinarDari(px, py).intersectPlane(rata, v) }

/* ---------- siang & malam ---------- */
const campur = (a, b, t) => new Color(a).lerp(new Color(b), t)
export let malam = 0
export function setMalam(m) {
  malam = m
  const senja = Math.max(0, 1 - Math.abs(m - .45) / .45)
  U.uMalam.value = MU.smoothstep(m, .35, .85); U.uNyala.value = 1.05 + 1.5 * MU.smoothstep(m, .3, .9)
  hemi.color.copy(campur(0xf4fbff, 0x5877c9, m)); hemi.groundColor.copy(campur(0x9fc278, 0x1c2b4f, m)); hemi.intensity = 1.25 - .52 * m
  mentari.color.copy(campur(campur(0xfff1d8, 0xffa565, senja * .8), 0x9db8ff, MU.smoothstep(m, .5, 1))); mentari.intensity = 2.9 - 2.15 * m
  adegan.environmentIntensity = .38 - .24 * m
  const l = campur(campur(0xa4dfec, 0xf5b79a, senja * .7), 0x0d1a36, MU.smoothstep(m, .4, 1))
  adegan.fog.color.copy(l); adegan.background = l
}

/* ---------- kualiti ---------- */
let gubah, bloom, tinggi = true
export function setKualiti(t) {
  tinggi = t
  const s = t ? 2048 : 1024
  if (mentari.shadow.mapSize.x !== s) { mentari.shadow.mapSize.set(s, s); mentari.shadow.map?.dispose(); mentari.shadow.map = null }
  gubah?.dispose(); gubah = null
  if (t) {
    gubah = new T3.EffectComposer(papar, new T3.WebGLRenderTarget(4, 4, { type: T3.HalfFloatType, samples: 4 }))
    gubah.addPass(new T3.RenderPass(adegan, kamera))
    bloom = new T3.UnrealBloomPass(new T3.Vector2(4, 4), .5, .35, 1.02); gubah.addPass(bloom); gubah.addPass(new T3.OutputPass())
  }
  ubahSaiz()
}
export const kualiti = () => tinggi
export function ubahSaiz() {
  const w = innerWidth, h = innerHeight, r = Math.min(devicePixelRatio || 1, tinggi ? 1.75 : 1.25)
  papar.setPixelRatio(r); papar.setSize(w, h, false)
  gubah?.setPixelRatio(r); gubah?.setSize(w, h)
  kamera.aspect = w / h; kamera.fov = w < h ? 31 : 24; kamera.updateProjectionMatrix()
}
let bil = 0
export function lukis() {
  if (bil++ % 2 === 0) papar.shadowMap.needsUpdate = true
  if (gubah) { bloom.strength = .1 + .24 * U.uMalam.value; gubah.render() } else papar.render(adegan, kamera)
}

/* ---------- kumpulan salinan (InstancedMesh yang membesar sendiri) ---------- */
export class Kump {
  constructor(geo, bahan = BAHAN, { induk = adegan, bayang = true, warna = false, muat = 8 } = {}) {
    this.geo = geo; this.bahan = bahan; this.induk = induk; this.bayang = bayang; this.warna = warna; this.n = 0; this._buat(muat)
  }
  _buat(muat) {
    const lama = this.mesh, g = this.geo.clone()
    this.pot = new T3.InstancedBufferAttribute(new Float32Array(muat).fill(999), 1); g.setAttribute('aPot', this.pot)
    const m = new T3.InstancedMesh(g, this.bahan, muat); m.frustumCulled = false; m.castShadow = this.bayang; m.receiveShadow = this.bayang !== null
    if (this.warna) m.setColorAt(0, new Color(1, 1, 1))
    if (lama) { m.instanceMatrix.array.set(lama.instanceMatrix.array); if (this.warna) m.instanceColor.array.set(lama.instanceColor.array); this.pot.array.set(lama.geometry.attributes.aPot.array); lama.removeFromParent(); lama.geometry.dispose(); lama.dispose() }
    this.mesh = m; this.muat = muat; this.induk.add(m)
  }
  mula() { this.n = 0 }
  tambah(mat, pot = 999, warna) {
    if (this.n >= this.muat) this._buat(this.muat * 2)
    this.mesh.setMatrixAt(this.n, mat); this.pot.array[this.n] = pot; if (warna !== undefined) this.mesh.setColorAt(this.n, warna)
    this.n++
  }
  tamat() { const m = this.mesh; m.count = this.n; m.visible = this.n > 0; m.instanceMatrix.needsUpdate = true; this.pot.needsUpdate = true; if (this.warna) m.instanceColor.needsUpdate = true }
}
