/* Muka bumi: pulau, laut, hutan di tanah terkunci, jalan, landasan maglev, pelabuhan */
import { T3, adegan, U, Kump } from './05-render.js'
import { Bentuk, P, W } from './06-bentuk.js'
import { KECIL } from './07-bangunan.js'
import { N, NBLOK, BLOK } from './01-data.js'
const { Vector3, Color, Matrix4, Object3D, MathUtils: MU } = T3
const S2 = N / 2
export const dunia = t => t - S2 + .5        /* petak → dunia (tengah petak) */
export const petakDari = v => Math.floor(v + S2)

/* bentuk pulau: kotak bucu bulat. Dikongsi oleh tanah dan air */
const PL = { x0: -26.6, x1: 33, z0: -52, z1: 33, r: 7 }
const jarakPantai = (x, z) => {
  const cx = (PL.x0 + PL.x1) / 2, cz = (PL.z0 + PL.z1) / 2, qx = Math.abs(x - cx) - (PL.x1 - PL.x0) / 2 + PL.r, qz = Math.abs(z - cz) - (PL.z1 - PL.z0) / 2 + PL.r
  return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - PL.r + Math.sin(x * .33 + z * .2) * .55 + Math.sin(z * .41 - x * .13) * .5
}
const bising = (x, z) => Math.sin(x * .31) * Math.cos(z * .27) * .5 + Math.sin(x * .13 + z * .19) * .5 + Math.sin(x * .9 + z * 1.3) * .12
export function rawakBenih(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }

/* ---------- tanah ---------- */
const petaTanah = new T3.DataTexture(new Uint8Array(NBLOK * NBLOK * 4), NBLOK, NBLOK)
petaTanah.magFilter = petaTanah.minFilter = T3.NearestFilter; U.uTanah.value = petaTanah
{
  const g = new T3.PlaneGeometry(112, 118, 168, 176).rotateX(-Math.PI / 2).translate(3, 0, -9), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new Color(), a = new Color(), b = new Color()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), d = jarakPantai(x, z)
    let y = d > -1.6 ? -MU.smoothstep(d, -1.6, 2.4) * 1.5 : 0
    if (z < -30.5 && d < -1) y += Math.max(0, (-30.5 - z) * .32 + bising(x * 1.3, z * 1.3) * 1.5) * MU.smoothstep(-d, 1, 7)
    p.setY(i, y)
    const n = bising(x, z)
    k.set(0x7ec456).lerp(a.set(0x68b34a), MU.clamp(n * .8 + .4, 0, 1)); if (y > 2.6) k.lerp(b.set(0x9a9f9a), MU.smoothstep(y, 2.6, 4.6))
    k.lerp(b.set(0xf3dfa9), MU.smoothstep(d, -2.6, -1.3)); if (d > .6) k.lerp(b.set(0x5cc9c9), MU.smoothstep(d, .6, 2))
    c.set([k.r, k.g, k.b], i * 3)
  }
  g.setAttribute('color', new T3.BufferAttribute(c, 3)); g.computeVertexNormals()
  const m = new T3.MeshStandardMaterial({ vertexColors: true, roughness: .95 })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D uTanah; uniform float uGrid,uMasa;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec2 q=vW.xz+${S2.toFixed(1)}; float dl=step(0.,min(q.x,q.y))*step(max(q.x,q.y),${N.toFixed(1)});
      float buka=dl*step(.5,texture2D(uTanah,q/${N.toFixed(1)}).r);
      vec2 t=floor(q); float papan=mod(t.x+t.y,2.);
      vec3 rumput=mix(vec3(.300,.610,.180),vec3(.330,.655,.200),papan);
      float r1=fract(sin(dot(floor(q*5.),vec2(12.9,78.2)))*43758.5); rumput*=.965+.07*r1;
      diffuseColor.rgb=mix(diffuseColor.rgb*(dl>.5?.80:.94),rumput,buka);
      vec2 f=abs(fract(q)-.5); float gr=smoothstep(.47,.495,max(f.x,f.y)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,1.,.97),gr*uGrid*.42*buka);
      /* garis sempadan tanah milik kota */
      vec2 e=vec2(.09,0.); float jr=0.; jr+=abs(buka-dl*step(.5,texture2D(uTanah,(q+e.xy)/${N.toFixed(1)}).r)); jr+=abs(buka-dl*step(.5,texture2D(uTanah,(q-e.xy)/${N.toFixed(1)}).r)); jr+=abs(buka-dl*step(.5,texture2D(uTanah,(q+e.yx)/${N.toFixed(1)}).r)); jr+=abs(buka-dl*step(.5,texture2D(uTanah,(q-e.yx)/${N.toFixed(1)}).r));
      float sempadan=min(jr,1.)*step(.3,fract((q.x+q.y)*1.2-uMasa*.25));`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.1,.8,.72)*sempadan*.85;')
  }
  const tanah = new T3.Mesh(g, m); tanah.receiveShadow = true; adegan.add(tanah)
}
/* ---------- laut ---------- */
{
  const m = new T3.ShaderMaterial({
    uniforms: { ...U, kabut: { value: null } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vW; uniform float uMasa,uMalam;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float sd(vec2 p){vec2 c=vec2(${((PL.x0 + PL.x1) / 2).toFixed(2)},${((PL.z0 + PL.z1) / 2).toFixed(2)}),q=abs(p-c)-vec2(${((PL.x1 - PL.x0) / 2 - PL.r).toFixed(2)},${((PL.z1 - PL.z0) / 2 - PL.r).toFixed(2)});
        return length(max(q,0.))+min(max(q.x,q.y),0.)-${PL.r.toFixed(1)}+sin(p.x*.33+p.y*.2)*.55+sin(p.y*.41-p.x*.13)*.5;}
      void main(){ vec2 p=vW.xz; float d=sd(p), t=uMasa;
        float g=n(p*.55+vec2(t*.22,t*.13))*.6+n(p*1.4-vec2(t*.3,-t*.18))*.4;
        vec3 c=mix(vec3(.16,.80,.80),vec3(.05,.52,.74),smoothstep(0.,7.,d+g*1.6)); c=mix(c,vec3(.03,.36,.62),smoothstep(6.,46.,d));
        c+=smoothstep(.70,.80,g)*.10; float kil=smoothstep(.83,.87,n(p*3.2+vec2(t*.5,-t*.4)))*smoothstep(.5,.7,g); c+=kil*.5;
        float b=d-.15-sin(t*.8+p.x*.35+p.y*.3)*.35; float buih=smoothstep(.34,.0,abs(b-.5+(g-.5)*.8))+.55*smoothstep(.2,.0,abs(b-1.8+(g-.5)*1.7)); c=mix(c,vec3(.95,1.,1.),clamp(buih,0.,1.)*.8);
        c=mix(c,c*vec3(.13,.20,.42)+kil*vec3(.25,.3,.4),uMalam);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const air = new T3.Mesh(new T3.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), m); air.position.y = -.55; adegan.add(air)
}

/* ---------- hutan, batu, gunung ---------- */
const jenisHutan = [
  () => new Bentuk().pokok(0, 0, 1.7, 0, W.daunTua).siap(),
  () => { const b = new Bentuk(); b.sil(0, W.kayu, 0, 0, 0, .05, .08, .4, 7); [[.46, .75, .28, 0x2f7d46], [.37, .66, .66, 0x3b9250], [.25, .55, 1.04, 0x4fa95c]].forEach(([r, h, y, c]) => b.kon(0, c, 0, y, 0, r, h, 9)); return b.siap() },
  () => { const b = new Bentuk(); b.batuan(0, 0xa9b0b3, 0, .12, 0, .3, .7, .4); b.batuan(0, 0x8f989c, .24, .08, .12, .18, .7, 1); b.semak(-.25, .15, 1); return b.siap() }
].map(f => new Kump(f(), undefined, { muat: 256 }))
const kunciHutan = []
{ /* hutan tetap di luar petak + pokok di blok terkunci */
  const r = rawakBenih(4711)
  for (let bz = 0; bz < NBLOK; bz++) for (let bx = 0; bx < NBLOK; bx++) for (let i = 0; i < 24; i++) kunciHutan.push({ blok: bx + bz * NBLOK, x: (bx + r()) * BLOK - S2, z: (bz + r()) * BLOK - S2, s: .62 + r() * .75, r: r() * 6, j: r() < .5 ? 0 : r() < .8 ? 1 : 2 })
  for (let i = 0; i < 620; i++) {
    const x = PL.x0 + r() * (PL.x1 - PL.x0), z = PL.z0 + r() * (PL.z1 - PL.z0)
    if (x > -S2 - .6 && x < S2 + .6 && z > -S2 - .6 && z < S2 + .6 || jarakPantai(x, z) > -3 || Math.abs(z + 27.4) < 2.2 || z < -36 && r() < .5 || x < -S2) continue
    let y = 0; if (z < -30.5) y = Math.max(0, (-30.5 - z) * .32 + bising(x * 1.3, z * 1.3) * 1.5) * MU.smoothstep(-jarakPantai(x, z), 1, 7)
    if (y > 4) continue
    kunciHutan.push({ blok: -1, x, y, z, s: .7 + r() * .9, r: r() * 6, j: z < -30 ? 1 : r() < .6 ? 0 : 1 })
  }
  const b = new Bentuk(); [[-20, -50, 8, 9], [-9, -54, 10, 13], [4, -52, 9, 10], [15, -55, 11, 14], [27, -50, 8, 9]].forEach(([x, z, q, h], i) => { b.kon(0, 0x8d9aa2, x, 0, z, q, h, 7); b.kon(0, 0xf4f8fa, x, h * .66, z, q * .36, h * .36, 7); b.kon(0, 0x73a765, x + 3, -.5, z + 4, q * .8, h * .42, 6) })
  const g = new Kump(b.siap(), undefined, { muat: 1 }); g.tambah(new Matrix4()); g.tamat()
}
const O = new Object3D()
export function matriks(x, y, z, ry = 0, s = 1, sy = s) { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(s, sy, s); O.updateMatrix(); return O.matrix }
/* tanah = Set nombor blok terbuka. tumbang = {blok, t 0..1} animasi buka tanah */
export function kemasTanah(tanah, tumbang) {
  for (let i = 0; i < NBLOK * NBLOK; i++) petaTanah.image.data[i * 4] = tanah.has(i) ? 255 : 0
  petaTanah.needsUpdate = true
  jenisHutan.forEach(k => k.mula())
  for (const p of kunciHutan) {
    let s = p.s
    if (p.blok >= 0 && tanah.has(p.blok)) { if (tumbang?.blok !== p.blok) continue; s *= Math.max(0, 1 - tumbang.t * 1.6 + (p.r / 6) * .6); if (s <= .02) continue; s = Math.min(s, p.s) }
    jenisHutan[p.j].tambah(matriks(p.x, p.y || 0, p.z, p.r, s))
  }
  jenisHutan.forEach(k => k.tamat())
}

/* ---------- jalan ---------- */
const kotakU = (mat, c, w, h, d) => new Bentuk().tajam(mat, c, 0, 0, 0, w, h, d).siap()
const jln = { asas: new Kump(kotakU(0, 0x7d8a9d, 1, .04, 1), undefined, { bayang: false, muat: 128 }), tepi: new Kump(kotakU(0, 0xf0ebe0, 1, .075, .15), undefined, { bayang: false, muat: 128 }), bucu: new Kump(kotakU(0, 0xf0ebe0, .15, .075, .15), undefined, { bayang: false, muat: 256 }), garis: new Kump(kotakU(2, 0x8ff5ea, .05, .046, .26), undefined, { bayang: false, muat: 256 }), belang: new Kump(kotakU(0, 0xf8f8f4, .07, .046, .2), undefined, { bayang: false, muat: 128 }) }
export const ARAH = [[0, -1], [1, 0], [0, 1], [-1, 0]]
export function kemasJalan(jalan) {
  for (const k in jln) jln[k].mula()
  const ada = (x, z) => x >= 0 && z >= 0 && x < N && z < N && jalan.has(x + z * N)
  for (const i of jalan) {
    const x = i % N, z = (i / N) | 0, wx = dunia(x), wz = dunia(z), s = ARAH.map(([a, b]) => ada(x + a, z + b)), n = s.filter(Boolean).length
    jln.asas.tambah(matriks(wx, 0, wz))
    s.forEach((q, d) => {
      const [a, b] = ARAH[d], ry = d % 2 ? Math.PI / 2 : 0
      if (!q) jln.tepi.tambah(matriks(wx + a * .425, 0, wz + b * .425, ry))
      else if (n > 2) for (const o of [-.21, -.07, .07, .21]) jln.belang.tambah(matriks(wx + a * .4 + (d % 2 ? 0 : o), 0, wz + b * .4 + (d % 2 ? o : 0), ry))
      else jln.garis.tambah(matriks(wx + a * .28, 0, wz + b * .28, ry))
    })
    for (const a of [-1, 1]) for (const b of [-1, 1]) jln.bucu.tambah(matriks(wx + a * .425, 0, wz + b * .425))
  }
  for (const k in jln) jln[k].tamat()
}

/* ---------- landasan maglev, stesen, dan pelabuhan ---------- */
export const STESEN = { x: -13, z: -27.4, y: 1.75 }, DERMAGA = { x: -29.6, z: -13 }
{
  const b = new Bentuk()
  for (let x = -92; x <= 96; x += 5) { b.sil(0, W.putih, x, -2, STESEN.z, .16, .26, 3.4, 10); b.kotak(0, W.putih, x, 1.32, STESEN.z, .5, .16, 1, 0, .05) }
  b.tajam(0, W.batu, 2, 1.46, STESEN.z, 190, .18, .5); for (const o of [-.26, .26]) b.tajam(2, W.nCyan, 2, 1.56, STESEN.z + o, 190, .03, .02)
  /* stesen */
  const { x, z } = STESEN
  b.kotak(0, W.krim, x, 0, z + 1.5, 9, 1.5, 1.7, 0, .12); b.kotak(1, W.kaca, x, .28, z + 1.52, 8.6, .8, 1.7, 0, .05); b.kotak(0, W.putih, x, 1.5, z + 1.5, 9.3, .1, 1.9, 0, .04); b.tajam(2, W.nHangat, x, 1.5, z + 2.455, 9, .05, .012)
  for (let i = -3; i <= 3; i++) b.cincin(0, W.putih, x + i * 1.4, 1.5, z + .45, 1.9, .05, 0, Math.PI / 2, Math.PI, 24)
  b.tambah(3, 0xc8f6ff, new T3.CylinderGeometry(1.88, 1.88, 8.6, 32, 1, true, Math.PI, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2 * 0), x, 1.5, z + .45, 1, 1, 1, Math.PI / 2 * 0)
  b.kotak(0, W.jingga, x, .02, z + 2.42, 1.5, 1.1, .2, 0, .08); b.tajam(2, W.nHangat, x, .06, z + 2.53, 1.1, .8, .01)
  /* dermaga */
  const d = DERMAGA; b.kotak(0, W.kayuMuda, d.x + 2.4, -.35, d.z, 2.7, .28, 7, 0, .04); for (let i = -3; i <= 3; i++) for (const o of [1.3, 3.5]) b.sil(0, W.kayu, d.x + o, -1.4, d.z + i * 1.05, .09, .09, 1.2, 8)
  for (let i = 0; i < 3; i++) b.kotak(0, [W.jingga, W.teal, W.kuning][i], d.x + 3.1, -.07, d.z - 2.4 + i * .9, .6, .46, .74, 0, .03)
  for (const q of [-1, 1.6]) { b.kotak(0, W.kuning, d.x + 1.8, -.07, d.z + q, .16, 2.6, .16, 0, .02); b.kotak(0, W.kuning, d.x + 1.1, 2.42, d.z + q, 2.4, .16, .16, 0, .02); b.tajam(0, W.gelap, d.x + .3, 1.6, d.z + q, .02, .9, .02); b.bola(2, W.nMerah, d.x + 1.8, 2.66, d.z + q, .05, 1, 8) }
  for (let i = -3; i <= 3; i += 2) { b.sil(0, W.gelap, d.x + 3.6, -.07, d.z + i, .02, .025, .8, 6); b.bola(2, W.nHangat, d.x + 3.6, .76, d.z + i, .06, 1, 8) }
  const k = new Kump(b.siap(), undefined, { muat: 1 }); k.tambah(new Matrix4()); k.tamat()
}
/* kereta & kapal bergerak ikut kontrak */
const gerabak = [new Kump(KECIL.gerabak(1).siap(), undefined, { muat: 2 }), new Kump(KECIL.gerabak(0).siap(), undefined, { muat: 2 })], kapal = new Kump(KECIL.kapal().siap(), undefined, { muat: 1 })
const laluan = (h, jauh) => {      /* h = {lepas, tinggal} saat, atau null jika berlabuh */
  if (!h) return 0
  if (h.lepas < 5) return (h.lepas / 5) ** 2 * jauh
  if (h.tinggal < 5) return -((h.tinggal / 5) ** 2) * jauh
  return h.tinggal > 0 ? null : 0
}
export function kemasPengangkutan(t, hK, hP) {
  const a = laluan(hK, 95), p = laluan(hP, 80), { x, y, z } = STESEN
  gerabak.forEach(k => k.mula())
  if (a !== null) { gerabak[0].tambah(matriks(x + 4.55 + a, y, z)); gerabak[1].tambah(matriks(x + 1.5 + a, y, z)); gerabak[1].tambah(matriks(x - 1.5 + a, y, z)); gerabak[0].tambah(matriks(x - 4.55 + a, y, z, Math.PI)) }
  gerabak.forEach(k => k.tamat())
  kapal.mula(); if (p !== null) kapal.tambah(matriks(DERMAGA.x, -.42 + Math.sin(t * 1.1) * .05, DERMAGA.z - p)); kapal.tamat()
}
