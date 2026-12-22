/* Kota jiran: dijana daripada benih yang sama setiap kali, dilawat untuk membantu dan membuka francais */
import { T, angka, lamaMasa } from './00-bahasa.js'
import { BANGUNAN, JIRAN, NBLOK, N, REHAT_JIRAN, FRANCAIS_MASA } from './01-data.js'
import { S, D, sudah, simpan, siar, tambahXp, pop } from './09-simpan.js'
import { K, muat, pusat, tinggiB, lantun, sisiJalan } from './10-kota.js'
import { isiHidup, kosongkanHidup, setDron } from './11-hidup.js'
import { paparIkon, penanda, apung } from './12-lapis.js'
import { beri, papanTanah, semakMisi } from './14-aksi.js'
import { pandang } from './05-render.js'
import { rawakBenih } from './08-peta.js'
import { bunyi } from './03-bunyi.js'
import { dialog, tutup, toast, $, $$ } from './13-dialog.js'
import { warna } from './04-ikon.js'
export let dilawat = null
const kes = {}
function jana(j) {
  if (kes[j.id]) return kes[j.id]
  const r = rawakBenih(j.benih * 977), luas = j.tahap < 8 ? 16 : 24, jalan = [], b = []; let id = 1
  const ada = Object.values(BANGUNAN).filter(d => d.lv <= j.tahap && !['jalan', 'ladang', 'lif', 'balai'].includes(d.id)), pil = f => { const a = ada.filter(f); return a[r() * a.length | 0] }
  const L = luas === 16 ? [1, 6, 11] : [1, 6, 11, 16, 21]
  const hj = luas - 1
  for (const a of L) for (let i = 1; i < hj; i++) { jalan.push(i + a * N); if (!L.includes(i)) jalan.push(a + i * N) }
  const letak = (id0, x, z) => { b.push({ i: id++, j: id0, x, z, r: 0, s: BANGUNAN[id0].langkah, l: 1 + (r() < j.tahap / 30 ? 1 : 0), t: 0 }) }
  let nl = 0, lot = null
  for (const z of L.slice(0, -1)) for (const x of L.slice(0, -1)) {
    const a = x + 1, c = z + 1, q = r(); nl++
    if (nl === 2) { letak('balai', a, c); for (let i = 0; i < 4; i++) letak(i % 2 ? 'bunga' : 'pokok', a + 3, c + i); for (let i = 0; i < 3; i++) letak('lampu', a + i, c + 3); continue }
    if (j.tahap >= 16 && nl === 7) { letak('lif', a, c); for (let i = 0; i < 4; i++) letak('cahaya', a + 3, c + i); for (let i = 0; i < 3; i++) letak('bunga', a + i, c + 3); continue }
    if (q < .16 && j.tahap >= 11) { letak('stadium', a, c); continue }
    if (j.tahap >= 8 && q < .45 && pil(d => d.fp === 3)) { letak(pil(d => d.fp === 3).id, a, c); for (let i = 0; i < 4; i++) letak(pil(d => d.fp === 1).id, a + 3, c + i); for (let i = 0; i < 3; i++) letak(pil(d => d.fp === 1).id, a + i, c + 3); continue }
    for (const [u, v] of [[0, 0], [2, 0], [0, 2], [2, 2]]) { if (!lot && nl > 2 && u && v) { lot = [a + u, c + v]; continue } const d = pil(d => d.fp === 2 && (r() < .75 ? ['rumah', 'niaga'].includes(d.kat) : 1)); letak(d.id, a + u, c + v) }
  }
  if (!lot) { const p = b.find(q => D(q).fp === 2); lot = [p.x, p.z]; b.splice(b.indexOf(p), 1) }
  return kes[j.id] = { b, jalan, tanah: Array.from({ length: NBLOK * NBLOK }, (_, i) => i).filter(i => i % NBLOK < luas / 8 && (i / NBLOK | 0) < luas / 8), lot, luas }
}
export const rehat = id => { const j = S.jiran[id]; return j && j.n >= 5 ? Math.max(0, REHAT_JIRAN - (Date.now() - j.t) / 1000) : 0 }
export const bakiBantu = id => rehat(id) > 0 ? 0 : S.jiran[id]?.n >= 5 ? 5 : 5 - (S.jiran[id]?.n || 0)
let sudahBantu = new Set(), pandangLama
export function lawat(id) {
  const j = JIRAN.find(a => a.id === id), kota = jana(j)
  if (!dilawat) pandangLama = { ...pandang }
  dilawat = j; sudahBantu = new Set(); setDron(0); penanda.clear(); kosongkanHidup()
  if (S.jiran[id]?.n >= 5 && rehat(id) <= 0) S.jiran[id] = { n: 0, t: 0 }
  const f = S.francais[id]; kota.b = kota.b.filter(b => b.i !== 9999); if (f) kota.b.push({ i: 9999, j: f.j, x: kota.lot[0], z: kota.lot[1], r: 0, s: BANGUNAN[f.j].langkah, l: 1, t: 0 })
  muat(kota); kota.b.forEach(b => { const s = sisiJalan(b.j, b.x, b.z); if (s >= 0) b.r = s })
  isiHidup(90 + j.tahap * 8)
  paparIkon.jiran = b => { if (b.i === 9999) return (Date.now() - S.francais[id].t) / 1000 >= FRANCAIS_MASA ? 'untung' : null; return bakiBantu(id) > 0 && !sudahBantu.has(b.i) && D(b).kat !== 'hias' ? 'bantu' : null }
  if (!f) penanda.set('lot', { x: kota.lot[0] - 23, y: .4, z: kota.lot[1] - 23, ikon: 'niaga2', teks: T('Tapak francais', 'Lahan waralaba', 'Franchise lot'), ketuk: () => tawarFrancais(j) })
  pandang.x = pandang.z = kota.luas / 2 - 24; pandang.jauh = kota.luas === 16 ? 40 : 56; pandang._jauh = pandang.jauh + 24; bunyi('kereta'); siar('lawat', j)
}
export function pulang() { dilawat = null; paparIkon.jiran = null; penanda.clear(); kosongkanHidup(); muat(S); isiHidup(pop()); papanTanah(); Object.assign(pandang, pandangLama, { _jauh: pandangLama.jauh + 22 }); bunyi('kereta'); siar('lawat', null) }
export function ketukJiran(b) {
  const id = dilawat.id
  if (b.i === 9999) { const f = S.francais[id], l = (Date.now() - f.t) / 1000; if (l < FRANCAIS_MASA) return toast(`${T('Untung francais dalam', 'Untung waralaba dalam', 'Franchise pays in')} ${lamaMasa(FRANCAIS_MASA - l)}`, 'duit'); f.t = Date.now(); lantun(b); bunyi('tuai'); return beri([['duit', Math.round(D(b).untung * 1.6)], ['xp', 4]], b, 1.2) }
  if (D(b).kat === 'hias' || sudahBantu.has(b.i)) return
  if (bakiBantu(id) <= 0) return toast(`${T('Boleh bantu lagi dalam', 'Bisa bantu lagi dalam', 'You can help again in')} ${lamaMasa(rehat(id))}`, 'bantu')
  const q = S.jiran[id] ??= { n: 0, t: 0 }; q.n++; q.t = Date.now(); sudahBantu.add(b.i); S.stat.bantu++; S.tenaga++; lantun(b); bunyi('tuai')
  const [x, z] = pusat(b); apung(x, Math.min(5, tinggiB(b.j)) + .6, z, T('Terima kasih!', 'Terima kasih!', 'Thank you!'), '#FFC0D1'); beri([['duit', 25 + dilawat.tahap * 4], ['xp', 1]], b, 1.2); siar('lawat', dilawat)
}
function tawarFrancais(j) {
  const milik = [...new Set(S.b.filter(b => D(b).untung && sudah(b)).map(b => b.j))]
  const k = dialog(`<div class="ikonbesar">${warna('niaga2')}</div><h2>${T('Buka francais di', 'Buka waralaba di', 'Open a franchise in')} ${j.kota}</h2><p>${T('Pilih kedai yang sudah kamu ada. Untungnya boleh dikutip setiap 10 minit.', 'Pilih usaha yang sudah kamu punya. Untungnya bisa diambil tiap 10 menit.', 'Choose a business you already own. Collect its profit every 10 minutes.')}</p>${milik.length ? `<div class="senarai">${milik.map(m => `<button data-j="${m}"><span>${BANGUNAN[m].nama}</span><b>${warna('duit')}${angka(BANGUNAN[m].biaya * 2)}</b></button>`).join('')}</div>` : `<p>${T('Kamu belum ada kedai yang siap.', 'Kamu belum punya usaha yang jadi.', 'You do not own a finished business yet.')}</p>`}`, { kelas: 'kecil' })
  $$('[data-j]', k).forEach(e => e.onclick = () => { const h = BANGUNAN[e.dataset.j].biaya * 2; if (S.duit < h) { bunyi('tolak'); return toast(T('Duit belum cukup', 'Koin belum cukup', 'Not enough coins'), 'duit') } S.duit -= h; S.francais[j.id] = { j: e.dataset.j, t: Date.now() }; tutup(); simpan(); lawat(j.id); bunyi('siap'); tambahXp(10); siar('hud'); semakMisi() })
}
