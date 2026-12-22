/* Kehidupan kota: kereta terapung, penduduk, trafik udara, dron nakal, awan */
import { T3, Kump, pandang } from './05-render.js'
import { KECIL } from './07-bangunan.js'
import { Bentuk } from './06-bentuk.js'
import { ARAH, dunia, matriks } from './08-peta.js'
import { K, pusat, tinggiB, cari } from './10-kota.js'
import { N } from './01-data.js'
const { Color } = T3, W = a => a.map(c => new Color(c))
const kereta = [new Kump(KECIL.kereta1().siap(), undefined, { warna: true, muat: 48 }), new Kump(KECIL.kereta2().siap(), undefined, { warna: true, muat: 24 })]
const badan = new Kump(KECIL.badan().siap(), undefined, { warna: true, muat: 170 }), kepala = new Kump(KECIL.kepala().siap(), undefined, { warna: true, muat: 170 })
const wKereta = W([0xffffff, 0xff7a4d, 0x2fb8b0, 0xffc247, 0x7d8cf0, 0xff9fb6, 0x9fd8ff]), wBaju = W([0xff7a4d, 0x2fb8b0, 0xffc247, 0x7d62e0, 0x4b9bff, 0xff6f91, 0xffffff, 0x5cb850]), wKulit = W([0xf4c9a4, 0xd9a074, 0xa86f48, 0x7a4c30, 0x2b2230])
let gerak = []
const r = n => Math.floor(Math.random() * n)
function jiranJalan(i, d) { const x = i % N + ARAH[d][0], z = (i / N | 0) + ARAH[d][1]; return x >= 0 && z >= 0 && x < N && z < N && K.setJalan.has(x + z * N) ? x + z * N : -1 }
function lahir(orang) {
  const i = K.jalan[r(K.jalan.length)], d = [0, 1, 2, 3].filter(q => jiranJalan(i, q) >= 0)
  if (!d.length) return null
  const o = { orang, i, d: d[r(d.length)], x: dunia(i % N), z: dunia(i / N | 0), a: 0, v: orang ? .32 + Math.random() * .22 : 1.1 + Math.random() * .8, w: r(orang ? wBaju.length : wKereta.length), k: r(wKulit.length), j: Math.random() < .3 ? 1 : 0, sisi: orang ? (Math.random() < .5 ? .41 : -.41) : -.2, f: Math.random() * 9, tl: orang ? .85 + Math.random() * .4 : 1 }
  o.ke = jiranJalan(i, o.d); sasar(o); o.x = o.sx; o.z = o.sz; return o
}
/* sisi kiri jalan (Malaysia & Indonesia memandu di kiri) */
function sasar(o) { const [a, b] = ARAH[o.d]; o.sx = dunia(o.ke % N) - b * o.sisi; o.sz = dunia(o.ke / N | 0) + a * o.sisi }
export function isiHidup(penduduk) {
  const nJ = K.jalan.length, mK = nJ < 4 ? 0 : Math.min(44, Math.round(nJ * .32), 5 + penduduk / 9 | 0), mO = nJ < 4 ? 0 : Math.min(160, nJ * 2, 8 + penduduk * .55 | 0)
  let a = gerak.filter(o => !o.orang), b = gerak.filter(o => o.orang)
  while (a.length < mK) { const o = lahir(false); if (!o) break; a.push(o) } while (b.length < mO) { const o = lahir(true); if (!o) break; b.push(o) }
  gerak = [...a.slice(0, mK), ...b.slice(0, mO)]
}
export const kosongkanHidup = () => { gerak = [] }
const terbang = new Kump(KECIL.terbang().siap(), undefined, { muat: 8 }), nakal = new Kump(KECIL.dronNakal().siap(), undefined, { muat: 2 })
const awan = (() => { const b = new Bentuk(); [[0, 0, 0, 1.6], [1.5, -.2, .3, 1.15], [-1.5, -.2, -.2, 1.2], [.6, .3, -.5, 1.1], [2.5, -.4, 0, .7], [-2.5, -.4, .2, .75]].forEach(([x, y, z, q]) => b.bola(0, 0xffffff, x, y + 1, z, q, .7, 14)); return new Kump(b.siap(), undefined, { bayang: null, muat: 12 }) })()
export let dronAcara = null
export function setDron(id) { dronAcara = id ? { id, t: 0 } : null }
export function letakDron(t) { const b = dronAcara && cari(dronAcara.id); if (!b) return null; const [x, z] = pusat(b); return [x + Math.sin(t * 1.3) * .4, Math.min(6, tinggiB(b.j)) + .75 + Math.sin(t * 2.6) * .12, z + Math.cos(t * 1.1) * .4] }
export function kemasHidup(t, dt) {
  kereta.forEach(k => k.mula()); badan.mula(); kepala.mula()
  for (let q = gerak.length - 1; q >= 0; q--) {
    const o = gerak[q]; if (!K.setJalan.has(o.i) && !K.setJalan.has(o.ke)) { gerak.splice(q, 1); continue }
    const dx = o.sx - o.x, dz = o.sz - o.z, d = Math.hypot(dx, dz), l = o.v * dt
    if (d <= l + .02) {
      o.i = o.ke; const balik = (o.d + 2) % 4, pil = [0, 1, 2, 3].filter(k => k !== balik && jiranJalan(o.i, k) >= 0)
      o.d = pil.length ? (pil.includes(o.d) && Math.random() < .55 ? o.d : pil[r(pil.length)]) : balik
      const ke = jiranJalan(o.i, o.d); if (ke < 0) { gerak.splice(q, 1); continue } o.ke = ke; sasar(o)
    } else { o.x += dx / d * l; o.z += dz / d * l; const s = Math.atan2(dx, dz); let e = s - o.a; e = Math.atan2(Math.sin(e), Math.cos(e)); o.a += e * Math.min(1, dt * 9) }
    if (o.orang) { const y = Math.abs(Math.sin(t * 9 * o.v * 2 + o.f)) * .03 + .06, m = matriks(o.x, y, o.z, o.a, o.tl * 1.25); badan.tambah(m, 999, wBaju[o.w]); kepala.tambah(m, 999, wKulit[o.k]) } else kereta[o.j].tambah(matriks(o.x, .06 + Math.sin(t * 3 + o.f) * .015, o.z, o.a, 1.05), 999, wKereta[o.w])
  }
  kereta.forEach(k => k.tamat()); badan.tamat(); kepala.tamat()
  terbang.mula()
  for (let i = 0; i < 6; i++) { const a = t * (.05 + i * .007) * (i % 2 ? 1 : -1) + i * 1.9, R = 9 + i * 4.2, x = -10 + Math.sin(a) * R, z = -10 + Math.cos(a) * R * .9; terbang.tambah(matriks(x, 6.6 + i * .7 + Math.sin(t + i) * .15, z, a + (i % 2 ? Math.PI / 2 : -Math.PI / 2), 1.1)) }
  terbang.tamat()
  nakal.mula(); const p = letakDron(t); if (p) nakal.tambah(matriks(p[0], p[1], p[2], pandang._pusing + Math.sin(t * 2) * .4, 1.15)); nakal.tamat()
  awan.mula()
  for (let i = 0; i < 9; i++) { const x = ((i * 47 + t * .55) % 190) - 95, z = [-58, 47, -64, 52, -56, 60, -70, 45, 66][i]; awan.tambah(matriks(x, 7 + (i % 3) * 2.5, z, i, 1.5 + (i % 4) * .45)) }
  awan.tamat()
}
