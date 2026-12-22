/* Papar kota di atas petak: letak, buang, kilasan animasi, dan pilih bangunan dengan sinar.
   K = kota yang sedang dilihat (kota sendiri atau kota jiran) */
import { T3, Kump, holo, sinarDari, keTanah, adegan } from './05-render.js'
import { MODEL, MODEL_TANAMAN, KECIL } from './07-bangunan.js'
import { BANGUNAN, TANAMAN, N, BLOK, NBLOK } from './01-data.js'
import { dunia, petakDari, matriks, kemasTanah, kemasJalan, ARAH } from './08-peta.js'
import { D, sudah, lepas } from './09-simpan.js'
const { Matrix4, Object3D, Vector3, Box3 } = T3
export let K = null
export const isi = new Int32Array(N * N)          /* 0 kosong, -1 jalan, id bangunan */
const petaId = new Map(), RT = new Map()          /* RT = animasi sementara */
const jenis = {}
const HOLO = holo(0x35f0e0, .8)
function siapkan(j) {
  if (jenis[j]) return jenis[j]
  const m = MODEL[j](), geo = m.diam.siap(), k = { geo, diam: new Kump(geo), holo: new Kump(geo, [HOLO, HOLO, HOLO, HOLO], { bayang: null, muat: 2 }), tinggi: geo.boundingBox.max.y, kotor: true }
  if (m.gerak) { k.gerak = m.gerak; k.putar = new Kump(m.gerak.b.siap()); k.tinggi = Math.max(k.tinggi, Math.min(9, m.gerak.y + .5)) }
  return jenis[j] = k
}
export const tinggiB = j => siapkan(j).tinggi
export const geoB = j => siapkan(j)
const tnm = {}
for (const c in TANAMAN) tnm[c] = null
function tanaman(c) { return tnm[c] ??= [new Kump(MODEL_TANAMAN[c](0).siap()), new Kump(MODEL_TANAMAN[c](1).siap())] }

export const pusat = b => { const f = D(b).fp / 2 - .5; return [dunia(b.x) + f, dunia(b.z) + f] }
export function muat(kota) {
  K = kota; isi.fill(0); petaId.clear(); RT.clear()
  for (const i of K.jalan) isi[i] = -1
  for (const b of K.b) { petaId.set(b.i, b); cap(b, b.i) }
  for (const j in jenis) jenis[j].kotor = true
  K.b.forEach(b => siapkan(b.j))
  K.setJalan = new Set(K.jalan); K.setTanah = new Set(K.tanah)
  kemasJalan(K.setJalan); kemasTanah(K.setTanah)
}
function cap(b, v) { const f = D(b).fp; for (let z = 0; z < f; z++) for (let x = 0; x < f; x++) isi[b.x + x + (b.z + z) * N] = v }
export const cari = id => petaId.get(id)
export const milik = (x, z) => x >= 0 && z >= 0 && x < N && z < N && K.setTanah.has(((x / BLOK) | 0) + ((z / BLOK) | 0) * NBLOK)
export function boleh(j, x, z, abaikan = 0) {
  const f = BANGUNAN[j].fp
  for (let a = 0; a < f; a++) for (let b = 0; b < f; b++) { if (!milik(x + a, z + b)) return false; const v = isi[x + a + (z + b) * N]; if (v && v !== abaikan) return false }
  return true
}
export function tambahB(b) { K.b.push(b); petaId.set(b.i, b); cap(b, b.i); siapkan(b.j).kotor = true; lantun(b, 'letak') }
export function buangB(b) { K.b.splice(K.b.indexOf(b), 1); petaId.delete(b.i); cap(b, 0); siapkan(b.j).kotor = true }
export function angkat(b) { cap(b, 0); b._angkat = true; siapkan(b.j).kotor = true }
export function turun(b, x, z, r) { b.x = x; b.z = z; b.r = r; delete b._angkat; cap(b, b.i); siapkan(b.j).kotor = true; lantun(b, 'letak') }
export function letakJalan(x, z) { const i = x + z * N; if (isi[i] || !milik(x, z)) return false; isi[i] = -1; K.jalan.push(i); K.setJalan.add(i); kemasJalan(K.setJalan); return true }
export function buangJalan(x, z) { const i = x + z * N; if (isi[i] !== -1) return false; isi[i] = 0; K.jalan.splice(K.jalan.indexOf(i), 1); K.setJalan.delete(i); kemasJalan(K.setJalan); return true }
/* arah tepi yang menyentuh jalan: 0 = +z (depan), 1 = +x, 2 = -z, 3 = -x, atau -1 */
export function sisiJalan(j, x, z) {
  const f = BANGUNAN[j].fp, q = [0, 0, 0, 0], a = (u, v) => u >= 0 && v >= 0 && u < N && v < N && isi[u + v * N] === -1
  for (let i = 0; i < f; i++) { if (a(x + i, z + f)) q[0]++; if (a(x + f, z + i)) q[1]++; if (a(x + i, z - 1)) q[2]++; if (a(x - 1, z + i)) q[3]++ }
  const m = Math.max(...q); return m ? q.indexOf(m) : -1
}
export const adaJalan = b => sisiJalan(b.j, b.x, b.z) >= 0
export function kotorkan(b) { siapkan(b.j).kotor = true }
export function lantun(b, cara = 'ketuk') { RT.set(b.i, { cara, t: 0 }); siapkan(b.j).kotor = true }

/* buka tanah: animasi pokok tumbang */
let tumbang = null
export function bukaTanah(blok) { K.tanah.includes(blok) || K.tanah.push(blok); K.setTanah.add(blok); tumbang = { blok, t: 0 } }

const O = new Object3D(), M1 = new Matrix4()
function skala(b, dt) {
  const a = RT.get(b.i); if (!a) return [1, 1]
  a.t += dt; const T = { ketuk: .42, letak: .5, siap: .9 }[a.cara], u = Math.min(1, a.t / T)
  if (u >= 1) { RT.delete(b.i); return [1, 1] }
  const e = Math.exp(-u * 4.5) * Math.sin(u * 17), k = a.cara === 'ketuk' ? .09 : .2
  if (a.cara === 'letak') { const q = Math.min(1, u * 3.2); return [.6 + .4 * q - e * .1, .35 + .65 * q + e * k] }
  return [1 - e * k * .6, 1 + e * k]
}
const dronB = new Kump(KECIL.dronBina().siap(), undefined, { muat: 16 })
const halus = new Map()
export function kemasKota(t, dt) {
  if (tumbang) { tumbang.t += dt / 1.3; const siap = tumbang.t >= 1; kemasTanah(K.setTanah, siap ? null : tumbang); if (siap) tumbang = null }
  const giat = new Set([...RT.keys()].map(i => petaId.get(i)?.j)), dibina = []
  for (const b of K.b) if (!sudah(b)) { giat.add(b.j); dibina.push(b) }
  for (const j in jenis) {
    const k = jenis[j]; if (!k.kotor && !giat.has(j) && !k.gerak) continue
    const semua = K.b.filter(b => b.j === j && !b._angkat), lukisDiam = k.kotor || giat.has(j)
    if (lukisDiam) { k.diam.mula(); k.holo.mula() } if (k.putar) k.putar.mula()
    for (const b of semua) {
      const [x, z] = pusat(b), ry = b.r * Math.PI / 2, siap = sudah(b)
      const [s, sy] = lukisDiam ? skala(b, dt) : [1, 1], u = 1 + .05 * (b.l - 1)
      if (lukisDiam) {
        O.position.set(x, 0, z); O.rotation.set(0, ry, 0); O.scale.set(s, sy * u, s); O.updateMatrix()
        let pot = 999
        if (!siap) { const sasar = .1 + (b.s / D(b).langkah) * k.tinggi, l = halus.get(b.i) ?? 0; pot = l + (sasar - l) * Math.min(1, dt * 5); halus.set(b.i, pot); k.holo.tambah(O.matrix) } else halus.delete(b.i)
        k.diam.tambah(O.matrix, pot)
      }
      if (k.putar && siap) {
        const g = k.gerak, a = t * g.laju + b.i, c = Math.cos(ry), sn = Math.sin(ry), gx = g.x || 0, gz = g.z || 0
        O.position.set(x + gx * c + gz * sn, (g.lif ? 6 + (Math.sin(t * .35 + b.i) * .5 + .5) * 18 : g.y * u) + Math.sin(t * 1.7 + b.i) * g.apung, z - gx * sn + gz * c)
        O.rotation.set(0, ry + (g.paksi === 'y' ? a : 0), g.paksi === 'z' ? a : 0, 'YXZ'); O.scale.setScalar(1); O.updateMatrix(); k.putar.tambah(O.matrix)
      }
    }
    if (lukisDiam) { k.diam.tamat(); k.holo.tamat() } if (k.putar) k.putar.tamat()
    k.kotor = false
  }
  /* tanaman */
  for (const c in tnm) tnm[c]?.forEach(k => k.mula())
  for (const b of K.b) if (b.j === 'ladang' && b.c && !b._angkat) {
    const [x, z] = pusat(b), u = Math.min(1, lepas(b) / TANAMAN[b.c].masa), q = u >= 1 ? 1 : .22 + .68 * u, g = u >= 1 ? 1 + Math.sin(t * 2.4 + b.i) * .025 : 1
    O.position.set(x, .2, z); O.rotation.set(0, b.r * Math.PI / 2, 0); O.scale.set(1, q * g, 1); O.updateMatrix(); tanaman(b.c)[u >= 1 ? 1 : 0].tambah(O.matrix)
  }
  for (const c in tnm) tnm[c]?.forEach(k => k.tamat())
  /* dron pembina mengelilingi tapak */
  dronB.mula()
  for (const b of dibina.slice(0, 12)) { const [x, z] = pusat(b), r = D(b).fp * .52, h = Math.max(.5, (halus.get(b.i) || .2) + .4); for (let i = 0; i < 2; i++) { const a = t * 1.5 + i * Math.PI + b.i; dronB.tambah(matriks(x + Math.sin(a) * r, h + Math.sin(t * 4 + i) * .06, z + Math.cos(a) * r, a)) } }
  dronB.tamat()
}

/* ---------- memilih ---------- */
const kotak = new Box3(), titik = new Vector3()
export function pilihDi(px, py) {
  const s = sinarDari(px, py); let dekat = null, jd = 1e9
  for (const b of K.b) {
    const [x, z] = pusat(b), f = D(b).fp / 2 - .08, h = b.j === 'ladang' ? .35 : sudah(b) ? Math.min(8, tinggiB(b.j)) * .92 : .7
    kotak.min.set(x - f, 0, z - f); kotak.max.set(x + f, h, z + f)
    if (s.intersectBox(kotak, titik)) { const d = titik.distanceTo(s.origin); if (d < jd) { jd = d; dekat = b } }
  }
  return dekat
}
export function petakDi(px, py) { const v = keTanah(px, py); return v ? [petakDari(v.x), petakDari(v.z), v] : null }

/* ---------- bayang letak (hologram hijau/merah) ---------- */
const hijau = holo(0x3dffb0, 1.25), merah = holo(0xff5a5a, 1.35)
let bayang = null, rataan
export function tunjukBayang(j, x, z, r, ok) {
  const f = BANGUNAN[j].fp
  if (!bayang || bayang.j !== j) { sorokBayang(); const o = new T3.Mesh(j === 'jalan' ? new T3.BoxGeometry(.98, .1, .98) : geoB(j).geo, hijau); bayang = { j, o }; adegan.add(o) }
  if (!rataan) { rataan = new T3.Mesh(new T3.BoxGeometry(1, .05, 1), hijau); adegan.add(rataan) }
  const bahan = ok ? hijau : merah, px = dunia(x) + f / 2 - .5, pz = dunia(z) + f / 2 - .5
  bayang.o.material = bayang.o.geometry.groups.length ? [bahan, bahan, bahan, bahan] : bahan
  bayang.o.position.set(px, .06, pz); bayang.o.rotation.y = r * Math.PI / 2; bayang.o.visible = rataan.visible = true
  rataan.material = bahan; rataan.scale.set(f, 1, f); rataan.position.set(px, .03, pz)
}
export function sorokBayang() { if (bayang) { bayang.o.removeFromParent(); bayang = null } if (rataan) rataan.visible = false }
export { ARAH }
